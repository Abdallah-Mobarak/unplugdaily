/* Unplug Daily — landing page logic */

// ---- settings: change the WhatsApp number here only (international format, no +)
const WHATSAPP = 'UnplugDaily';   // WhatsApp username (wa.me/UnplugDaily); a phone number like '2011...' also works
const CURRENCY = 'ج.م';
// true while the first print run is not ready: shows the top bar + FAQ and marks orders as pre-orders
const PREORDER = false;
// launch discount: applied to every price (products + bundles) until the end of `until`, Cairo time.
// pct: 0 turns it off. After the date it switches itself off and the old prices come back.
const LAUNCH = { pct: 10, until: '2026-12-31' };

const COLORS = { char: { n: 'فحمي', hex: '#1E1E1E' }, oat: { n: 'أوف وايت', hex: '#F4F1EA' } };

// prices in EGP — edit freely
const PRODUCTS = [
  {
    id: 'notebook', name: 'نوتة الجيب', en: 'POCKET NOTEBOOK', tag: '٣ أنواع', price: 50,
    desc: 'نوتة صغيرة تتشال في الجيب. الغلاف واحد، ومن جوه تختار: منقطة، مسطرة، أو سادة. وعلى ضهرها بيت الإمام الشافعي.',
    specs: ['9 × 14 سم', '48 صفحة', 'ورق كريمي 100 جم', 'زوايا مدورة', 'غلاف مط'],
    types: [{ k: 'dotted', n: 'منقطة' }, { k: 'lined', n: 'مسطرة' }, { k: 'plain', n: 'سادة' }],
    dir: 'ltr', aspect: 90 / 140, thick: .05, bind: 'left',
    front: c => `img/nb-front-${c}.jpg`, back: c => `img/nb-back-${c}.jpg`,
    pages: (c, t) => [`img/nb-${t}.jpg`, `img/nb-${t}.jpg`, `img/nb-${t}.jpg`, `img/nb-${t}.jpg`, `img/nb-${t}.jpg`, `img/nb-${t}-last.jpg`],
  },
  {
    id: 'oddha', name: 'عُدّها', en: 'GRATITUDE JOURNAL', tag: 'جديد', price: 70,
    desc: 'نوتة الامتنان للصبح. كل يوم، قبل ما تفتح الموبايل، تكتب ٣ نعم تحمد ربنا عليها. ٣١ صبح، وفي الآخر سبحة تعدّ فيها نعم الشهر كله.',
    specs: ['9 × 14 سم', '36 صفحة', '31 صباح', 'ورق كريمي 100 جم'],
    dir: 'rtl', aspect: 90 / 140, thick: .045, bind: 'right',
    front: c => `img/od-front-${c}.jpg`, back: c => `img/od-back-${c}.jpg`,
    pages: () => ['img/od-p1.jpg', 'img/od-p2.jpg', 'img/od-p3.jpg', 'img/od-p3.jpg', 'img/od-p35.jpg', 'img/od-p36.jpg'],
  },
  {
    id: 'sudoku', name: 'سودوكو الجيب', en: 'POCKET SUDOKU · VOL. 01', tag: '100 بازل', price: 150,
    desc: '١٠٠ بازل على ٣ مستويات، من التسخين للتركيز العميق، والحلول في الآخر. بازل واحدة مع فنجان قهوة، والموبايل في أوضة تانية.',
    specs: ['A6 · 10.5 × 14.8 سم', '116 صفحة', '3 مستويات', 'الحلول في الآخر'],
    dir: 'ltr', aspect: 105 / 148, thick: .08, bind: 'left',
    front: c => `img/su-front-${c}.jpg`, back: c => `img/su-back-${c}.jpg`,
    pages: () => ['img/su-p1.jpg', 'img/su-p2.jpg', 'img/su-p3.jpg', 'img/su-p4.jpg', 'img/su-p103.jpg', 'img/su-p116.jpg'],
  },
  {
    id: 'strip', name: 'تودو ليست', en: 'DAILY TO-DO · 60 SHEETS', tag: 'مهام يومك', price: 80,
    desc: 'نوتة مهام طولية لليوم: التاريخ، أهم ٣ حاجات، المهام، ومساحة تكتب فيها أي فكرة. ورقة لكل يوم، تقطعها وتبدأ من جديد.',
    specs: ['9 × 21 سم', '60 ورقة', 'سلك من فوق', 'ضهر كرتون'],
    book: false, aspect: 90 / 210, thick: .09, bind: 'top',
    front: c => `img/st-front-${c}.jpg`, back: c => `img/st-back-${c}.jpg`, sheet: 'img/st-sheet.jpg',
  },
];

