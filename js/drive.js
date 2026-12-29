// Talking to Google Drive. Plain web requests, no Google library.
// Files are found by hidden labels (appProperties), never by name or place.
// Reference: https://developers.google.com/workspace/drive/api/reference/rest/v3

const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const FOLDER = 'application/vnd.google-apps.folder';
const DOC = 'application/vnd.google-apps.document';

// kind: 'permission' | 'full' | 'offline' | 'missing' | 'trouble'
export class DriveError extends Error {
  constructor(kind, detail = '') { super(`${kind} ${detail}`.trim()); this.kind = kind; }
}

const README = `This folder holds your book.

My stories: every story as an ordinary document. You can read and edit them here. The words you change will appear in your book. Pictures and styling added here stay in Google Docs only.

History: a copy of your whole book for each day you write. Each one opens in any web browser. Nothing in the app ever removes these.

For the app (please leave): the files your book uses to work on all your devices.`;

export class DriveStore {
  constructor(getToken) { this.getToken = getToken; }

  async call(method, url, { body, type, as = 'json', headers = {} } = {}) {
    const token = this.getToken();
    if (!token) throw new DriveError('permission');
    let response;
    try {
      response = await fetch(url, { method, body, headers: { Authorization: `Bearer ${token}`, ...(type ? { 'Content-Type': type } : {}), ...headers } });
    } catch { throw new DriveError('offline'); }
    if (response.ok) {
      if (response.status === 204) return null;
      if (as === 'location') return response.headers.get('Location');
      try { return await response[as](); } catch { throw new DriveError('offline'); }
    }
    const detail = await response.text().catch(() => '');
    if (response.status === 401) throw new DriveError('permission', detail);
    if (response.status === 404) throw new DriveError('missing', detail);
    if (/storageQuotaExceeded/.test(detail)) throw new DriveError('full', detail);
    if (/insufficientPermissions|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(detail)) throw new DriveError('permission', detail);
    throw new DriveError('trouble', `${response.status} ${detail.slice(0, 300)}`);
  }

  json(method, path, data, fields) {
    const url = `${API}/${path}${fields ? `${path.includes('?') ? '&' : '?'}fields=${encodeURIComponent(fields)}` : ''}`;
    return this.call(method, url, data ? { body: JSON.stringify(data), type: 'application/json' } : {});
  }

  async list(query, fields) {
    const found = [];
    let page = '';
    do {
      const params = new URLSearchParams({ q: `${query} and trashed = false`, pageSize: '1000', fields: `nextPageToken,files(${fields})`, ...(page ? { pageToken: page } : {}) });
      const result = await this.call('GET', `${API}/files?${params}`);
      found.push(...result.files);
      page = result.nextPageToken || '';
    } while (page);
    return found;
  }

  // Send details and content together. Google takes at most 5 MB that way
  // (https://developers.google.com/workspace/drive/api/guides/manage-uploads), so a
  // very long book goes in two steps.
  async send(method, id, details, content, type, fields) {
    const place = `${UPLOAD}${id ? `/${id}` : ''}`;
    if (content.length > 1000000) {
      const session = await this.call(method, `${place}?uploadType=resumable&fields=${encodeURIComponent(fields)}`, { body: JSON.stringify(details), type: 'application/json; charset=UTF-8', as: 'location', headers: { 'X-Upload-Content-Type': type } });
      if (!session) throw new DriveError('trouble', 'no upload address');
      return this.call('PUT', session, { body: content, type: `${type}; charset=UTF-8` });
    }
    const edge = `fb${crypto.randomUUID()}`;
    const body = [
      `--${edge}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(details)}\r\n`,
      `--${edge}\r\nContent-Type: ${type}; charset=UTF-8\r\n\r\n`, content, `\r\n--${edge}--`,
    ].join('');
    const url = `${place}?uploadType=multipart&fields=${encodeURIComponent(fields)}`;
    return this.call(method, url, { body, type: `multipart/related; boundary=${edge}` });
  }

