// Notes stay in this browser (localStorage). Export/Import moves them as JSON.
const KEY = "mythos-notes";
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let memory = null;
function loadNotes() {
  if (memory) return memory;
  try { memory = JSON.parse(localStorage.getItem(KEY)) || []; } catch { memory = []; }
  return memory;
}
function saveNotes(list) {
  memory = list;
  try { localStorage.setItem(KEY, JSON.stringify(list)); }
  catch { alert("This browser would not save the note. Use Export to keep a copy."); }
}
const addNote = (person, text) => saveNotes([...loadNotes(), { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), person, text, created: new Date().toISOString() }]);
const deleteNote = id => saveNotes(loadNotes().filter(n => n.id !== id));
function importNotes(json) {
  const incoming = JSON.parse(json);
  if (!Array.isArray(incoming) || !incoming.every(n => n && typeof n.id === "string" && typeof n.text === "string")) throw new Error("not a notes file");
  const have = new Set(loadNotes().map(n => n.id));
  saveNotes([...loadNotes(), ...incoming.filter(n => !have.has(n.id))]);
}
function exportNotes() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(loadNotes(), null, 2)], { type: "application/json" }));
  a.download = "mythos-notes.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
