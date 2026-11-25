const products = [
  { title: "Ночной<br>хищник", name: "Ночной хищник",
    price: "34&nbsp;900&nbsp;₽", rating: "5.0 (214)", flex: 75, weight: 385, curve: "P92", kick: "Низкий" },
  { title: "Серый<br>волк", name: "Серый волк",
    price: "32&nbsp;900&nbsp;₽", rating: "4.9 (168)", flex: 70, weight: 395, curve: "P28", kick: "Средний" },
  { title: "Тёмное<br>золото", name: "Тёмное золото",
    price: "39&nbsp;900&nbsp;₽", rating: "5.0 (87)", flex: 85, weight: 370, curve: "P88", kick: "Низкий" },
];

const $ = (s) => document.querySelector(s);

/* ---------- Cookie-баннер: показываем, пока не нажали «Принять» ---------- */
let cookieOk = false;
try { cookieOk = localStorage.getItem("cookie-ok") === "1"; } catch (e) {}
if (cookieOk) $("#cookie").hidden = true; // по умолчанию баннер виден даже без JS
$("#cookieOk").onclick = () => {
  try { localStorage.setItem("cookie-ok", "1"); } catch (e) {}
  $("#cookie").hidden = true;
};
const hero = $("#hero");
const imgs = [...document.querySelectorAll(".hero__img")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = 0;

/* ---------- Появление лесенкой (MOT-01) ---------- */
const ladder = { ".logo": 300, ".nav": 420, ".top__icons": 480, ".title": 900,
  ".views": 1100, ".arrows": 1150, ".buy": 1200, ".rating": 1000, ".price": 1100, ".acc": 1200, ".compare": 1250,
  ".corner--left": 1400, ".corner--right": 1450 };
for (const [sel, d] of Object.entries(ladder)) $(sel).style.setProperty("--d", (reduce ? 0 : d) + "ms");
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("is-in")));

/* ---------- Переключение модели ---------- */
function render(p) {
  $("#title").innerHTML = p.title;
  $("#price").innerHTML = p.price;
  $("#rating").textContent = p.rating;
  $("#cardMeta").innerHTML = `Flex&nbsp;${p.flex} / ${p.weight}&nbsp;г`;
  $("#specs").innerHTML = `<dl><dt>Жёсткость</dt><dd>${p.flex}&nbsp;Flex</dd><dt>Загиб</dt><dd>${p.curve}</dd>
    <dt>Вес</dt><dd>${p.weight}&nbsp;г</dd><dt>Точка прогиба</dt><dd>${p.kick}</dd><dt>Длина</dt><dd>152&nbsp;см</dd></dl>`;
}

function go(i) {
  i = (i + products.length) % products.length;
  if (i === current) return;
  current = i;
  imgs.forEach((im, k) => im.classList.toggle("is-active", k === i));
  document.querySelectorAll(".view img").forEach((v) => (v.src = imgs[i].getAttribute("src")));
  $("#cornerBlade").src = `assets/img/corner-blade-${i + 1}.jpg`;
  $("#cornerGrip").src = `assets/img/corner-grip-${i + 1}.jpg`;
  qty = 1; showQty();
  updateCart();
  hero.classList.add("is-swap", "is-swapping");
  setTimeout(() => { render(products[i]); $("#stickFront").src = imgs[i].getAttribute("src"); hero.classList.remove("is-swap"); }, reduce ? 0 : 320);
  setTimeout(() => hero.classList.remove("is-swapping"), reduce ? 0 : 950); // фон доезжает за 900 мс
}

$("#prev").onclick = () => go(current - 1);
$("#next").onclick = () => go(current + 1);
addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") go(current - 1);
  if (e.key === "ArrowRight") go(current + 1);
});

/* ---------- Ракурс: вся клюшка / крюк ---------- */
document.querySelectorAll(".view").forEach((v) => (v.onclick = () => {
  document.querySelectorAll(".view").forEach((x) => x.classList.toggle("is-active", x === v));
  hero.classList.toggle("is-blade", v.dataset.view === "blade");
}));

/* ---------- Количество и корзина ---------- */
let qty = 1;
const cart = products.map(() => 0); // штук каждой модели в корзине
const showQty = () => ($("#qty").value = qty);
$("#minus").onclick = () => { qty = Math.max(1, qty - 1); showQty(); };
$("#plus").onclick = () => { qty = Math.min(9, qty + 1); showQty(); };
function updateCart(pop) {
  const total = cart.reduce((a, b) => a + b, 0), b = $("#badge");
  b.hidden = !total;
  b.textContent = total;
  if (pop) { b.classList.remove("is-pop"); void b.offsetWidth; b.classList.add("is-pop"); }
  // под кнопкой: либо «в корзине N шт. / Убрать» для текущей модели, либо обычная подсказка
  $("#incart").hidden = !cart[current];
  $("#incartN").textContent = cart[current];
}
$("#add").onclick = () => { cart[current] += qty; updateCart(true); };
$("#remove").onclick = () => { cart[current] = 0; updateCart(true); };

