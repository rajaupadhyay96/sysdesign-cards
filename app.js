// Leitner boxes: "Got it" moves a card up one box, "Again" sends it back to box 0.
const DAYS = [0, 1, 3, 7, 16, 35];
const KEY = 'sd-progress';
const $ = id => document.getElementById(id);
const cards = window.CARDS || [];
const progress = JSON.parse(localStorage.getItem(KEY) || '{}');
const id = c => c.slug + '|' + c.q;
let queue = [];

const isDue = c => !progress[id(c)] || progress[id(c)].due <= Date.now();

function build() {
  const s = $('section').value, f = $('filter').value;
  queue = cards.filter(c => (!s || c.section === s) &&
    (f === 'due' ? isDue(c) : f === 'core' ? c.core : f === 'high' ? c.priority === 'High' : true));
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  show();
}

function show() {
  const c = queue[0];
  const learned = cards.filter(c => (progress[id(c)]?.box || 0) >= 3).length;
  $('status').textContent = `${queue.length} left · ${learned}/${cards.length} learned`;
  $('meta').textContent = c ? `${c.section} · ${c.title}${c.core ? ' · must-know' : ''}` : '';
  $('q').textContent = c ? c.q : cards.length ? 'Nothing left here. Pick another section or filter.' : 'No cards yet.';
  $('a').textContent = c ? c.a : '';
  $('a').hidden = true;
  $('hint').hidden = !c;
  $('link').hidden = !c;
  if (c) $('link').href = 'https://algomaster.io/learn/system-design/' + c.slug;
  $('again').disabled = $('good').disabled = true;
  $('card').scrollTop = 0;
}

function reveal() {
  if (!queue.length) return;
  $('a').hidden = false;
  $('hint').hidden = true;
  $('again').disabled = $('good').disabled = false;
}

function grade(ok) {
  if ($('a').hidden || !queue.length) return;
  const c = queue.shift();
  const box = ok ? Math.min((progress[id(c)]?.box || 0) + 1, DAYS.length - 1) : 0;
  progress[id(c)] = { box, due: Date.now() + DAYS[box] * 864e5 };
  localStorage.setItem(KEY, JSON.stringify(progress));
  if (!ok) queue.splice(Math.min(5, queue.length), 0, c);
  show();
}

for (const s of ['', ...new Set(cards.map(c => c.section))]) $('section').add(new Option(s || 'All sections', s));
$('section').onchange = $('filter').onchange = build;
$('card').onclick = reveal;
$('again').onclick = () => grade(false);
$('good').onclick = () => grade(true);
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'SELECT') return;
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); reveal(); }
  if (e.key === '1') grade(false);
  if (e.key === '2') grade(true);
});
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
build();
