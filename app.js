/* لوبيتال حصص للآيفون: الشاشات */
(function () {
'use strict';
const { Fmt, D } = L, KEY = 'hessas.data', CAL = 'hessas.calendar';
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const INSTALLED = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/* ---------------------------------------------------------------- data */
let d = L.empty(), damaged = null;
function load() {
  const t = localStorage.getItem(KEY);
  if (!t) return L.empty();
  try { const o = JSON.parse(t); return L.clean(o) || { ...L.empty(), currency: o.currency === 'EGP' ? 'EGP' : 'QAR', myName: String(o.myName || '') }; }
  catch (e) { damaged = t; return L.empty(); }
}
/** Saves first: what is on the screen is always what is on the phone. */
function update(f) {
  const next = f(d);
  try {
    if (damaged) { localStorage.setItem(KEY + '.damaged', damaged); damaged = null; }
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (e) { toast('ماقدرتش أحفظ. مساحة الموبايل ممكن تكون مليانة.'); return false; }
  d = next; draw(); return true;
}
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

/* ---------------------------------------------------------------- drawing */
let H;
/** Ties a function to the element being written. */
const on = f => { H.push(f); return `data-h="${H.length - 1}"`; };
function paint(el, build) { H = []; el.innerHTML = build(); el.h = H; }
function wire(el) {
  const run = e => {
    const t = e.target.closest('[data-h]'); if (!t || !el.contains(t)) return;
    const field = /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
    if (field !== (e.type !== 'click')) return;
    el.h[+t.dataset.h](t.type === 'checkbox' ? t.checked : t.value, t);
  };
  el.addEventListener('click', run); el.addEventListener('input', run);
}
let tt;
function toast(s) { const t = $('#toast'); t.textContent = s; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 3200); }

const I = {
  home: '<svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14zM7 12h3v3H7zm5 0h3v3h-3z"/></svg>',
  people: '<svg viewBox="0 0 24 24"><path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.500C15 14.200 10.300 13 8 13zm8 0-1 .1c1.200.8 2 2 2 3.400V19h6v-2.500c0-2.300-4.700-3.500-7-3.500z"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M4 5h3v3H4zm5 .5h11v2H9zM4 10.500h3v3H4zm5 .5h11v2H9zM4 16h3v3H4zm5 .5h11v2H9z"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path d="M19.100 12.900a7 7 0 0 0 0-1.800l2-1.600a.5.5 0 0 0 .1-.6l-1.900-3.300a.5.5 0 0 0-.6-.2l-2.400 1a7 7 0 0 0-1.600-1l-.4-2.500a.5.5 0 0 0-.5-.4h-3.800a.5.5 0 0 0-.5.4l-.4 2.500a7 7 0 0 0-1.600 1l-2.400-1a.5.5 0 0 0-.6.2L2.700 8.900a.5.5 0 0 0 .1.6l2 1.600a7 7 0 0 0 0 1.800l-2 1.600a.5.5 0 0 0-.1.6l1.900 3.300c.1.2.4.3.6.2l2.400-1a7 7 0 0 0 1.600 1l.4 2.500c0 .2.2.4.5.4h3.800c.2 0 .5-.2.5-.4l.4-2.500a7 7 0 0 0 1.600-1l2.400 1c.2.1.5 0 .6-.2l1.900-3.300a.5.5 0 0 0-.1-.6zM12 15.600a3.600 3.600 0 1 1 0-7.200 3.600 3.600 0 0 1 0 7.200z"/></svg>',
  school: '<svg viewBox="0 0 24 24"><path d="M5 13.200v4L12 21l7-3.800v-4L12 17zM12 3 1 9l11 6 9-4.900V17h2V9z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 2 7.500 6.500l1.400 1.400L11 5.800V15h2V5.800l2.100 2.100 1.400-1.400zM5 10v11h14V10h-4v2h2v7H7v-7h2v-2z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5c0-1.100.9-2 2-2zm0 2v14h14V5zm6 2h2v4h4v2h-4v4h-2v-4H7v-2h4z"/></svg>'
};
const W = {
  one: () => d.mode === 'teacher' ? 'الطالب' : 'المدرس',
  many: (x = d) => x.mode === 'teacher' ? 'الطلاب' : 'المدرسين',
  add: () => d.mode === 'teacher' ? 'ضيف طالب أو مجموعة' : 'ضيف مدرس'
};
const chip = s => `<span class="chip s${s}">${Fmt.status(s)}</span>`;
const stat = (label, v, bad) => `<div><b class="${bad ? 'err' : ''}">${esc(v)}</b><span>${label}</span></div>`;
const btn = (t, f, c = '') => `<button class="btn ${c}" ${on(f)}>${t}</button>`;
const txt = (t, f, c = '') => `<button class="txt ${c}" ${on(f)}>${t}</button>`;
const field = (label, v, f, attr = '') => `<label class="f">${label}<input value="${esc(v)}" ${attr} ${on(f)}></label>`;
const note = (v, f) => `<label class="f">ملاحظة (اختياري)<input value="${esc(v)}" autocomplete="off" ${on(f)}></label>`;
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const timeF = (label, m, f) => `<label class="f">${label}<input type="time" value="${hhmm(m)}" ${on(v => { const a = /^(\d\d):(\d\d)/.exec(v); if (a) f(+a[1] * 60 + +a[2]); })}></label>`;
const dateF = (label, v, f) => `<label class="f">${label}<input type="date" value="${v}" ${on(x => { if (D.valid(x)) f(x); })}></label>`;
const pick = (id, f) => `<label class="f">${W.one()}<select ${on(v => f(+v))}>${id ? '' : `<option value="0">اختار ${W.one()}</option>`}${d.people.map(p => `<option value="${p.id}" ${p.id === id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>`;
const chips = (items, sel, f) => `<div class="chips">${items.map(([v, t]) => `<button aria-pressed="${v === sel}" ${on(() => f(v))}>${esc(t)}</button>`).join('')}</div>`;
const stepper = (label, v, min, max, step, show, f) => `<div class="row"><span class="grow">${label}</span><button class="icon f" aria-label="أقل" ${v <= min ? 'disabled' : ''} ${on(() => f(Math.max(min, v - step)))}>−</button><b class="ctr" style="min-width:84px">${show(v)}</b><button class="icon f" aria-label="أكتر" ${v >= max ? 'disabled' : ''} ${on(() => f(Math.min(max, v + step)))}>+</button></div>`;
const title = (subject, id) => esc([subject, (L.person(d, id) || {}).name].filter(x => x && x.trim()).join(' — ') || 'حصة');
const priceText = v => v ? String(v) : '';

/* ---------------------------------------------------------------- dialogs */
let sheets = 0;
/** build(close, redraw) → { title, body, ok, go, back }. go() returns false to stay open. */
function sheet(build, onClose) {
  const el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  let open = true;
  const close = () => { if (!open) return; open = false; el.remove(); sheets--; if (onClose) onClose(); draw(); };
  const redraw = () => {
    const top = el.querySelector('.body') ? el.querySelector('.body').scrollTop : 0;
    paint(el, () => {
      const s = build(close, redraw);
      return `<div class="box"><h2>${s.title}</h2><div class="body">${s.body()}</div><div class="foot">${s.back === null ? '' : btn(s.back || 'رجوع', close, 'o')}${s.ok ? btn(s.ok, () => { if (s.go() !== false) close(); }) : ''}</div></div>`;
    });
    el.querySelector('.body').scrollTop = top;
  };
  wire(el); sheets++; document.body.append(el); redraw(); return close;
}
const confirmBox = (t, text, ok, go) => sheet(() => ({ title: esc(t), body: () => `<p>${esc(text)}</p>`, ok, go }));

const newPerson = () => ({ id: 0, name: '', price: 0, phone: '', note: '', currency: d.currency, monthly: false });
const per = p => p.monthly ? 'الشهر' : 'الحصة';
function personDialog(p) {
  const f = { ...p, price: priceText(p.price), currency: L.currency(d, p) };
  sheet((close, redraw) => ({
    title: p.id ? 'تعديل ' + esc(p.name) : W.add(), ok: 'حفظ',
    body: () => field(d.mode === 'teacher' ? 'اسم الطالب أو المجموعة' : 'اسم المدرس', f.name, v => f.name = v, 'autocomplete="off"') +
      '<div class="mut sm">العملة</div>' + chips(CUR(), f.currency, v => { f.currency = v; redraw(); }) +
      '<div class="mut sm">الحساب</div>' + chips([[false, 'بالحصة'], [true, 'بالشهر (مبلغ ثابت)']], f.monthly, v => { f.monthly = v; redraw(); }) +
      field(`سعر ${per(f)} (${Fmt.symbol(f.currency)})`, f.price, v => f.price = v, 'inputmode="decimal" autocomplete="off"') +
      (p.id && f.monthly !== p.monthly ? '<p class="amb sm">التغيير هيتحسب من أول الشهر ده. الشهور اللي فاتت هتفضل زي ما هي.</p>' : '') +
      (p.id && f.currency !== L.currency(d, p) ? '<p class="amb sm">العملة هتتغيّر على كل شهوره، والأرقام هتفضل زي ما هي من غير تحويل.</p>' : '') +
      field('رقم الواتساب (اختياري)', f.phone, v => f.phone = v, 'type="tel" dir="ltr" autocomplete="off"') + note(f.note, v => f.note = v) +
      (p.id ? txt('امسح ' + esc(p.name), () => confirmBox(`تمسح ${p.name}؟`, 'هيتمسح معاه الجدول بتاعه وكل الحصص والدفعات المتسجلة. مش هينفع ترجّعهم.', 'امسح', () => { update(x => L.deletePerson(x, p.id)); close(); }), 'err') : ''),
    go() {
      const price = f.price.trim() ? L.parseMoney(f.price) : 0;
      if (!f.name.trim()) { toast('اكتب الاسم الأول'); return false; }
      if (price === null) { toast('السعر لازم يكون رقم'); return false; }
      return update(x => L.savePerson(x, { ...p, name: f.name.trim(), price, currency: f.currency, monthly: f.monthly, phone: f.phone.trim(), note: f.note.trim() }));
    }
  }));
}
const COMMON = ['فيزياء', 'رياضيات', 'كيمياء', 'أحياء', 'عربي', 'إنجليزي'];
const subjectF = (f, redraw) => field('المادة', f.subject, v => f.subject = v, 'autocomplete="off"') +
  chips([...new Set([...d.slots.map(s => s.subject.trim()), ...COMMON].filter(Boolean))].slice(0, 8).map(s => [s, s]), f.subject, v => { f.subject = v; redraw(); });

function slotDialog(s) {
  const f = { ...s, personId: s.personId || (d.people[0] || {}).id || 0 };
  const add = r => { if (!f.reminders.some(x => x.type === r.type && x.value === r.value)) f.reminders = [...f.reminders, r]; };
  sheet((close, redraw) => ({
    title: s.id ? 'تعديل الحصة' : 'حصة ثابتة جديدة', ok: 'حفظ',
    body: () => pick(f.personId, v => f.personId = v) + subjectF(f, redraw) + '<div class="mut sm">اليوم</div>' +
      chips(Fmt.WEEK.map(w => [w, Fmt.day(w)]), f.day, v => { f.day = v; redraw(); }) + timeF('الساعة', f.minute, v => f.minute = v) +
      stepper('المدة', f.duration, 15, 300, 15, Fmt.minutes, v => { f.duration = v; redraw(); }) + '<hr><b>التنبيهات</b>' +
      `<p class="mut sm">بتشتغل بعد ما تضيف الجدول لتقويم الموبايل.</p>` +
      (f.reminders.length ? f.reminders.map((r, i) => `<div class="row"><span class="grow">🔔 ${Fmt.reminder(r)}</span>${txt('شيل', () => { f.reminders = f.reminders.filter((_, j) => j !== i); redraw(); }, 'err')}</div>`).join('') : '<p class="mut">مفيش تنبيه للحصة دي.</p>') +
      chips([[{ type: 1, value: 480 }, 'أول اليوم'], [{ type: 0, value: 600 }, 'قبلها بـ 10 ساعات'], [{ type: 0, value: 30 }, 'قبلها بنص ساعة'], [null, 'وقت تاني…']], 0, r => { if (r) { add(r); redraw(); } else reminderDialog(x => { add(x); redraw(); }); }) +
      (s.id ? `<hr><label class="row"><span class="grow">الحصة شغالة</span><input type="checkbox" ${f.active ? 'checked' : ''} ${on(v => f.active = v)}></label><p class="mut sm">لو وقفتها مش هتتسأل عنها، والحصص القديمة بتفضل متسجلة.</p>` +
        txt('امسح الحصة الثابتة', () => confirmBox('تمسح الحصة الثابتة؟', 'الحصص اللي اتسجلت قبل كده هتفضل في الحساب.', 'امسح', () => { update(x => L.drop(x, 'slots', s.id)); close(); }), 'err') : ''),
    go() {
      if (!f.personId) { toast('اختار ' + W.one()); return false; }
      return update(x => L.save(x, 'slots', { ...f, subject: f.subject.trim(), since: f.since || D.now().date }));
    }
  }));
}
function reminderDialog(done) {
  let h = 1, m = 0, clock = false, at = 540;
  sheet((close, redraw) => ({
    title: 'تنبيه في وقت تاني', ok: 'ضيف',
    body: () => chips([[false, 'قبل الحصة بمدة'], [true, 'يوم الحصة في ساعة معيّنة']], clock, v => { clock = v; redraw(); }) +
      (clock ? timeF('الساعة', at, v => at = v) : stepper('ساعات', h, 0, 72, 1, String, v => { h = v; redraw(); }) + stepper('دقايق', m, 0, 55, 5, String, v => { m = v; redraw(); })),
    go() { if (!clock && !(h * 60 + m)) { toast('اختار الوقت'); return false; } done(clock ? { type: 1, value: at } : { type: 0, value: h * 60 + m }); }
  }));
}
function lessonDialog(l) {
  const sub = id => (d.slots.find(s => s.personId === id) || {}).subject || '', who = () => L.person(d, f.personId);
  const f = { ...l, personId: l.personId || (d.people[0] || {}).id || 0 };
  f.subject = l.subject || sub(f.personId); let typed = false;
  const charge = () => { if (typed) return; const t = L.terms(d, who(), f.date); f.monthly = t.monthly; f.price = priceText(t.price); };
  if (l.id) f.price = priceText(l.price); else charge();
  sheet((close, redraw) => ({
    title: l.id ? 'تعديل الحصة' : 'حصة زيادة', ok: 'حفظ',
    body: () => (l.id ? `<b>${esc((L.person(d, l.personId) || {}).name)}</b>` : pick(f.personId, v => { f.personId = v; typed = false; charge(); if (!f.subject.trim()) f.subject = sub(v); redraw(); })) + subjectF(f, redraw) +
      `<div class="row"><div class="grow">${dateF('اليوم', f.date, v => { const moved = v.slice(0, 7) !== f.date.slice(0, 7); f.date = v; if (!l.id && moved) { charge(); redraw(); } })}</div><div class="grow">${timeF('الساعة', f.minute, v => f.minute = v)}</div></div>` +
      stepper('المدة', f.duration, 15, 300, 15, Fmt.minutes, v => { f.duration = v; redraw(); }) +
      chips([1, 2, 3].map(s => [s, Fmt.status(s)]), f.status, v => { f.status = v; redraw(); }) +
      ((who() || {}).monthly || l.monthly ? chips([[true, 'ضمن سعر الشهر'], [false, 'بحساب لوحدها']], !!f.monthly, v => { if (v === !!f.monthly) return; typed = true; f.monthly = v; const t = L.terms(d, who(), f.date); f.price = v ? priceText(t.monthly ? t.price : who().price) : ''; redraw(); }) : '') +
      field(`${f.monthly ? 'سعر الشهر كله' : 'سعر الحصة دي'} (${Fmt.symbol(L.currency(d, who()))})`, f.price, v => { f.price = v; typed = true; }, 'inputmode="decimal" autocomplete="off"') + (f.monthly ? '<p class="mut sm">لو غيّرته هيتغيّر للشهر ده كله.</p>' : '') + note(f.note, v => f.note = v) +
      (l.id ? txt('امسح الحصة دي', () => confirmBox('تمسح الحصة؟', l.slotId ? 'لو كانت من الجدول الثابت، التطبيق هيرجع يسألك عنها.' : 'هتتشال من الحساب.', 'امسح', () => { update(x => L.drop(x, 'lessons', l.id)); close(); }), 'err') : ''),
    go() {
      const price = f.price.trim() ? L.parseMoney(f.price) : 0;
      if (!f.personId) { toast('اختار ' + W.one()); return false; }
      if (price === null) { toast('السعر لازم يكون رقم'); return false; }
      return update(x => L.saveLesson(x, { ...f, price, subject: f.subject.trim(), note: f.note.trim() }));
    }
  }));
}
function payDialog(s, month) {
  const f = { amount: s.remaining > 0 ? priceText(s.remaining) : '', date: D.now().date, note: '' };
  sheet(() => ({
    title: `دفعة لشهر ${Fmt.month(month)}`, ok: 'سجّل',
    body: () => `<b>${esc(s.person.name)}</b>` + field(`المبلغ (${Fmt.symbol(s.currency)})`, f.amount, v => f.amount = v, 'inputmode="decimal" autocomplete="off"') + dateF('يوم الدفع', f.date, v => f.date = v) + note(f.note, v => f.note = v),
    go() {
      const amount = L.parseMoney(f.amount);
      if (!amount) { toast('اكتب المبلغ'); return false; }
      return update(x => L.save(x, 'payments', { id: 0, personId: s.person.id, month, amount, date: f.date, note: f.note.trim() }));
    }
  }));
}
function qrDialog(s, month) {
  let img = '';
  try { const q = qrcode(0, 'L'); q.addData(L.encode(L.shareData(d, s, month)), 'Byte'); q.make(); img = `<div class="qr"><img alt="QR" src="${q.createDataURL(8, 16)}"></div>`; } catch (e) { }
  sheet(() => ({ title: `${esc(s.person.name)} • ${Fmt.month(month)}`, back: 'تمام', body: () => (img || '<p>الحصص كتير على QR واحد. ابعتها واتساب أحسن.</p>') + '<p class="sm ctr">خلّي التاني يفتح لوبيتال حصص ← الحساب ← قارن ← صوّر QR.</p>' }));
}

/* ---------------------------------------------------------------- sending */
async function send(file, url) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'); a.href = url || URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); return true;
}
function whatsapp(p, text) {
  const n = L.waPhone(p.phone), q = 'text=' + encodeURIComponent(text);
  if (IOS) location.href = `whatsapp://send?${n ? `phone=${n}&` : ''}${q}`; else window.open(`https://wa.me/${n}?${q}`, '_blank', 'noopener');
}
const safe = s => s.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'حصص';
function sendPdf(s, month) {
  try { send(new File([MonthPdf.blob(d, s, month)], `حصص ${safe(s.person.name)} - ${Fmt.month(month)}.pdf`, { type: 'application/pdf' })); } catch (e) { toast('ماقدرتش أعمل الـ PDF'); }
}

/* ---------------------------------------------------------------- calendar */
function calState() {
  const now = L.calEvents(d, D.now().date), old = get(CAL), map = Object.fromEntries(now.map(e => [e.i, `${e.t} (${Fmt.day(D.dow(e.s))} ${Fmt.time(e.m)})`]));
  return { events: old ? now.filter(e => !(e.i in old)) : now, all: now, map, first: !old, removed: old ? Object.keys(old).filter(k => !(k in map)).map(k => old[k]) : [] };
}
function calCard() {
  const c = calState(); if (!c.all.length && !c.removed.length) return '';
  const fresh = !c.events.length && !c.removed.length;
  return `<div class="card ${fresh ? '' : 'ask'}"><h2>🔔 التنبيهات</h2>` +
    (fresh ? '<p class="sm mut">الجدول متضاف لتقويم الموبايل.</p>' : c.first ? '<p class="sm">ضيف الجدول لتقويم الموبايل، وهو ينبّهك قبل كل حصة.</p>' : '<p class="sm">الجدول اتغيّر، والتقويم لسه على القديم.</p>') +
    `<div class="row">${fresh ? txt('ضيفه تاني', () => calDialog(true)) : btn('ظبّط التقويم', () => calDialog(false))}</div></div>`;
}
function calDialog(all) {
  const c = calState(), list = all ? c.all : c.events;
  const url = new URL('calendar.html', location.href).href.split('#')[0] + '#' + L.pack(list);
  const file = () => new File([L.ics(list)], 'hessas.ics', { type: 'text/calendar' });
  sheet(() => ({
    title: 'تنبيهات الحصص', back: 'مش دلوقتي', ok: 'خلاص، اتظبط', go() { localStorage.setItem(CAL, JSON.stringify(c.map)); },
    body: () => (c.removed.length && !all ? `<b>1) امسح دول من التقويم</b><p class="sm">افتح تطبيق التقويم ← دوس على الحصة ← حذف الحدث ← "حذف جميع الأحداث المستقبلية".</p>${c.removed.map(t => `<div>• ${esc(t)}</div>`).join('')}${list.length ? '<hr><b>2) وبعدين ضيف الجديد</b>' : ''}` : '') +
      (list.length ? `<p>هتفتح صفحة صغيرة: دوس "ضيف كل الحصص" وبعدين "إضافة الكل".</p>${list.map(e => `<div>• ${esc(c.map[e.i])}</div>`).join('')}<div class="row">${btn('افتح صفحة التقويم', () => { if (IOS && INSTALLED) location.href = 'x-safari-' + url; else window.open(url, '_blank', 'noopener'); }, 'big')}</div>` +
        `<p class="mut sm">الصفحة مافتحتش؟ ابعت الملف لنفسك، أو احفظه في "الملفات" وافتحه من هناك.</p><div class="row">${btn('ابعت ملف التقويم', () => send(file()), 'o')}</div>` : '') +
      '<p class="mut sm">بعد ما تخلص دوس "خلاص، اتظبط"، علشان لو الجدول اتغيّر أفكّرك.</p>'
  }));
}

/* ---------------------------------------------------------------- screens */
const ui = { tab: 0, view: '', month: D.now().date.slice(0, 7), open: 0, text: '', who: 0, skip: false, name: null };
const go = t => { ui.tab = t; ui.view = ''; ui.text = ''; draw(true); };

function home() {
  const now = D.now(), pend = L.pending(d, now).reverse(), today = L.occurrences(d, now.date, now.date), m = now.date.slice(0, 7);
  const extra = d.lessons.filter(l => l.date === now.date && !today.some(o => o.slot.id === l.slotId)).sort(L.byTime), next = L.upcoming(d, now).filter(o => o.date !== now.date).slice(0, 8);
  const set = (o, s) => update(x => L.answer(x, o.slot.id, o.date, s));
  let h = '';
  if (!d.people.length) h += `<div class="card"><h2>أهلاً بيك 👋</h2><p>ابدأ بـ ${W.many()}: الاسم وسعر الحصة.</p><div class="row">${btn(W.add(), () => { go(2); personDialog(newPerson()); })}</div></div>`;
  else if (!d.slots.length) h += `<div class="card"><h2>أهلاً بيك 👋</h2><p>دلوقتي اعمل الجدول الثابت: كل حصة بيومها وساعتها.</p><div class="row">${btn('اعمل الجدول', () => { go(1); newSlot(); })}</div></div>`;
  if (pend.length) h += `<h2 class="amb" style="font-size:16px">محتاج ترد (${pend.length})</h2>` + pend.map(o => `<div class="card ask"><b>الحصة اتعملت؟</b><div>${title(o.slot.subject, o.slot.personId)}<div class="sm">${Fmt.dayDate(o.date)} • ${Fmt.time(o.minute)} • ${Fmt.minutes(o.slot.duration)}</div></div><div class="row">${btn('اتعملت', () => set(o, 1))}${btn('اتلغت', () => set(o, 2), 'o')}${btn('اتأجلت', () => set(o, 3), 'o')}</div></div>`).join('');
  const c = calState(); if (d.slots.length && (c.events.length || c.removed.length)) h += calCard();
  h += `<div class="card"><h2>النهارده: ${Fmt.dayDate(now.date)}</h2>` + (!today.length && !extra.length ? '<p class="mut">مفيش حصص النهارده.</p>' : '') +
    today.map(o => {
      const r = L.recorded(d, o.slot.id, o.date), t = `<span class="grow">${Fmt.time(o.minute)} • ${title(o.slot.subject, o.slot.personId)}<span class="mut sm" style="display:block">${Fmt.minutes(o.slot.duration)}</span></span>`;
      return r ? `<button class="line" ${on(() => lessonDialog(r))}>${t}${chip(r.status)}</button>` : L.started(o, now) ? `<div class="line">${t}<span class="amb sm">مستني ردّك</span></div>` :
        `<button class="line" ${on(() => sheet(close => ({ title: title(o.slot.subject, o.slot.personId), body: () => `<p>${Fmt.dayDate(o.date)} • ${Fmt.time(o.minute)}</p><div class="row">${[1, 2, 3].map(s => btn(Fmt.status(s), () => { set(o, s); close(); }, s > 1 ? 'o' : '')).join('')}</div>` })))}>${t}<span class="mut sm">لسه</span></button>`;
    }).join('') + extra.map(l => `<button class="line" ${on(() => lessonDialog(l))}><span class="grow">${Fmt.time(l.minute)} • ${title(l.subject, l.personId)}${l.slotId ? '' : '<span class="mut sm" style="display:block">حصة زيادة</span>'}</span>${chip(l.status)}</button>`).join('') + '</div>';
  if (next.length) h += `<div class="card"><h2>الحصص الجاية</h2>${next.map(o => `<div class="row"><span class="mut sm" style="width:104px">${Fmt.dayDate(o.date)}</span><span class="grow">${Fmt.time(o.minute)} • ${title(o.slot.subject, o.slot.personId)}</span></div>`).join('')}</div>`;
  if (d.people.length) {
    const s = d.people.map(p => L.summary(d, p, m));
    h += `<div class="card"><div class="row"><h2 class="grow">شهر ${Fmt.month(m)}</h2>${txt('الحساب', () => { ui.month = m; go(3); })}</div>${totals(s, false)}</div>`;
  }
  return h;
}
function totals(s, paid) {
  // riyals and pounds are never added together
  const cs = [...new Set(s.map(x => x.currency))].sort().reverse(); if (!cs.length) cs.push(d.currency);
  return cs.map(c => row(s.filter(x => x.currency === c), c)).join('<hr>');
  function row(list, c) {
  const t = k => L.sum(list, k), rem = t(x => x.remaining);
  return `<div class="stats">${stat('حصص', t(x => x.done.length))}${stat('الإجمالي', Fmt.money(t(x => x.total), c))}${paid ? stat('اتدفع', Fmt.money(t(x => x.paid), c)) : ''}${stat('الباقي', Fmt.money(rem, c), rem > 0)}</div>`;
  }
}
const newSlot = () => slotDialog({ id: 0, personId: 0, subject: '', day: 6, minute: 1020, duration: 60, reminders: [{ type: 0, value: 30 }], active: true, since: '' });

function schedule() {
  if (!d.people.length) return `<div class="card"><h2>الجدول الثابت</h2><p>الأول ضيف ${W.many()}، وبعدين اعمل الجدول.</p><div class="row">${btn(W.add(), () => { go(2); })}</div></div>`;
  let h = d.slots.length ? '' : '<p class="mut ctr">لسه مفيش حصص ثابتة. دوس "حصة ثابتة" تحت علشان تضيف أول حصة.</p>';
  h += calCard();
  for (const w of Fmt.WEEK) {
    const list = d.slots.filter(s => s.day === w).sort((a, b) => a.minute - b.minute);
    if (list.length) h += `<div class="card"><h2>${Fmt.day(w)}</h2>${list.map(s => `<button class="line ${s.active ? '' : 'off'}" ${on(() => slotDialog(s))}><span class="grow">${Fmt.time(s.minute)} • ${title(s.subject, s.personId)}<span class="mut sm" style="display:block">${Fmt.minutes(s.duration)}${s.active ? '' : ' • واقفة'}</span>${s.reminders.length ? `<span class="amb sm" style="display:block">🔔 ${s.reminders.map(Fmt.reminder).join('، ')}</span>` : ''}</span></button>`).join('')}</div>`;
  }
  return h;
}
const sorted = () => [...d.people].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
function people() {
  if (!d.people.length) return `<p class="mut ctr">${d.mode === 'teacher' ? 'ضيف كل طالب أو مجموعة بسعر الحصة بتاعها.' : 'ضيف كل مدرس بسعر الحصة بتاعته. ينفع مدرسين كتير ومواد كتير.'}</p>`;
  return sorted().map(p => {
    const s = L.summary(d, p, D.now().date.slice(0, 7)), sub = L.subjects(d, p.id);
    return `<button class="card line" style="display:block" ${on(() => personDialog(p))}><span class="row"><b class="grow">${esc(p.name)}</b><span style="color:var(--p)">${Fmt.money(p.price, s.currency)} / ${per(p)}</span></span>${sub.length ? `<span class="sm" style="display:block">${esc(sub.join('، '))}</span>` : ''}<span class="mut sm">${Fmt.lessons(d.slots.filter(x => x.personId === p.id && x.active).length)} في الأسبوع • الشهر ده: ${Fmt.lessons(s.done.length)} • الباقي ${Fmt.money(s.remaining, s.currency)}</span></button>`;
  }).join('');
}
function month() {
  const m = ui.month, sums = sorted().map(p => L.summary(d, p, m)), move = n => () => { ui.month = D.addMonth(m, n); draw(); };
  return `<div class="row"><button class="icon f" aria-label="الشهر اللي فات" ${on(move(-1))}>‹</button><h2 class="grow ctr" style="font-size:19px">${Fmt.month(m)}</h2><button class="icon f" aria-label="الشهر الجاي" ${on(move(1))}>›</button></div>` +
    `<div class="card">${totals(sums, true)}</div><div class="row">${btn(`قارن برسالة ${d.mode === 'teacher' ? 'ولي الأمر' : 'المدرس'} أو QR`, () => { ui.view = 'compare'; ui.text = ''; draw(true); }, 'o')}</div>` +
    (sums.length ? '' : `<p class="mut ctr">ضيف ${W.many()} الأول.</p>`) +
    sums.map(s => {
      const open = ui.open === s.person.id;
      return `<div class="card"><button class="line" aria-expanded="${open}" ${on(() => { ui.open = open ? 0 : s.person.id; draw(); })}><b class="grow">${esc(s.person.name)}</b><span class="mut sm">${open ? 'اقفل ▴' : 'التفاصيل ▾'}</span></button>${totals([s], true)}` +
        `<div class="row">${btn('دفعة', () => payDialog(s, m), 't')}${btn('واتساب', () => whatsapp(s.person, L.report(d, s, m)), 't')}${btn('PDF', () => sendPdf(s, m), 't')}${btn('QR', () => qrDialog(s, m), 't')}</div>` +
        (open ? '<hr>' + ([...s.done, ...s.other].sort(L.byTime).map(l => `<button class="line" ${on(() => lessonDialog(l))}><span class="grow">${Fmt.dayDate(l.date)} • ${Fmt.time(l.minute)} • ${esc(l.subject)}</span>${chip(l.status)}</button>`).join('') || '<p class="mut">مفيش حصص متسجلة في الشهر ده.</p>') +
          (s.payments.length ? '<h2>الدفعات</h2>' + s.payments.map(p => `<button class="line" ${on(() => confirmBox('تمسح الدفعة؟', `${Fmt.money(p.amount, s.currency)} — هتتشال من المدفوع.`, 'امسح', () => { update(x => L.drop(x, 'payments', p.id)); }))}><span class="grow">${D.valid(p.date) ? Fmt.dayDate(p.date) : esc(p.date)}${p.note ? ' • ' + esc(p.note) : ''}</span><span>${Fmt.money(p.amount, s.currency)}</span></button>`).join('') : '') : '') + '</div>';
    }).join('');
}

/* ---------------------------------------------------------------- compare */
function setText(t) {
  ui.text = t; const sm = L.decode(t);
  if (sm) {
    const names = [sm.n, sm.f].map(x => x.trim()).filter(Boolean), nm = p => p.name.trim();
    const p = d.people.find(p => names.includes(nm(p))) || d.people.find(p => nm(p) && names.some(n => n.includes(nm(p)) || nm(p).includes(n))) || (d.people.length === 1 ? d.people[0] : null);
    ui.who = p ? p.id : 0;
  }
  draw(true);
}
async function paste() {
  try { const t = await navigator.clipboard.readText(); if (t.trim()) setText(t); else toast('مفيش حاجة منسوخة'); } catch (e) { toast('الصق الرسالة في المربع اللي تحت'); }
}
function compare() {
  const sm = L.decode(ui.text), other = d.mode === 'teacher' ? 'ولي الأمر' : 'المدرس';
  let h = `<div class="row"><h2 class="grow" style="font-size:19px">قارن الحصص</h2>${txt('رجوع', () => go(3))}</div>`;
  if (!sm) return h + `<div class="card"><h2>1) جيب رسالة ${other}</h2><p>انسخ رسالة الملخص كلها من واتساب، ودوس "لصق". أو صوّر الـ QR من موبايله.</p><div class="row">${btn('لصق', paste)}${btn('صوّر QR', scan)}</div><label class="f">أو الصق هنا<textarea ${on(v => { ui.text = v; if (L.decode(v)) setText(v); })}>${esc(ui.text)}</textarea></label>${ui.text.trim() ? '<p class="err sm">الرسالة دي مفيهاش كود المقارنة. لازم تتبعت من زرار "واتساب" في تطبيق لوبيتال حصص.</p>' : ''}</div>`;
  const theirs = L.sharedLessons(sm), t = sm.t === 'teacher';
  h += `<div class="card"><h2>الرسالة</h2><div>من ${t ? 'المدرس' : 'ولي الأمر'}${sm.f.trim() ? ': ' + esc(sm.f) : ''}</div><div>${t ? 'الطالب' : 'المدرس'}: ${esc(sm.n)}</div><div>شهر ${Fmt.month(sm.m)} • ${Fmt.lessons(theirs.length)} اتعملت عنده</div><div>${txt('رسالة تانية', () => setText(''))}</div></div>`;
  if (!d.people.length) return h + `<p class="mut ctr">ضيف ${W.many()} الأول علشان تقارن.</p>`;
  h += `<div class="card"><h2>2) تقارن مع مين عندك؟</h2>${pick(ui.who, v => { ui.who = v; draw(); })}</div>`;
  const p = L.person(d, ui.who); if (!p) return h;
  const mine = d.lessons.filter(l => l.personId === p.id && L.inMonth(l.date, sm.m)), c = L.compare(theirs, mine), same = !c.onlyTheirs.length && !c.onlyMine.length;
  const row = l => `${Fmt.dayDate(l.date)} • ${Fmt.time(l.minute)} • ${esc(l.subject)}`;
  h += `<div class="card ${same ? 'ok' : 'ask'}"><b>${same ? '✅ الحسابين زي بعض' : '⚠️ فيه فرق'}</b><div>عنده: ${Fmt.lessons(theirs.length)} • عندك: ${Fmt.lessons(mine.filter(l => l.status === 1).length)} • متطابقين: ${c.matched.length}</div>${sm.p > 0 || sm.mp > 0 ? `<div class="sm">${sm.mp > 0 ? 'سعر الشهر' : 'سعر الحصة'} عنده ${Fmt.money(sm.mp || sm.p, sm.c)} • الإجمالي عنده ${Fmt.money(sm.tt || sm.p * theirs.length, sm.c)} • اتدفع ${Fmt.money(sm.pd, sm.c)}</div>` : ''}</div>`;
  if (c.onlyTheirs.length) h += `<div class="card"><div class="row"><h2 class="grow">عنده ومش عندك (${c.onlyTheirs.length})</h2>${txt('ضيفهم كلهم', () => { if (update(x => c.onlyTheirs.reduce((a, t) => L.addMissing(a, p.id, t), x))) toast('اتضافوا عندك'); })}</div>${c.onlyTheirs.map(t => `<div class="row"><span class="grow">${row(t)}</span>${txt('ضيف', () => update(x => L.addMissing(x, p.id, t)))}</div>`).join('')}</div>`;
  if (c.onlyMine.length) h += `<div class="card"><h2>عندك ومش عنده (${c.onlyMine.length})</h2>${c.onlyMine.map(l => `<div>${row(l)}</div>`).join('')}<p class="mut sm">اتكلم معاه عليهم، ولو الحصة ماتعملتش غيّرها من شاشة الحساب.</p></div>`;
  return h;
}
const jsqr = () => window.jsQR ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/jsqr.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
function scan() {
  let stream, stop = false;
  const read = (src, w, h, max) => {
    const k = Math.min(1, max / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, cv.width, cv.height);
    const r = jsQR(x.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); return r && r.data;
  };
  const got = t => { if (!L.decode(t)) { toast('الـ QR ده مش من لوبيتال حصص'); return; } close(); setText(t); };
  const close = sheet(() => ({
    title: 'صوّر الـ QR', body: () => `<video playsinline muted></video><p class="sm ctr">قرّب الكاميرا من الـ QR لحد ما يملا الشاشة.</p><label class="f">الكاميرا مش شغالة؟ اختار صورة للـ QR<input type="file" accept="image/*" ${on(async (_, el) => {
      const f = el.files[0]; if (!f) return;
      const url = URL.createObjectURL(f), im = new Image();
      try { await jsqr(); im.src = url; await im.decode(); const t = read(im, im.naturalWidth, im.naturalHeight, 1600) || read(im, im.naturalWidth, im.naturalHeight, 800); if (t) got(t); else toast('مالقيتش QR واضح في الصورة'); } catch (e) { toast('ماقدرتش أقرا الصورة'); }
      URL.revokeObjectURL(url);
    })}></label>`
  }), () => { stop = true; if (stream) stream.getTracks().forEach(t => t.stop()); });
  const v = $('.sheet:last-of-type video');
  (async () => {
    try {
      await jsqr();
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 1280 } } });
      if (stop) { stream.getTracks().forEach(t => t.stop()); return; }
      v.srcObject = stream; await v.play();
      const tick = () => { if (stop) return; const t = v.videoWidth && read(v, v.videoWidth, v.videoHeight, 900); if (t && L.decode(t)) got(t); else setTimeout(tick, 150); };
      tick();
    } catch (e) { if (!stop) toast('الكاميرا ماشتغلتش. اختار صورة، أو ابعت الرسالة واتساب.'); }
  })();
}