/* ---------- Курсор-шайба: над льдом едет за курсором, у крюка липнет, по клику — щелчок в ворота ---------- */
// Точки в пикселях кадра 2400x1340 (замерено): ось клюшки, место шайбы у крюка, ворота, линия начала льда
const IMG_W = 2400, IMG_H = 1340, HEEL = [1322, 1000], TAPE = [840, 60], REST = [1560, 1114], GOAL = [1380, 690], CURVE = [1740, 470], ICE_Y = 880, NEAR_Y = 1206;
// шайба стоит на льду за серединой крюка (со стороны ворот): крюк выше шайбы и закрывает её, видна только верхняя кромка
const ZOOM = 1.8, ZOOM_O = [0.62, 0.84]; // как .is-blade в styles.css
const fineMq = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px) and (min-aspect-ratio: 1/1)"); // обратное к условию колонки в styles.css
const fine = fineMq.matches;
// shortcut: при переходе через границу просто перезагружаем страницу, а не пересобираем режим на лету
fineMq.addEventListener("change", () => location.reload());
const zoomed = () => hero.classList.contains("is-blade");
// кадр вписан по высоте (cover на узких экранах, contain на широких — см. styles.css)
const scale = () => hero.clientHeight / IMG_H;
function toView([x, y]) {
  const s = scale();
  let vx = (hero.clientWidth - IMG_W * s) / 2 + x * s, vy = y * s;
  if (zoomed()) { const ox = hero.clientWidth * ZOOM_O[0], oy = hero.clientHeight * ZOOM_O[1]; vx = ox + (vx - ox) * ZOOM; vy = oy + (vy - oy) * ZOOM; }
  return [vx, vy];
}
const toImgY = (vy) => vy / scale();
function distToStick(px, py) {
  const [ax, ay] = toView(HEEL), [bx, by] = toView(TAPE);
  const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay));
}
// перспектива: чем дальше по льду (выше), тем меньше шайба; 1 — у крюка
const persp = (iy) => Math.max(0.4, Math.min(1.15, 0.4 + 0.6 * (iy - ICE_Y) / (NEAR_Y - ICE_Y)));

const puck = $("#puck"), ice = $("#ice"), ctx = ice.getContext("2d");
let mouse = null, holding = false, snapped = false, flying = false, parts = [], trail = [];
let pos = null, size = 1;

function fitIce() { ice.width = hero.clientWidth; ice.height = hero.clientHeight; }
function restState() { const [x, y] = toView(REST); return { x, y, size: scale() * persp(REST[1]) * (zoomed() ? ZOOM : 1) }; }

function shoot() {
  flying = true;
  hero.classList.remove("is-snap");
  hero.classList.add("is-shooting");
  puck.classList.add("is-flying");
  const from = { ...pos }, s0 = size, [gx, gy] = toView(GOAL), [cx, cy] = toView(CURVE), t0 = performance.now(), dur = reduce ? 1 : 230;
  if (!reduce) for (let i = 0; i < 28; i++) { // ледяная пыль из-под крюка: низко, вдоль льда
    const dir = Math.random() < 0.5 ? -1 : 1, v = 0.6 + Math.random() * 2.2;
    parts.push({ x: from.x + (Math.random() - 0.5) * 50 * size, y: from.y + 14 * size, vx: dir * v, vy: -Math.random() * 1.2,
      life: 0.8 + Math.random() * 0.4, r: .8 + Math.random() * 1.4 });
  }
  trail.push({ x: from.x, y: from.y, w: 26 * s0, life: 1 });
  (function fly(now) {
    const k = Math.min(1, (now - t0) / dur), e = k * (1.15 - 0.15 * k); // щелчок: почти постоянная скорость, без зависания у сетки
    const u = 1 - e;
    pos = { x: u * u * from.x + 2 * u * e * cx + e * e * gx, y: u * u * from.y + 2 * u * e * cy + e * e * gy };
    size = s0 * (1 - e * 0.62);
    trail.push({ x: pos.x, y: pos.y, w: 26 * size, life: 1 });
    if (k < 1) return requestAnimationFrame(fly);
    // гол: короткая встряска, шайба падает в сетку и гаснет, потом проявляется на своём месте за крюком
    hero.classList.remove("is-goal"); void hero.offsetWidth; hero.classList.add("is-goal");
    const t1 = performance.now(), y0 = pos.y;
    (function drop(n) {
      const q = Math.min(1, (n - t1) / 150); // падение с ускорением
      pos.y = y0 + q * q * 22 * scale() * 2;
      if (q < 1) return requestAnimationFrame(drop);
      puck.classList.add("is-gone");
      setTimeout(() => {
        const r = restState(); pos = { x: r.x, y: r.y }; size = r.size;
        puck.style.setProperty("--pin", .85);
        puck.classList.remove("is-flying");
        requestAnimationFrame(() => { puck.classList.remove("is-gone"); puck.style.setProperty("--pin", 1); });
        flying = false; hero.classList.remove("is-shooting");
        hero.classList.toggle("is-snap", snapped); // курсор остался у крюка — сразу видно, что можно бить снова
      }, 420);
    })(t1);
  })(t0);
}

