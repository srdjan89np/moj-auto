'use strict';
/* ---------- pomoćne funkcije ---------- */
const N = window.Native || null, KEY = 'moj-auto-v1';
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const MES = ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'];
const LOK = ['januaru', 'februaru', 'martu', 'aprilu', 'maju', 'junu', 'julu', 'avgustu', 'septembru', 'oktobru', 'novembru', 'decembru'];
const KR = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'];
const p2 = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const today = () => iso(new Date());
const isDate = s => { if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return false; const [y, m, d] = s.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
const dayNo = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const daysTo = s => dayNo(s) - dayNo(today());
const fDate = s => { const [y, m, d] = s.split('-').map(Number); return d + '. ' + MES[m - 1] + ' ' + y + '.'; };
function addMonths(s, n) { const [y, m, d] = s.split('-').map(Number), t = y * 12 + m - 1 + n, Y = Math.floor(t / 12), M = t % 12; return Y + '-' + p2(M + 1) + '-' + p2(Math.min(d, new Date(Y, M + 1, 0).getDate())); }
function fmt(n, dec = 0) { const [a, b] = Math.abs(n).toFixed(dec).split('.'); return (n < 0 ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); }
const val = n => fmt(n, n % 1 ? 2 : 0); // za polja: ne gubi pare
/* "7.790" je hiljadarka, "38,5" i "38.5" su decimale; za litre je tačka uvek decimala */
function num(v, litre) {
  let s = String(v ?? '').replace(/\s/g, ''); if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (!litre && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d+(\.\d+)?$/.test(s) ? +s : NaN;
}
const dana = n => n % 10 === 1 && n % 100 !== 11 ? 'dan' : 'dana';

/* ---------- podaci ---------- */
const CATS = ['Servis', 'Delovi', 'Gume', 'Registracija', 'Osiguranje', 'Parking', 'Putarina', 'Pranje', 'Kazna', 'Ostalo'];
const COLORS = { narandžasta: '#FF7A1A', bela: '#E9EDF2', siva: '#8894A5', plava: '#3F86E0', crvena: '#D8352B', crna: '#39414E' };
const REG = ['Tehnički pregled', 'Osiguranje plaćeno', 'Takse plaćene'];
const TPL = ['Registracija', 'Mali servis', 'Veliki servis', 'Zamena guma', 'Klima', 'Kasko'];
const blank = () => ({ v: 1, car: null, fuel: [], costs: [], rem: [], kmLog: [] });
function clean(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.fuel) || !Array.isArray(o.costs) || !Array.isArray(o.rem)) return null;
  const n = x => typeof x === 'number' && isFinite(x) && x >= 0, pos = x => n(x) ? x : null, c = o.car;
  return {
    v: 1,
    car: c && n(c.km) ? { name: String(c.name || 'Moj auto'), year: String(c.year || ''), km: c.km, color: COLORS[c.color] ? c.color : 'narandžasta', askKm: c.askKm !== false } : null,
    kmLog: (Array.isArray(o.kmLog) ? o.kmLog : []).filter(k => k && isDate(k.date) && n(k.km)).map(k => ({ date: k.date, km: k.km })),
    fuel: o.fuel.filter(f => f && isDate(f.date) && n(f.km) && f.l > 0 && n(f.sum)).map(f => ({ id: uid(), date: f.date, km: f.km, l: +f.l, sum: f.sum, full: f.full !== false })),
    costs: o.costs.filter(k => k && isDate(k.date) && n(k.sum)).map(k => ({ id: uid(), date: k.date, sum: k.sum, cat: CATS.includes(k.cat) ? k.cat : 'Ostalo', note: String(k.note || '') })),
    rem: o.rem.filter(r => r && r.title && (isDate(r.date) || n(r.km))).map(r => ({ id: uid(), title: String(r.title), date: isDate(r.date) ? r.date : null, km: pos(r.km), everyM: pos(r.everyM), everyKm: pos(r.everyKm), checks: Array.isArray(r.checks) ? r.checks.map(x => ({ t: String(x && x.t || ''), d: !!(x && x.d) })) : null }))
  };
}
let S = blank(), tab = 'auto', year = +today().slice(0, 4);
/* podaci iz verzije 1.1 nemaju datum kilometraže, pa se vodi od prvog otvaranja */
function stamp() { if (S.car && !S.kmLog.length && S.car.km > Math.max(0, ...S.fuel.map(f => f.km))) S.kmLog.push({ date: today(), km: S.car.km }); }
function load() { try { const s = N ? N.load() : localStorage.getItem(KEY); if (s) S = clean(JSON.parse(s)) || blank(); else if (window.DEMO) S = clean(window.DEMO()); } catch (e) { S = window.DEMO ? clean(window.DEMO()) : blank(); } }
function save() {
  const s = JSON.stringify(S);
  try { if (N) N.save(s); else localStorage.setItem(KEY, s); } catch (e) { toast('Podaci nisu sačuvani na ovom uređaju.'); }
  plan(); render();
}
/* obaveštenja u 9h: za datum 30, 7 i 1 dan pre i na sam dan; za kilometražu 14 dana pre procenjenog datuma i tog dana;
   za upis kilometraže 30, 60 i 90 dana posle poslednjeg upisa */
