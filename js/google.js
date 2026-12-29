// Asking Google for permission to save files. See docs/PLAN.md section 6.8.
// Permission lasts about an hour. There is no server, so renewing needs a tap.

import { GOOGLE_CLIENT_ID, DRIVE_SCOPE } from './config.js';

const KEY = 'fb-google';
const SCRIPT = 'https://accounts.google.com/gsi/client';
let loading = null;

export const isSetUp = () => Boolean(GOOGLE_CLIENT_ID);

function stored() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}
function keep(token, seconds) {
  localStorage.setItem(KEY, JSON.stringify({ token, until: Date.now() + (Number(seconds) || 3600) * 1000 - 60000 }));
}
export function token() {
  const have = stored();
  return have && have.until > Date.now() ? have.token : null;
}
// A new permission may belong to any account. It only counts for a book once the
// account has been checked and marked here.
export function markAccount(account) {
  const have = stored();
  if (have) localStorage.setItem(KEY, JSON.stringify({ ...have, account }));
}
export function tokenFor(account) {
  const have = stored();
  return account && have?.account === account ? token() : null;
}
export function forgetToken() { localStorage.removeItem(KEY); }

// Load Google's small sign-in script ahead of the tap, so the window opens at once.
export function prepare() {
  if (!isSetUp()) return Promise.reject(new Error('not-set-up'));
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT;
      script.onload = resolve;
      script.onerror = () => { loading = null; script.remove(); reject(new Error('offline')); };
      document.head.append(script);
    });
  }
  return loading;
}
export const ready = () => Boolean(window.google?.accounts?.oauth2);

// Opens Google's window. Must be called from a tap.
// Rejects with Error('closed' | 'blocked' | 'refused' | 'gone' | 'offline').
export async function askWithWindow({ account = '', choose = false } = {}) {
  if (!ready()) await prepare();
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: DRIVE_SCOPE,
      login_hint: account || undefined,
      prompt: choose ? 'select_account' : '',
      callback: (answer) => {
        if (answer.error || !answer.access_token || !String(answer.scope || '').includes(DRIVE_SCOPE)) {
          reject(new Error(/deleted_client|invalid_client/.test(answer.error || '') ? 'gone' : 'refused'));
          return;
        }
        keep(answer.access_token, answer.expires_in);
        resolve(answer.access_token);
      },
      error_callback: (problem) => reject(new Error(problem?.type === 'popup_failed_to_open' ? 'blocked' : 'closed')),
    });
    client.requestAccessToken();
  });
}

// The other way, for devices where Google's window does not work: go to Google's
// page and come back to the book.
// `why` is remembered so that the book can carry on where it was: { purpose, fresh }
export function askWithPage({ account = '', why = {} } = {}) {
  const state = crypto.randomUUID();
  localStorage.setItem('fb-google-state', JSON.stringify({ state, why }));
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID, redirect_uri: new URL('./', location.href).href.split('#')[0].split('?')[0],
    response_type: 'token', scope: DRIVE_SCOPE, state, ...(account ? { login_hint: account } : {}),
  });
  location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}

// On start-up: are we coming back from Google's page? { ok, purpose, fresh } or null.
export function comeBack() {
  const params = new URLSearchParams(location.hash.slice(1));
  if (!params.has('state') || !(params.has('access_token') || params.has('error'))) return null;
  let expected = null;
  try { expected = JSON.parse(localStorage.getItem('fb-google-state') || 'null'); } catch { /* not ours */ }
  localStorage.removeItem('fb-google-state');
  history.replaceState(null, '', location.pathname);
  const why = { purpose: 'connect', ...(expected?.why || {}) };
  if (!expected || params.get('state') !== expected.state || !params.get('access_token')) return { ...why, ok: false };
  if (!String(params.get('scope') || '').includes(DRIVE_SCOPE)) return { ...why, ok: false };
  keep(params.get('access_token'), params.get('expires_in'));
  return { ...why, ok: true };
}
