import {
  listPlans, addPlan, updatePlan, signIn, signOut,
  myName, listVotes, setVote, listNotes, addNote, removeNote,
} from './store.js';

const $ = (id) => document.getElementById(id);
let plans = [];
let votes = [];
let notes = [];
let filter = 'all';

// textContent only: plan text is typed by people, so it is never treated as HTML.
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function button(label, onClick, cls) {
  const b = el('button', label, cls);
  b.type = 'button';
  b.onclick = onClick;
  return b;
}

async function change(id, changes) {
  await updatePlan(id, changes);
  await refresh();
}

// The server keeps only one plan "next".
const makeNext = (id) => change(id, { status: 'next' });

function markDone(plan) {
  const note = prompt('One line to remember it by (can be empty):');
  if (note === null) return;
  change(plan.id, { status: 'done', note: note.trim(), doneOn: new Date().toLocaleDateString('en-CA') });
}

// Both opinions in words, then my own yay and nay. Tapping my choice again clears it.
function opinions(plan) {
  const box = el('div');
  const cast = votes.filter((v) => v.planId === plan.id);
  if (cast.length) box.append(el('p', cast.map((v) => `${v.who}: ${v.vote === 'yay' ? '👍 yay' : '👎 nay'}`).join(' · '), 'meta'));
  const mine = cast.find((v) => v.who === myName())?.vote;
  const row = el('div', '', 'row');
  for (const [vote, label] of [['yay', '👍 Yay'], ['nay', '👎 Nay']]) {
    const b = button(label, async () => { await setVote(plan.id, mine === vote ? null : vote); await refresh(); }, mine === vote ? 'on' : 'quiet');
    b.setAttribute('aria-pressed', mine === vote);
    row.append(b);
  }
  box.append(row);
  return box;
}

function renderNotes() {
  $('notes').replaceChildren(...notes.map((n) => {
    const line = el('p', `${n.who}: ${n.body} `);
    line.append(button('Remove', async () => {
      if (!confirm('Remove this note?')) return;
      await removeNote(n.id);
      await refresh();
    }, 'quiet small'));
    return line;
  }));
  $('note-count').textContent = notes.length ? `(${notes.length})` : '';
  $('copy-notes').hidden = !notes.length;
}

function card(plan) {
  const box = el('article', '', 'card');
  box.append(el('h3', plan.title));
  box.append(el('p', [plan.type, plan.miles && `~${plan.miles} mi`, plan.hours && `${plan.hours} h`, plan.cost].filter(Boolean).join(' · '), 'meta'));
  if (plan.idea) box.append(el('p', plan.idea));
  box.append(opinions(plan));
  if (plan.status === 'done') {
    box.append(el('p', [plan.doneOn, plan.note].filter(Boolean).join(' — '), 'note'));
    box.append(button('Do it again', () => change(plan.id, { status: 'idea' }), 'quiet'));
    return box;
  }
  const row = el('div', '', 'row');
  row.append(button('We did it', () => markDone(plan)));
  row.append(plan.status === 'next'
    ? button('Not now', () => change(plan.id, { status: 'idea' }), 'quiet')
    : button('Make it next', () => makeNext(plan.id), 'quiet'));
  box.append(row);
  return box;
}

function render() {
  const next = plans.find((p) => p.status === 'next');
  const ideas = plans.filter((p) => p.status === 'idea');
  const done = plans.filter((p) => p.status === 'done').sort((a, b) => b.doneOn.localeCompare(a.doneOn));
  const types = ['all', ...new Set(ideas.map((p) => p.type))];
  if (!types.includes(filter)) filter = 'all';

  $('next').replaceChildren(next ? card(next) : el('p', 'Nothing picked yet. Choose one below or tap "Surprise us".', 'empty'));
  $('filters').replaceChildren(...types.map((t) => button(t, () => { filter = t; render(); }, t === filter ? 'on' : 'quiet')));
  $('ideas').replaceChildren(...ideas.filter((p) => filter === 'all' || p.type === filter).map(card));
  $('done').replaceChildren(...(done.length ? done.map(card) : [el('p', 'Your first outing will show up here.', 'empty')]));
  $('count').textContent = done.length ? `(${done.length})` : '';
}

// Shows the plans, or the sign-in form when there is no valid session.
function show(signedIn) {
  $('app').hidden = !signedIn;
  $('login').hidden = signedIn;
}

function fail(error) {
  if (error.signedOut) show(false);
  $('message').textContent = error.signedOut ? '' : error.message;
}

async function refresh() {
  plans = await listPlans();
  show(true);
  // Opinions and notes are extras: if they fail, the plans still show.
  let extrasError = null;
  [votes, notes] = await Promise.all([listVotes(), listNotes()]).catch((e) => { extrasError = e; return [[], []]; });
  // A login that is not in t2t_members sees an empty list.
  $('message').textContent = plans.length ? '' : 'No plans visible yet.';
  render();
  renderNotes();
  if (extrasError) $('message').textContent = 'Opinions and notes are unavailable right now.';
}
$('surprise').onclick = () => {
  const pool = plans.filter((p) => p.status === 'idea' && (filter === 'all' || p.type === filter));
  if (pool.length) makeNext(pool[Math.floor(Math.random() * pool.length)].id);
};

$('add').onsubmit = async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  if (!data.title.trim()) return;
  await addPlan({ title: data.title.trim(), type: data.type, idea: data.idea.trim() });
  form.reset();
  $('add-dialog').close();
  await refresh();
};

$('open-add').onclick = () => $('add-dialog').showModal();
$('close-add').onclick = () => $('add-dialog').close();

$('note-form').onsubmit = async (event) => {
  event.preventDefault();
  const form = event.target;
  const body = form.elements.body.value.trim();
  if (!body) return;
  await addNote(body);
  form.reset();
  await refresh();
};

$('copy-notes').onclick = async () => {
  await navigator.clipboard.writeText(notes.map((n) => `- ${n.body}`).join('\n'));
  $('copy-notes').textContent = 'Copied';
};

$('login').onsubmit = async (event) => {
  event.preventDefault();
  const form = event.target;
  await signIn(form.name.value, form.code.value);
  form.reset();
  await refresh();
};

$('signout').onclick = () => { signOut(); location.reload(); };

addEventListener('unhandledrejection', (event) => fail(event.reason));
// Pick up the other person's changes when coming back to the page.
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('app').hidden) refresh(); });

refresh().catch(fail);