function planList() {
  const out = [], now = Date.now();
  const add = (date, title, text) => { const [y, m, d] = date.split('-').map(Number), at = new Date(y, m - 1, d, 9).getTime(); if (at > now) out.push({ at, title, text }); };
  S.rem.forEach(r => { const e = r.km != null && estDate(r.km); if (!e) return;
    add(addDays(e, -14), r.title, 'Uskoro na redu, na ' + fmt(r.km) + ' km. Procena: ' + fDate(e));
    add(e, r.title, 'Po proceni si stigao do ' + fmt(r.km) + ' km. Upiši kilometražu da proveriš.'); });
  const p = lastPoint(); if (p && S.car.askKm) [30, 60, 90].forEach(n => add(addDays(p.date, n), 'Upiši kilometražu', 'Poslednji upis: ' + fDate(p.date) + ' Od nje zavise servisni rokovi.'));
  S.rem.forEach(r => { if (!r.date) return; const [y, m, d] = r.date.split('-').map(Number);
    [30, 7, 1, 0].forEach(b => { const at = new Date(y, m - 1, d - b, 9).getTime(); if (at > now) out.push({ at, title: r.title, text: (b === 0 ? 'Rok je danas' : b === 1 ? 'Rok je sutra' : 'Još ' + b + ' dana') + ', ' + fDate(r.date) }); }); });
  return out.sort((a, b) => a.at - b.at).slice(0, 60);
}
function plan() { if (N) try { N.schedule(JSON.stringify(planList())); } catch (e) {} }

const curKm = () => Math.max(S.car ? S.car.km : 0, ...S.fuel.map(f => f.km));
const addDays = (s, n) => new Date((dayNo(s) + n) * 864e5).toISOString().slice(0, 10);
const points = () => [...S.kmLog, ...S.fuel].map(x => ({ date: x.date, km: x.km })).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.km - b.km);
const lastPoint = () => points().reduce((a, x) => !a || x.km >= a.km ? x : a, null);
/* prosek km dnevno u poslednjih 180 dana; ispod 14 dana podataka nema procene */
function kmPerDay() {
  const l = lastPoint(); if (!l) return null;
  const f = points().find(x => dayNo(l.date) - dayNo(x.date) <= 180), days = dayNo(l.date) - dayNo(f.date);
  return days >= 14 && l.km > f.km ? (l.km - f.km) / days : null;
}
function estDate(km) { const v = kmPerDay(), l = lastPoint(); if (!v || km <= l.km) return null; const n = Math.round((km - l.km) / v); return n <= 1095 ? addDays(l.date, n) : null; }
const fuelAsc = () => [...S.fuel].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.km - b.km);
/* potrošnja se računa od punog do punog rezervoara */
function segments() {
  const out = []; let from = null, l = 0, sum = 0;
  fuelAsc().forEach(f => { if (from) { l += f.l; sum += f.sum; } if (f.full) { if (from && f.km > from.km) out.push({ id: f.id, km: f.km - from.km, l, sum }); from = f; l = 0; sum = 0; } });
  return out;
}
function avg(seg) { const k = seg.reduce((a, s) => a + s.km, 0); return k ? { per100: seg.reduce((a, s) => a + s.l, 0) / k * 100, perKm: seg.reduce((a, s) => a + s.sum, 0) / k } : null; }
const allCosts = () => [...S.costs, ...S.fuel.map(f => ({ id: f.id, date: f.date, sum: f.sum, cat: 'Gorivo', note: fmt(f.l, f.l % 1 ? 1 : 0) + ' l', fuel: 1 }))].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
const total = a => a.reduce((x, c) => x + c.sum, 0);
function byCat(a) { const m = {}; a.forEach(c => m[c.cat] = (m[c.cat] || 0) + c.sum); return Object.entries(m).sort((x, y) => y[1] - x[1]); }
function due(r) {
  const o = [];
  if (r.date) { const d = daysTo(r.date); o.push({ u: d, hot: d <= 30, big: d < 0 ? 'Kasni ' + -d + ' ' + dana(-d) : d === 0 ? 'Danas' : d === 1 ? 'Sutra' : d + ' ' + dana(d) }); }
  if (r.km != null) { const k = r.km - curKm(), e = estDate(r.km); o.push({ u: e ? daysTo(e) : k / 40, hot: k <= 1000 || !!e && daysTo(e) <= 14, big: k < 0 ? 'Prešao ' + fmt(-k) + ' km' : k === 0 ? 'Sada' : 'za ' + fmt(k) + ' km' }); }
  o.sort((a, b) => a.u - b.u);
  const sub = [r.date && fDate(r.date), r.km != null && 'na ' + fmt(r.km) + ' km'].filter(Boolean).join(' ili ');
  const est = r.km != null && estDate(r.km);
  return { ...o[0], est: est ? (daysTo(est) <= 0 ? 'Po proceni si već stigao, upiši kilometražu' : 'Procena: oko ' + fDate(est)) : '', sub, prog: r.km != null && r.everyKm ? Math.min(1, Math.max(0, 1 - (r.km - curKm()) / r.everyKm)) : null };
}
const remSorted = () => S.rem.map(r => ({ r, d: due(r) })).sort((a, b) => a.d.u - b.d.u);

