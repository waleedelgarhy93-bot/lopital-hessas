const L = require('../logic.js'), A = require('assert'), test = require('node:test');
const { D, Fmt } = L;
function data() {
  let d = { ...L.empty(), mode: 'teacher' };
  d = L.save(d, 'people', { id: 0, name: 'أحمد', price: 150, phone: '', note: '', currency: '', monthly: false });
  return L.save(d, 'slots', { id: 0, personId: d.people[0].id, subject: 'فيزياء', day: 2, minute: 1020, duration: 60, reminders: [{ type: 0, value: 30 }, { type: 1, value: 480 }, { type: 0, value: 600 }], active: true, since: '2026-12-01' });
}
const now = { date: '2026-12-16', minute: 720 };
const all = d => L.pending(d, now).reduce((x, o) => L.answer(x, o.slot.id, o.date, 1), d);
test('pending and answer (same as Android LogicTest)', () => {
  let d = data(); const p = L.pending(d, now);
  A.deepEqual(p.map(o => o.date), ['2026-12-01', '2026-12-08', '2026-12-15']);
  [1, 2, 1].forEach((s, i) => d = L.answer(d, p[i].slot.id, p[i].date, s));
  A.equal(L.pending(d, now).length, 0);
  const s = L.summary(d, d.people[0], '2026-12'); A.equal(s.done.length, 2); A.equal(s.total, 300);
  d = L.answer(d, p[1].slot.id, p[1].date, 1); A.equal(d.lessons.length, 3);
});
test('price change keeps old lessons', () => {
  let d = all(data()); d = L.save(d, 'people', { ...d.people[0], price: 200 });
  d = L.save(d, 'payments', { id: 0, personId: d.people[0].id, month: '2026-12', amount: 100, date: '2026-12-10', note: '' });
  const s = L.summary(d, d.people[0], '2026-12'); A.equal(s.total, 450); A.equal(s.remaining, 350);
  A.equal(new Set([...d.people, ...d.slots, ...d.lessons, ...d.payments].map(x => x.id)).size, 6);
});
test('share round trip and compare', () => {
  const d = all(data()), s = L.summary(d, d.people[0], '2026-12'), b = L.decode('قبلها\n' + L.report(d, s, '2026-12') + '\nبعدها');
  A.equal(b.n, 'أحمد'); const t = L.sharedLessons(b); A.equal(t.length, 3);
  const c = L.compare(t.slice(1), d.lessons); A.deepEqual([c.matched.length, c.onlyMine.length, c.onlyTheirs.length], [2, 1, 0]);
  A.equal(L.decode('LHS1:xx'), null); A.equal(L.decode('hello'), null);
  let e = data(); e = t.reduce((x, l) => L.addMissing(x, e.people[0].id, l), e); A.equal(L.pending(e, now).length, 0); A.equal(e.lessons.length, 3);
});
const T = '2026-12-16', prev = '2026-11-20';
test('monthly: one price for the month, from its start', () => {
  let d = data(); const pid = d.people[0].id, S = (x, m = '2026-12', t = T) => L.summary(x, L.person(x, pid), m, t);
  d = L.savePerson(d, { ...d.people[0], monthly: true, price: 400, currency: 'EGP' }, T);
  A.equal(S(d).total, 400); A.equal(S(d).currency, 'EGP'); A.equal(S(d, '2027-01').total, 0); A.equal(S(d, '2026-12', '2027-01-05').total, 0);
  d = L.pending(d, now).reduce((x, o) => L.answer(x, o.slot.id, o.date, 1, T), d);
  A.equal(d.lessons.length, 3); A.equal(S(d).total, 400); A.equal(S(d, '2026-12', '2027-01-05').total, 400);
  d = L.saveLesson(d, { id: 0, personId: pid, slotId: 0, subject: '', date: '2026-12-10', minute: 600, duration: 60, status: 1, price: 100, monthly: false, note: '' });
  A.equal(S(d).total, 500); const r = L.report(d, S(d), '2026-12'); A.match(r, /سعر الشهر: 400 ج\.م/); A.match(r, /لوحدها \(1\): 100 ج\.م/); A.match(r, /الإجمالي: 500 ج\.م/);
  const b = L.decode(r); A.deepEqual([b.c, b.p, b.mp, b.tt], ['EGP', 0, 400, 500]);
  // new price: this month changes, and next year this month does not
  let e = L.savePerson(d, { ...d.people[0], price: 450 }, T); A.equal(S(e).total, 550);
  e = L.savePerson(e, { ...e.people[0], price: 600 }, '2027-01-05'); A.equal(S(e, '2026-12', '2027-01-05').total, 550); A.equal(S(e, '2027-01', '2027-01-05').total, 600);
  // price of one month only
  e = L.saveLesson(d, { ...d.lessons[0], price: 350 }); A.equal(S(e).total, 450); A.equal(L.terms(e, e.people[0], '2026-12-29', T).price, 350);
});
test('switching the way of charging leaves past months', () => {
  let d = data(); const pid = d.people[0].id, sid = d.slots[0].id, S = (x, m) => L.summary(x, L.person(x, pid), m, T).total;
  d = L.answer(d, sid, '2026-11-17', 1, prev); d = L.answer(d, sid, '2026-12-01', 1, T); d = L.answer(d, sid, '2026-12-08', 1, T);
  A.deepEqual([S(d, '2026-11'), S(d, '2026-12')], [150, 300]);
  d = L.savePerson(d, { ...d.people[0], monthly: true, price: 500 }, T); A.deepEqual([S(d, '2026-11'), S(d, '2026-12')], [150, 500]);
  d = L.answer(d, sid, '2026-11-24', 1, T); A.equal(S(d, '2026-11'), 300);
  d = L.savePerson(d, { ...d.people[0], monthly: false, price: 100 }, T); A.deepEqual([S(d, '2026-11'), S(d, '2026-12')], [300, 200]);
});
test('dates, money, phones', () => {
  A.equal(D.dow('2026-12-27'), 7); A.equal(D.dow('2026-12-26'), 6); A.equal(D.add('2026-12-31', 1), '2027-01-01'); A.equal(D.addMonth('2026-12', 1), '2027-01'); A.equal(D.addMonth('2027-01', -1), '2026-12');
  A.equal(L.parseMoney('١٥٠٫٥'), 150.5); A.equal(L.parseMoney(' 200 '), 200); A.equal(L.parseMoney('abc'), null); A.equal(L.parseMoney('-5'), null);
  A.equal(Fmt.time(0), '12:00 ص'); A.equal(Fmt.time(1020), '5:00 م'); A.equal(Fmt.minutes(90), '1 س و 30 د');
  A.equal(L.waPhone('01012345678'), '201012345678'); A.equal(L.waPhone('55123456'), '97455123456'); A.equal(L.waPhone('+974 5512 3456'), '97455123456'); A.equal(L.waPhone(''), '');
});
test('calendar file', () => {
  const d = data(), e = L.calEvents(d, '2026-12-27'); A.equal(e.length, 1); A.equal(e[0].s, '2026-12-29'); A.deepEqual(e[0].a, [600, 540, 30]);
  const f = L.ics(e); A.match(f, /DTSTART:20261229T170000\r\n/); A.match(f, /DTEND:20261229T180000/); A.match(f, /TRIGGER:-PT30M/); A.match(f, /RRULE:FREQ=WEEKLY/);
  A.ok(f.split('\r\n').every(l => Buffer.byteLength(l) <= 75));
  A.match(L.ics([{ ...e[0], m: 1410, u: 60 }]), /DTEND:20261230T003000/);
  A.notEqual(L.calEvents(L.save(d, 'slots', { ...d.slots[0], minute: 1080 }), '2026-12-27')[0].i, e[0].i);
  A.equal(L.calEvents(d, '2027-01-10')[0].i, e[0].i);
});
test('backup', () => {
  const d = all(data()); A.deepEqual(L.clean(JSON.parse(JSON.stringify(d))), d); A.equal(L.clean({ a: 1 }), null); A.equal(L.clean([]), null);
});
if (process.env.CODES) test('codes with the Android zlib', () => {
  const [fromAndroid, seen] = require('fs').readFileSync(process.env.CODES, 'utf8').trim().split('\n').map(x => x.trim());
  A.equal(L.decode(fromAndroid).n, 'سارة'); A.equal(L.sharedLessons(L.decode(fromAndroid)).length, 2); A.equal(JSON.parse(seen).n, 'أحمد');
});