// bundles: items are product ids; price is the bundle price (the full price is calculated)
const BUNDLES = [
  { id: 'morning', name: 'باقة الصبح', en: 'THE MORNING SET', items: ['oddha', 'notebook'], price: 89,
    note: 'عُدّها لأول الصبح، ونوتة الجيب لباقي اليوم.' },
  { id: 'full', name: 'الباقة الكاملة', en: 'THE FULL KIT', items: ['notebook', 'oddha', 'sudoku', 'strip'], price: 269, tag: 'أحسن هدية',
    note: 'الأربعة مع بعض، في طلب واحد. هدية كاملة لحد عايز يقلّل موبايل.' },
  { id: 'focus', name: 'باقة التركيز', en: 'THE FOCUS SET', items: ['strip', 'sudoku'], price: 179,
    note: 'التودو ليست لمهام الشغل، وسودوكو للبريك من غير موبايل.' },
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => `${n.toLocaleString('ar-EG')} ${CURRENCY}`;
const waURL = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const LAUNCH_END = new Date(LAUNCH.until + 'T23:59:59+02:00');
const launchOn = () => LAUNCH.pct > 0 && new Date() <= LAUNCH_END;
const sale = n => launchOn() ? Math.round(n * (1 - LAUNCH.pct / 100)) : n;   // exact 10%, whole pounds
const was = n => launchOn() ? `<s>${money(n)}</s> ` : '';
const num = n => n.toLocaleString('ar-EG');
const ICON_ARROW = '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

// ---------------------------------------------------------------- 3D notebook
function nb3d(p, color, w) {
  // thickness is built from stacked rounded sheets, so the notebook stays solid at any angle
  const h = w / p.aspect, t = Math.max(6, w * p.thick), n = Math.max(6, Math.round(t / 0.9));
  let sheets = '';
  for (let i = 1; i < n; i++) {
    const z = -t / 2 + (t * i) / n, edge = i === 1 || i === n - 1;
    sheets += `<div class="f sheet${edge ? ' cv' : ''}" style="transform:translateZ(${z.toFixed(2)}px)${i % 2 ? '' : ';filter:brightness(.93)'}"></div>`;
  }
  const bind = p.bind === 'top' ? '<div class="f st wire"></div>'
    : `<div class="f ${p.bind === 'left' ? 'sl' : 'sr'} spine"></div>`;
  return `<div class="nb3d" style="--w:${w}px;--h:${h}px;--t:${t}px;--bg:${COLORS[color].hex}">
    ${sheets}${bind}
    <div class="f front"><img src="${p.front(color)}" alt="" draggable="false"></div>
    <div class="f back"><img src="${p.back(color)}" alt="" draggable="false"></div></div>`;
}
const duo = (p, w) => `<div class="nb-rot b">${nb3d(p, 'oat', w)}</div><div class="nb-rot a">${nb3d(p, 'char', w)}</div>`;

// ---------------------------------------------------------------- image fallbacks
function armFallbacks(root = document) {
  $$('img[data-fallback]', root).forEach(img => {
    const swap = () => {
      if (img.dataset.done) return; img.dataset.done = 1;
      const [id, color] = img.dataset.fallback.split(':'), p = PRODUCTS.find(x => x.id === id);
      const box = document.createElement('div');
      if (img.closest('.hero-visual')) { box.className = 'hero-3d'; box.innerHTML = duo(p, 190) + '<div class="nb-shadow"></div>'; }
      else { box.className = 'nb-scene life-3d'; box.innerHTML = `<div class="nb-rot" style="transform:rotateY(-24deg) rotateX(10deg) rotateZ(-3deg)">${nb3d(p, color, p.bind === 'top' ? 110 : 150)}</div>`; }
      img.replaceWith(box);
    };
    img.addEventListener('error', swap);
    if (img.complete && img.naturalWidth === 0) swap();
  });
}

// ---------------------------------------------------------------- product grid
function renderGrid() {
  $('#grid').innerHTML = PRODUCTS.map(p => `
    <article class="card reveal" data-id="${p.id}" tabindex="0">
      <div class="card-img">
        <span class="tag">${p.tag}</span>
        <img class="b" src="${p.front('oat')}" alt="" loading="lazy">
        <img class="a" src="${p.front('char')}" alt="${p.name}" loading="lazy">
      </div>
      <p class="en">${p.en}</p>
      <h3>${p.name}</h3>
      <p class="d">${p.desc.split('.')[0]}.</p>
      <div class="card-foot">
        <div><div class="p">${was(p.price)}${money(sale(p.price))}</div><div class="swatches"><i style="background:${COLORS.char.hex}"></i><i style="background:${COLORS.oat.hex}"></i></div></div>
        <span class="go">${ICON_ARROW}</span>
      </div>
    </article>`).join('');
  $$('.card').forEach(c => {
    c.addEventListener('click', () => openProduct(c.dataset.id));
    c.addEventListener('keydown', e => { if (e.key === 'Enter') openProduct(c.dataset.id); });
  });
}

// ---------------------------------------------------------------- bundles
// bundles never get the launch discount; the struck price is what the items cost on their own today
const fullPrice = b => b.items.reduce((s, id) => s + sale(PRODUCTS.find(p => p.id === id).price), 0);
const bState = {};   // bundle id -> {color, type}

function renderBundles() {
  const box = $('#bundleGrid'); if (!box) return;
  box.innerHTML = BUNDLES.map(b => {
    const items = b.items.map(id => PRODUCTS.find(p => p.id === id));
    const hasNb = b.items.includes('notebook');
    bState[b.id] = bState[b.id] || { color: 'char', type: hasNb ? 'dotted' : null };
    const st = bState[b.id], save = fullPrice(b) - b.price;
    return `<article class="bundle reveal${b.tag ? ' hot' : ''}" data-b="${b.id}">
      ${b.tag ? `<span class="tag">${b.tag}</span>` : ''}
      <div class="b-img n${items.length}">${items.map(p => `<img src="${p.front(st.color)}" alt="" loading="lazy">`).join('')}</div>
      <p class="en">${b.en}</p>
      <h3>${b.name}</h3>
      <p class="b-items">${items.map(p => p.name).join(' + ')}</p>
      <p class="d">${b.note}</p>
      <div class="opt"><b>لون الأغلفة</b>${Object.entries(COLORS).map(([k, c]) =>
        `<button class="chip ${k === st.color ? 'on' : ''}" data-bcolor="${k}"><i style="background:${c.hex}"></i>${c.n}</button>`).join('')}</div>
      ${hasNb ? `<div class="opt"><b>ورق النوتة</b>${PRODUCTS[0].types.map(t =>
        `<button class="chip ${t.k === st.type ? 'on' : ''}" data-btype="${t.k}">${t.n}</button>`).join('')}</div>` : ''}
      <div class="b-foot">
        <div><s>${money(fullPrice(b))}</s><div class="p">${money(b.price)}</div></div>
        <span class="save">وفّر ${money(save)}</span>
      </div>
      <button class="btn btn-ink full" data-badd>ضيف الباقة للسلة</button>
    </article>`;
  }).join('');
  $$('.bundle', box).forEach(el => {
    const b = BUNDLES.find(x => x.id === el.dataset.b), st = bState[b.id];
    $$('[data-bcolor]', el).forEach(btn => btn.onclick = () => { st.color = btn.dataset.bcolor; renderBundles(); });
    $$('[data-btype]', el).forEach(btn => btn.onclick = () => { st.type = btn.dataset.btype; renderBundles(); });
    $('[data-badd]', el).onclick = () => {
      const t = st.type ? 'النوتة ' + PRODUCTS[0].types.find(x => x.k === st.type).n + ' · ' : '';
      addToBag({ id: 'bundle-' + b.id, color: st.color, type: st.type, qty: 1, name: b.name, price: b.price,
        variant: `${b.items.map(id => PRODUCTS.find(p => p.id === id).name).join(' + ')} · ${t}أغلفة ${COLORS[st.color].n}`,
        img: PRODUCTS.find(p => p.id === b.items[0]).front(st.color) });
      setTimeout(openBag, 250);
    };
  });
  $$('.bundle.reveal', box).forEach(el => el.classList.add('in'));
}

// ---------------------------------------------------------------- product modal
const state = { p: null, color: 'char', type: null, qty: 1, tab: 'cover' };
let lastFocus = null;   // element to return focus to when a dialog closes

function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  Object.assign(state, { p, color: 'char', type: p.types ? p.types[0].k : null, qty: 1, tab: 'cover', ry: 0 });
  $('#mEn').textContent = p.en;
  $('#mTitle').textContent = p.name;
  $('#mDesc').textContent = p.desc;
  $('#mSpecs').innerHTML = p.specs.map(s => `<li>${s}</li>`).join('');
  $$('.m-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === 'cover'));
  $('.m-tabs [data-tab=book]').textContent = p.book === false ? 'الورقة من جوه' : 'قلّب جوه';
  renderOptions(); renderStage(); renderPrice();
  lastFocus = document.activeElement;
  const m = $('#modal'); m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('locked');
  setTimeout(() => $('.modal-card .x').focus({ preventScroll: true }), 50);
}

function closeModal() {
  const m = $('#modal'); if (!m.classList.contains('open')) return;
  m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('locked');
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

function renderOptions() {
  const p = state.p;
  $('#optType').innerHTML = p.types ? '<b>نوع الورق</b>' + p.types.map(t =>
    `<button class="chip ${t.k === state.type ? 'on' : ''}" data-type="${t.k}">${t.n}</button>`).join('') : '';
  $('#optColor').innerHTML = '<b>لون الغلاف</b>' + Object.entries(COLORS).map(([k, c]) =>
    `<button class="chip ${k === state.color ? 'on' : ''}" data-color="${k}"><i style="background:${c.hex}"></i>${c.n}</button>`).join('');
  $$('[data-type]').forEach(b => b.onclick = () => { state.type = b.dataset.type; renderOptions(); if (state.tab === 'book') renderStage(); });
  $$('[data-color]').forEach(b => b.onclick = () => { state.color = b.dataset.color; renderOptions(); renderStage(); });
}

function renderPrice() {
  $('#qty').textContent = state.qty;
  const unit = sale(state.p.price);
  $('#mPrice').innerHTML = was(state.p.price * state.qty) + money(unit * state.qty) + (state.qty > 1 ? ` <small>(${state.qty} × ${unit})</small>` : '');
  $('#addPrice').textContent = money(unit * state.qty);
  $('#buyNow').href = waURL(orderText([lineFromState()]));
}

function variantLabel(p, color, type) {
  const t = type ? p.types.find(x => x.k === type).n + ' · ' : '';
  return t + 'غلاف ' + COLORS[color].n;
}

function lineFromState() {
  const { p, color, type, qty } = state;
  return { id: p.id, color, type, qty, name: p.name, price: sale(p.price), variant: variantLabel(p, color, type), img: p.front(color) };
}

// ---- stage: covers or flipbook
function renderStage() {
  const p = state.p, st = $('#stage');
  if (state.tab === 'cover') { buildViewer(st, p); return; }
  if (p.book === false) {
    st.innerHTML = `<div class="cover-view strip"><img src="${p.sheet}" alt="ورقة ${p.name} من جوه"><img src="${p.front(state.color)}" alt="وش ${p.name}"></div>`;
    $('#hint').textContent = 'الورقة من جوه: 60 ورقة زي دي';
    return;
  }
  buildBook(st, p);
}

function buildViewer(st, p) {
  // scene = notebook + headroom for perspective while it turns; buttons get their own 70px below
  const sceneH = Math.max(200, st.clientHeight - 66), H = Math.min(400, sceneH / 1.25);
  let w = H * p.aspect; if (w > st.clientWidth * .5) w = st.clientWidth * .5;
  st.innerHTML = `<div class="nb-viewer"><div class="nb-scene" style="height:${sceneH}px"><div class="nb-rot">${nb3d(p, state.color, w)}</div><div class="nb-shadow"></div></div>
    <div class="side-btns"><button data-side="0">الوش</button><button data-side="180">الضهر</button></div></div>`;
  const rot = $('.nb-rot', st), scene = $('.nb-scene', st);
  let ry = state.ry || 0;
  const draw = (anim = true) => {
    rot.style.transition = anim ? '' : 'none';
    rot.style.transform = `rotateX(8deg) rotateY(${ry - 26}deg)`;
    const back = Math.cos(ry * Math.PI / 180) < 0;
    $$('[data-side]', st).forEach(b => b.classList.toggle('on', (b.dataset.side === '180') === back));
    state.ry = ry;
  };
  $$('[data-side]', st).forEach(b => b.onclick = () => { const target = +b.dataset.side; ry = Math.round((ry - target) / 360) * 360 + target; draw(); });
  let px = null, start = 0;
  scene.addEventListener('pointerdown', e => { px = e.clientX; start = ry; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove', e => { if (px === null) return; ry = start + (e.clientX - px) * .6; draw(false); });
  const end = () => { px = null; };
  scene.addEventListener('pointerup', end); scene.addEventListener('pointercancel', end);
  $('#hint').textContent = 'اسحب النوتة علشان تلفّها، أو اختار الوش والضهر';
  draw();
}

function buildBook(st, p) {
  const faces = [{ src: p.front(state.color), cover: 1 }, { blank: 1 },
    ...p.pages(state.color, state.type).map(src => ({ src })), { blank: 1 }, { src: p.back(state.color), cover: 1 }];
  const leaves = [];
  for (let i = 0; i < faces.length; i += 2) leaves.push([faces[i], faces[i + 1] || { blank: 1 }]);
  const n = leaves.length;

  const W = st.clientWidth * 0.94, H = (st.clientHeight - 76) * 0.94;   // leave room for the arrows
  let ph = Math.min(H, 430), pw = ph * p.aspect;
  if (pw * 2 > W) { pw = W / 2; ph = pw / p.aspect; }

  const face = (f, side) => f.blank ? `<div class="face ${side} blank"></div>`
    : `<div class="face ${side} ${f.cover ? 'cover' : ''}"><img src="${f.src}" alt="" draggable="false"></div>`;
  st.innerHTML = `<div><div class="book ${p.dir}" style="width:${pw * 2}px;height:${ph}px">
      ${leaves.map((l, i) => `<div class="leaf" data-i="${i}" style="z-index:${n - i}">${face(l[0], 'front')}${face(l[1], 'back')}</div>`).join('')}
    </div><div class="book-nav">
      <button data-go="prev" aria-label="السابق"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
      <button data-go="next" aria-label="التالي"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
    </div></div>`;

  const book = $('.book', st), els = $$('.leaf', st), rtl = p.dir === 'rtl';
  const [bPrev, bNext] = $$('.book-nav button', st);          // left arrow, right arrow
  let k = 0;                                                  // leaves turned so far
  const sync = () => {
    const x = k === 0 ? -25 : k === n ? 25 : 0;               // keep a closed book centred
    book.style.transform = `translateX(${rtl ? -x : x}%)`;
    // forward = the arrow that points the way pages travel
    (rtl ? bPrev : bNext).disabled = k === n;
    (rtl ? bNext : bPrev).disabled = k === 0;
    $('#hint').textContent = k === 0 ? 'دوس على النوتة أو الأسهم علشان تقلّب' : k === n ? 'ده الضهر' : '';
  };
  const turn = (l, z) => setTimeout(() => { l.style.zIndex = z; }, 900);
  const next = () => { if (k >= n) return; const l = els[k]; l.style.zIndex = n + 1; l.classList.add('flipped'); turn(l, k + 1); k++; sync(); };
  const prev = () => { if (k <= 0) return; k--; const l = els[k]; l.style.zIndex = n + 1; l.classList.remove('flipped'); turn(l, n - k); sync(); };
  bNext.onclick = rtl ? prev : next;
  bPrev.onclick = rtl ? next : prev;
  els.forEach(l => l.addEventListener('click', () => (l.classList.contains('flipped') ? prev() : next())));
  let sx = null;                                              // swipe
  book.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', e => {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) ((rtl ? dx > 0 : dx < 0) ? next : prev)();
  });
  stageKeys = e => { if (e.key === 'ArrowRight') (rtl ? prev : next)(); if (e.key === 'ArrowLeft') (rtl ? next : prev)(); };
  sync();
}
let stageKeys = null;

// ---------------------------------------------------------------- bag
const BAG_KEY = 'ud_bag_v1';
let bag = [];
try { bag = JSON.parse(localStorage.getItem(BAG_KEY)) || []; } catch (e) { bag = []; }
// prices may have changed since the line was added: always charge today's price, drop unknown items
bag = bag.filter(x => {
  const p = PRODUCTS.find(q => q.id === x.id), b = BUNDLES.find(q => "bundle-" + q.id === x.id);
  if (p) x.price = sale(p.price); else if (b) x.price = b.price; else return false;
  return true;
});
const saveBag = () => { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) {} };

function addToBag(line) {
  const same = bag.find(x => x.id === line.id && x.color === line.color && x.type === line.type);
  if (same) same.qty += line.qty; else bag.push(line);
  saveBag(); renderBag(); toast('اتضاف للسلة ✓');
}

function renderBag() {
  const count = bag.reduce((s, x) => s + x.qty, 0);
  const c = $('#bagCount'); c.textContent = count; c.classList.toggle('on', count > 0);
  $('#bagList').innerHTML = bag.length ? bag.map((x, i) => `
    <li><img src="${x.img}" alt=""><div><div class="n">${x.name}</div><div class="v">${x.variant}</div></div>
    <div class="r"><b>${money(x.price * x.qty)}</b>
      <div class="bq"><button data-bq="${i}" data-d="-1" aria-label="أقل">−</button><span>${x.qty}</span><button data-bq="${i}" data-d="1" aria-label="أكتر">+</button></div>
      <button class="rm" data-rm="${i}">شيل</button></div></li>`).join('')
    : '<li class="bag-empty">السلة فاضية.</li>';
  $$('[data-rm]').forEach(b => b.onclick = () => { bag.splice(+b.dataset.rm, 1); saveBag(); renderBag(); });
  $$('[data-bq]').forEach(b => b.onclick = () => {
    const x = bag[+b.dataset.bq]; x.qty += +b.dataset.d;
    if (x.qty < 1) bag.splice(+b.dataset.bq, 1); else x.qty = Math.min(50, x.qty);
    saveBag(); renderBag();
  });
  $('#bagTotal').textContent = money(bag.reduce((s, x) => s + x.price * x.qty, 0));
  $('#checkout').href = bag.length ? waURL(orderText(bag)) : '#';
  $('#checkout').classList.toggle('disabled', !bag.length);
}

function orderText(lines) {
  const total = lines.reduce((s, x) => s + x.price * x.qty, 0);
  return ['أهلاً Unplug Daily 👋', 'عايز أطلب:',
    ...lines.map(x => `• ${x.name} (${x.variant}) × ${x.qty} = ${x.price * x.qty} ج`),
    `الإجمالي: ${total} ج + الشحن`, ...(launchOn() ? [`(عرض الحجز المبكر ${num(LAUNCH.pct)}٪)`] : []), ...(PREORDER ? ['(حجز من أول دفعة)'] : []),
    '', 'الاسم:', 'المحافظة والعنوان:', 'رقم التليفون:', 'الدفع (كاش عند الاستلام / فودافون كاش):'].join('\n');
}

function openBag() {
  const d = $('#drawer'); if (!d.classList.contains('open')) lastFocus = document.activeElement;
  d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked');
  setTimeout(() => $('.d-head .x').focus({ preventScroll: true }), 50);
}
function closeBag() {
  const d = $('#drawer'); if (!d.classList.contains('open')) return;
  d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked');
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on', 'top'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); }

// ---------------------------------------------------------------- wiring
document.addEventListener('DOMContentLoaded', () => {
  renderGrid(); renderBundles(); renderBag(); armFallbacks();
  if (PREORDER) $('#faqPre').hidden = false;
  if (launchOn()) {
    const days = Math.ceil((LAUNCH_END - new Date()) / 864e5);
    const left = days <= 1 ? 'آخر يوم!' : days === 2 ? 'فاضل يومين' : days <= 10 ? `فاضل ${num(days)} أيام` : `فاضل ${num(days)} يوم`;
    const date = LAUNCH_END.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', timeZone: 'Africa/Cairo' });
    $('#announceText').innerHTML = `<b>عرض الحجز المبكر:</b> خصم ${num(LAUNCH.pct)}٪ على كل المنتجات لحد ${date}<span class="a-left"> · ${left}</span>`;
    $('#announce').dataset.wa = `أهلاً Unplug Daily 👋 عايز أحجز نسختي بعرض الحجز المبكر ${num(LAUNCH.pct)}٪`;
  }
  if (PREORDER || launchOn()) $('#announce').hidden = false;
  $('#fromPrice').textContent = 'من ' + money(Math.min(...PRODUCTS.map(p => sale(p.price))));
  // camera-roll: only real photos. Show the section once at least one loads; drop the missing ones.
  $$('img[data-roll]').forEach(img => {
    const ok = () => { $('#roll').hidden = false; };
    const bad = () => img.closest('figure').remove();
    if (img.complete) (img.naturalWidth ? ok : bad)(); else { img.addEventListener('load', ok); img.addEventListener('error', bad); }
  });
  $('#yr').textContent = new Date().getFullYear();
  $$('.wa-link').forEach(a => { a.href = waURL(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  $$('[data-close]').forEach(b => b.onclick = closeModal);
  $$('[data-close-bag]').forEach(b => b.onclick = closeBag);
  $('#bagBtn').onclick = openBag;
  $$('.m-tabs button').forEach(b => b.onclick = () => {
    state.tab = b.dataset.tab; $$('.m-tabs button').forEach(x => x.classList.toggle('on', x === b)); renderStage();
  });
  $$('[data-q]').forEach(b => b.onclick = () => { state.qty = Math.max(1, Math.min(50, state.qty + +b.dataset.q)); renderPrice(); });
  $('#addBag').onclick = () => { addToBag(lineFromState()); const f = lastFocus; closeModal(); lastFocus = f; setTimeout(openBag, 250); };
  $('#buyNow').target = '_blank'; $('#buyNow').rel = 'noopener';
  $('#checkout').target = '_blank'; $('#checkout').rel = 'noopener';
  $('#checkout').addEventListener('click', e => { if (!bag.length) e.preventDefault(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeBag(); }
    if ($('#modal').classList.contains('open') && state.tab === 'book' && stageKeys) stageKeys(e);
  });
  window.addEventListener('resize', () => { if ($('#modal').classList.contains('open') && state.tab === 'book') renderStage(); });

  const nav = $('#nav');
  const waF = $('.wa-float'), hero = $('.hero');
  const onScroll = () => { nav.classList.toggle('scrolled', scrollY > 10); waF.classList.toggle('show', scrollY > hero.offsetTop + hero.offsetHeight - 200); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));
});