/* ---------------------------------------------------------------- settings, first screens */
const mode = (t, text, ic, sel, f) => `<button class="mode" aria-pressed="${sel}" ${on(f)}>${ic}<span><b>${t}</b><span class="mut sm">${text}</span></span></button>`;
const CUR = () => ['QAR', 'EGP'].map(c => [c, `${Fmt.currency(c)} (${Fmt.symbol(c)})`]);
/** Only for people added later: whoever has no currency of their own keeps the old one. */
const money = () => chips(CUR(), d.currency, c => update(x => ({ ...x, currency: c, people: x.people.map(p => ({ ...p, currency: L.currency(x, p) })) })));
function restore(_, el) {
  const f = el.files[0]; if (!f) return;
  f.text().then(t => {
    let r = null; try { r = L.clean(JSON.parse(t)); } catch (e) { }
    if (!r) return toast('الملف ده مش نسخة من لوبيتال حصص');
    const put = () => { if (!update(() => r)) return false; ui.view = ''; ui.tab = 0; toast('النسخة رجعت'); };
    if (!d.mode) { put(); draw(true); } else confirmBox('ترجّع النسخة دي؟', `كل البيانات اللي على الموبايل دلوقتي هتتشال وتتحط مكانها النسخة (${r.people.length} ${W.many(r)}، ${r.lessons.length} حصة متسجلة).`, 'رجّعها', put);
  }).catch(() => toast('ماقدرتش أقرا الملف')).finally(() => { el.value = ''; });
}
const restoreF = label => `<label class="f">${label}<input type="file" accept=".json,application/json" ${on(restore)}></label>`;
function settings() {
  return `<div class="row"><h2 class="grow" style="font-size:19px">الإعدادات</h2>${txt('رجوع', () => go(ui.tab))}</div>` +
    `<div class="card"><h2>أنا مين؟</h2>${mode('مدرس', 'الحصص باسم الطالب أو المجموعة', I.school, d.mode === 'teacher', () => update(x => ({ ...x, mode: 'teacher' })))}${mode('ولي أمر / طالب', 'الحصص باسم المدرس', I.people, d.mode === 'parent', () => update(x => ({ ...x, mode: 'parent' })))}${field('اسمك في التقارير', d.myName, v => { d = { ...d, myName: v.trim() }; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { toast('ماقدرتش أحفظ'); } })}</div>` +
    `<div class="card"><h2>العملة</h2><p class="sm mut">لأي ${d.mode === 'teacher' ? 'طالب' : 'مدرس'} جديد. واللي متسجلين، غيّر عملة كل واحد من بياناته.</p>${money()}</div>` +
    `<div class="card"><h2>نسخة احتياطية</h2><p class="sm">البيانات على الموبايل ده بس. لو مسحت التطبيق هتتمسح معاه، فاحفظ نسخة كل فترة. النسخة بتتفتح على الآيفون والأندرويد.</p><div class="row">${btn('احفظ نسخة', () => send(new File([JSON.stringify(d, null, 2)], `لوبيتال حصص ${D.now().date}.json`, { type: 'application/json' })))}</div>${restoreF('رجّع نسخة')}</div>` +
    `<div class="card"><h2>ابعت التطبيق لحد</h2><p class="sm">بيتبعت لينك التطبيق بس، من غير بياناتك.</p><div class="row">${btn('ابعت اللينك', () => { const url = new URL('./', location.href).href; if (navigator.share) navigator.share({ title: 'لوبيتال حصص', url }).catch(() => { }); else navigator.clipboard.writeText(url).then(() => toast('اللينك اتنسخ'), () => toast(url)); }, 'o')}</div></div>` +
    '<p class="mut sm ctr">لوبيتال حصص 1.1 • مستر وليد الجارحي</p>';
}
const brand = '<div class="ctr"><img src="icon-192.png" alt="" width="84" height="84" style="border-radius:20px"><h1 style="color:var(--p);font-size:28px">لوبيتال حصص</h1><p>مستر وليد الجارحي</p></div>';
/** In Safari the data would stay in Safari, away from the installed app; so install comes first. */
const install = () => `${brand}<div class="card"><h2>نزّله على الشاشة الرئيسية</h2><ol class="steps"><li>لازم تكون فاتح اللينك في <b>Safari</b>.</li><li>دوس زرار المشاركة ${I.share} (ممكن تلاقيه جوه الـ 3 نقط).</li><li>اختار <b>"إضافة إلى الشاشة الرئيسية"</b> ${I.plus} وبعدين "إضافة".</li><li>افتح التطبيق من أيقونته، مش من Safari.</li></ol><p class="mut sm">مرة واحدة بس، وبعدها بيشتغل من غير إنترنت.</p></div><div class="ctr">${txt('كمّل هنا من غير تنزيل', () => { ui.skip = true; draw(true); })}<p class="mut sm">اللي تسجله هنا مش هيظهر في التطبيق لما تنزّله.</p></div>`;
function welcome() {
  if (ui.name === null) ui.name = d.myName;
  const start = m => () => update(x => ({ ...x, mode: m, myName: ui.name.trim() }));
  return `${brand}<p class="mut ctr">عدّ الحصص الخصوصي ومواعيدها وحسابها، من غير إنترنت.</p>${field('اسمك (بيظهر في التقارير، اختياري)', ui.name, v => ui.name = v, 'autocomplete="off"')}<div><div class="mut sm">العملة</div>${money()}</div><b style="display:block">مين هيستخدم التطبيق؟</b>` +
    mode('أنا مدرس', 'جدول طلابي ومجموعاتي، وحساب كل طالب.', I.school, false, start('teacher')) + mode('أنا ولي أمر / طالب', 'جدول المدرسين والمواد، وحساب كل مدرس.', I.people, false, start('parent')) + restoreF('عندك نسخة احتياطية؟ رجّعها') +
    (damaged ? '<p class="err sm">البيانات القديمة ماتقرتش. لو عندك نسخة احتياطية رجّعها.</p>' : '');
}

