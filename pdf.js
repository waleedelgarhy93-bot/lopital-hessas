/* A4 month report. The browser draws the Arabic on a canvas; each page goes into the PDF as a picture. */
(function () {
'use strict';
const { Fmt, byTime } = L, W = 595, H = 842, M = 36, K = 2.4, GREEN = '#0a5c50';

function pages(d, s, month) {
  const out = [], cur = s.currency; let c, y;
  const text = (t, size, x, top, w, o = {}) => {
    c.font = `${o.b ? 700 : 400} ${size}px Cairo`; c.fillStyle = o.color || '#191919'; c.direction = 'rtl'; c.textBaseline = 'top';
    c.textAlign = o.right ? 'right' : 'center';
    let v = String(t); while (v.length > 1 && c.measureText(v).width > w) v = v.slice(0, -2) + '…';
    c.fillText(v, o.right ? x + w : x + w / 2, top);
  };
  const cols = [30, 70, 70, 70, 130, 70, 83], heads = ['#', 'التاريخ', 'اليوم', 'الساعة', 'المادة', 'الحالة', 'السعر'];
  const cells = (list, size, top, o) => { let x = W - M; list.forEach((v, i) => { x -= cols[i]; text(v, size, x + 2, top, cols[i] - 4, o); }); };
  const page = () => {
    const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; c = cv.getContext('2d'); c.scale(K, K);
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); out.push(cv); y = M;
    text(`لوبيتال حصص • مستر وليد الجارحي — صفحة ${out.length}`, 8.5, M, H - M + 6, W - 2 * M, { color: '#828282' });
  };
  const header = () => { c.fillStyle = GREEN; c.fillRect(M, y, W - 2 * M, 24); cells(heads, 10, y + 6, { b: 1, color: '#fff' }); y += 24; };
  const room = h => { if (y + h > H - M - 20) { page(); return true; } return false; };

  page();
  text(`حصص شهر ${Fmt.month(month)}`, 18, M, y, W - 2 * M, { b: 1, color: GREEN }); y += 32;
  const me = d.myName ? '   •   ' + (d.mode === 'teacher' ? 'المدرس: ' : '') + d.myName : '';
  text(`${d.mode === 'teacher' ? 'الطالب' : 'المدرس'}: ${s.person.name}${me}${s.fee ? `   •   سعر الشهر ${Fmt.money(s.fee, cur)}` : ''}`, 12, M, y, W - 2 * M); y += 32;
  c.fillStyle = '#f0f8f6'; c.fillRect(M, y, W - 2 * M, 58);
  const bw = (W - 2 * M) / 4;
  [['الحصص', String(s.done.length)], ['الإجمالي', Fmt.money(s.total, cur)], ['المدفوع', Fmt.money(s.paid, cur)], ['الباقي', Fmt.money(s.remaining, cur)]].forEach(([k, v], i) => {
    const x = W - M - bw * (i + 1);
    text(k, 10, x, y + 9, bw, { color: '#5a5a5a' }); text(v, 14, x, y + 29, bw, { b: 1, color: i === 3 && s.remaining > 0 ? '#b91c3b' : GREEN });
  });
  y += 72; header();
  let n = 0;
  for (const l of [...s.done, ...s.other].sort(byTime)) {
    if (room(22)) header();
    const done = l.status === L.DONE;
    cells([done ? ++n : '—', Fmt.date(l.date), Fmt.day(L.D.dow(l.date)), Fmt.time(l.minute), l.subject, Fmt.status(l.status), !done ? '—' : l.monthly ? 'ضمن الشهر' : Fmt.money(l.price, cur)], 10, y + 5, { color: done ? '#191919' : '#8a8a8a' });
    y += 22; c.fillStyle = '#c8c8c8'; c.fillRect(M, y, W - 2 * M, .6);
  }
  if (!s.done.length && !s.other.length) { text('مفيش حصص متسجلة في الشهر ده.', 11, M, y + 10, W - 2 * M, { color: '#888' }); y += 34; }
  if (s.payments.length) {
    room(60); y += 16; text('الدفعات', 12, M, y, W - 2 * M, { b: 1, right: 1, color: GREEN }); y += 22;
    for (const p of s.payments) {
      room(18);
      text(`• ${L.D.valid(p.date) ? Fmt.date(p.date) : p.date}   ${Fmt.money(p.amount, cur)}${p.note ? `   (${p.note})` : ''}`, 10.5, M, y, W - 2 * M, { right: 1 }); y += 18;
    }
  }
  return out;
}

function pdf(canvases) {
  const enc = new TextEncoder(), parts = [], at = []; let len = 0;
  const put = x => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); len += u.length; };
  const obj = (n, f) => { at[n] = len; put(`${n} 0 obj\n`); f(); put('\nendobj\n'); };
  const total = 2 + canvases.length * 3;
  put('%PDF-1.4\n');
  obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2, () => put(`<</Type/Pages/Count ${canvases.length}/Kids[${canvases.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`));
  canvases.forEach((cv, i) => {
    const n = 3 + i * 3, jpg = Uint8Array.from(atob(cv.toDataURL('image/jpeg', .9).split(',')[1]), ch => ch.charCodeAt(0)), cs = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
    obj(n, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`));
    obj(n + 1, () => { put(`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`); put(jpg); put('\nendstream'); });
    obj(n + 2, () => put(`<</Length ${cs.length}>>\nstream\n${cs}\nendstream`));
  });
  const x = len;
  put(`xref\n0 ${total + 1}\n0000000000 65535 f \n`);
  for (let i = 1; i <= total; i++) put(String(at[i]).padStart(10, '0') + ' 00000 n \n');
  put(`trailer\n<</Size ${total + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
window.MonthPdf = { pages, blob: (d, s, m) => pdf(pages(d, s, m)) };
})();
