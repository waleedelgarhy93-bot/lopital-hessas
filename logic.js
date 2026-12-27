/* لوبيتال حصص للآيفون: نفس حساب تطبيق الأندرويد (Logic.kt / Share.kt) */
(function (root) {
'use strict';
const pako = root.pako || (typeof require === 'function' ? require('./lib/pako.js') : null);
const DONE = 1, CANCELLED = 2, POSTPONED = 3, ASK_DAYS = 21;
const DAYS = { 1: 'الاثنين', 2: 'الثلاثاء', 3: 'الأربعاء', 4: 'الخميس', 5: 'الجمعة', 6: 'السبت', 7: 'الأحد' };
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const p2 = n => String(n).padStart(2, '0');

/* ---------- dates: always ISO text, so the phone's time zone never moves a day ---------- */
const D = {
  utc: iso => new Date(iso + 'T00:00:00Z'),
  add(iso, n) { const d = D.utc(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); },
  dow: iso => D.utc(iso).getUTCDay() || 7,
  valid: iso => typeof iso === 'string' && /^\d{4}-\d\d-\d\d$/.test(iso) && !isNaN(D.utc(iso)) && D.utc(iso).toISOString().slice(0, 10) === iso,
  now(d = new Date()) { return { date: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, minute: d.getHours() * 60 + d.getMinutes() }; },
  addMonth(m, n) { const [y, mo] = m.split('-').map(Number); const t = y * 12 + mo - 1 + n; return `${Math.floor(t / 12)}-${p2(t % 12 + 1)}`; },
  validMonth: m => typeof m === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(m)
};

const Fmt = {
  WEEK: [6, 7, 1, 2, 3, 4, 5],
  day: n => DAYS[n] || '?',
  month(m) { const [y, mo] = m.split('-').map(Number); return `${MONTHS[mo - 1]} ${y}`; },
  date(iso) { const [, m, d] = iso.split('-').map(Number); return `${d}/${m}`; },
  dayDate: iso => `${DAYS[D.dow(iso)]} ${Fmt.date(iso)}`,
  time(min) { const m = ((min % 1440) + 1440) % 1440, h = Math.floor(m / 60); return `${h % 12 || 12}:${p2(m % 60)} ${h < 12 ? 'ص' : 'م'}`; },
  minutes(n) {
    if (n >= 60 && n % 60 === 0) return n === 60 ? 'ساعة' : n === 120 ? 'ساعتين' : `${n / 60} ساعات`;
    if (n > 60) return `${Math.floor(n / 60)} س و ${n % 60} د`;
    return n === 30 ? 'نص ساعة' : `${n} دقيقة`;
  },
  num: v => Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  symbol: c => c === 'EGP' ? 'ج.م' : 'ر.ق',
  currency: c => c === 'EGP' ? 'جنيه مصري' : 'ريال قطري',
  money: (v, c) => `${Fmt.num(v)} ${Fmt.symbol(c)}`,
  reminder: r => r.type === 1 ? `يوم الحصة الساعة ${Fmt.time(r.value)}` : `قبلها بـ ${Fmt.minutes(r.value)}`,
  lessons: n => n === 0 ? 'ولا حصة' : n === 1 ? 'حصة واحدة' : n === 2 ? 'حصتين' : n <= 10 ? `${n} حصص` : `${n} حصة`,
  status: s => s === DONE ? 'اتعملت' : s === CANCELLED ? 'اتلغت' : s === POSTPONED ? 'اتأجلت' : '؟'
};

/* ---------- data (same JSON as the Android backup) ---------- */
const empty = () => ({ mode: '', currency: 'QAR', myName: '', people: [], slots: [], lessons: [], payments: [], nextId: 1 });
const S = v => v == null ? '' : String(v), N = (v, d = 0) => Number.isFinite(+v) && v !== null && v !== '' ? +v : d;
/** Reads a backup (ours or Android's). Null when it is not one. */
function clean(o) {
  if (!o || typeof o !== 'object' || (o.mode !== 'teacher' && o.mode !== 'parent')) return null;
  const arr = a => Array.isArray(a) ? a.filter(x => x && typeof x === 'object') : [];
  const d = {
    mode: o.mode, currency: o.currency === 'EGP' ? 'EGP' : 'QAR', myName: S(o.myName),
    people: arr(o.people).map(p => ({ id: N(p.id), name: S(p.name), price: N(p.price), phone: S(p.phone), note: S(p.note), currency: p.currency === 'EGP' || p.currency === 'QAR' ? p.currency : '', monthly: p.monthly === true })),
    slots: arr(o.slots).map(s => ({
      id: N(s.id), personId: N(s.personId), subject: S(s.subject), day: Math.min(7, Math.max(1, N(s.day, 6))), minute: N(s.minute, 1020), duration: N(s.duration, 60),
      reminders: Array.isArray(s.reminders) ? s.reminders.map(r => ({ type: N(r.type), value: N(r.value, 30) })) : [{ type: 0, value: 30 }], active: s.active !== false, since: S(s.since)
    })),
    lessons: arr(o.lessons).filter(l => D.valid(l.date)).map(l => ({
      id: N(l.id), personId: N(l.personId), slotId: N(l.slotId), subject: S(l.subject), date: l.date, minute: N(l.minute), duration: N(l.duration, 60),
      status: N(l.status, 1), price: N(l.price), note: S(l.note), monthly: l.monthly === true
    })),
    payments: arr(o.payments).map(p => ({ id: N(p.id), personId: N(p.personId), month: S(p.month), amount: N(p.amount), date: S(p.date), note: S(p.note) })),
    nextId: N(o.nextId, 1)
  };
  for (const l of [d.people, d.slots, d.lessons, d.payments]) for (const x of l) if (x.id >= d.nextId) d.nextId = x.id + 1;
  return d;
}

const person = (d, id) => d.people.find(p => p.id === id);
const slot = (d, id) => d.slots.find(s => s.id === id);
const byTime = (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.minute - b.minute;
const recorded = (d, slotId, date) => d.lessons.find(l => l.slotId === slotId && l.date === date);

function nextDate(day, from) { return D.add(from, (day - D.dow(from) + 7) % 7); }

function occurrences(d, from, to) {
  const out = [];
  for (const s of d.slots) {
    if (!s.active || !person(d, s.personId)) continue;
    for (let day = nextDate(s.day, from); day <= to; day = D.add(day, 7))
      if (!D.valid(s.since) || day >= s.since) out.push({ slot: s, date: day, minute: s.minute });
  }
  return out.sort(byTime);
}
const started = (o, now) => o.date < now.date || (o.date === now.date && o.minute <= now.minute);
const pending = (d, now) => occurrences(d, D.add(now.date, -ASK_DAYS), now.date).filter(o => started(o, now) && !recorded(d, o.slot.id, o.date));
const upcoming = (d, now, days = 7) => occurrences(d, now.date, D.add(now.date, days)).filter(o => !started(o, now) && !recorded(d, o.slot.id, o.date));

/* ---------- changes: every function returns a new copy ---------- */
function save(d, key, x) {
  return x.id ? { ...d, [key]: d[key].map(o => o.id === x.id ? x : o) } : { ...d, [key]: [...d[key], { ...x, id: d.nextId }], nextId: d.nextId + 1 };
}
/** The person's own currency; older data has none and uses the app's. */
const currency = (d, p) => (p && p.currency) || d.currency;
const today = () => D.now().date;
/** How a lesson on this date is charged: by itself, or inside the month's fixed price. A past month stays the way it was. */
function terms(d, p, date, now = today()) {
  if (!p) return { monthly: false, price: 0 };
  const m = date.slice(0, 7), past = m < now.slice(0, 7), mine = d.lessons.filter(l => l.personId === p.id && inMonth(l.date, m));
  const fixed = mine.find(l => l.monthly), single = mine.find(l => !l.monthly && l.slotId);
  if (fixed && (p.monthly || past)) return { monthly: true, price: fixed.price };
  if (p.monthly && past && single) return { monthly: false, price: single.price };
  return { monthly: !!p.monthly, price: p.price };
}
/** Changing the way of charging (or the month's price) counts from this month; older months stay as they were. */
function savePerson(d, p, now = today()) {
  const old = p.id ? person(d, p.id) : null, n = save(d, 'people', p);
  if (!old || (!!old.monthly === !!p.monthly && (!p.monthly || old.price === p.price))) return n;
  const m = now.slice(0, 7);
  return { ...n, lessons: n.lessons.map(l => l.personId === p.id && l.date.slice(0, 7) >= m && !!l.monthly === !!old.monthly ? { ...l, monthly: !!p.monthly, price: p.price } : l) };
}
/** All lessons inside a month's fixed price carry the same price. */
function saveLesson(d, l) {
  const n = save(d, 'lessons', l); if (!l.monthly) return n;
  return { ...n, lessons: n.lessons.map(x => x.monthly && x.personId === l.personId && inMonth(x.date, l.date.slice(0, 7)) ? { ...x, price: l.price } : x) };
}
const drop = (d, key, id) => ({ ...d, [key]: d[key].filter(o => o.id !== id) });
function answer(d, slotId, date, status, now = today()) {
  const s = slot(d, slotId); if (!s) return d;
  const old = recorded(d, slotId, date), t = old || terms(d, person(d, s.personId), date, now);
  return save(d, 'lessons', {
    id: old ? old.id : 0, personId: s.personId, slotId, subject: s.subject, date, minute: s.minute, duration: s.duration, status,
    price: t.price, monthly: !!t.monthly, note: old ? old.note : ''
  });
}
const deletePerson = (d, id) => ({
  ...d, people: d.people.filter(p => p.id !== id), slots: d.slots.filter(s => s.personId !== id),
  lessons: d.lessons.filter(l => l.personId !== id), payments: d.payments.filter(p => p.personId !== id)
});

/* ---------- money ---------- */
const inMonth = (iso, m) => iso.startsWith(m);
const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
/** fee = the month's fixed price (0 when charged by the lesson). This month it is due from its start; a past month only if a lesson happened. */
function summary(d, p, m, now = today()) {
  const mine = d.lessons.filter(l => l.personId === p.id && inMonth(l.date, m)).sort(byTime);
  const done = mine.filter(l => l.status === DONE), other = mine.filter(l => l.status !== DONE);
  const payments = d.payments.filter(x => x.personId === p.id && x.month === m).sort((a, b) => a.date < b.date ? -1 : 1);
  const fixed = done.find(l => l.monthly), any = fixed || mine.find(l => l.monthly);
  const due = p.monthly && m === now.slice(0, 7) && d.slots.some(s => s.active && s.personId === p.id);
  const fee = fixed ? fixed.price : due ? (any ? any.price : p.price) : 0;
  const total = fee + sum(done.filter(l => !l.monthly), l => l.price), paid = sum(payments, x => x.amount);
  return { person: p, currency: currency(d, p), fee, done, other, total, paid, payments, remaining: total - paid };
}
const subjects = (d, id) => [...new Set([...d.slots, ...d.lessons].filter(x => x.personId === id).map(x => x.subject.trim()).filter(Boolean))];
function parseMoney(s) {
  const t = String(s).trim().replace(/[,٫]/g, '.').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660);
  return /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? parseFloat(t) : null;
}

/* ---------- WhatsApp message and comparison code: LHS1, the same as Android ---------- */
const PREFIX = 'LHS1:';
const toB64 = u8 => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pack = o => toB64(pako.deflate(new TextEncoder().encode(JSON.stringify(o)), { level: 9 }));
const unpack = s => JSON.parse(new TextDecoder().decode(pako.inflate(fromB64(s))));

const shareData = (d, s, m) => ({ t: d.mode, f: d.myName, n: s.person.name, m, c: s.currency, p: s.fee ? 0 : s.person.price, mp: s.fee, tt: s.total, pd: s.paid, l: s.done.map(l => [l.date, String(l.minute), l.subject]) });
const encode = sm => PREFIX + pack(sm);
function decode(text) {
  const i = text.indexOf(PREFIX); if (i < 0) return null;
  try {
    const o = unpack(/^[A-Za-z0-9_-]*/.exec(text.slice(i + PREFIX.length))[0]);
    if (!o || !D.validMonth(o.m)) return null;
    return { t: S(o.t), f: S(o.f), n: S(o.n), m: o.m, c: S(o.c), p: N(o.p), mp: N(o.mp), tt: N(o.tt), pd: N(o.pd), l: Array.isArray(o.l) ? o.l.filter(Array.isArray) : [] };
  } catch (e) { return null; }
}
const sharedLessons = sm => sm.l.filter(r => D.valid(r[0])).map(r => ({ date: r[0], minute: parseInt(r[1], 10) || 0, subject: S(r[2]) })).sort(byTime);
function compare(theirs, mine) {
  const left = mine.filter(l => l.status === DONE), matched = [], onlyTheirs = [];
  for (const t of theirs) {
    let best = -1;
    left.forEach((l, i) => { if (l.date === t.date && (best < 0 || Math.abs(l.minute - t.minute) < Math.abs(left[best].minute - t.minute))) best = i; });
    if (best < 0) onlyTheirs.push(t); else matched.push([t, left.splice(best, 1)[0]]);
  }
  return { matched, onlyTheirs, onlyMine: left.sort(byTime) };
}
/** A lesson the other side has; joined to the weekly slot when one fits, so it is not asked again. */
function addMissing(d, personId, t, now = today()) {
  const s = d.slots.find(x => x.personId === personId && x.day === D.dow(t.date) && Math.abs(x.minute - t.minute) <= 90 && !recorded(d, x.id, t.date));
  if (s) return answer(d, s.id, t.date, DONE, now);
  const c = terms(d, person(d, personId), t.date, now);
  return save(d, 'lessons', { id: 0, personId, slotId: 0, subject: t.subject, date: t.date, minute: t.minute, duration: 60, status: DONE, price: c.price, monthly: c.monthly, note: 'من رسالة المقارنة' });
}
function report(d, s, m) {
  const c = s.currency, single = s.done.filter(l => !l.monthly), o = [`📘 ملخص حصص شهر ${Fmt.month(m)}`];
  if (d.mode === 'teacher') { if (d.myName) o.push(`المدرس: ${d.myName}`); o.push(`الطالب: ${s.person.name}`); }
  else { o.push(`المدرس: ${s.person.name}`); if (d.myName) o.push(`من: ${d.myName}`); }
  o.push('', `✅ الحصص اللي اتعملت: ${s.done.length}`);
  s.done.forEach((l, i) => o.push(`${i + 1}) ${Fmt.dayDate(l.date)} ${Fmt.time(l.minute)}${l.subject.trim() ? ' — ' + l.subject : ''}`));
  const list = st => s.other.filter(l => l.status === st).map(l => Fmt.date(l.date)).join('، ');
  if (list(CANCELLED)) o.push('❌ اتلغت: ' + list(CANCELLED));
  if (list(POSTPONED)) o.push('⏳ اتأجلت: ' + list(POSTPONED));
  o.push('');
  if (s.fee) o.push(`سعر الشهر: ${Fmt.money(s.fee, c)}`);
  if (s.fee && single.length) o.push(`حصص زيادة بحساب لوحدها (${single.length}): ${Fmt.money(sum(single, l => l.price), c)}`);
  else if (new Set(single.map(l => l.price)).size === 1) o.push(`سعر الحصة: ${Fmt.money(single[0].price, c)}`);
  o.push(`💰 الإجمالي: ${Fmt.money(s.total, c)}`, `المدفوع: ${Fmt.money(s.paid, c)}`, `الباقي: ${Fmt.money(s.remaining, c)}`, '', 'كود المقارنة (لتطبيق لوبيتال حصص):', encode(shareData(d, s, m)));
  return o.join('\n');
}
/** Number for WhatsApp; local Egyptian and Qatari numbers get their country code. */
function waPhone(s) {
  let n = String(s).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/\D/g, '').replace(/^00/, '');
  if (/^01\d{9}$/.test(n)) n = '2' + n; else if (/^\d{8}$/.test(n)) n = '974' + n;
  return n.length >= 10 ? n : '';
}

/* ---------- iPhone calendar ---------- */
/** One weekly event per active lesson. A changed lesson gets a new uid (iPhone does not update old events). */
function calEvents(d, today) {
  return d.slots.filter(s => s.active && person(d, s.personId)).map(s => {
    const e = {
      t: [s.subject.trim() || 'حصة', person(d, s.personId).name].join(' — '), s: nextDate(s.day, D.valid(s.since) && s.since > today ? s.since : today), m: s.minute, u: s.duration,
      // minutes before the start; a clock time after the start makes no sense and is left out
      a: [...new Set(s.reminders.map(r => r.type === 1 ? s.minute - r.value : r.value).filter(x => x >= 0))].sort((a, b) => b - a)
    };
    let h = 5381; for (const ch of JSON.stringify([e.t, s.day, e.m, e.u, e.a])) h = (h * 33 ^ ch.charCodeAt(0)) >>> 0;
    return { ...e, i: `${s.id}-${h.toString(36)}` };
  });
}
function ics(events, stamp = new Date()) {
  const esc = t => String(t).replace(/[\r\n]+/g, ' ').replace(/([\\;,])/g, '\\$1');
  const at = (iso, m) => { const day = D.add(iso, Math.floor(m / 1440)); m %= 1440; return `${day.replace(/-/g, '')}T${p2(Math.floor(m / 60))}${p2(m % 60)}00`; };
  const o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lopital Hessas//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const e of events) {
    o.push('BEGIN:VEVENT', `UID:hessas-${e.i}@lopital`, `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${at(e.s, e.m)}`, `DTEND:${at(e.s, e.m + e.u)}`, 'RRULE:FREQ=WEEKLY', `SUMMARY:${esc(e.t)}`);
    for (const a of e.a) o.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.t)}`, `TRIGGER:-PT${a}M`, 'END:VALARM');
    o.push('END:VEVENT');
  }
  o.push('END:VCALENDAR');
  // lines are at most 75 bytes, never cut inside a letter
  const enc = new TextEncoder();
  return o.map(line => { let out = '', n = 0; for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += '\r\n '; n = 1; } out += ch; n += b; } return out; }).join('\r\n') + '\r\n';
}

const L = {
  DONE, CANCELLED, POSTPONED, D, Fmt, empty, clean, person, slot, recorded, byTime, occurrences, started, pending, upcoming, save, savePerson, saveLesson, terms, currency, drop, answer, deletePerson, inMonth, sum, summary,
  subjects, parseMoney, pack, unpack, shareData, encode, decode, sharedLessons, compare, addMissing, report, waPhone, calEvents, ics
};
if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.L = L;
})(typeof self !== 'undefined' ? self : globalThis);
