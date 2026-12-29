// A pretend Google Drive that answers the same web requests as the real one.
// Several browser contexts can share one, like several devices on one account.
import { randomUUID } from 'node:crypto';

const DOC = 'application/vnd.google-apps.document';

export class FakeDrive {
  constructor(account = 'asha@example.com') {
    Object.assign(this, { account, files: new Map(), clock: Date.parse('2027-01-01T00:00:00Z'), fail: null, log: [], permissions: [] });
  }
  tick() { this.clock += 1000; return new Date(this.clock).toISOString(); }
  // Like Google, everything inside a trashed folder counts as trashed.
  gone(file) { return Boolean(file.trashed || (file.parents || []).some((id) => this.files.has(id) && this.gone(this.files.get(id)))); }
  byKind(kind) { return [...this.files.values()].filter((f) => f.appProperties?.fb === kind && !this.gone(f)); }
  storyFiles() { return this.byKind('story').map((f) => JSON.parse(f.content)); }
  editDoc(find, text) {
    const doc = this.byKind('doc').find((f) => f.content.includes(find));
    doc.content = text; doc.modifiedTime = this.tick();
  }

  write(file, details, content) {
    Object.assign(file, details, { appProperties: { ...file.appProperties, ...details.appProperties }, modifiedTime: this.tick() });
    if (content !== undefined) { file.content = content; if (file.mimeType !== DOC) file.headRevisionId = randomUUID(); }
    this.files.set(file.id, file);
    return file;
  }

  // Returns { status, body, type }
  answer(method, url, body, headers) {
    const path = url.pathname.replace(/^\/(upload\/)?drive\/v3\//, '');
    this.log.push(`${method} ${path}`);
    const failure = this.fail?.(method, path, url, body);
    if (failure) return failure;
    const ok = (value) => ({ status: 200, body: typeof value === 'string' ? value : JSON.stringify(value) });
    const missing = { status: 404, body: '{"error":{"code":404}}' };
    if (path === 'about') return ok({ user: { emailAddress: this.account } });

    if (path === 'files' && method === 'GET') {
      const q = url.searchParams.get('q');
      const wants = [...q.matchAll(/key='(\w+)' and value='([^']+)'/g)];
      const mime = /mimeType = '([^']+)'/.exec(q)?.[1];
      return ok({ files: [...this.files.values()].filter((f) => !this.gone(f) && wants.every(([, k, v]) => f.appProperties?.[k] === v) && (!mime || f.mimeType === mime)).map(({ content, ...f }) => f) });
    }
    if (path === 'files/generateIds') return ok({ ids: Array.from({ length: 20 }, () => randomUUID()) });
    if (url.searchParams.get('uploadType') === 'resumable') {
      const id = path.split('/')[1] || null;
      const session = randomUUID();
      this.sessions = { ...this.sessions, [session]: { id, details: JSON.parse(body) } };
      return { status: 200, body: '', location: `https://www.googleapis.com/upload/drive/v3/files?session=${session}` };
    }
    if (url.searchParams.get('session')) {
      const { id, details } = this.sessions[url.searchParams.get('session')];
      return ok(this.write(id ? this.files.get(id) : { id: details.id || randomUUID() }, details, body));
    }
    if (url.pathname.startsWith('/upload/')) {
      if (Buffer.byteLength(body) > 5 * 1024 * 1024) return { status: 413, body: '{}' };
      const edge = /boundary=(.+)$/.exec(headers['content-type'])[1];
      const [, first, second] = body.split(`--${edge}`);
      const part = (text) => text.slice(text.indexOf('\r\n\r\n') + 4).replace(/\r\n$/, '');
      const details = JSON.parse(part(first));
      const id = path.split('/')[1];
      if (id && !this.files.has(id)) return missing;
      if (!id && details.id && this.files.has(details.id)) return { status: 409, body: '{}' };
      const file = this.write(id ? this.files.get(id) : { id: details.id || randomUUID() }, details, part(second));
      const late = this.failAfter?.(method, path, file);
      return late || ok(file);
    }
    const [, id, sub, extra] = path.split('/');
    if (path === 'files' && method === 'POST') return ok(this.write({ id: randomUUID() }, JSON.parse(body)));
    const file = this.files.get(id);
    if (!file) return missing;
    if (sub === 'permissions') {
      if (method === 'DELETE') { this.permissions = this.permissions.filter((p) => p.id !== extra); return { status: 204, body: '' }; }
      const permission = { id: randomUUID(), file: id, ...JSON.parse(body) };
      this.permissions.push(permission);
      return ok(permission);
    }
    if (sub === 'copy') return ok(this.write({ id: randomUUID(), mimeType: file.mimeType, content: file.content }, JSON.parse(body)));
    // Google gives documents back with its own line endings and a mark at the front.
    if (sub === 'export') return ok(`\uFEFF${file.content.replace(/\n/g, '\r\n')}`);
    if (method === 'PATCH') return ok(this.write(file, JSON.parse(body)));
    if (url.searchParams.get('alt') === 'media') return ok(file.content);
    const { content, ...rest } = file;
    return ok({ ...rest, trashed: this.gone(file) });
  }

  // Make a browser context use this Drive and a pretend Google sign-in.
  async attach(context, { grant = 'yes', seconds = 3600 } = {}) {
    const device = { grant, seconds, asked: 0 };
    await context.route('**/js/config.js', (route) => route.fulfill({
      contentType: 'text/javascript',
      body: "export const GOOGLE_CLIENT_ID = 'test-client'; export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';",
    }));
    await context.exposeFunction('__ask', () => { device.asked += 1; return { grant: device.grant, seconds: device.seconds }; });
    await context.route('https://accounts.google.com/gsi/client', (route) => route.fulfill({
      contentType: 'text/javascript',
      body: `window.google = { accounts: { oauth2: { initTokenClient: (o) => ({ requestAccessToken: async () => {
        const a = await window.__ask();
        if (a.grant === 'yes') o.callback({ access_token: 'token', expires_in: a.seconds, scope: o.scope });
        else o.error_callback({ type: 'popup_closed' });
      } }) } } };`,
    }));
    await context.route('https://www.googleapis.com/**', async (route) => {
      const request = route.request();
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization, content-type', 'access-control-allow-methods': '*', 'access-control-expose-headers': 'Location' };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      // Like Google, the permission decides whose Drive answers, not the moment of asking.
      const whose = this.others?.[(request.headers().authorization || '').replace('Bearer ', '')] || this;
      const result = whose.answer(request.method(), new URL(request.url()), request.postDataBuffer()?.toString('utf8') || '', request.headers());
      if (result === 'offline' || result.offline) return route.abort('internetdisconnected');
      if (this.slow?.(request)) await new Promise((r) => setTimeout(r, 1500));
      return route.fulfill({ status: result.status, headers: { ...cors, ...(result.location ? { Location: result.location } : {}) }, contentType: 'application/json; charset=utf-8', body: result.body });
    });
    return device;
  }
}
