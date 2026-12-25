{
const NOW = new Date().getFullYear();
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;
const G = Object.fromEntries(GROUPS.map(g => [g.id, g]));
const D = Object.fromEntries(DYN.map(d => [d.id, d]));
const col = d => G[d.g].c;
const PRESENT = new Set(['r_akp']);
// 是否在 Claude 预览里（预览不允许载入外部网页、图片和视频）
const IN_CLAUDE = /claude|anthropic/i.test(location.hostname) || location.protocol === 'about:';

// ===== 语言 =====
let LANG = 'zh';
try { const s = localStorage.getItem('tr-lang'); if (['zh','bi','en'].includes(s)) LANG = s; } catch (e) {}
const U = k => (UI[k] || [k, k])[LANG === 'en' ? 1 : 0];
const both = (zh, en, sep) => LANG === 'zh' || !en ? esc(zh) : LANG === 'en' ? esc(en) : esc(zh) + (sep ?? ' ') + `<span class="en">${esc(en)}</span>`;
const txt = (zh, en) => LANG === 'en' && en ? en : zh;

const fy = (y, ap) => y == null ? '—' : LANG === 'en' ? (ap ? 'c. ' : '') + (y < 0 ? (-y) + ' BC' : String(y)) : (ap ? '约' : '') + (y < 0 ? '前' + (-y) : String(y));
const span = (s, e, ap, present) => {
  if (s == null && e == null) return LANG === 'en' ? 'date unknown' : '年代不详';
  const a = fy(s, ap), b = e == null ? (present ? (LANG === 'en' ? 'present' : '今') : '—') : fy(e, ap && e < 0);
  return s === e ? a : a + '—' + b.replace(/^(约|c\. )/, '');
};
const yrs = (s, e) => { if (s == null) return null; const t = e ?? NOW; return t - s - (s < 0 && t > 0 ? 1 : 0); };
const dYears = d => yrs(d.s, d.e);
const dSpan = d => span(d.s, d.e, d.approx, PRESENT.has(d.id));
const yrTxt = d => LANG === 'en' ? (d.approx ? 'c. ' : '') + dYears(d) + ' yrs' : (d.approx ? '约' : '') + dYears(d) + '年';
const pEn = d => (EN.periods[d.id] || [d.n, d.full]);
const pN = d => both(d.n, pEn(d)[0]);
const pF = d => both(d.full, pEn(d)[1]);
const pT = d => txt(d.n, pEn(d)[0]);
const gN = g => both(g.n, EN.groups[g.id]);
const cN = c => both(c, EN.cats[c] || EN.pcats[c] || EN.ltypes[c]);

// 君主
const RL = [];
for (const d of DYN) (RUL[d.id] || []).forEach((r, k) => {
  RL.push({i: RL.length, k, dy: d.id, t: r[0], n: r[1], s: r[2], e: r[3], role: r[4], note: r[5], ap: !!r[6], qe: r[7] || r[1]});
});
const byDyn = id => RL.filter(r => r.dy === id);
const short = t => t.replace(/（.*?）/g, '');
const rN = r => both(r.t, r.qe);
const rS = r => txt(short(r.t), r.qe);
const isPM = r => /总理|执行委员会/.test(r.role);
const reign = r => (r.s == null || (r.e == null && !PRESENT.has(r.dy))) ? null : yrs(r.s, r.e);
const reignTxt = r => { const n = reign(r); return n == null ? '' : LANG === 'en' ? (n === 0 ? '<1 yr' : n + ' yrs') : (n === 0 ? '不足1年' : n + '年'); };
const rSpan = r => span(r.s, r.e, r.ap, PRESENT.has(r.dy));
const rByTitle = t => RL.find(r => short(r.t) === t);

// 事件、人物、法律、故事
const EV = EVT.map((e, i) => ({i, s: e[0], e: e[1], t: e[2], dy: e[3], c: e[4], d: e[5], qe: e[6] || e[2]})).sort((a, b) => a.s - b.s || a.i - b.i);
const evYear = e => e.e ? span(e.s, e.e, e.s < -1000) : fy(e.s, e.s < -1000);
const PP = PEO.map((p, i) => ({i, t: p[0], n: p[1], b: p[2], d: p[3], c: p[4], dy: p[5], note: p[6], qe: p[7] || p[1]}));
const pLife = p => p.b == null && p.d == null ? (LANG === 'en' ? 'dates unknown' : '生卒不详') : (p.d == null && p.b > 1900 ? (LANG === 'en' ? 'b. ' + p.b : fy(p.b) + '年生') : fy(p.b, p.b != null && p.b < 0) + '—' + (p.d == null ? '?' : fy(p.d)).replace(/^(约|c\. )/, ''));
const LW = LAW.map((l, i) => ({i, s: l[0], e: l[1], t: l[2], dy: l[3], c: l[4], d: l[5], qe: l[6]})).sort((a, b) => a.s - b.s || a.i - b.i);
const lYear = l => l.e ? span(l.s, l.e, l.s < -1000) : fy(l.s, l.s < -1000);
const ST = STORY.map((s, i) => ({i, t: s[0], s: s[1], dy: s[2], d: s[3], q: s[4], qe: s[5], v: s[6]})).sort((a, b) => a.s - b.s);
const pByName = n => PP.find(p => p.t === n);

// 同期中国与世界
const overlap = (s, e, a, b) => s <= (b ?? NOW) && (e ?? NOW) >= a;
const cnOf = (s, e) => CN.filter(c => overlap(s, e ?? s, c[1], c[2]));
const cnTxt = (s, e) => cnOf(s, e).map(c => c[0] + '（' + span(c[1], c[2], c[1] < -1000, true) + '）');
const worldOf = (s, e, n) => { const w = WORLD.filter(x => x[0] >= s && x[0] <= (e ?? NOW)); if (w.length <= n) return w; const step = (w.length - 1) / (n - 1); return Array.from({length: n}, (_, k) => w[Math.round(k * step)]); };

// ===== 外部链接与“在弹窗里阅读” =====
const wikiUrl = (l, q) => `https://${l}.wikipedia.org/wiki/Special:Search?search=${enc(q)}&go=Go`;
const baike = q => 'https://baike.baidu.com/item/' + enc(q.replace(/[（(].*?[)）]/g, '').trim());
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + enc(q);
const links = (zh, en) => `<div class="links">
<button type="button" class="rd" data-wl="zh" data-wt="${esc(zh)}">${LANG === 'en' ? '中文维基 (in page)' : '在这里读中文维基'}</button>
<button type="button" class="rd" data-wl="en" data-wt="${esc(en)}">${LANG === 'zh' ? '在这里读英文维基' : 'Read English Wikipedia here'}</button></div>
<div class="links small2"><a class="alt" href="${wikiUrl('zh', zh)}" target="_blank" rel="noopener">中文维基 ↗</a><a class="alt" href="${wikiUrl('en', en)}" target="_blank" rel="noopener">English Wikipedia ↗</a><a class="alt" href="${baike(zh)}" target="_blank" rel="noopener">百度百科 ↗</a><a class="alt" href="${ytSearch(en + ' history')}" target="_blank" rel="noopener">YouTube ↗</a></div>`;
const vidOf = key => VIDEO.filter(v => v[2] === key);
const vidBlock = v => IN_CLAUDE
  ? `<div class="vid"><div class="vcap">▶ ${esc(v[1])}</div><a class="btn" href="https://www.youtube.com/watch?v=${esc(v[0])}" target="_blank" rel="noopener">${LANG === 'en' ? 'Watch on YouTube' : '在 YouTube 观看'} ↗</a></div>`
  : `<div class="vid"><div class="vcap">▶ ${esc(v[1])}</div><div class="vbox" data-vid="${esc(v[0])}"><button type="button" class="vplay">${LANG === 'en' ? 'Play video' : '点击播放视频'}</button></div><a class="small" href="https://www.youtube.com/watch?v=${esc(v[0])}" target="_blank" rel="noopener">${LANG === 'en' ? 'Open on YouTube' : '在 YouTube 打开'} ↗</a></div>`;
const picBlock = (q, l) => `<div class="pics" data-pq="${esc(q)}" data-pl="${l || 'en'}"></div>`;

// ===== 维基百科 API（在 GitHub 网页版可用）=====
const wcache = new Map();
const wfetch = async url => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(url, {signal: c.signal}); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(t); } };
const api = l => `https://${l}.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*`;
const resolveTitle = async (l, q) => {
  const k = 't|' + l + '|' + q; if (wcache.has(k)) return wcache.get(k);
  let j = await wfetch(api(l) + '&action=query&redirects=1&titles=' + enc(q));
  const p = j.query && j.query.pages && j.query.pages[0];
  let title = p && !p.missing && !p.invalid ? p.title : null;
  if (!title) { j = await wfetch(api(l) + '&action=query&list=search&srlimit=1&srsearch=' + enc(q)); title = j.query && j.query.search && j.query.search[0] && j.query.search[0].title; }
  wcache.set(k, title || null); return title || null;
};
const SKIPNS = /^(File|Special|Help|Wikipedia|Category|Template|Portal|Talk|User|Module|Draft|文件|特殊|帮助|分类|模板|主题|讨论|用户|Wikipedia)[:：]/i;
const cleanHtml = (html, l) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,noscript,.mw-editsection,.navbox,.vertical-navbox,.sistersitebox,.metadata,.ambox,.mbox-small,sup.reference,.mw-references-wrap,.reflist,.references,.mw-empty-elt,.noprint,.portalbox,.authority-control').forEach(n => n.remove());
  doc.querySelectorAll('*').forEach(n => { for (const a of [...n.attributes]) { const nm = a.name.toLowerCase(); if (nm.startsWith('on') || nm === 'style' || nm === 'srcset' || nm === 'id') n.removeAttribute(a.name); } });
  doc.querySelectorAll('img').forEach(im => { let s = im.getAttribute('src') || ''; if (s.startsWith('//')) s = 'https:' + s; if (!/^https:\/\/upload\.wikimedia\.org\//.test(s)) { im.remove(); return; } im.setAttribute('src', s); im.setAttribute('loading', 'lazy'); im.removeAttribute('width'); im.removeAttribute('height'); });
  doc.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || '';
    let t = ''; try { t = h.startsWith('/wiki/') ? decodeURIComponent(h.slice(6).split('#')[0]).replace(/_/g, ' ') : ''; } catch (e) { t = ''; }
    if (t && !SKIPNS.test(t)) { a.setAttribute('data-wl', l); a.setAttribute('data-wt', t); a.setAttribute('href', '#'); a.setAttribute('class', 'wl'); }
    else if (/^https?:\/\//.test(h)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
    else a.removeAttribute('href'); });
  doc.querySelectorAll('table').forEach(t => { const w = doc.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.appendChild(t); });
  return doc.body.innerHTML;
};
const loadArticle = async (l, q) => {
  const title = await resolveTitle(l, q); if (!title) throw new Error('notfound');
  const k = 'a|' + l + '|' + title; if (wcache.has(k)) return wcache.get(k);
  const j = await wfetch(api(l) + '&action=parse&prop=text&redirects=1&disableeditsection=1&disablelimitreport=1' + (l === 'zh' ? '&variant=zh-cn&uselang=zh-cn' : '') + '&page=' + enc(title));
  if (!j.parse) throw new Error('parse');
  const res = {title: j.parse.title, html: cleanHtml(j.parse.text, l)}; wcache.set(k, res); return res;
};
const BADIMG = /flag|icon|logo|symbol|commons-|wiki|coat of arms|seal of|map of|locator|signature|question|edit-|ambox|crystal|portal|disambig/i;
const loadPics = async box => {
  const q = box.dataset.pq, l = box.dataset.pl || 'en';
  try {
    const title = await resolveTitle(l, q); if (!title) { box.remove(); return; }
    const j = await wfetch(api(l) + '&action=query&redirects=1&generator=images&gimlimit=40&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&titles=' + enc(title));
    const ps = ((j.query && j.query.pages) || []).filter(p => p.imageinfo && /jpeg|png|webp/.test(p.imageinfo[0].mime) && !BADIMG.test(p.title)).slice(0, 10);
    if (!ps.length) { box.remove(); return; }
    box.innerHTML = `<h3>${LANG === 'en' ? 'Pictures (Wikimedia Commons)' : '图片（来自维基共享资源）'}</h3><div class="gal">${ps.map(p => { const ii = p.imageinfo[0], cap = p.title.replace(/^(File|文件):/, '').replace(/\.[a-z]+$/i, '').replace(/_/g, ' ');
      return `<button type="button" class="gimg" data-img="${esc(ii.url)}" data-imgt="${esc(cap)}" data-imgp="${esc(ii.descriptionurl)}"><img src="${esc(ii.thumburl)}" alt="${esc(cap)}" loading="lazy"></button>`; }).join('')}</div><p class="small">${LANG === 'en' ? 'Tap a picture to enlarge. Each picture belongs to its author; open the file page for its licence.' : '点图片可放大。图片版权归各自作者，放大后可点开查看许可。'}</p>`;
    box.querySelectorAll('img').forEach(im => { im.onerror = () => im.parentElement.remove(); });
  } catch (e) { box.remove(); }
};

// ===== 主题（默认浅色）=====
const setTheme = dark => {
  document.documentElement.classList.toggle('dark', dark);
  $('themeBtn').textContent = dark ? U('light') : U('dark');
  $('themeBtn').setAttribute('aria-pressed', dark);
  try { localStorage.setItem('tr-theme', dark ? 'dark' : 'light'); } catch (e) {}
};
let dark0 = false; try { dark0 = localStorage.getItem('tr-theme') === 'dark'; } catch (e) {}
$('themeBtn').onclick = () => setTheme(!document.documentElement.classList.contains('dark'));

// ===== 地图 =====
const K = MAPK;
const BB = BASE.map(b => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const m of b[2].matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) { const x = +m[1], y = +m[2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, x1, y0, y1]; });
const landCache = {};
const landFor = vk => { if (landCache[vk]) return landCache[vk]; const v = VIEWS_MAP[vk], a = v[0] * K - 2, b = v[2] * K + 2, c = -v[3] - 2, e = -v[1] + 2;
  return landCache[vk] = BASE.filter((x, i) => BB[i][1] >= a && BB[i][0] <= b && BB[i][3] >= c && BB[i][2] <= e).map(x => x[2]).join(''); };
