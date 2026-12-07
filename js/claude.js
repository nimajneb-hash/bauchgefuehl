// Einträge, die Claude im Chat vorbereitet hat, in die App übernehmen.
// Claude liefert einen JSON-Block zum Kopieren:
// {"bauchgefuehl":1,
//  "meals":[{"zeit":"2026-12-05T13:00","text":"Burger mit Mayo","dazu":[{"name":"Ei","cats":["EI"]}]}],
//  "beschwerden":[{"zeit":"2026-12-05T15:30","grad":3,"arten":["Juckreiz"],"gekratzt":true,"notiz":""}]}
// Bei Juckreiz optional: "gekratzt" (true/false), "heilung" (true = heilende Kratzstelle,
// false = neue Stelle; weglassen = die App entscheidet über die Heilungsphase).
// "zeit" ist Ortszeit ohne Zeitzone. "dazu" sind versteckte Zutaten, die der
// Parser im Text nicht findet. Gleicher Block zweimal eingefügt = keine Dubletten.
import { CATEGORIES } from './foods.js';

function hash(s) {
  let h = 5381;
  for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
}

function parseTime(z) {
  if (typeof z !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(z.trim())) return NaN;
  return new Date(z.trim().slice(0, 16)).getTime(); // ohne Zone = Ortszeit
}

export function parseClaudeBlock(raw, symTypes = []) {
  const str = String(raw || '');
  const s = str.indexOf('{');
  const e = str.lastIndexOf('}');
  if (s < 0 || e < s) throw new Error('Kein Block von Claude gefunden.');
  let data;
  try { data = JSON.parse(str.slice(s, e + 1).replace(/[“”„]/g, '"')); }
  catch { throw new Error('Der Block ist unvollständig. Bitte komplett kopieren.'); }
  if (!data || data.bauchgefuehl !== 1) throw new Error('Das ist kein Bauchgefühl-Block.');

  const meals = [];
  const symptoms = [];
  const errors = [];
  const now = Date.now();
  (Array.isArray(data.meals) ? data.meals : []).forEach((m, i) => {
    const time = parseTime(m?.zeit);
    const text = String(m?.text || '').trim();
    if (!text || Number.isNaN(time)) { errors.push(`Mahlzeit ${i + 1}: Zeit oder Text fehlt`); return; }
    const added = (Array.isArray(m.dazu) ? m.dazu : [])
      .map((a) => ({ name: String(a?.name || '').trim(), cats: (Array.isArray(a?.cats) ? a.cats : []).filter((c) => CATEGORIES[c]) }))
      .filter((a) => a.name);
    meals.push({ id: 'c' + hash(`m|${time}|${text}`), time, text, added, removed: [], photo: null, created: now, source: 'claude' });
  });
  (Array.isArray(data.beschwerden) ? data.beschwerden : []).forEach((b, i) => {
    const time = parseTime(b?.zeit);
    const severity = Number(b?.grad);
    if (Number.isNaN(time) || !Number.isInteger(severity) || severity < 0 || severity > 5) {
      errors.push(`Beschwerde ${i + 1}: Zeit oder Grad (0–5) fehlt`); return;
    }
    const types = (Array.isArray(b.arten) ? b.arten : []).filter((t) => symTypes.includes(t));
    const note = String(b.notiz || '').trim();
    const itch = severity > 0 && types.includes('Juckreiz');
    symptoms.push({ id: 'c' + hash(`s|${time}|${severity}`), time, severity, types, note, created: now, source: 'claude',
      ...(itch && b.gekratzt === true ? { scratched: true } : {}),
      ...(itch && typeof b.heilung === 'boolean' ? { healing: b.heilung } : {}) });
  });
  if (!meals.length && !symptoms.length && !errors.length) throw new Error('Der Block enthält keine Einträge.');
  return { meals, symptoms, errors };
}