function draw(top) {
  const old = app.querySelector('main'), y = old && !top ? old.scrollTop : 0;
  paint(app, () => {
    if (!d.mode) return `<main style="padding-top:calc(env(safe-area-inset-top) + 24px)">${IOS && !INSTALLED && !ui.skip ? install() : welcome()}</main>`;
    const v = ui.view, tabs = [['الرئيسية', I.home], ['الجدول', I.cal], [W.many(), I.people], ['الحساب', I.list]];
    const body = v === 'settings' ? settings() : v === 'compare' ? compare() : [home, schedule, people, month][ui.tab]();
    let fab = '';
    if (!v && ui.tab === 0 && d.people.length) fab = ['حصة زيادة', () => { const n = D.now(); lessonDialog({ id: 0, personId: 0, slotId: 0, subject: '', date: n.date, minute: Math.min(1320, Math.floor(n.minute / 60) * 60), duration: 60, status: 1, price: 0, note: '' }); }];
    if (!v && ui.tab === 1 && d.people.length) fab = ['حصة ثابتة', newSlot];
    if (!v && ui.tab === 2) fab = [W.add(), () => personDialog(newPerson())];
    return `<header><div class="grow"><h1>لوبيتال حصص</h1><p>مستر وليد الجارحي • ${d.mode === 'teacher' ? 'وضع المدرس' : 'وضع ولي الأمر'}</p></div><button class="icon" aria-label="الإعدادات" ${on(() => { ui.view = 'settings'; draw(true); })}>${I.gear}</button></header>` +
      `<main class="${fab ? 'fabpad' : ''}">${body}</main>${fab ? `<button class="fab" ${on(fab[1])}>+ ${fab[0]}</button>` : ''}` +
      `<nav>${tabs.map(([t, ic], i) => `<button ${!v && ui.tab === i ? 'aria-current="page"' : ''} ${on(() => go(i))}><span>${ic}</span>${t}</button>`).join('')}</nav>`;
  });
  app.querySelector('main').scrollTop = y;
}

/* ---------------------------------------------------------------- start */
d = load(); wire(app); draw();
const typing = () => /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '');
const refresh = () => { if (!sheets && !typing() && !document.hidden) draw(); };
setInterval(refresh, 30000);
document.addEventListener('visibilitychange', refresh);
addEventListener('storage', e => { if (e.key === KEY) { d = load(); refresh(); } });
if (document.fonts) document.fonts.load('700 16px Cairo', 'حصص').catch(() => { });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