const TUR = (BASE.find(b => b[0] === 'TUR') || ['', '', ''])[2];
const ERA = {ist:[[-700,'拜占庭','Byzantion'],[330,'君士坦丁堡','Constantinople'],[1453,'伊斯坦布尔','Istanbul']],ank:[[-1000,'安库拉','Ancyra'],[1100,'安哥拉','Angora'],[1923,'安卡拉','Ankara']],izm:[[-3000,'士麦那','Smyrna'],[1923,'伊兹密尔','İzmir']],iznik:[[-320,'尼西亚','Nicaea'],[1331,'伊兹尼克','İznik']],izmit:[[-265,'尼科米底亚','Nicomedia'],[1337,'伊兹密特','İzmit']],bursa:[[-200,'普鲁萨','Prusa'],[1326,'布尔萨','Bursa']],edirne:[[125,'阿德里安堡','Adrianople'],[1369,'埃迪尔内','Edirne']],konya:[[-1000,'以哥念','Iconium'],[1077,'科尼亚','Konya']],kayseri:[[-1000,'马扎卡','Mazaka'],[17,'凯撒利亚','Caesarea'],[1077,'开塞利','Kayseri']],trab:[[-760,'特拉佩祖斯','Trapezus'],[1461,'特拉布宗','Trabzon']],antioch:[[-300,'安条克','Antioch'],[1939,'安塔基亚','Antakya']],edessa:[[-300,'埃德萨','Edessa'],[1144,'乌尔法','Urfa'],[1984,'尚勒乌尔法','Şanlıurfa']],amida:[[-1000,'阿米达','Amida'],[1077,'迪亚巴克尔','Diyarbakır']],antalya:[[-160,'阿塔利亚','Attaleia'],[1207,'安塔利亚','Antalya']],alanya:[[-300,'科拉凯西乌姆','Coracesium'],[1221,'阿莱伊耶','Alaiye'],[1933,'阿拉尼亚','Alanya']],sivas:[[-60,'塞巴斯蒂亚','Sebasteia'],[1077,'锡瓦斯','Sivas']],malatya:[[-1500,'梅利德','Melid'],[-100,'梅利泰内','Melitene'],[1077,'马拉蒂亚','Malatya']],erzurum:[[400,'狄奥多西波利斯','Theodosiopolis'],[1077,'埃尔祖鲁姆','Erzurum']],samsun:[[-600,'阿米索斯','Amisos'],[1077,'萨姆松','Samsun']],manisa:[[-300,'马格尼西亚','Magnesia'],[1300,'马尼萨','Manisa']],thess:[[-315,'塞萨洛尼卡','Thessalonica'],[1430,'萨洛尼卡','Selanik'],[1912,'塞萨洛尼基','Thessaloniki']],halic:[[-1000,'哈利卡纳苏斯','Halicarnassus'],[1500,'博德鲁姆','Bodrum']],perg:[[-1000,'帕加马','Pergamon'],[1300,'贝尔加马','Bergama']],tushpa:[[-900,'图什帕','Tushpa'],[700,'凡城','Van']],kutahya:[[-300,'科提埃昂','Cotyaeum'],[1100,'屈塔希亚','Kütahya']],gallip:[[-500,'卡利波利斯','Kallipolis'],[1354,'盖利博卢','Gelibolu']],sinop:[[-700,'锡诺佩','Sinope'],[1214,'锡诺普','Sinop']],amasya:[[-300,'阿马西亚','Amaseia'],[1100,'阿马西亚','Amasya']],ephesus:[[-1000,'以弗所','Ephesus'],[1400,'塞尔丘克','Selçuk']],kanesh:[[-2000,'卡内什','Kanesh'],[1900,'屈尔泰佩','Kültepe']],hattusa:[[-1700,'哈图沙','Hattusa'],[1900,'博阿兹卡莱','Boğazkale']],gordion:[[-900,'戈尔迪乌姆','Gordion']],sardis:[[-700,'萨第斯','Sardis']],miletus:[[-1000,'米利都','Miletus']],troy:[[-3000,'特洛伊','Troy']]};
const latinOf = s => { const m = String(s).match(/[A-Za-zÀ-žĞğİıŞşÇçÖöÜü][^（(]*/); return m ? m[0].trim() : s; };
const plName = (k, y) => { const a = ERA[k]; let zh, en;
  if (a && a.length) { let it = a[0]; for (const e of a) if (y >= e[0]) it = e; zh = it[1]; en = it[2] || zh; }
  else { zh = PL[k][1].split(/[ （]/)[0]; en = latinOf(PL[k][1]); }
  return LANG === 'en' ? en : LANG === 'bi' ? zh + ' ' + en : zh; };
const centroid = pts => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };
const P = (lon, lat) => (lon * K).toFixed(2) + ',' + (-lat).toFixed(2);
const drawMap = (box, id) => {
  const d = D[id], m = d.m, vk = VIEWS_MAP[m.v] ? m.v : 'ana', v = VIEWS_MAP[vk], LAND = landFor(vk);
  const x0 = v[0] * K, y0 = -v[3], W = (v[2] - v[0]) * K, H = v[3] - v[1];
  const cw = box.clientWidth || 360, u = W / cw, fs = 12 * u, fsT = (m.a.length > 4 ? 11 : 13) * u, c = col(d), cid = 'cl-' + id + '-' + box.id;
  let s = `<svg viewBox="${x0.toFixed(2)} ${y0.toFixed(2)} ${W.toFixed(2)} ${H.toFixed(2)}" role="img" aria-label="${esc(d.full)}"><defs><clipPath id="${cid}"><path d="${LAND}"/></clipPath></defs>`;
  s += `<path class="land" d="${LAND}" stroke-width="${(0.6 * u).toFixed(3)}"/>`;
  s += `<g clip-path="url(#${cid})">` + m.a.map(([n, pts]) => `<path d="M${pts.map(p => P(p[0], p[1])).join('L')}Z" fill="${c}" fill-opacity=".42" stroke="${c}" stroke-width="${(1.2 * u).toFixed(3)}" stroke-linejoin="round"/>`).join('') + '</g>';
  if (d.g === 'republic') s += `<path d="${TUR}" fill="${c}" fill-opacity=".35"/>`;
  s += `<path class="tur" d="${TUR}" stroke-width="${(1.8 * u).toFixed(3)}" stroke-dasharray="${(5 * u).toFixed(2)} ${(3 * u).toFixed(2)}"/>`;
  s += m.a.map(([n, pts]) => { const [cx, cy] = centroid(pts); return `<text class="tl" x="${(cx * K).toFixed(2)}" y="${(-cy).toFixed(2)}" font-size="${fsT.toFixed(3)}" stroke-width="${(3 * u).toFixed(3)}" text-anchor="middle">${esc(n)}</text>`; }).join('');
  s += m.p.filter(k => PL[k]).map(k => { const p = PL[k], x = p[2] * K, y = -p[3];
    return `<circle class="dot" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(3.2 * u).toFixed(3)}" stroke-width="${(1 * u).toFixed(3)}"/><text class="pl" x="${(x + 5 * u).toFixed(2)}" y="${(y + 4 * u).toFixed(2)}" font-size="${fs.toFixed(3)}" stroke-width="${(3 * u).toFixed(3)}">${esc(plName(k, d.s))}</text>`; }).join('');
  box.innerHTML = s + '</svg>';
};
const mapLegend = id => { const d = D[id];
  return `<span><i></i>${LANG === 'en' ? 'Modern border of Turkey' : '今日土耳其国界'}</span>${d.m.a.length ? `<span style="--c:${col(d)}"><b></b>${LANG === 'en' ? 'Approximate extent: ' + esc(pEn(d)[0]) : esc(d.n) + '的示意范围'}</span>` : `<span>${LANG === 'en' ? 'No extent drawn; main places only' : '本时期没有画范围，只标出主要地点'}</span>`}`; };
