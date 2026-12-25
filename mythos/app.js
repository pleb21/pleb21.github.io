const byId = Object.fromEntries(PEOPLE.map(p => [p.id, p]));
const kids = id => PEOPLE.filter(p => p.parents.includes(id));
const $ = s => document.querySelector(s);
const chip = (id, label) => `<a class="chip${byId[id].unsure ? " unsure" : ""}" href="#${id}">${label || byId[id].name}</a>`;
const row = (title, html) => html ? `<section><h3>${title}</h3><div class="row">${html}</div></section>` : "";

// Shortest chain back to Chaos or Gaia, through birth and story links.
function trail(id) {
  const prev = { [id]: null }, queue = [id];
  while (queue.length) {
    const x = queue.shift();
    if (x === "chaos" || x === "gaia") {
      const path = [];
      for (let n = x; n; n = prev[n]) path.push(n);
      return path;
    }
    const next = [...byId[x].parents.map(p => [p, false]),
      ...LINKS.filter(l => l[0] === x || l[1] === x).map(l => [l[0] === x ? l[1] : l[0], true])];
    // births first, so blood wins over story at equal length
    for (const [n] of next) if (!(n in prev)) { prev[n] = x; queue.push(n); }
  }
  return [];
}
const isBirth = (a, b) => byId[a].parents.includes(b) || byId[b].parents.includes(a);

const eventHtml = e => `<div class="event"><h4>${e.title}</h4><p>${e.text}</p>${e.unsure ? `<p class="flag">Uncertain: ${e.unsure}</p>` : ""}<div class="row">${e.who.map(i => chip(i)).join("")}</div></div>`;
const noteHtml = n => `<div class="note"><p>${esc(n.text)}</p><small>${esc(String(n.created || "").slice(0, 10))}${byId[n.person] ? " · " + chip(n.person) : ""}</small> <button data-del="${esc(n.id)}">Delete</button></div>`;
const noteForm = person => `<form data-person="${person}"><textarea name="text" rows="3" required placeholder="Write a note" aria-label="New note"></textarea><button>Save note</button></form>`;

const wordList = id => `<dl>${WORDS[id].map(([w, m]) => `<dt>${w}</dt><dd>${m}</dd>`).join("")}</dl>`;
// Gist: the first event mainly about this person, else their one-line description.
const gist = id => EVENTS.find(e => e.who[0] === id || e.title.includes(byId[id].name))?.text || byId[id].note;

function show() {
  const route = location.hash.slice(1);
  if (route === "events") return page("Events", EVENTS.map(eventHtml).join(""));
  if (route === "words") return page("Words that survive", Object.keys(WORDS).map(id => `<div class="event"><h4>${chip(id)}</h4><p>${gist(id)}</p>${wordList(id)}</div>`).join(""));
  if (route === "notes") return page("My notes", `<p>Kept only in this browser. Export now and then as a backup.</p>
    <p><button id="export">Export JSON</button> <label>Import JSON <input type="file" id="import" accept=".json"></label></p>
    ${noteForm("")}${[...loadNotes()].reverse().map(noteHtml).join("")}`);
  const p = byId[location.hash.slice(1)] || byId.chaos;
  const path = trail(p.id);
  const crumbs = path.map((id, i) => chip(id) + (i < path.length - 1 ? `<span class="join ${isBirth(id, path[i + 1]) ? "" : "story"}"></span>` : "")).join("");
  // children grouped by the other parent
  const families = {};
  for (const c of kids(p.id)) (families[c.parents.filter(x => x !== p.id).join()] ||= []).push(c.id);
  const children = Object.entries(families).map(([other, ids]) =>
    `<div class="family"><small>${other ? "with " + other.split(",").map(o => chip(o)).join("") : "no second parent listed"}</small><div class="row">${ids.map(i => chip(i)).join("")}</div></div>`).join("");
  const siblings = PEOPLE.filter(s => s.id !== p.id && s.parents.some(x => p.parents.includes(x))).map(s => chip(s.id)).join("");
  const story = LINKS.filter(l => l[0] === p.id || l[1] === p.id)
    .map(([a, b, label]) => `<li>${chip(a)} <em>${label}</em> ${chip(b)}</li>`).join("");
  $("#focus").innerHTML = `
    <div class="trail">${crumbs}</div>
    ${row("Parents", p.parents.map(i => chip(i)).join(""))}
    <article><h2>${p.name}</h2><p>${p.note}</p>${p.unsure ? `<p class="flag">Uncertain: ${p.unsure}</p>` : ""}</article>
    ${row("Siblings and half-siblings", siblings)}
    ${children ? `<section><h3>Children</h3>${children}</section>` : ""}
    ${WORDS[p.id] ? `<section><h3>Words that survive</h3>${wordList(p.id)}</section>` : ""}
    ${story ? `<section><h3>Story links</h3><ul>${story}</ul></section>` : ""}
    ${EVENTS.some(e => e.who.includes(p.id)) ? `<section><h3>Events</h3>${EVENTS.filter(e => e.who.includes(p.id)).map(eventHtml).join("")}</section>` : ""}
    <section><h3>My notes</h3>${loadNotes().filter(n => n.person === p.id).map(noteHtml).join("")}${noteForm(p.id)}</section>`;
  document.querySelectorAll("#outline a").forEach(a => a.classList.toggle("here", a.hash === "#" + p.id));
  const here = $("#outline a.here");
  if (here) here.closest("details").open = true;
  document.title = p.name + " · Mythos Family Map";
}

function page(title, html) {
  $("#focus").innerHTML = `<h2>${title}</h2>${html}`;
  document.querySelectorAll("#outline a").forEach(a => a.classList.remove("here"));
  document.title = title + " · Mythos Family Map";
}

$("#focus").addEventListener("submit", e => {
  e.preventDefault();
  const text = e.target.elements.text.value.trim();
  if (text) { addNote(e.target.dataset.person, text); show(); }
});
$("#focus").addEventListener("click", e => {
  if (e.target.id === "export") exportNotes();
  if (e.target.dataset.del && confirm("Delete this note?")) { deleteNote(e.target.dataset.del); show(); }
});
$("#focus").addEventListener("change", async e => {
  if (e.target.id !== "import" || !e.target.files[0]) return;
  try { importNotes(await e.target.files[0].text()); show(); }
  catch { alert("That file is not a Mythos notes export."); }
});

$("#outline").innerHTML = GROUPS.map((g, i) =>
  `<details${i === 0 ? " open" : ""}><summary>${g}</summary>${PEOPLE.filter(p => p.group === i).map(p => chip(p.id)).join("")}</details>`).join("");
$("#names").innerHTML = PEOPLE.map(p => `<option value="${p.name}">`).join("");

function find(exact) {
  const q = $("#search").value.trim().toLowerCase();
  if (!q) return;
  const hit = PEOPLE.find(p => p.name.toLowerCase() === q) || (!exact && PEOPLE.find(p => p.name.toLowerCase().includes(q)));
  if (hit) { location.hash = hit.id; $("#search").value = ""; $("#search").blur(); }
}
$("#search").addEventListener("change", () => find(true));
$("#search").addEventListener("keydown", e => { if (e.key === "Enter") find(false); });
document.addEventListener("keydown", e => {
  if (e.key === "/" && document.activeElement !== $("#search")) { e.preventDefault(); $("#search").focus(); }
});
addEventListener("hashchange", show);
show();
