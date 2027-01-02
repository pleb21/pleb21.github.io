// Supabase over its REST API with plain fetch. The database decides who can read and write
// (supabase/schema.sql), not this file.
import { CONFIG } from './config.js';

const SESSION = 'two2tango:session';
const COLUMNS = 'id,title,type,miles,hours,cost,idea,status,note,doneOn:done_on';

const session = () => JSON.parse(localStorage.getItem(SESSION));
const keep = (s) => localStorage.setItem(SESSION, JSON.stringify({
  access: s.access_token, refresh: s.refresh_token, expires: Date.now() / 1000 + s.expires_in,
}));
export const signOut = () => localStorage.removeItem(SESSION);
const signedOut = () => Object.assign(new Error('Please sign in.'), { signedOut: true });

async function call(path, { method = 'GET', body, token } = {}) {
  if (!CONFIG.url || !CONFIG.key) throw new Error('Not set up yet: fill in config.js.');
  const res = await fetch(CONFIG.url.replace(/\/+$/, '') + path, {
    method,
    headers: { apikey: CONFIG.key, 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    ...(body && { body: JSON.stringify(body) }),
  }).catch(() => { throw new Error('No connection. Try again.'); });
  const text = await res.text();
  if (!res.ok) throw Object.assign(new Error('The server refused that. Try again.'), { status: res.status });
  return text ? JSON.parse(text) : null;
}

let refreshing = null;
async function token() {
  const s = session();
  if (!s) throw signedOut();
  if (s.expires - 60 > Date.now() / 1000) return s.access;
  // One refresh at a time: a refresh token works only once.
  refreshing ??= call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh } })
    .then(keep)
    .catch((e) => {
      if (![400, 401, 403].includes(e.status)) throw e;
      signOut();
      throw signedOut();
    })
    .finally(() => { refreshing = null; });
  await refreshing;
  return session().access;
}

const api = async (path, options) => call(path, { ...options, token: await token() });

// Each person types a name and their invite code. Supabase wants an email, so one is made up.
export async function signIn(name, code) {
  const email = `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`;
  try {
    keep(await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password: code } }));
  } catch (e) {
    throw e.status === 400 ? new Error('Wrong name or invite code.') : e;
  }
}

export const listPlans = () => api(`/rest/v1/t2t_plans?select=${COLUMNS}&order=created_at,id`);
export const addPlan = ({ title, type, idea }) => api('/rest/v1/t2t_plans', { method: 'POST', body: { title, type, idea } });
export async function updatePlan(id, { status, note = null, doneOn = null }) {
  if (status === 'next') return api('/rest/v1/rpc/t2t_set_next', { method: 'POST', body: { plan_id: id } });
  return api(`/rest/v1/t2t_plans?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { status, note, done_on: doneOn } });
}

// The sign-in name inside the session token, to tell my opinion from the other one.
export function myName() {
  try {
    const part = session().access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(part)).email.split('@')[0];
  } catch { return ''; }
}

export const listVotes = () => api('/rest/v1/t2t_votes?select=planId:plan_id,who,vote&order=who');
export async function setVote(planId, vote) {
  await api(`/rest/v1/t2t_votes?plan_id=eq.${encodeURIComponent(planId)}`, { method: 'DELETE' });
  if (vote) await api('/rest/v1/t2t_votes', { method: 'POST', body: { plan_id: planId, vote } });
}

export const listNotes = () => api('/rest/v1/t2t_notes?select=id,who,body&order=id');
export const addNote = (body) => api('/rest/v1/t2t_notes', { method: 'POST', body: { body } });
export const removeNote = (id) => api(`/rest/v1/t2t_notes?id=eq.${Number(id)}`, { method: 'DELETE' });