const L4 = () => LANG === 'en' ? ['Name on map', 'Old names', 'Today', 'Note'] : ['地图上的名字', '古称演变', '今天', '说明'];
const plHead = withMap => { const h = L4(); return `<thead><tr>${withMap ? `<th>${h[0]}</th>` : ''}<th>${h[1]}</th><th>${h[2]}</th><th>${h[3]}</th></tr></thead>`; };
const plRows = (keys, y, withMap) => { const h = L4(); return keys.filter(k => PL[k]).map(k => { const p = PL[k];
  return `<tr>${withMap ? `<td data-lb="${h[0]}"><b>${esc(plName(k, y))}</b></td>` : ''}<td data-lb="${h[1]}">${esc(p[0])}</td><td data-lb="${h[2]}">${withMap ? esc(p[1]) : '<b>' + esc(p[1]) + '</b>'}</td><td data-lb="${h[3]}">${esc(p[4])}</td></tr>`; }).join(''); };

// ===== 关系图 =====
const EK = {fam: ['#2b5d9c', '亲属/继承', 'Family'], mar: ['#c8102e', '婚姻', 'Marriage'], ally: ['#1f7a5a', '辅佐/师徒/盟友', 'Service / ally'], foe: ['#b7791f', '敌对（虚线）', 'Rivalry (dashed)'], x: ['#8a8790', '其他', 'Other']};
const layoutCache = {};
const layout = (g, W, H) => {
  const key = g.id + '|' + W + '|' + H; if (layoutCache[key]) return layoutCache[key];
  const n = g.n.length, idx = Object.fromEntries(g.n.map((x, i) => [x[0], i]));
  const pos = g.n.map((x, i) => [W / 2 + W * .35 * Math.cos(i / n * 2 * Math.PI), H / 2 + H * .35 * Math.sin(i / n * 2 * Math.PI)]);
  const E = g.e.map(e => [idx[e[0]], idx[e[1]]]).filter(e => e[0] != null && e[1] != null);
  const k = Math.sqrt(W * H / n) * .9;
  for (let it = 0; it < 500; it++) {
    const t = (1 - it / 500) * W * .06, f = pos.map(() => [0, 0]);
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { let dx = pos[a][0] - pos[b][0], dy = pos[a][1] - pos[b][1]; const dd = Math.hypot(dx, dy) || .1, r = k * k / dd; dx /= dd; dy /= dd; f[a][0] += dx * r; f[a][1] += dy * r; f[b][0] -= dx * r; f[b][1] -= dy * r; }
    for (const [a, b] of E) { let dx = pos[a][0] - pos[b][0], dy = pos[a][1] - pos[b][1]; const dd = Math.hypot(dx, dy) || .1, r = dd * dd / k; dx /= dd; dy /= dd; f[a][0] -= dx * r; f[a][1] -= dy * r; f[b][0] += dx * r; f[b][1] += dy * r; }
    for (let a = 0; a < n; a++) { f[a][0] += (W / 2 - pos[a][0]) * k / 2500; f[a][1] += (H / 2 - pos[a][1]) * k / 2500; const m = Math.hypot(f[a][0], f[a][1]) || 1; pos[a][0] += f[a][0] / m * Math.min(m, t); pos[a][1] += f[a][1] / m * Math.min(m, t); }
  }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pos) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const pad = .12; const out = pos.map(p => [W * pad + (p[0] - x0) / ((x1 - x0) || 1) * W * (1 - 2 * pad), H * .08 + (p[1] - y0) / ((y1 - y0) || 1) * H * .82]);
  return layoutCache[key] = out;
};
const nodeAttr = nd => { if (nd[2] === 'r') { const r = rByTitle(nd[3]); if (r) return `data-r="${r.i}"`; } if (nd[2] === 'p') { const p = pByName(nd[3]); if (p) return `data-p="${p.i}"`; } return `data-wl="zh" data-wt="${esc(nd[3])}"`; };
const nodeName = nd => { if (LANG !== 'en') return nd[1]; let en = null; if (nd[2] === 'r') { const r = rByTitle(nd[3]); en = r && r.qe; } else if (nd[2] === 'p') { const p = pByName(nd[3]); en = p && p.qe; } return en || nd[1]; };
const drawGraph = (box, g) => {
  const cw = box.clientWidth || 360, W = 1000, H = cw < 600 ? 1350 : 720, u = W / cw;
  const pos = layout(g, W, H), idx = Object.fromEntries(g.n.map((x, i) => [x[0], i]));
  const fs = 13 * u, fe = 10.5 * u, R = 9 * u;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(g.t)}">`;
  s += g.e.map(e => { const a = pos[idx[e[0]]], b = pos[idx[e[1]]]; if (!a || !b) return ''; const c = (EK[e[3]] || EK.x)[0];
    return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${(2 * u).toFixed(2)}" stroke-opacity=".75"${e[3] === 'foe' ? ` stroke-dasharray="${(6 * u).toFixed(1)} ${(4 * u).toFixed(1)}"` : ''}/>`; }).join('');
  if (LANG !== 'en') s += g.e.map(e => { const a = pos[idx[e[0]]], b = pos[idx[e[1]]]; if (!a || !b) return ''; const c = (EK[e[3]] || EK.x)[0];
    return `<text class="el" x="${((a[0] + b[0]) / 2).toFixed(1)}" y="${((a[1] + b[1]) / 2).toFixed(1)}" font-size="${fe.toFixed(1)}" fill="${c}" stroke-width="${(3 * u).toFixed(1)}" text-anchor="middle">${esc(e[2].length > 12 ? e[2].slice(0, 11) + '…' : e[2])}</text>`; }).join('');
  s += g.n.map((nd, i) => { const p = pos[i], c = nd[2] === 'x' ? '#8a8790' : col(D[g.g]);
    return `<g class="gn" ${nodeAttr(nd)} role="button" tabindex="0"><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${R.toFixed(1)}" fill="${c}"/><text class="nl" x="${p[0].toFixed(1)}" y="${(p[1] + R + fs).toFixed(1)}" font-size="${fs.toFixed(1)}" stroke-width="${(3.5 * u).toFixed(1)}" text-anchor="middle">${esc(nodeName(nd))}</text></g>`; }).join('');
  box.innerHTML = s + '</svg>';
};
const graphLegend = () => Object.values(EK).map(v => `<span><i style="border-top-color:${v[0]}"></i>${LANG === 'en' ? v[2] : v[1]}</span>`).join('') + `<span><b style="--c:#8a8790"></b>${LANG === 'en' ? 'grey dot: not in this page, opens Wikipedia' : '灰点：本页未收录，点开读维基'}</span>`;
const graphRows = g => { const h = LANG === 'en' ? ['Person', 'Relation', 'Person'] : ['人物', '关系', '人物'];
  return `<div class="scroll"><table class="stack"><thead><tr><th>${h[0]}</th><th>${h[1]}</th><th>${h[2]}</th></tr></thead><tbody>${g.e.map(e => { const a = g.n.find(x => x[0] === e[0]), b = g.n.find(x => x[0] === e[1]); return `<tr><td data-lb="${h[0]}">${esc(nodeName(a))}</td><td data-lb="${h[1]}" style="color:${(EK[e[3]] || EK.x)[0]}">${esc(e[2])}</td><td data-lb="${h[2]}">${esc(nodeName(b))}</td></tr>`; }).join('')}</tbody></table></div>`; };

// ===== 标签 =====
const VIEWS = ['overview','timeline','periods','rulers','events','stories','map','people','graph','laws','media','compare','charts','sources'];
let curView = '';
const show = v => {
  if (!VIEWS.includes(v)) v = 'overview';
  curView = v;
  for (const x of VIEWS) $('v-' + x).classList.toggle('on', x === v);
  for (const b of $('tabs').children) { b.setAttribute('aria-selected', b.dataset.v === v); if (b.dataset.v === v && b.scrollIntoView) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
  if (v === 'timeline') { gw = 0; drawGantt(); }
  if (v === 'map') drawMain();
  if (v === 'graph') drawGraphMain();
};
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; location.hash = b.dataset.v; window.scrollTo({top: 0}); };
addEventListener('hashchange', () => show(location.hash.slice(1)));

// ===== 时间轴 =====
const SEG = [[-9600, -3000, .012], [-3000, -1700, .05], [-1700, -330, .2], [-330, 1300, .42], [1300, 1919, 1], [1919, NOW + 1, 3]];
const Y = y => { let p = 0; for (const [a, b, k] of SEG) { if (y <= b) return p + (Math.max(y, a) - a) * k; p += (b - a) * k; } return p; };
const items = DYN.slice().sort((a, b) => a.s - b.s);
const laneEnd = [], lane = {};
for (const d of items) { const e = d.e ?? NOW; let L = laneEnd.findIndex(x => x <= d.s); if (L < 0) { L = laneEnd.length; laneEnd.push(e); } else laneEnd[L] = e; lane[d.id] = L; }
const NL = laneEnd.length;
const TICKS = [-9000, -7000, -5000, -3000, -2000, -1500, -1000, -500, 1, 330, 600, 900, 1071, 1300, 1453, 1600, 1800, 1923, 1950, 2000];
let gw = 0;
const drawGantt = () => {
  const g = $('gantt'); const W = g.clientWidth; if (!W || W === gw) return; gw = W;
  const ax = 52, lw = (W - ax) / NL, H = Y(NOW + 1) + 10;
  g.style.height = H + 'px';
  let h = TICKS.map(t => `<div class="tick" style="top:${Y(t).toFixed(1)}px"><span>${esc(fy(t))}</span></div>`).join('');
  for (const d of items) {
    const top = Y(d.s), ht = Math.max(16, Y(d.e ?? NOW) - top), tiny = ht < 34 || lw < 44;
    h += `<button type="button" class="bar${d.period ? ' period' : ''}${tiny ? ' tiny' : ''}" data-d="${d.id}" style="top:${top.toFixed(1)}px;height:${ht.toFixed(1)}px;left:${(ax + lane[d.id] * lw).toFixed(1)}px;width:${(lw - 3).toFixed(1)}px;background-color:${col(d)}" aria-label="${esc(pT(d) + ' ' + dSpan(d))}"><b>${esc(pT(d))}</b>${tiny ? '' : esc(dSpan(d))}</button>`;
  }
  g.innerHTML = h;
};
const ganttRO = new ResizeObserver(() => { if (curView === 'timeline') { gw = 0; drawGantt(); } });
ganttRO.observe($('gantt'));

// ===== 地图标签页 =====
let mcur = 'hitnew';
try { const s = localStorage.getItem('tr-map'); if (s && D[s]) mcur = s; } catch (e) {}
const drawMain = () => {
  const d = D[mcur];
  drawMap($('mapMain'), mcur);
  $('mlegend').innerHTML = mapLegend(mcur) + `<span><button type="button" class="chip" data-d="${d.id}">${LANG === 'en' ? 'Open ' + esc(pEn(d)[0]) : '打开“' + esc(d.n) + '”详情'}</button></span>`;
  $('mplTitle').textContent = LANG === 'en' ? 'Places in this period' : d.n + '时期的主要地名';
  $('mpl').innerHTML = plHead(true) + '<tbody>' + plRows(d.m.p, d.s, true) + '</tbody>';
};
const mapGo = id => { mcur = id; $('msel').value = id; try { localStorage.setItem('tr-map', id); } catch (e) {} drawMain(); };
$('msel').addEventListener('input', () => mapGo($('msel').value));
const ORDER = DYN.map(d => d.id);
$('mPrev').onclick = () => { const k = ORDER.indexOf(mcur); if (k > 0) mapGo(ORDER[k - 1]); };
$('mNext').onclick = () => { const k = ORDER.indexOf(mcur); if (k < ORDER.length - 1) mapGo(ORDER[k + 1]); };
let mw = 0;
const mapRO = new ResizeObserver(() => { const w = $('mapMain').clientWidth; if (curView === 'map' && w && w !== mw) { mw = w; drawMain(); } });
mapRO.observe($('mapMain'));

// ===== 关系图标签页 =====
let gcur = RELG[0].id;
const drawGraphMain = () => { const g = RELG.find(x => x.id === gcur);
  $('gdesc').innerHTML = esc(g.d) + ` <button type="button" class="chip" data-d="${g.g}">${pN(D[g.g])}</button>`;
  drawGraph($('graphMain'), g); $('glegend').innerHTML = graphLegend(); $('grows').innerHTML = graphRows(g); };
$('gsel').addEventListener('input', () => { gcur = $('gsel').value; drawGraphMain(); });
let ggw = 0;
const graphRO = new ResizeObserver(() => { const w = $('graphMain').clientWidth; if (curView === 'graph' && w && w !== ggw) { ggw = w; drawGraphMain(); } });
graphRO.observe($('graphMain'));

// ===== 列表 =====
let ecat = '', pcat = '', lcat = '';
const chipRow = (el, list, cur, attr) => { $(el).innerHTML = ['', ...list].map(c => `<button type="button" class="chip${c === cur ? ' sel' : ''}" ${attr}="${esc(c)}" aria-pressed="${c === cur}">${c ? cN(c) : esc(U('all_cats'))}</button>`).join(''); };
const dynOpts = all => (all ? `<option value="">${esc(all)}</option>` : '') + GROUPS.map(g => `<optgroup label="${esc(txt(g.n, EN.groups[g.id]))}">${DYN.filter(d => d.g === g.id).map(d => `<option value="${d.id}">${esc(txt(d.full, pEn(d)[1]))}</option>`).join('')}</optgroup>`).join('');
const grpOpts = all => `<option value="">${esc(all)}</option>` + GROUPS.map(g => `<option value="${g.id}">${esc(txt(g.n, EN.groups[g.id]))}</option>`).join('');
const keepSel = (id, html) => { const v = $(id).value; $(id).innerHTML = html; $(id).value = v; };
const rRow = r => { const d = D[r.dy];
  return `<button type="button" class="row" style="--c:${col(d)}" data-r="${r.i}"><span><span class="t">${rN(r)}</span><span class="s">${esc(r.role)} · ${esc(r.n)}</span></span><span class="y"><b>${esc(rSpan(r))}</b>${esc(reignTxt(r))}</span></button>`; };
const drawRulers = () => {
  const q = $('rq').value.trim().toLowerCase(), dy = $('rd').value, so = $('rs').value;
  let list = RL.filter(r => (!dy || r.dy === dy) && (!q || [r.t, r.n, r.role, r.note, D[r.dy].n, r.qe].join(' ').toLowerCase().includes(q)));
  $('rcount').textContent = LANG === 'en' ? `${list.length} rulers` : `共 ${list.length} 位`;
  if (so === 'l') { list = list.filter(r => reign(r) != null && !r.ap).sort((a, b) => reign(b) - reign(a)); $('rulerList').innerHTML = `<div class="rlist">${list.map(rRow).join('')}</div>`; return; }
  let h = '', cur = '';
  for (const r of list) { if (r.dy !== cur) { if (cur) h += '</div>'; cur = r.dy; const d = D[cur]; h += `<div class="ghead" style="--c:${col(d)}">${pF(d)}<span class="small">${esc(dSpan(d))}</span></div><div class="rlist">`; } h += rRow(r); }
  if (cur) h += '</div>';
  $('rulerList').innerHTML = h || '<p class="small">—</p>';
};
for (const id of ['rq', 'rd', 'rs']) $(id).addEventListener('input', drawRulers);
const evCard = e => { const d = D[e.dy];
  return `<button type="button" class="ev" style="--c:${col(d)}" data-e="${e.i}"><div class="yr">${esc(evYear(e))}<span class="tag">${esc(pT(d))}</span><span class="tag">${esc(txt(e.c, EN.cats[e.c]))}</span></div><div class="tt">${both(e.t, e.qe, '<br>')}</div><div class="ds">${esc(e.d)}</div></button>`; };
const drawEvents = () => {
  const q = $('eq').value.trim().toLowerCase(), g = $('eg').value;
  const list = EV.filter(e => (!ecat || e.c === ecat) && (!g || D[e.dy].g === g) && (!q || (e.t + e.d + D[e.dy].n + e.qe).toLowerCase().includes(q)));
  $('ecount').textContent = LANG === 'en' ? `${list.length} events` : `共 ${list.length} 件`;
  $('evList').innerHTML = list.map(evCard).join('') || '<p class="small">—</p>';
};
$('ecats').onclick = e => { const b = e.target.closest('[data-ec]'); if (!b) return; ecat = b.dataset.ec; chipRow('ecats', CATS, ecat, 'data-ec'); drawEvents(); };
$('eq').addEventListener('input', drawEvents); $('eg').addEventListener('input', drawEvents);
const pCard = p => { const d = D[p.dy];
  return `<button type="button" class="pcard" style="--c:${col(d)}" data-p="${p.i}"><h4>${both(p.t, p.qe, '<br>')}</h4><div class="yr">${esc(pLife(p))} · ${esc(txt(p.c, EN.pcats[p.c]))} · ${esc(pT(d))}</div><div class="ds">${esc(p.note)}</div></button>`; };
const drawPeople = () => {
  const q = $('pq').value.trim().toLowerCase(), g = $('pg').value;
  const list = PP.filter(p => (!pcat || p.c === pcat) && (!g || D[p.dy].g === g) && (!q || (p.t + p.n + p.note + p.c + p.qe).toLowerCase().includes(q)));
  $('pcount').textContent = LANG === 'en' ? `${list.length} people` : `共 ${list.length} 位`;
  $('peopleList').innerHTML = list.map(pCard).join('') || '<p class="small">—</p>';
};
$('pcats').onclick = e => { const b = e.target.closest('[data-pc]'); if (!b) return; pcat = b.dataset.pc; chipRow('pcats', PCATS, pcat, 'data-pc'); drawPeople(); };
$('pq').addEventListener('input', drawPeople); $('pg').addEventListener('input', drawPeople);
const lCard = l => { const d = D[l.dy];
  return `<button type="button" class="ev" style="--c:${col(d)}" data-l="${l.i}"><div class="yr">${esc(lYear(l))}<span class="tag">${esc(pT(d))}</span><span class="tag">${esc(txt(l.c, EN.ltypes[l.c]))}</span></div><div class="tt">${both(l.t, l.qe, '<br>')}</div><div class="ds">${esc(l.d)}</div></button>`; };
const drawLaws = () => { const list = LW.filter(l => !lcat || l.c === lcat); $('lcount').textContent = LANG === 'en' ? `${list.length} items` : `共 ${list.length} 项`; $('lawList').innerHTML = list.map(lCard).join(''); };
$('lcats').onclick = e => { const b = e.target.closest('[data-lc]'); if (!b) return; lcat = b.dataset.lc; chipRow('lcats', LTYPES, lcat, 'data-lc'); drawLaws(); };
const bars = (el, rows, max) => { max = max || Math.max(...rows.map(r => r.v));
  $(el).innerHTML = rows.map(r => `<button type="button" class="brow" style="--c:${r.c}" ${r.a || ''}><span class="lb">${esc(r.l)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.max(1.5, r.v / max * 100).toFixed(1)}%"></span></span><span class="v">${esc(r.t ?? r.v)}</span></button>`).join(''); };

// ===== 弹窗 =====
const hist = [];
const modal = $('modal'), body = $('mbody');
const setHead = (title, c) => { $('mttl').textContent = title; $('shead').style.borderTopColor = c; $('mBack').style.visibility = hist.length < 2 ? 'hidden' : 'visible'; $('mBack').textContent = LANG === 'en' ? '‹ Back' : '‹ 返回'; };
const rChip = r => `<button type="button" class="chip" data-r="${r.i}">${esc(rS(r))}<span class="small"> ${esc(rSpan(r))}</span></button>`;
const eChip = e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(txt(e.t, e.qe))}</button>`;
const pChip = p => `<button type="button" class="chip" data-p="${p.i}">${esc(txt(p.t, p.qe))}</button>`;
const lChip = l => `<button type="button" class="chip" data-l="${l.i}">${esc(lYear(l))} ${esc(txt(l.t, l.qe))}</button>`;
const sChip = s => `<button type="button" class="chip" data-s="${s.i}">📖 ${esc(s.t)}</button>`;
const gChip = g => `<button type="button" class="chip" data-g="${g.id}">🕸 ${esc(g.t)}</button>`;
const H3 = (zh, en) => `<h3>${LANG === 'en' ? en : zh}</h3>`;
const sameTime = (s, e) => { const cn = cnTxt(s, e), w = worldOf(s, e, 4);
  return (cn.length ? H3('同期的中国', 'China at the time') + `<p>${esc(cn.join('、'))}</p>` : '') + (w.length ? H3('同期的世界', 'The world at the time') + `<ul>${w.map(x => `<li>${esc(fy(x[0], x[0] < -1000))}：${esc(x[1])}（${esc(x[2])}）</li>`).join('')}</ul>` : ''); };
const subName = (zh, en) => LANG === 'zh' || !en ? '' : `<div class="en big">${esc(LANG === 'en' ? zh : en)}</div>`;
const after = () => { body.querySelectorAll('.pics').forEach(loadPics); };
const renderEvent = id => {
  const e = EV.find(x => x.i == id), d = D[e.dy], k = EV.indexOf(e), pv = EV[k - 1], nx = EV[k + 1];
  const ys = e.s, ye = e.e ?? e.s;
  const who = RL.filter(r => r.s != null && !isPM(r) && r.s <= ye && (r.e ?? NOW) >= ys);
  const ss = ST.filter(s => s.qe === e.qe || (Math.abs(s.s - e.s) <= 1 && s.dy === e.dy));
  setHead(txt(e.t, e.qe), col(d));
  body.innerHTML = `<h2>${esc(txt(e.t, e.qe))}</h2>${subName(e.t, e.qe)}<div class="sub">${esc(evYear(e))} · ${esc(txt(e.c, EN.cats[e.c]))} · <button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button></div>