/* ---------- crteži ---------- */
const I = { auto: '<path d="M3 17v-5l3-6h12l3 6v5zM3 12h18M6 17v3M18 17v3"/>', troskovi: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', gorivo: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', podsetnici: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 1H4zM10 21h4"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>' };
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
function carSvg() {
  const c = COLORS[S.car.color], roof = S.car.color === 'crna' ? '#59657A' : '#0C1016';
  const wheel = x => `<circle cx="${x}" cy="122" r="30" fill="#0C1016"/><circle cx="${x}" cy="122" r="18" fill="#C9D1DC"/><path d="M${x} 106v32M${x - 16} 122h32M${x - 11} 111l22 22M${x + 11} 111l-22 22" stroke="#6C788A" stroke-width="3"/><circle cx="${x}" cy="122" r="5" fill="#0C1016"/>`;
  return `<svg viewBox="0 0 350 156" aria-hidden="true" style="display:block;width:100%">
<path d="M0 151H350" stroke="#3A4453" stroke-width="3"/>
<path d="M40 122c-8-2-11-8-11-18 0-18 3-34 10-45L55 30c5-8 11-12 22-13 38-4 82-4 108 3 21 6 37 20 52 38l46 9c23 5 33 15 35 33l1 14c0 5-3 8-8 8z" fill="${c}"/>
<path d="M55 30c5-8 11-12 22-13 38-4 82-4 108 3 10 3 19 8 27 14-40-7-100-9-157-4z" fill="${roof}"/>
<path d="M60 59l11-20c2-4 5-5 10-5l49-2v27zM138 32c30 0 49 3 60 9 9 5 16 11 23 18h-83z" fill="#1F2733"/>
<path d="M150 34l-18 25h14l19-24z" fill="#33405255"/>
<path d="M134 60v56" stroke="#0C101655" stroke-width="3"/><path d="M95 73h16M176 73h16" stroke="#0C101688" stroke-width="4" stroke-linecap="round"/>
<path d="M112 112h116v10H112z" fill="#0C1016"/>
<path d="M284 71c18 4 28 10 32 20-14 1-26-5-32-20z" fill="#FFF3D6"/><path d="M34 70l17 2c3 6 2 13-1 17H30z" fill="#A81C16"/>
${wheel(82)}${wheel(262)}</svg>`;
}

/* ---------- ekrani ---------- */
const V = {};
function ago() { const p = lastPoint(); if (!p) return ''; const n = -daysTo(p.date), v = kmPerDay(); return (n <= 0 ? 'Upisano danas' : n === 1 ? 'Upisano juče' : 'Upisano pre ' + n + ' ' + dana(n)) + (v ? ', oko ' + fmt(v * 30 >= 100 ? Math.round(v * 3) * 10 : v * 30) + ' km mesečno' : ''); }
V.auto = () => {
  const m = today().slice(0, 7), mc = allCosts().filter(c => c.date.startsWith(m)), rs = remSorted().slice(0, 2);
  return `<div class="row" style="align-items:flex-start"><div><h1>${esc(S.car.name)}</h1><div class="mut" style="margin-top:4px">${S.car.year ? esc(S.car.year) + '. godište' : ''}</div></div>
<button class="ico" data-act="car" aria-label="Podešavanja">${icon('gear')}</button></div>${carSvg()}
<button class="card row" style="display:flex" data-act="km"><span><span class="mut">Kilometraža</span><span class="num" style="display:block;font-size:32px;margin-top:2px">${fmt(curKm())}</span><span class="mut">${ago()}</span></span><span style="color:var(--or2);font-weight:600">Promeni</span></button>
${rs.length ? rs.map(({ r, d }) => `<button class="card ${d.hot ? 'hot' : ''}" data-go="podsetnici"><span class="row"><span><span class="t">${esc(r.title)}</span><span class="mut">${d.sub}${d.est ? '<br>' + d.est : ''}</span></span><span class="num" style="font-size:28px">${d.big}</span></span>${d.prog != null ? `<span class="bar" style="display:block"><i style="width:${d.prog * 100}%"></i></span>` : ''}</button>`).join('')
      : `<div class="empty"><b>Nema podsetnika</b>Dodaj registraciju ili servis i aplikacija će te opomenuti na vreme.</div>`}
<section><div class="row"><h2>Troškovi u ${LOK[+m.slice(5) - 1]}</h2><span class="num" style="font-size:26px">${fmt(total(mc))} din</span></div>
${mc.length ? `<div class="grid" style="margin-top:10px">${byCat(mc).slice(0, 3).map(([c, s]) => `<div class="card"><div class="mut">${c}</div><div class="t">${fmt(s)}</div></div>`).join('')}</div>` : ''}</section>
<div class="two"><button class="btn pri" data-act="fuel">Točenje</button><button class="btn sec" data-act="cost">Trošak</button></div>`;
};
V.troskovi = () => {
  const all = allCosts(), a = all.filter(c => +c.date.slice(0, 4) === year), minY = Math.min(year, ...all.map(c => +c.date.slice(0, 4))), nowY = Math.max(+today().slice(0, 4), ...all.map(c => +c.date.slice(0, 4))), cats = byCat(a), sum = total(a), g = {};
  a.forEach(c => (g[c.date.slice(0, 7)] ||= []).push(c));
  return `<div class="row"><h1>Troškovi</h1><div class="row" style="gap:0"><button class="ico" data-act="yr" data-d="-1" aria-label="Prethodna godina" ${year <= minY ? 'disabled style="opacity:.3"' : ''}><svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><b style="font-weight:600;font-size:18px">${year}.</b><button class="ico" data-act="yr" data-d="1" aria-label="Sledeća godina" ${year >= nowY ? 'disabled style="opacity:.3"' : ''}><svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
${a.length ? `<div><div class="num" style="font-size:52px;color:var(--or2)">${fmt(sum)} din</div><div class="mut" style="margin-top:6px">ukupno ove godine</div></div>
<div class="card" style="display:flex;flex-direction:column;gap:14px">${cats.map(([c, s]) => `<div><div class="row"><span>${c}</span><span style="font-weight:600">${fmt(s)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${sum ? s / cats[0][1] * 100 : 0}%"></i></div></div>`).join('')}</div>
${Object.entries(g).map(([m, l]) => `<section><div class="row"><h2 style="text-transform:capitalize">${MES[+m.slice(5) - 1]}</h2><span class="mut">${fmt(total(l))} din</span></div><div class="list">${l.map(c => `<button class="row" data-act="${c.fuel ? 'fuel' : 'cost'}" data-id="${c.id}"><span><span class="t">${c.cat}</span><span class="mut">${+c.date.slice(8)}. ${MES[+c.date.slice(5, 7) - 1]}${c.note ? ', ' + esc(c.note) : ''}</span></span><span class="t">${fmt(c.sum)} din</span></button>`).join('')}</div></section>`).join('')}`
      : `<div class="empty"><b>Nema troškova za ${year}.</b>Upiši prvi, na primer parking ili pranje.</div>`}
<button class="btn pri" data-act="cost">Dodaj trošak</button>`;
};
V.gorivo = () => {
  const seg = segments(), last = avg(seg.slice(-3)), allA = avg(seg), [y, m] = today().split('-').map(Number), months = [];
  for (let i = 5; i >= 0; i--) { const t = y * 12 + m - 1 - i, k = Math.floor(t / 12) + '-' + p2(t % 12 + 1); months.push({ n: KR[t % 12], s: total(S.fuel.filter(f => f.date.startsWith(k))) }); }
  const mx = Math.max(...months.map(x => x.s)), n3 = Math.min(3, seg.length), L = fuelAsc().reverse();
  return `<h1>Gorivo</h1>
${last ? `<div style="display:flex;align-items:flex-end;gap:12px"><span class="num" style="font-size:84px;line-height:.85;color:var(--or2)">${fmt(last.per100, 1)}</span><span><span class="t">litara na 100 km</span><span class="mut">${n3 === 1 ? 'poslednji pun rezervoar' : 'prosek poslednja ' + (n3 === 2 ? 'dva' : 'tri') + ' puna rezervoara'}</span></span></div>
<div class="grid"><div class="card"><div class="mut">Ukupan prosek</div><div class="t">${fmt(allA.per100, 1)} l</div></div><div class="card"><div class="mut">Gorivo po km</div><div class="t">${fmt(allA.perKm, 1)} din</div></div></div>`
      : `<div class="empty"><b>${S.fuel.length ? 'Potrošnja stiže posle sledećeg punjenja' : 'Još nema točenja'}</b>Napuni rezervoar do vrha dva puta i upiši kilometražu. Od punog do punog računa se tačna potrošnja.</div>`}
${mx ? `<div class="card"><h2>Potrošeno, u hiljadama dinara</h2><div class="chart">${months.map((x, i) => `<div class="${i === 5 ? 'now' : ''}"><div class="col">${x.s ? fmt(x.s / 1000, 1) : ''}<i style="height:${x.s / mx * 128}px"></i></div><div class="mut" style="margin-top:5px">${x.n}</div></div>`).join('')}</div></div>` : ''}
<button class="btn pri" data-act="fuel">Dodaj točenje</button>
${L.length ? `<section><h2>Točenja</h2><div class="list">${L.map(f => { const s = seg.find(q => q.id === f.id); return `<button class="row" data-act="fuel" data-id="${f.id}"><span><span class="t">${fDate(f.date)}</span><span class="mut">${fmt(f.l, f.l % 1 ? 2 : 0)} l, ${fmt(f.sum / f.l, 1)} din/l${f.full ? '' : ', nije do vrha'}</span></span><span style="text-align:right"><span class="t">${fmt(f.sum)} din</span>${s ? `<span class="mut">${fmt(s.l / s.km * 100, 1)} l/100</span>` : ''}</span></button>`; }).join('')}</div></section>` : ''}`;
};
V.podsetnici = () => {
  const L = remSorted();
  return `<h1>Podsetnici</h1>${L.length ? L.map(({ r, d }) => `<div class="card ${d.hot ? 'hot' : ''}"><div class="row"><span><span class="t" style="font-size:20px">${esc(r.title)}</span><span class="mut">${d.sub}${d.est ? '<br>' + d.est : ''}</span></span><span class="num" style="font-size:28px">${d.big}</span></div>${d.prog != null ? `<div class="bar"><i style="width:${d.prog * 100}%"></i></div>` : ''}
${r.checks ? `<div style="margin-top:8px">${r.checks.map((c, i) => `<label class="chk"><input type="checkbox" data-chk="${r.id}" data-i="${i}" ${c.d ? 'checked' : ''}>${esc(c.t)}</label>`).join('')}</div>` : ''}
<div style="display:flex;gap:24px;margin-top:8px"><button data-act="done" data-id="${r.id}" style="min-height:44px;font-weight:600;${d.hot ? '' : 'color:var(--or2)'}">Završeno</button><button data-act="rem" data-id="${r.id}" style="min-height:44px;font-weight:600;${d.hot ? '' : 'color:var(--mut)'}">Izmeni</button></div></div>`).join('')
    : `<div class="empty"><b>Nema podsetnika</b>Dodaj registraciju, servis ili zamenu guma, po datumu ili po kilometraži.</div>`}
<button class="btn ${L.length ? 'sec' : 'pri'}" data-act="rem">Novi podsetnik</button>${S.rem.some(r => r.km != null && r.km > curKm()) && !kmPerDay() ? '<div class="mut">Procena datuma za rok po kilometraži stiže kad upišeš kilometražu bar dva puta u razmaku od dve nedelje.</div>' : ''}
${window.DEMO ? (l => l.length ? `<section><h2>Obaveštenja koja bi stigla na telefon</h2><div class="list">${l.slice(0, 8).map(x => `<div><span class="t" style="font-size:16px">${fDate(iso(new Date(x.at)))} u 9 h: ${esc(x.title)}</span><span class="mut">${esc(x.text)}</span></div>`).join('')}</div></section>` : '')(planList()) : '<div class="mut">Za datum stiže obaveštenje 30, 7 i 1 dan ranije, i na sam dan. Za kilometražu stiže dve nedelje pre procenjenog datuma i tog dana.</div>'}`;
};
const TABS = { auto: 'Moj auto', troskovi: 'Troškovi', gorivo: 'Gorivo', podsetnici: 'Podsetnici' };
let shown = '';
function render() {
  const main = $('main'), nav = $('nav');
  if (!S.car) { nav.hidden = true; nav.style.display = 'none'; main.innerHTML = '<div class="wrap" style="padding:0">' + formHtml(F.start()) + '</div>'; bind($('form', main), F.start()); return; }
  nav.hidden = false; nav.style.display = '';
  const y = shown === tab ? main.scrollTop : 0; shown = tab;
  main.innerHTML = '<div class="wrap">' + V[tab]() + '</div>'; main.scrollTop = y;
  nav.innerHTML = Object.entries(TABS).map(([k, t]) => `<button data-go="${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(k)}${t}</button>`).join('');
}

/* ---------- unos ---------- */
const inp = (n, l, v, o = {}) => `<label class="f">${l}<input name="${n}" value="${esc(v ?? '')}" ${o.date ? 'type="date"' : `type="text" inputmode="${o.text ? 'text' : 'decimal'}" autocomplete="off"`} ${o.ph ? `placeholder="${o.ph}"` : ''} maxlength="60">${o.hint ? `<small>${o.hint}</small>` : ''}</label>`;
const chips = (n, l, xs, v) => `<fieldset class="chips"><legend>${l}</legend>${xs.map(x => `<label><input type="radio" name="${n}" value="${x}" ${x === v ? 'checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>`;
const formHtml = f => `<form novalidate><h1>${f.title}</h1>${f.body}<p class="err" role="alert"></p><button class="btn pri">${f.ok || 'Sačuvaj'}</button>${f.extra || ''}</form>`;
const bad = m => { throw new Error(m); };
function need(v, m, min = 0) { return v == null || isNaN(v) || v < min ? bad(m) : v; }
const opt = (v, m) => v == null ? null : isNaN(v) ? bad(m) : v;
/* skok preko 5.000 km je obično cifra viška: traži potvrdu drugim pritiskom */
let jumpOk = null;
function checkJump(km) { const d = km - curKm(); if (d > 5000 && jumpOk !== km) { jumpOk = km; bad('To je ' + fmt(d) + ' km više od poslednje kilometraže. Ako je tačno, pritisni Sačuvaj još jednom.'); } jumpOk = null; }
const put = (list, o) => { const i = S[list].findIndex(x => x.id === o.id); if (i < 0) S[list].push(o); else S[list][i] = o; };
function bind(form, f) {
  const d = () => Object.fromEntries(new FormData(form)); if (f.init) f.init(form, d);
  form.addEventListener('submit', e => { e.preventDefault(); const err = $('.err', form); err.textContent = '';
    try { const msg = f.save(d()); if (sheet.open) sheet.close(); save(); if (msg) toast(msg); } catch (x) { err.textContent = x.message; err.scrollIntoView({ block: 'center' }); } });
}
const sheet = $('dialog');
function open(f) { jumpOk = null; sheet.innerHTML = formHtml(f); bind($('form', sheet), f); sheet.showModal(); sheet.scrollTop = 0; }
const foot = id => (id ? '<button type="button" class="btn del" data-act="del">Obriši</button>' : '') + '<button type="button" class="btn quiet" data-act="close">Odustani</button>';
let delFn = null;
const remover = (list, id) => { delFn = id && (() => { const old = S[list]; S[list] = old.filter(x => x.id !== id); sheet.close(); save(); toast('Obrisano.', 'Vrati', () => { S[list] = old; save(); }); }); };
/* ako rok kasni, preskače do prvog narednog u budućnosti */
function nextDate(r) { if (!r.date || !r.everyM) return ''; let n = 1, d; do d = addMonths(r.date, r.everyM * n++); while (d <= today()); return d; }
const newReg = date => ({ id: uid(), title: 'Registracija', date, km: null, everyM: 12, everyKm: null, checks: REG.map(t => ({ t, d: false })) });

const F = {
  start: () => ({
    title: 'Dodaj svoj auto', ok: 'Kreni',
    body: `<div class="two" style="grid-template-columns:2fr 1fr">${inp('name', 'Auto', '', { text: 1, ph: 'Marka i model' })}${inp('year', 'Godište', '')}</div>${inp('km', 'Trenutna kilometraža', '')}${inp('reg', 'Registracija ističe', '', { date: 1, hint: 'Možeš i kasnije' })}<div class="two">${inp('skm', 'Sledeći servis na km', '', { hint: 'Možeš i kasnije' })}${inp('sev', 'Servis na svakih km', '', { hint: 'Iz servisne knjige' })}</div>`,
    extra: window.DEMO ? '' : '<button type="button" class="btn quiet" data-act="import">Vrati iz rezervne kopije</button>',
    save(d) {
      const km = Math.round(need(num(d.km), 'Upiši trenutnu kilometražu.')), s = opt(num(d.skm), 'Servis: upiši kilometražu kao broj.'), ev = opt(num(d.sev), 'Servis: upiši razmak kao broj.');
      S.car = { name: d.name.trim() || 'Moj auto', year: d.year.trim(), km, color: 'narandžasta', askKm: true }; S.kmLog = [{ date: today(), km }];
      if (isDate(d.reg)) S.rem.push(newReg(d.reg));
      if (s) S.rem.push({ id: uid(), title: 'Mali servis', date: null, km: Math.round(s), everyM: null, everyKm: ev || null, checks: null });
    }
  }),
  car: () => ({
    title: 'Podešavanja',
    body: `<div class="two" style="grid-template-columns:2fr 1fr">${inp('name', 'Auto', S.car.name, { text: 1 })}${inp('year', 'Godište', S.car.year)}</div><fieldset class="chips sw"><legend>Boja auta</legend>${Object.entries(COLORS).map(([k, c]) => `<label style="--c:${c}"><input type="radio" name="color" value="${k}" aria-label="${k}" ${k === S.car.color ? 'checked' : ''}><span></span></label>`).join('')}</fieldset><label class="chk"><input type="checkbox" name="askKm" ${S.car.askKm ? 'checked' : ''}>Podseti me jednom mesečno da upišem kilometražu</label>`,
    extra: window.DEMO ? '<button type="button" class="btn sec" data-act="reset">Obriši primer i kreni ispočetka</button>' + foot() : `<div style="border-top:1px solid var(--line);padding-top:16px;display:flex;flex-direction:column;gap:8px"><h2>Rezervna kopija</h2><div class="mut">Podaci su samo na ovom telefonu. Sačuvaj kopiju pre promene telefona.</div><button type="button" class="btn sec" data-act="export">Sačuvaj kopiju</button><button type="button" class="btn quiet" data-act="import">Vrati iz kopije</button></div>${foot()}`,
    save(d) { Object.assign(S.car, { name: d.name.trim() || 'Moj auto', year: d.year.trim(), color: d.color || S.car.color, askKm: !!d.askKm }); }
  }),
  km: () => ({
    title: 'Kilometraža', body: inp('km', 'Stanje na satu', fmt(curKm())), extra: foot(),
    save(d) { const km = Math.round(need(num(d.km), 'Upiši kilometražu kao broj.')), mf = Math.max(0, ...S.fuel.map(f => f.km)); if (km < mf) bad('Na točenju je već upisano ' + fmt(mf) + ' km. Ispravi to točenje ili upiši veći broj.'); checkJump(km); S.kmLog = S.kmLog.filter(x => x.km <= km && x.date !== today()).slice(-400); S.kmLog.push({ date: today(), km }); S.car.km = km; }
  }),
  cost: id => {
    const c = S.costs.find(x => x.id === id) || { date: today(), cat: 'Parking' }; remover('costs', id);
    return { title: id ? 'Izmeni trošak' : 'Novi trošak', body: `${inp('sum', 'Iznos u dinarima', c.sum != null ? val(c.sum) : '')}${chips('cat', 'Vrsta', CATS, c.cat)}${inp('date', 'Datum', c.date, { date: 1 })}${inp('note', 'Napomena', c.note, { text: 1 })}`, extra: foot(id),
      save(d) { const sum = need(num(d.sum), 'Upiši iznos kao broj.', .01); if (!isDate(d.date)) bad('Izaberi datum.'); put('costs', { id: id || uid(), date: d.date, sum, cat: d.cat, note: d.note.trim() }); return 'Trošak je sačuvan.'; } };
  },
  fuel: id => {
    const f = S.fuel.find(x => x.id === id) || { date: today(), full: true }; remover('fuel', id);
    return { title: id ? 'Izmeni točenje' : 'Novo točenje', body: `<div class="two">${inp('l', 'Litara', f.l ? fmt(f.l, f.l % 1 ? 2 : 0) : '')}${inp('sum', 'Ukupno din', f.sum != null ? val(f.sum) : '')}</div><div class="mut" data-ppl hidden></div>${inp('km', 'Kilometraža', f.km != null ? fmt(f.km) : '', { hint: id ? '' : 'Poslednje upisano: ' + fmt(curKm()) })}${inp('date', 'Datum', f.date, { date: 1 })}<label class="chk"><input type="checkbox" name="full" ${f.full ? 'checked' : ''}>Napunjeno do vrha</label>`, extra: foot(id),
      init(form, d) { const up = () => { const x = d(), l = num(x.l, 1), s = num(x.sum), o = $('[data-ppl]', form); o.hidden = !(l > 0 && s > 0); if (!o.hidden) o.textContent = fmt(s / l, 1) + ' din po litru'; }; form.addEventListener('input', up); up(); },
      save(d) {
        const l = need(num(d.l, 1), 'Upiši broj litara.', .01), sum = need(num(d.sum), 'Upiši ukupan iznos.', 0), km = Math.round(need(num(d.km), 'Upiši kilometražu.'));
        if (!isDate(d.date)) bad('Izaberi datum.');
        if (d.date > today()) bad('Datum točenja je u budućnosti.');
        const o = S.fuel.filter(x => x.id !== id), a = o.filter(x => x.date < d.date).map(x => x.km), b = o.filter(x => x.date > d.date).map(x => x.km);
        if (a.length && km < Math.max(...a)) bad('Na ranijem točenju je upisano ' + fmt(Math.max(...a)) + ' km. Proveri broj.');
        if (b.length && km > Math.min(...b)) bad('Na kasnijem točenju je upisano ' + fmt(Math.min(...b)) + ' km. Proveri broj ili datum.');
        checkJump(km);
        put('fuel', { id: id || uid(), date: d.date, l, sum, km, full: !!d.full }); return 'Točenje je sačuvano.';
      } };
  },
  rem: id => {
    const r = S.rem.find(x => x.id === id) || {}; remover('rem', id);
    return { title: id ? 'Izmeni podsetnik' : 'Novi podsetnik', body: `${id ? '' : chips('tpl', 'Brzi izbor', TPL)}${inp('title', 'Naziv', r.title, { text: 1 })}<div class="two">${inp('date', 'Rok po datumu', r.date, { date: 1 })}${inp('km', 'Rok na km', r.km != null ? fmt(r.km) : '')}</div><div class="two">${inp('everyM', 'Ponovi na meseci', r.everyM)}${inp('everyKm', 'Ponovi na km', r.everyKm ? fmt(r.everyKm) : '')}</div><div class="mut">Popuni bar jedan rok. Ako se ne ponavlja, ostavi donja polja prazna.</div>`, extra: foot(id),
      init(form) { form.addEventListener('change', e => { if (e.target.name !== 'tpl') return; form.title = ''; form.elements.title.value = e.target.value; if (['Registracija', 'Kasko'].includes(e.target.value)) form.elements.everyM.value = 12; }); },
      save(d) {
        const title = d.title.trim() || bad('Upiši naziv.'), date = isDate(d.date) ? d.date : null, km = opt(num(d.km), 'Rok na km upiši kao broj.');
        if (!date && km == null) bad('Izaberi datum ili upiši kilometražu.');
        const em = opt(num(d.everyM), 'Mesece upiši kao broj.'), ek = opt(num(d.everyKm), 'Ponavljanje na km upiši kao broj.');
        put('rem', { id: id || uid(), title, date, km: km == null ? null : Math.round(km), everyM: em ? Math.round(em) : null, everyKm: ek ? Math.round(ek) : null, checks: r.checks || (!id && title === 'Registracija' ? newReg().checks : null) }); return 'Podsetnik je sačuvan.';
      } };
  },
  done: id => {
    const r = S.rem.find(x => x.id === id), nd = nextDate(r), nk = r.km != null && r.everyKm ? curKm() + r.everyKm : null;
    const cat = /servis/i.test(r.title) ? 'Servis' : /gum/i.test(r.title) ? 'Gume' : /registr/i.test(r.title) ? 'Registracija' : /osigur|kasko/i.test(r.title) ? 'Osiguranje' : 'Ostalo';
    return { title: esc(r.title) + ': završeno', ok: 'Potvrdi', body: `${inp('sum', 'Koliko je koštalo, u dinarima', '', { hint: 'Upisuje se u troškove. Može i prazno.' })}<div class="two">${inp('date', 'Sledeći rok', nd, { date: 1 })}${inp('km', 'Sledeći rok na km', nk != null ? fmt(nk) : '')}</div><div class="mut">Ako oba roka ostanu prazna, podsetnik se briše.</div>`, extra: foot(),
      save(d) {
        const s = opt(num(d.sum), 'Iznos upiši kao broj.'), km = opt(num(d.km), 'Kilometražu upiši kao broj.'), date = isDate(d.date) ? d.date : null;
        if (s) S.costs.push({ id: uid(), date: today(), sum: s, cat, note: cat === r.title ? '' : r.title });
        if (!date && km == null) { S.rem = S.rem.filter(x => x.id !== id); return 'Završeno, podsetnik je obrisan.'; }
        put('rem', { ...r, date, km: km == null ? null : Math.round(km), checks: r.checks && r.checks.map(c => ({ ...c, d: false })) }); return 'Završeno. Sledeći rok je upisan.';
      } };
  }
};

/* ---------- rezervna kopija ---------- */
function doExport() { const name = 'Moj_auto_' + today() + '.json', s = JSON.stringify(S, null, 1); if (N) return N.exportFile(name, s); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
window.onImport = s => {
  let o = null; try { o = clean(JSON.parse(s)); } catch (e) {}
  if (!o || !o.car) { if (sheet.open) sheet.close(); return toast('Ovaj fajl nije kopija aplikacije Moj auto.'); }
  const old = S; S = o; stamp(); if (sheet.open) sheet.close(); save(); toast('Podaci su vraćeni.', 'Poništi', () => { S = old; save(); });
};
window.onExport = ok => { if (sheet.open) sheet.close(); toast(ok ? 'Kopija je sačuvana.' : 'Kopija nije sačuvana. Pokušaj ponovo.'); };
function doImport() { if (N) return N.importFile(); const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => i.files[0] && i.files[0].text().then(window.onImport); i.click(); }

/* ---------- događaji ---------- */
let tt; function toast(m, b, fn) { const t = $('#toast'); clearTimeout(tt); t.innerHTML = '<span>' + esc(m) + '</span>'; if (b) { const x = document.createElement('button'); x.textContent = b; x.onclick = () => { t.hidden = true; fn(); }; t.append(x); } t.hidden = false; tt = setTimeout(() => t.hidden = true, b ? 7000 : 3000); }
document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-act],[data-go]'); if (!b) return;
  if (b.dataset.go) { tab = b.dataset.go; return render(); }
  const a = b.dataset.act, id = b.dataset.id;
  if (a === 'close') sheet.close(); else if (a === 'del') delFn && delFn(); else if (a === 'yr') { year += +b.dataset.d; render(); }
  else if (a === 'reset') { const old = S; S = blank(); tab = 'auto'; sheet.close(); save(); toast('Primer je obrisan.', 'Vrati', () => { S = old; save(); }); }
  else if (a === 'export') doExport(); else if (a === 'import') doImport(); else open(F[a](id));
});
document.addEventListener('change', e => { const c = e.target.dataset && e.target.dataset.chk; if (!c) return; S.rem.find(r => r.id === c).checks[+e.target.dataset.i].d = e.target.checked; save(); });
window.goBack = () => { if (sheet.open) { sheet.close(); return true; } if (S.car && tab !== 'auto') { tab = 'auto'; render(); return true; } return false; };
let day = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && day !== today()) { day = today(); if (S.car && !sheet.open) render(); } });
load(); stamp(); plan(); render();