  async meta(id, fields) {
    if (!id) return null;
    try {
      const file = await this.json('GET', `files/${id}`, null, `id,trashed,${fields}`);
      return file.trashed ? null : file;
    } catch (error) {
      if (error.kind === 'missing') return null;
      throw error;
    }
  }

  // ---- account, folders ----
  async account() { return (await this.json('GET', 'about', null, 'user(emailAddress)')).user.emailAddress; }
  async alive(id) { return Boolean(await this.meta(id, 'name')); }

  // Every Family Book in this Google account, with its details.
  async findBooks() {
    const books = [];
    for (const file of await this.list("appProperties has { key='fb' and value='details' }", 'id,headRevisionId,appProperties,parents')) {
      try {
        const data = JSON.parse(await this.read(file.id));
        if (data.kind === 'family-book' && data.book) books.push({ bookId: file.appProperties.book, data });
      } catch (error) { if (error instanceof DriveError) throw error; }
    }
    return books;
  }

  // Are all of this book's folders still there (and not in the trash)?
  async inPlace(state) {
    if (!state.rootId) return false;
    const there = new Set((await this.list(`${this.ofBook(state.bookId)} and mimeType = '${FOLDER}'`, 'id')).map((f) => f.id));
    return [state.rootId, state.historyId, state.docsId, state.appId].every((id) => there.has(id));
  }
  ofBook(id) { return `appProperties has { key='book' and value='${id}' }`; }

  // An id fixed before a file is made, so that trying again cannot make a second one.
  async newId() {
    if (!this.ids?.length) this.ids = (await this.json('GET', 'files/generateIds?count=20&space=drive', null, 'ids')).ids;
    return this.ids.pop();
  }

  // Makes whatever is missing. Safe to repeat after a failure at any point.
  async makeFolders(book) {
    const label = (kind) => ({ fb: kind, book: book.id });
    const existing = await this.list(`${this.ofBook(book.id)} and mimeType = '${FOLDER}'`, 'id,appProperties');
    const folder = async (kind, name, parent, properties) => {
      const found = existing.find((f) => f.appProperties.fb === kind);
      if (found) return found.id;
      return (await this.json('POST', 'files', { name, mimeType: FOLDER, appProperties: label(kind), ...(properties ? { properties } : {}), ...(parent ? { parents: [parent] } : {}) }, 'id')).id;
    };
    const rootId = await folder('root', 'Family Book', null, { familyBook: 'root' });
    const historyId = await folder('history-folder', 'History', rootId, { familyBook: 'history' });
    const places = {
      bookId: book.id, rootId, historyId,
      docsId: await folder('docs-folder', 'My stories', rootId),
      appId: await folder('app-folder', 'For the app (please leave)', rootId),
    };
    const [[readme], [marker]] = [await this.list(this.labelled(places, 'readme'), 'id'), await this.list(this.labelled(places, 'marker'), 'id')];
    if (!readme) await this.send('POST', null, { name: 'Read me first', mimeType: DOC, parents: [rootId], appProperties: label('readme') }, README, 'text/plain', 'id');
    // The nightly safety copy recognises a book by this file, even if folders are renamed.
    await this.send(marker ? 'PATCH' : 'POST', marker?.id, marker ? {} : { name: 'Family Book folder (please leave).json', parents: [rootId], appProperties: label('marker') }, JSON.stringify({ familyBook: 1, book: book.id, history: historyId }), 'application/json', 'id');
    return places;
  }

  labelled(state, kind) {
    return `appProperties has { key='fb' and value='${kind}' } and appProperties has { key='book' and value='${state.bookId}' }`;
  }