<p>${esc(e.d)}</p>
${ss.length ? H3('相关故事', 'Related story') + `<div class="chips">${ss.map(sChip).join('')}</div>` : ''}
${picBlock(e.qe, 'en')}
${who.length ? H3('当时在位的君主与领导人', 'Rulers at the time') + `<div class="chips">${who.slice(0, 14).map(rChip).join('')}</div>` : ''}
${ys >= -2100 ? H3('同期的中国', 'China at the time') + `<p>${esc(cnTxt(ys, ye).join('、'))}</p>` : ''}
${links(e.t.replace(/[《》“”]/g, ''), e.qe)}<div class="nav2"><button type="button" data-e="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹</button><button type="button" data-e="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>›</button></div>`;
};
const render = ([type, id]) => {
  if (type === 'e') renderEvent(id);
  else if (type === 'd') {
    const d = D[id], rs = byDyn(id), es = EV.filter(e => e.dy === id), ps = PP.filter(p => p.dy === id), ls = LW.filter(l => l.dy === id), ss = ST.filter(s => s.dy === id), gs = RELG.filter(g => g.g === id), idx = DYN.indexOf(d);
    setHead(pT(d), col(d));
    body.innerHTML = `<h2>${esc(txt(d.full, pEn(d)[1]))}</h2>${subName(d.full, pEn(d)[1])}<div class="sub">${esc(txt(G[d.g].n, EN.groups[d.g]))} · ${esc(dSpan(d))}（${esc(yrTxt(d))}）</div>