function frame() {
  const r = restState();
  if (!pos) { pos = { x: r.x, y: r.y }; size = r.size; }
  if (!flying) {
    const t = holding && !snapped ? { x: mouse.x, y: mouse.y, size: scale() * persp(toImgY(mouse.y)) } : r;
    const k = reduce ? 1 : holding && !snapped ? 0.3 : 0.14; // за курсором — бодро, к крюку — мягким магнитом
    pos.x += (t.x - pos.x) * k; pos.y += (t.y - pos.y) * k; size += (t.size - size) * k;
  }
  puck.style.setProperty("--px", pos.x + "px");
  puck.style.setProperty("--py", pos.y + "px");
  puck.style.setProperty("--ps", size);
  hero.style.setProperty("--hx", r.x + "px");
  hero.style.setProperty("--hy", r.y - 46 * r.size - 22 + "px");

  ctx.clearRect(0, 0, ice.width, ice.height);
  trail = trail.filter((p) => (p.life -= 0.07) > 0);
  ctx.lineCap = "round";
  trail.forEach((p, i) => {
    const q = trail[i + 1]; if (!q) return;
    ctx.strokeStyle = `rgba(242,241,236,${p.life * 0.35})`;
    ctx.lineWidth = p.w * p.life;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
  });
  parts = parts.filter((p) => (p.life -= 0.012) > 0);
  parts.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.96;
    ctx.fillStyle = `rgba(240,246,255,${Math.min(1, p.life * 1.2)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  });
  requestAnimationFrame(frame);
}

if (fine) {
  // на десктопе кадры без шайбы: единственная шайба — наша, в покое лежит у крюка как на фото
  imgs.forEach((im, k) => (im.src = `assets/img/stick-${k + 1}-np.jpg?v=3`));
  $("#stickFront").src = imgs[current].getAttribute("src");
  document.querySelectorAll(".view img").forEach((v) => (v.src = imgs[current].getAttribute("src")));
  fitIce();
  addEventListener("resize", fitIce);
  hero.classList.add("has-puck");
  hero.addEventListener("pointermove", (e) => {
    const b = hero.getBoundingClientRect(); // координаты сцены, а не окна — страница может быть прокручена
    mouse = { x: e.clientX - b.left, y: e.clientY - b.top };
    const overUi = !!e.target.closest(".top, .side, .arrows, .views, .corner");
    const [rx, ry] = toView(REST);
    // у крюка (или у нижней части клюшки) — шайба прилипает; на льду — едет за курсором
    snapped = !overUi && !zoomed() && (Math.hypot(mouse.x - rx, mouse.y - ry) < 90
      || (distToStick(mouse.x, mouse.y) < 50 && toImgY(mouse.y) > 700));
    holding = !overUi && !zoomed() && (snapped || toImgY(mouse.y) > ICE_Y);
    hero.classList.toggle("is-holding", holding && !snapped && !flying);
    hero.classList.toggle("is-snap", snapped && !flying);
  });
  hero.addEventListener("pointerleave", () => { holding = snapped = false; hero.classList.remove("is-holding", "is-snap"); });
  hero.addEventListener("click", (e) => {
    if (snapped && !flying && !e.target.closest(".top, .side, .arrows, .views, .corner")) shoot();
  });
  frame();
}
/* ---------- Бургер-меню (планшет и телефон) ---------- */
$("#burger").onclick = () => {
  const open = $(".top").classList.toggle("is-open");
  $("#burger").setAttribute("aria-expanded", open);
  $("#burgerIco").setAttribute("href", open ? "#i-close" : "#i-menu");
};
render(products[0]);