  // ---- story files ----
  async listStories(state) {
    const files = await this.list(this.labelled(state, 'story'), 'id,headRevisionId,appProperties');
    return files.map((f) => ({ id: f.id, head: f.headRevisionId, storyId: f.appProperties.story }));
  }
  read(id) { return this.call('GET', `${API}/files/${id}?alt=media`, { as: 'text' }); }
  async headOf(id) { return (await this.meta(id, 'headRevisionId'))?.headRevisionId || null; }
  async createStory(state, storyId, content, id) {
    const file = await this.send('POST', null, { id, name: `story-${storyId}.json`, parents: [state.appId], appProperties: { fb: 'story', book: state.bookId, story: storyId } }, content, 'application/json', 'id,headRevisionId');
    return { id: file.id, head: file.headRevisionId };
  }
  async updateStory(id, content) {
    const file = await this.send('PATCH', id, {}, content, 'application/json', 'id,headRevisionId');
    return { id: file.id, head: file.headRevisionId };
  }

  // ---- title, cover, chapters ----
  async getDetails(state) {
    const [file] = (await this.list(this.labelled(state, 'details'), 'id,headRevisionId')).sort((a, b) => a.id.localeCompare(b.id));
    if (!file) return null;
    let data = null;
    if (file.headRevisionId !== state.detailsHead) data = JSON.parse(await this.read(file.id));
    return { id: file.id, head: file.headRevisionId, data };
  }
  async putDetails(state, id, content) {
    const details = id ? {} : { name: 'book.json', parents: [state.appId], appProperties: { fb: 'details', book: state.bookId } };
    const file = await this.send(id ? 'PATCH' : 'POST', id, details, content, 'application/json', 'id,headRevisionId');
    return { id: file.id, head: file.headRevisionId };
  }

  // ---- history ----
  async putHistory(state, id, name, html) {
    const details = id ? {} : { name, parents: [state.historyId], appProperties: { fb: 'history', book: state.bookId } };
    return (await this.send(id ? 'PATCH' : 'POST', id, details, html, 'text/html', 'id')).id;
  }
  async listHistory(state) {
    const files = await this.list(this.labelled(state, 'history'), 'id,name,modifiedTime');
    return files.sort((a, b) => b.name.localeCompare(a.name) || b.modifiedTime.localeCompare(a.modifiedTime));
  }

  // ---- readable documents ----
  async listDocs(state) {
    const files = await this.list(this.labelled(state, 'doc'), 'id,name,modifiedTime,appProperties');
    return files.sort((a, b) => a.id.localeCompare(b.id)).map((f) => ({
      id: f.id, name: f.name, modified: f.modifiedTime, storyId: f.appProperties.story,
      print: f.appProperties.print || '', back: f.appProperties.back || '', checked: f.appProperties.checked === 'yes',
    }));
  }
  readDoc(id) { return this.call('GET', `${API}/files/${id}/export?mimeType=text%2Fplain`, { as: 'text' }); }
  async modifiedOf(id) { return (await this.meta(id, 'modifiedTime'))?.modifiedTime || null; }
  // `print` is the fingerprint of the words being sent, written in the same request.
  async createDoc(state, storyId, name, text, print) {
    return (await this.send('POST', null, { name, mimeType: DOC, parents: [state.docsId], appProperties: { fb: 'doc', book: state.bookId, story: storyId, print, checked: 'no' } }, text, 'text/plain', 'id')).id;
  }
  async updateDoc(id, name, text, print) { return (await this.send('PATCH', id, { name, mimeType: DOC, appProperties: { print, checked: 'no' } }, text, 'text/plain', 'id')).id; }
  // `back` is the fingerprint of the same words as Google gives them back.
  async markDoc(id, back) { return (await this.json('PATCH', `files/${id}`, { appProperties: { back, checked: 'yes' } }, 'modifiedTime')).modifiedTime; }
  copyAside(state, id, name) {
    return this.json('POST', `files/${id}/copy`, { name, parents: [state.docsId], appProperties: { fb: 'edited-copy', book: state.bookId } }, 'id');
  }

  // ---- the safety copy ----
  async share(state, email) {
    return (await this.json('POST', `files/${state.rootId}/permissions?sendNotificationEmail=true`, { type: 'user', role: 'reader', emailAddress: email }, 'id')).id;
  }
  async stopSharing(state, permissionId) {
    try { await this.call('DELETE', `${API}/files/${state.rootId}/permissions/${permissionId}`); } catch (error) { if (error.kind !== 'missing') throw error; }
  }
}