<div class="facts"><div class="w"><span>${LANG === 'en' ? 'Capital / centre' : '都城 / 中心'}</span>${esc(d.cap)}</div><div><span>${d.period ? (LANG === 'en' ? 'Type' : '性质') : (LANG === 'en' ? 'Founder' : '开国君主')}</span>${esc(d.period ? (LANG === 'en' ? 'Period name' : '时期名称') : d.f)}</div><div><span>${LANG === 'en' ? 'Last ruler' : '末代君主'}</span>${esc(d.l)}</div><div><span>${LANG === 'en' ? 'Length' : '存续'}</span>${esc(yrTxt(d))}</div><div><span>${LANG === 'en' ? 'Rulers listed' : '本页收录君主'}</span>${rs.length}</div></div>
<p>${esc(d.d)}</p>${H3('要点', 'Key points')}<ul>${d.h.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
${H3('地图：与今日土耳其对照', 'Map vs. modern Turkey')}<div class="mapbox" id="mapModal"></div><div class="mlegend">${mapLegend(id)}</div>
${d.m.p.length ? `<div class="scroll" style="margin-top:8px"><table class="stack">${plHead(true)}<tbody>${plRows(d.m.p, d.s, true)}</tbody></table></div>` : ''}
${ss.length ? H3('历史故事', 'Stories') + `<div class="chips">${ss.map(sChip).join('')}</div>` : ''}
${gs.length ? H3('人物关系图', 'Relationship map') + `<div class="chips">${gs.map(gChip).join('')}</div>` : ''}
${vidOf(id).map(vidBlock).join('')}
${picBlock(d.qe, 'en')}
${rs.length ? H3(`君主（${rs.length}位）`, `Rulers (${rs.length})`) + `<div class="chips">${rs.map(rChip).join('')}</div>` : ''}
${es.length ? H3(`相关大事（${es.length}件）`, `Events (${es.length})`) + `<div class="chips">${es.map(eChip).join('')}</div>` : ''}
${ps.length ? H3('这一时期的名人', 'People') + `<div class="chips">${ps.map(pChip).join('')}</div>` : ''}
${ls.length ? H3('法律与改革', 'Laws & reforms') + `<div class="chips">${ls.map(lChip).join('')}</div>` : ''}
${sameTime(d.s, d.e)}
${links(d.q, d.qe)}<div class="nav2"><button type="button" data-d="${DYN[idx - 1]?.id || ''}" ${idx ? '' : 'disabled'}>‹ ${esc(DYN[idx - 1] ? pT(DYN[idx - 1]) : '')}</button><button type="button" data-d="${DYN[idx + 1]?.id || ''}" ${idx < DYN.length - 1 ? '' : 'disabled'}>${esc(DYN[idx + 1] ? pT(DYN[idx + 1]) : '')} ›</button></div>`;
    drawMap($('mapModal'), id);
  } else if (type === 'r') {
    const r = RL[id], d = D[r.dy], sib = byDyn(r.dy), k = sib.indexOf(r), pv = sib[k - 1], nx = sib[k + 1];
    const same = r.s != null ? EV.filter(e => e.s >= r.s && e.s <= (r.e ?? NOW)) : EV.filter(e => e.dy === r.dy);
    const gs = RELG.filter(g => g.n.some(nd => nd[2] === 'r' && rByTitle(nd[3]) === r));
    setHead(rS(r), col(d));
    body.innerHTML = `<h2>${esc(txt(r.t, r.qe))}</h2>${subName(r.t, r.qe)}<div class="sub">${esc(r.n)} · <button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button></div>
<div class="facts"><div><span>${LANG === 'en' ? 'Reign / term' : (/总统|总理|议长|主席/.test(r.role) ? '任期' : '在位')}</span>${esc(rSpan(r))}</div><div><span>${LANG === 'en' ? 'Length' : '时长'}</span>${esc(reignTxt(r) || '—')}</div>
<div class="w"><span>${LANG === 'en' ? 'Title' : '身份'}</span>${esc(r.role)}</div><div><span>${LANG === 'en' ? 'Order' : '本时期第几位'}</span>${k + 1} / ${sib.length}</div><div><span>${LANG === 'en' ? 'Original name' : '原文名'}</span>${esc(r.n)}</div></div>
<p>${esc(r.note)}</p>
${gs.length ? H3('人物关系图', 'Relationship map') + `<div class="chips">${gs.map(gChip).join('')}</div>` : ''}
${picBlock(r.qe, 'en')}
${same.length ? H3('在位期间的大事', 'Events in this reign') + `<div class="chips">${same.slice(0, 16).map(eChip).join('')}</div>` : ''}
${r.s != null ? H3('同期的中国', 'China at the time') + `<p>${esc(cnTxt(r.s, r.e ?? (PRESENT.has(r.dy) ? NOW : r.s)).join('、'))}</p>` : ''}
${links(short(r.t), r.qe)}<div class="nav2"><button type="button" data-r="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹ ${pv ? esc(rS(pv)) : ''}</button><button type="button" data-r="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>${nx ? esc(rS(nx)) : ''} ›</button></div>`;
  } else if (type === 'p') {
    const p = PP[id], d = D[p.dy], k = PP.indexOf(p), pv = PP[k - 1], nx = PP[k + 1];
    const same = PP.filter(x => x !== p && x.dy === p.dy), gs = RELG.filter(g => g.n.some(nd => nd[2] === 'p' && nd[3] === p.t));
    setHead(txt(p.t, p.qe), col(d));
    body.innerHTML = `<h2>${esc(txt(p.t, p.qe))}</h2>${subName(p.t, p.qe)}<div class="sub">${esc(p.n)} · <button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button></div>
<div class="facts"><div><span>${LANG === 'en' ? 'Lived' : '生卒'}</span>${esc(pLife(p))}</div><div><span>${LANG === 'en' ? 'Field' : '类别'}</span>${esc(txt(p.c, EN.pcats[p.c]))}</div></div>
<p>${esc(p.note)}</p>
${gs.length ? H3('人物关系图', 'Relationship map') + `<div class="chips">${gs.map(gChip).join('')}</div>` : ''}
${picBlock(p.qe, 'en')}
${same.length ? H3('同一时期的其他名人', 'Others of the period') + `<div class="chips">${same.map(pChip).join('')}</div>` : ''}
${links(p.t, p.qe)}<div class="nav2"><button type="button" data-p="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹</button><button type="button" data-p="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>›</button></div>`;
  } else if (type === 'l') {
    const l = LW.find(x => x.i == id), d = D[l.dy], k = LW.indexOf(l), pv = LW[k - 1], nx = LW[k + 1];
    setHead(txt(l.t, l.qe), col(d));
    body.innerHTML = `<h2>${esc(txt(l.t, l.qe))}</h2>${subName(l.t, l.qe)}<div class="sub">${esc(lYear(l))} · ${esc(txt(l.c, EN.ltypes[l.c]))} · <button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button></div>
<p>${esc(l.d)}</p>${picBlock(l.qe, 'en')}
${links(l.t.replace(/[《》“”]/g, ''), l.qe)}<div class="nav2"><button type="button" data-l="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹</button><button type="button" data-l="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>›</button></div>`;
  } else if (type === 's') {
    const s = ST.find(x => x.i == id), d = D[s.dy], k = ST.indexOf(s), pv = ST[k - 1], nx = ST[k + 1];
    const v = s.v ? (VIDEO.find(x => x[0] === s.v) || [s.v, s.t, '']) : null;
    setHead(s.t, col(d));
    body.innerHTML = `<h2>${esc(s.t)}</h2>${LANG === 'zh' ? '' : `<div class="en big">${esc(s.qe)}</div>`}<div class="sub">${esc(fy(s.s, s.s < -1000))} · <button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button></div>
<div class="story">${esc(s.d)}</div>
${v ? vidBlock(v) : ''}${picBlock(s.qe, 'en')}
${links(s.q, s.qe)}<div class="nav2"><button type="button" data-s="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹ ${pv ? esc(pv.t) : ''}</button><button type="button" data-s="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>${nx ? esc(nx.t) : ''} ›</button></div>`;
  } else if (type === 'g') {
    const g = RELG.find(x => x.id === id);
    setHead(g.t, col(D[g.g]));
    body.innerHTML = `<h2>${esc(g.t)}</h2><div class="sub">${esc(g.d)}</div><div class="mapbox gbox" id="graphModal"></div><div class="mlegend">${graphLegend()}</div>${graphRows(g)}`;
    drawGraph($('graphModal'), g);
  } else if (type === 'img') {
    setHead(id.t, 'var(--ink2)');
    body.innerHTML = `<div class="bigimg"><img src="${esc(id.u)}" alt="${esc(id.t)}"></div><p>${esc(id.t)}</p><div class="links"><a class="alt" href="${esc(id.p)}" target="_blank" rel="noopener">${LANG === 'en' ? 'File page, author and licence' : '查看图片来源、作者与许可'} ↗</a></div>`;
  } else if (type === 'w') {
    const {l, q} = id;
    setHead(q, 'var(--ink2)');
    const ext = `<div class="links small2"><a class="alt" href="${wikiUrl(l, q)}" target="_blank" rel="noopener">${l === 'zh' ? '在新窗口打开中文维基' : 'Open in a new window'} ↗</a><button type="button" class="alt rd" data-wl="${l === 'zh' ? 'en' : 'zh'}" data-wt="${esc(q)}">${l === 'zh' ? '改读英文维基' : '改读中文维基'}</button></div>`;
    body.innerHTML = `<div class="wloading">${LANG === 'en' ? 'Loading Wikipedia…' : '正在载入维基百科……'}</div>`;
    const me = hist[hist.length - 1];
    loadArticle(l, q).then(res => {
      if (hist[hist.length - 1] !== me) return;
      setHead(res.title, 'var(--ink2)');
      body.innerHTML = `<div class="wsrc">${l === 'zh' ? '中文维基百科' : 'English Wikipedia'} · ${esc(res.title)}</div>${ext}<article class="wiki" lang="${l === 'zh' ? 'zh-CN' : 'en'}">${res.html}</article><p class="small">${l === 'zh' ? '内容来自维基百科，按 CC BY-SA 许可使用。' : 'Text from Wikipedia, CC BY-SA.'}</p>${ext}`;
      body.scrollTop = 0;
    }).catch(err => {
      if (hist[hist.length - 1] !== me) return;
      const nf = err && err.message === 'notfound';
      body.innerHTML = `<div class="note">${nf ? (LANG === 'en' ? 'No Wikipedia article was found for this term.' : '维基百科上没有找到这个条目。') : (IN_CLAUDE ? 'Claude 预览的安全设置不允许在页面里载入维基百科。请用下面的按钮在新窗口打开，或使用本页的 GitHub 网页版，那里可以直接在弹窗里阅读。' : (LANG === 'en' ? 'Could not load Wikipedia (network blocked or slow). Use the button below.' : '没能载入维基百科（网络被拦截或太慢），请用下面的按钮在新窗口打开。'))}</div>${ext}`;
    });
  }
  body.scrollTop = 0;
  after();
};
const open = (type, id) => {
  if (id === '' || id == null) return;
  const was = modal.classList.contains('on');
  if (!was) { modal.classList.add('on'); document.body.style.overflow = 'hidden'; }
  hist.push([type, id]); render(hist[hist.length - 1]);
  if (!was) $('mClose').focus({preventScroll: true});
};
const close = () => { modal.classList.remove('on'); hist.length = 0; document.body.style.overflow = ''; body.innerHTML = ''; };
$('mClose').onclick = close;
$('mBack').onclick = () => { if (hist.length > 1) { hist.pop(); render(hist[hist.length - 1]); } };
modal.addEventListener('click', e => { if (e.target === modal) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) close();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('gn')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', {bubbles: true})); } });
document.addEventListener('click', e => {
  const v = e.target.closest('.vplay'); if (v) { const b = v.closest('.vbox'); b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${enc(b.dataset.vid)}?autoplay=1" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; return; }
  const b = e.target.closest('[data-d],[data-r],[data-e],[data-p],[data-l],[data-s],[data-g],[data-wt],[data-img]'); if (!b || b.disabled) return;
  const ds = b.dataset;
  if (ds.wt !== undefined) { e.preventDefault(); open('w', {l: ds.wl || 'zh', q: ds.wt}); }
  else if (ds.img !== undefined) open('img', {u: ds.img, t: ds.imgt, p: ds.imgp});
  else if (ds.d !== undefined) open('d', ds.d);
  else if (ds.r !== undefined) open('r', ds.r === '' ? '' : +ds.r);
  else if (ds.e !== undefined) open('e', ds.e === '' ? '' : +ds.e);
  else if (ds.p !== undefined) open('p', ds.p === '' ? '' : +ds.p);
  else if (ds.l !== undefined) open('l', ds.l === '' ? '' : +ds.l);
  else if (ds.s !== undefined) open('s', ds.s === '' ? '' : +ds.s);
  else open('g', ds.g);
});

// ===== 全部渲染（切换语言时重画）=====
const renderAll = () => {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-CN';
  document.querySelectorAll('[data-i]').forEach(n => { n.textContent = U(n.dataset.i); });
  document.querySelectorAll('[data-ip]').forEach(n => { n.placeholder = U(n.dataset.ip); });
  for (const b of $('langs').children) b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
  setTheme(document.documentElement.classList.contains('dark'));
  const LINE = ['neo1','neo2','chalco','ebronze','assyr','hitold','hitmid','hitnew','phrygia','lydia','achae','alex','pergamon','romrep','romemp','b_const','b_theo','b_leo','b_just','b_hera','b_isau','b_amor','b_mace','b_douk','rum','beylik','o_rise','o_class','o_trans','o_decl','o_tanz','o_end','natstr','r_single','r_multi','r_ozal','r_akp'];
  $('ribbon').innerHTML = LINE.map(id => { const d = D[id]; const n = Math.min(dYears(d), 1500);
    return `<button type="button" data-d="${id}" style="background:${col(d)};flex:${Math.sqrt(n).toFixed(2)} 1 0" aria-label="${esc(pT(d))}"><b>${esc(pT(d))}</b><i>${esc(fy(d.s, d.approx))}</i></button>`; }).join('');
  $('legend').innerHTML = GROUPS.map(g => `<span style="--c:${g.c}">${esc(txt(g.n, EN.groups[g.id]))}</span>`).join('');
  const SL = LANG === 'en' ? ['periods & states', 'rulers & leaders', 'events', 'stories', 'people', 'laws & reforms', 'old & new place names', 'relationship maps'] : ['个时期与政权', '位君主与领导人', '件历史大事', '个历史故事', '位名人', '项法律与改革', '个古今地名', '张人物关系图'];
  $('stats').innerHTML = [DYN.length, RL.length, EV.length, ST.length, PP.length, LW.length, Object.keys(PL).length, RELG.length].map((a, k) => `<div class="stat"><b>${a}</b><span>${SL[k]}</span></div>`).join('');
  $('groups').innerHTML = GROUPS.map(g => { const ds = DYN.filter(d => d.g === g.id);
    const s = Math.min(...ds.map(d => d.s)), e = ds.some(d => d.e == null) ? null : Math.max(...ds.map(d => d.e));
    const nr = RL.filter(r => D[r.dy].g === g.id).length, ne = EV.filter(x => D[x.dy].g === g.id).length;
    return `<div class="gcard" style="--c:${g.c}"><h4>${gN(g)}</h4><div class="small">${esc(span(s, e, s < -1000, true))} · ${LANG === 'en' ? `${ds.length} periods · ${nr} rulers · ${ne} events` : `${ds.length}个时期/政权 · ${nr}位君主 · ${ne}件大事`}</div><div class="chips">${ds.map(d => `<button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button>`).join('')}</div></div>`; }).join('');
  $('ganttScale').textContent = LANG === 'en' ? 'Scale: before 3000 BC about 12 px per 1,000 years; 3000–1700 BC 5 px per century; 1700–330 BC 20 px; 330 BC–1300 42 px; 1300–1919 100 px; after 1919 300 px per century.' : '比例：前3000年以前每千年约12像素；前3000—前1700年每百年约5像素；前1700—前330年每百年约20像素；前330—1300年每百年约42像素；1300—1919年每百年约100像素；1919年以后每百年约300像素。';
  $('dynList').innerHTML = GROUPS.map(g => `<div class="ghead" style="--c:${g.c}">${gN(g)}</div><div class="dgrid">${DYN.filter(d => d.g === g.id).map(d => {
    const nr = byDyn(d.id).length;
    return `<button type="button" class="dcard" style="--c:${col(d)}" data-d="${d.id}"><h4>${pF(d)}</h4><div class="yr">${esc(dSpan(d))} · ${esc(yrTxt(d))}</div><div class="meta">${LANG === 'en' ? 'Centre' : '都城'}：${esc(d.cap)}<br>${d.period ? (LANG === 'en' ? 'Period name' : '时期名称') : (LANG === 'en' ? 'Founder' : '开国') + '：' + esc(d.f)}${nr ? (LANG === 'en' ? ` · ${nr} rulers` : ' · 收录君主' + nr + '位') : ''}</div></button>`; }).join('')}</div>`).join('');
  keepSel('rd', dynOpts(U('all_periods')));
  keepSel('rs', `<option value="t">${esc(U('by_time'))}</option><option value="l">${esc(U('by_len'))}</option>`);
  if (!$('rs').value) $('rs').value = 't';
  keepSel('eg', grpOpts(U('all_eras'))); keepSel('pg', grpOpts(U('all_eras')));
  drawRulers(); chipRow('ecats', CATS, ecat, 'data-ec'); drawEvents();
  chipRow('pcats', PCATS, pcat, 'data-pc'); drawPeople(); chipRow('lcats', LTYPES, lcat, 'data-lc'); drawLaws();
  $('storyList').innerHTML = ST.map(s => { const d = D[s.dy];
    return `<button type="button" class="pcard" style="--c:${col(d)}" data-s="${s.i}"><h4>${both(s.t, s.qe, '<br>')}</h4><div class="yr">${esc(fy(s.s, s.s < -1000))} · ${esc(pT(d))}${s.v ? ' · ▶' : ''}</div><div class="ds">${esc(s.d)}</div></button>`; }).join('');
  $('msel').innerHTML = dynOpts(''); $('msel').value = mcur;
  $('plCount').textContent = Object.keys(PL).length;
  $('plAll').innerHTML = plHead(false) + '<tbody>' + plRows(Object.keys(PL), NOW, false) + '</tbody>';
  $('gsel').innerHTML = RELG.map(g => `<option value="${g.id}">${esc(g.t)}</option>`).join(''); $('gsel').value = gcur;
  $('mediaNote').textContent = IN_CLAUDE ? (LANG === 'en' ? 'This Claude preview cannot play videos or load Wikipedia pictures inside the page. Use the buttons to open them, or open the GitHub version of this page.' : '这个 Claude 预览不允许在页面里播放视频或载入维基图片，请点按钮在新窗口打开，或使用本页的 GitHub 网页版。') : '';
  $('mediaList').innerHTML = VIDEO.map(v => vidBlock(v) + (D[v[2]] ? `<div class="small" style="margin:-4px 0 14px"><button type="button" class="chip" data-d="${v[2]}">${esc(pT(D[v[2]]))}</button></div>` : '')).join('');
  $('cnlink').innerHTML = CNLINK.map(([y, t, d]) => `<div class="ev" style="--c:var(--red)"><div class="yr">${esc(fy(y))}</div><div class="tt">${esc(t)}</div><div class="small" style="font-size:14px">${esc(d)}</div></div>`).join('');
  const CH = LANG === 'en' ? ['Anatolia', 'Dates', 'China at the time', 'World at the time'] : ['安纳托利亚', '年代', '同期中国', '同期世界'];
  $('cmpHead').innerHTML = `<tr>${CH.map(h => `<th>${h}</th>`).join('')}</tr>`;
  $('cmpBody').innerHTML = DYN.slice().sort((a, b) => a.s - b.s).map(d => `<tr><td class="name" data-lb="${CH[0]}"><button type="button" data-d="${d.id}">${pF(d)}</button></td><td data-lb="${CH[1]}">${esc(dSpan(d))}</td><td data-lb="${CH[2]}">${esc(cnTxt(d.s, d.e).join('、'))}</td><td data-lb="${CH[3]}">${worldOf(d.s, d.e, 3).map(w => esc(fy(w[0], w[0] < -1000) + ' ' + w[1])).join('<br>')}</td></tr>`).join('');
  const main = DYN.filter(d => !d.period);
  bars('c1', main.map(d => ({l: pT(d), v: dYears(d), t: (d.approx ? '~' : '') + dYears(d), c: col(d), a: `data-d="${d.id}"`})));
  const top = RL.filter(r => reign(r) != null && !r.ap && !isPM(r) && !/代总统|篡位|王子/.test(r.role)).sort((a, b) => reign(b) - reign(a)).slice(0, 20);
  bars('c2', top.map(r => ({l: rS(r), v: reign(r), t: reign(r), c: col(D[r.dy]), a: `data-r="${r.i}"`})));
  const sult = RL.filter(r => D[r.dy].g === 'ottoman' && !/王子|哈里发/.test(r.role));
  bars('c3', sult.map(r => ({l: rS(r), v: Math.max(reign(r), 0.3), t: reignTxt(r), c: col(D[r.dy]), a: `data-r="${r.i}"`})));
  bars('c4', DYN.filter(d => byDyn(d.id).length).map(d => ({l: pT(d), v: byDyn(d.id).length, c: col(d), a: `data-d="${d.id}"`})));
  bars('c5', GROUPS.map(g => ({l: txt(g.n, EN.groups[g.id]), v: EV.filter(e => D[e.dy].g === g.id).length, c: g.c})));
  bars('c6', CATS.map((c, i) => ({l: txt(c, EN.cats[c]), v: EV.filter(e => e.c === c).length, c: ['#c8102e', '#44403c', '#2f6f6a', '#6b3fa0', '#b7791f', '#2b5d9c'][i]})));
  const TH = LANG === 'en' ? ['Period / state', 'Dates', 'Length', 'Rulers', 'Centre', 'Founder', 'Last ruler'] : ['时期 / 政权', '起止', '存续', '君主数', '都城', '开国君主', '末代君主'];
  $('dtable').tHead.innerHTML = `<tr>${TH.map(h => `<th>${h}</th>`).join('')}</tr>`;
  $('dtable').tBodies[0].innerHTML = DYN.map(d => `<tr><td class="name"><button type="button" data-d="${d.id}">${pF(d)}</button></td><td>${esc(dSpan(d))}</td><td>${esc(yrTxt(d))}</td><td>${byDyn(d.id).length}</td><td>${esc(d.cap)}</td><td>${esc(d.f)}</td><td>${esc(d.l)}</td></tr>`).join('');
  $('srcBody').innerHTML = `
<h3>本页收录范围</h3>
<div class="scroll"><table><thead><tr><th>内容</th><th>数量</th><th>说明</th></tr></thead><tbody>
<tr><td>时期与政权</td><td>${DYN.length}</td><td>史前遗址、赫梯、铁器时代诸国、波斯与希腊化王国、罗马与拜占庭各王朝、塞尔柱与诸侯国、奥斯曼六个阶段、共和国五个阶段</td></tr>
<tr><td>君主与领导人</td><td>${RL.length}</td><td>拜占庭（君士坦丁一世至君士坦丁十一世）全部正式皇帝；罗姆与大塞尔柱苏丹；奥斯曼全部36位苏丹（另含空位期王子与末代哈里发）；共和国全部总统与总理；赫梯、乌拉尔图、吕底亚、阿契美尼德历代国王</td></tr>
<tr><td>历史大事</td><td>${EV.length}</td><td>${CATS.join('、')}六类</td></tr>
<tr><td>历史故事</td><td>${ST.length}</td><td>可在弹窗中直接阅读维基百科、观看视频</td></tr>
<tr><td>名人</td><td>${PP.length}</td><td>${PCATS.join('、')}</td></tr>
<tr><td>人物关系图</td><td>${RELG.length}</td><td>${RELG.map(g => g.t).join('、')}</td></tr>
<tr><td>法律与改革</td><td>${LW.length}</td><td>${LTYPES.join('、')}</td></tr>
<tr><td>古今地名</td><td>${Object.keys(PL).length}</td><td>含今土耳其以外与土耳其历史相关的地点</td></tr>
<tr><td>视频</td><td>${VIDEO.length}</td><td>英文纪录片与动画（YouTube），每个弹窗另有 YouTube 搜索链接</td></tr>
</tbody></table></div>
<div class="note">较简略或未逐一核对的部分：罗马帝国（前27—324年）只收录与安纳托利亚关系密切的代表性皇帝；新赫梯诸国、弗里吉亚、比提尼亚、本都、卡帕多细亚、达尼什曼德、卡拉曼、诸侯国、特拉布宗、黑羊与白羊王朝只收录代表性君主，年代多为约数，未找到第二个来源逐条核对；赫梯中王国国王的在位年份不详。疆域图是按史书描述手绘的示意范围，不是精确边界。故事中标明“传说”的内容不一定是史实。视频是 YouTube 上的第三方作品，只确认了视频存在，没有逐部看完审核。</div>
<h3>在弹窗里读维基百科、看图片和视频</h3>
<ul><li>每个弹窗都有“在这里读中文维基”“在这里读英文维基”按钮，文章会直接显示在弹窗里，文中的蓝色链接也能继续在弹窗里打开，“返回”回到上一页。</li>
<li>弹窗还会自动从维基共享资源载入相关图片，点图片可放大；部分时期和故事附有 YouTube 视频。</li>
<li>这些功能需要浏览器直接连接维基百科和 YouTube：在 GitHub 网页版里可以用；在 Claude 的预览里会被安全设置拦下，这时请用“↗”按钮在新窗口打开。</li>
<li>英文模式（EN）下，名字、标题和界面改成英文，正文仍是中文；想读英文全文，可点“Read English Wikipedia here”。“中+EN”模式同时显示中英文名称。</li></ul>
<h3>年代说明</h3>
<ul>
<li>赫梯年代采用通行的“中年代学”（以前1595年巴比伦陷落为基准），各书出入可达数十年。</li>
<li>奥斯曼建国传统定为1299年，奥斯曼一世的在位起止只是约数（阿什莫林博物馆作1281—约1320年）。</li>
<li>拜占庭帝国的起点有324年、330年、395年等不同说法，本页从324年君士坦丁统一帝国算起。尼西亚的狄奥多尔一世，维基百科作1205—1221年，大都会博物馆作1204—1222年。</li>
<li>两度在位的君主（如穆罕默德二世、穆拉德二世、穆斯塔法一世、查士丁尼二世）列为一条，起止年取首尾，分段写在简介里。</li>
<li>本页记录到2026年。“同期中国”的朝代年代与本页“中华历代全史”一致。</li>
<li>涉及争议的事件（如1915年亚美尼亚人遭驱逐与屠杀、塞浦路斯问题、库尔德问题、2025年伊斯坦布尔市长被拘押）尽量并列各方说法，不代表任何政治立场。</li>
</ul>
<h3>资料链接（点开阅读原文）</h3>
<ul class="srcs">${SRCS.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`;
  if (curView === 'map') drawMain();
  if (curView === 'timeline') { gw = 0; drawGantt(); }
  if (curView === 'graph') drawGraphMain();
  if (modal.classList.contains('on') && hist.length) render(hist[hist.length - 1]);
};
$('langs').onclick = e => { const b = e.target.closest('[data-lang]'); if (!b) return; LANG = b.dataset.lang; try { localStorage.setItem('tr-lang', LANG); } catch (er) {} renderAll(); };

setTheme(dark0);
renderAll();
show(location.hash.slice(1));
}
