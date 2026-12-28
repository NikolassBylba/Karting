const m = (a, b) => a * b;
if (window.Telegram && Telegram.WebApp) {
  Telegram.WebApp.ready();
  Telegram.WebApp.expand();
  if (Telegram.WebApp.disableVerticalSwipes) Telegram.WebApp.disableVerticalSwipes();
  if (Telegram.WebApp.lockOrientation) Telegram.WebApp.lockOrientation("landscape");
}

let save = JSON.parse(localStorage.getItem("bks_save")) || { money: 500, engine: 1, tires: 1, steer: 1, records: {} };
const saveG = () => localStorage.setItem("bks_save", JSON.stringify(save));

const TRACKS = new Array(
  { id: "bks", name: "BKS Arena", desc: "Скоростные дуги • до 600$", w: 135, rew: 600, bg: "#21471e", city: 0, pts: new Array({x:0,y:0},{x:550,y:0},{x:850,y:-200},{x:900,y:-550},{x:580,y:-760},{x:220,y:-560},{x:-100,y:-760},{x:-460,y:-650},{x:-560,y:-300},{x:-360,y:-40}) },
  { id: "stayki", name: "Стайки", desc: "Прямые и шпильки • до 900$", w: 125, rew: 900, bg: "#284d20", city: 0, pts: new Array({x:0,y:0},{x:780,y:0},{x:980,y:-150},{x:980,y:-350},{x:360,y:-350},{x:260,y:-520},{x:860,y:-650},{x:860,y:-900},{x:-200,y:-900},{x:-460,y:-600},{x:-260,y:-350},{x:-460,y:-80}) },
  { id: "monaco", name: "Монако", desc: "Городские шиканы • до 1300$", w: 110, rew: 1300, bg: "#343940", city: 1, pts: new Array({x:0,y:0},{x:500,y:0},{x:650,y:-180},{x:440,y:-340},{x:740,y:-520},{x:670,y:-820},{x:230,y:-880},{x:130,y:-650},{x:-180,y:-850},{x:-490,y:-700},{x:-360,y:-420},{x:-530,y:-220},{x:-330,y:15}) }
);
let selT = 0;

function drawKartSprite(ctx, x, y, ang, wa, sc, bCol, hCol) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
  ctx.fillStyle = "rgba(0,0,0,.38)"; ctx.beginPath(); ctx.ellipse(0, 2, 22, 15, 0, 0, 6.28); ctx.fill();
  ctx.strokeStyle = "#88929b"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-13, -15); ctx.lineTo(-13, 15); ctx.moveTo(11, -13); ctx.lineTo(11, 13); ctx.stroke();
  ctx.fillStyle = "#141619"; ctx.fillRect(-18, -17, 11, 6); ctx.fillRect(-18, 11, 11, 6);
  const sides = new Array(-14, 14);
  for (let i = 0; i < 2; i++) {
    ctx.save(); ctx.translate(11, sides.at(i)); ctx.rotate(wa);
    ctx.fillStyle = "#141619"; ctx.fillRect(-4.5, -2.5, 9, 5); ctx.restore();
  }
  ctx.strokeStyle = "#222"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, -13); ctx.lineTo(-20, 13); ctx.stroke();
  ctx.fillStyle = bCol; ctx.fillRect(-9, -13, 17, 6); ctx.fillRect(-9, 7, 17, 6);
  ctx.beginPath(); ctx.moveTo(7, -6); ctx.lineTo(21, -4); ctx.lineTo(21, 4); ctx.lineTo(7, 6); ctx.fill();
  ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.strokeRect(18, -9, 4, 18);
  ctx.fillStyle = "#b0b8c0"; ctx.fillRect(-14, 4, 8, 6);
  ctx.fillStyle = "#181a1f"; ctx.beginPath(); ctx.arc(-3, 0, 7, 0, 6.28); ctx.fill();
  ctx.fillStyle = hCol; ctx.beginPath(); ctx.arc(-1, 0, 4.8, 0, 6.28); ctx.fill();
  ctx.fillStyle = "#111"; ctx.fillRect(1.5, -3, 2.5, 6); ctx.restore();
}

function drawMiniTrack(cv, pts, act) {
  const cx = cv.getContext("2d"); cx.clearRect(0, 0, 40, 40);
  let minX = 9999, maxX = -9999, minY = 9999, maxY = -9999;
  for (let p of pts) {
    if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
  }
  const sc = 28 / Math.max(maxX - minX, maxY - minY);
  cx.strokeStyle = act ? "#ff4d4d" : "#7a828e"; cx.lineWidth = 3; cx.lineJoin = "round"; cx.beginPath();
  pts.forEach((p, i) => {
    const x = 6 + m(p.x - minX, sc), y = 6 + m(p.y - minY, sc);
    i ? cx.lineTo(x, y) : cx.moveTo(x, y);
  });
  cx.closePath(); cx.stroke();
}

function renderMenu() {
  mVal.textContent = save.money;
  const tot = save.engine + save.tires + save.steer;
  const maxKmh = Math.round(m(6.8 + m(save.engine, 0.45), 11.2));
  kartRank.textContent = tot >= 22 ? "Болид Rotax MAX" : (tot >= 12 ? "Спортивный карт" : "Клубный карт");
  kartSpecs.textContent = maxKmh + " км/ч • Лига: " + (tot >= 22 ? "Pro" : (tot >= 12 ? "Спорт" : "Любители")) + " (" + tot + "/30)";
  const pCtx = previewC.getContext("2d"); pCtx.clearRect(0, 0, 120, 86);
  drawKartSprite(pCtx, 60, 43, -0.35, 0.2, 1.7, "#e10600", "#ffd700");

  tList.innerHTML = "";
  TRACKS.forEach((trItem, i) => {
    const d = document.createElement("div"); d.className = "card" + (selT === i ? " sel" : "");
    const left = document.createElement("div"); left.className = "tr-left";
    const mc = document.createElement("canvas"); mc.className = "mini-map"; mc.width = 40; mc.height = 40;
    const info = document.createElement("div"), h4 = document.createElement("h4"), p = document.createElement("p");
    h4.textContent = trItem.name; p.textContent = trItem.desc; info.append(h4, p); left.append(mc, info);
    const rec = document.createElement("div"); rec.className = "rec-tag";
    const rVal = Reflect.get(save.records, trItem.id);
    rec.textContent = rVal ? "🏆 " + Number(rVal).toFixed(2) + "с" : "Нет рек.";
    d.append(left, rec); drawMiniTrack(mc, trItem.pts, selT === i);
    d.addEventListener("click", () => { selT = i; renderMenu(); });
    tList.appendChild(d);
  });

  uList.innerHTML = "";
  const upgItems = new Array({ k: "engine", n: "Мотор", l: save.engine }, { k: "tires", n: "Слики", l: save.tires }, { k: "steer", n: "Рулевое", l: save.steer });
  upgItems.forEach(p => {
    const cost = Math.floor(m(250, Math.pow(p.l, 1.4))), d = document.createElement("div"); d.className = "card";
    const info = document.createElement("div"), h4 = document.createElement("h4"), bars = document.createElement("div");
    h4.textContent = p.n + " (Ур. " + p.l + ")"; bars.className = "bars";
    for (let b = 1; b <= 10; b++) { const bar = document.createElement("div"); bar.className = "bar" + (b <= p.l ? " on" : ""); bars.appendChild(bar); }
    info.append(h4, bars);
    const btn = document.createElement("button"); btn.className = "ubtn";
    btn.textContent = p.l >= 10 ? "МАКС" : cost + "$"; btn.disabled = p.l >= 10 || save.money < cost;
    btn.addEventListener("click", e => { e.stopPropagation(); save.money -= cost; Reflect.set(save, p.k, p.l + 1); saveG(); renderMenu(); });
    d.append(info, btn); uList.appendChild(d);
  });
}
renderMenu();

const ctx = c.getContext("2d"), TOTAL_LAPS = 10;
let run = 0, raceStarted = 0, track = new Array(), racingLine = new Array(), trees = new Array(), bots = new Array(), skids = new Array();
let tr = TRACKS.at(0), lap = 1, t0 = 0, half = 0, pendingReward = 0, bestSession = null;
const car = { x: 0, y: 0, vx: 0, vy: 0, a: 0, v: 0, wa: 0, idx: 0 }, k = { l: 0, r: 0, u: 0, d: 0 };

const resizeGame = () => { if (run) { c.width = window.innerWidth; c.height = window.innerHeight - 38; } };
window.addEventListener("resize", resizeGame);
window.addEventListener("keydown", e => { if ("ArrowLeft a A ф Ф".includes(e.key)) k.l = 1; if ("ArrowRight d D в В".includes(e.key)) k.r = 1; if ("ArrowUp w W ц Ц".includes(e.key)) k.u = 1; if ("ArrowDown s S ы Ы".includes(e.key)) k.d = 1; });
window.addEventListener("keyup", e => { if ("ArrowLeft a A ф Ф".includes(e.key)) k.l = 0; if ("ArrowRight d D в В".includes(e.key)) k.r = 0; if ("ArrowUp w W ц Ц".includes(e.key)) k.u = 0; if ("ArrowDown s S ы Ы".includes(e.key)) k.d = 0; });

function bind(id, p) {
  const el = document.getElementById(id);
  const press = e => { if (e.cancelable) e.preventDefault(); Reflect.set(k, p, 1); el.classList.add("act"); };
  const release = e => { if (e.cancelable) e.preventDefault(); Reflect.set(k, p, 0); el.classList.remove("act"); };
  el.addEventListener("touchstart", press, { passive: false }); el.addEventListener("touchend", release, { passive: false }); el.addEventListener("touchcancel", release, { passive: false });
  el.addEventListener("mousedown", press); el.addEventListener("mouseup", release); el.addEventListener("mouseleave", release);
}
bind("l", "l"); bind("r", "r"); bind("g", "u"); bind("b", "d");

function closestTrackInfo(x, y) {
  let minD = 9999, idx = 0;
  for (let i = 0; i < track.length; i++) { const pt = track.at(i), d = Math.hypot(x - pt.x, y - pt.y); if (d < minD) { minD = d; idx = i; } }
  return { dist: minD, idx };
}

function buildRacingLine() {
  racingLine = new Array(); const N = track.length;
  for (let i = 0; i < N; i++) {
    const prev = track.at((i - 8 + N) % N), curr = track.at(i), next = track.at((i + 8) % N);
    const a1 = Math.atan2(curr.y - prev.y, curr.x - prev.x), a2 = Math.atan2(next.y - curr.y, next.x - curr.x);
    let diff = a2 - a1; while (diff > Math.PI) diff -= 6.283; while (diff < -Math.PI) diff += 6.283;
    const nx = -Math.sin(a1), ny = Math.cos(a1), shift = m(Math.max(-1, Math.min(1, m(diff, 1.6))), m(tr.w, 0.28));
    racingLine.push({ x: curr.x + m(nx, shift), y: curr.y + m(ny, shift), nx, ny, brake: Math.abs(diff) > 0.36 });
  }
}

function startLights() {
  raceStarted = 0; const bulbs = lights.querySelectorAll(".bulb");
  bulbs.forEach(b => b.classList.remove("on")); lights.style.display = "flex";
  bulbs.forEach((b, i) => setTimeout(() => { if (run) b.classList.add("on"); }, m(i + 1, 600)));
  setTimeout(() => { if (!run) return; bulbs.forEach(b => b.classList.remove("on")); raceStarted = 1; t0 = performance.now(); setTimeout(() => { lights.style.display = "none"; }, 400); }, 3400);
}

startBtn.addEventListener("click", () => {
  tr = TRACKS.at(selT); track = new Array(); trees = new Array(); bots = new Array(); skids = new Array(); bestSession = null;
  for (let i = 0; i < tr.pts.length; i++) {
    const p0 = tr.pts.at((i - 1 + tr.pts.length) % tr.pts.length), p1 = tr.pts.at(i), p2 = tr.pts.at((i + 1) % tr.pts.length), p3 = tr.pts.at((i + 2) % tr.pts.length);
    for (let t = 0; t < 35; t++) {
      const s = t / 35, s2 = m(s, s), s3 = m(s2, s);
      track.push({
        x: m(0.5, m(2, p1.x) + m(-p0.x + p2.x, s) + m(m(2, p0.x) - m(5, p1.x) + m(4, p2.x) - p3.x, s2) + m(-p0.x + m(3, p1.x) - m(3, p2.x) + p3.x, s3)),
        y: m(0.5, m(2, p1.y) + m(-p0.y + p2.y, s) + m(m(2, p0.y) - m(5, p1.y) + m(4, p2.y) - p3.y, s2) + m(-p0.y + m(3, p1.y) - m(3, p2.y) + p3.y, s3))
      });
    }
  }
  buildRacingLine();
  if (!tr.city) {for (let i = 0; i < 150; i++) {
const x = -850 + m(Math.random(), 2150), y = -1200 + m(Math.random(), 1550);
if (!(x > -160 && x < 500 && y > 30 && y < 240) && closestTrackInfo(x, y).dist > m(tr.w, 0.78)) trees.push({ x, y, r: 18 + m(Math.random(), 15), c: Math.random() > 0.4 ? "#163814" : "#2b5c22" });
}
}
const N = track.length, st = track.at(N - 14);
car.x = st.x; car.y = st.y + m(tr.w, 0.2); car.vx = 0; car.vy = 0; car.a = 0; car.v = 0; car.idx = N - 14;
const pMax = 6.8 + m(save.engine, 0.45), gBon = m(save.tires + save.steer, 0.008);
const bCol = new Array("#00b0ff", "#00e676", "#ff9100"), hCol = new Array("#fff", "#111", "#fff");
for (let b = 0; b < 3; b++) {
const si = (N - 4 - m(b, 3)) % N, bp = track.at(si), il = m(Math.random() - 0.5, 0.52);
bots.push({
x: bp.x, y: bp.y + m(b % 2 ? -1 : 1, m(tr.w, 0.2)), a: 0, v: 0, targetIdx: (si + 6) % N, lap: 1, passedHalf: 0,
baseV: m(pMax, 0.9 + m(b, 0.045)), cornerGrip: Math.min(0.88, 0.68 + gBon + m(b, 0.03)), accelRate: 0.065 + m(save.tires, 0.004),
curLane: il, targetLane: il, wave: 0.05 + m(Math.random(), 0.14), phase: m(Math.random(), 6.28), freq: 0.03 + m(Math.random(), 0.04),
nextSwitch: performance.now() + 1500 + m(Math.random(), 2500), evade: 0, col: bCol.at(b), helm: hCol.at(b)
});
}
c.style.background = tr.bg; lap = 1; t0 = performance.now(); half = 0;
document.getElementById("lap").textContent = "1/" + TOTAL_LAPS;
const rVal = Reflect.get(save.records, tr.id); best.textContent = rVal ? Number(rVal).toFixed(2) + "с" : "--.--";
menu.style.display = "none"; hud.style.display = "flex"; speedo.style.display = "block"; c.style.display = "block"; padL.style.display = "flex"; padR.style.display = "flex";
run = 1; resizeGame(); startLights(); requestAnimationFrame(loop);
});
backBtn.addEventListener("click", () => { run = 0; lights.style.display = "none"; hud.style.display = "none"; speedo.style.display = "none"; c.style.display = "none"; padL.style.display = "none"; padR.style.display = "none"; menu.style.display = "flex"; renderMenu(); });
claimBtn.addEventListener("click", () => { save.money += pendingReward; saveG(); finishModal.style.display = "none"; menu.style.display = "flex"; renderMenu(); });
function finishRace(place) {
run = 0; hud.style.display = "none"; speedo.style.display = "none"; c.style.display = "none"; padL.style.display = "none"; padR.style.display = "none";
const mults = new Array(1, 0.65, 0.4, 0.25), medals = new Array("🏆", "🥈", "🥉", "🏁");
pendingReward = Math.round(m(tr.rew, mults.at(place - 1) || 0.25));
finPlace.textContent = place + " МЕСТО " + (medals.at(place - 1) || "🏁");
finBest.textContent = "Лучший круг: " + (bestSession ? bestSession.toFixed(2) + "с" : "--.--");
finPrize.textContent = "+" + pendingReward + "$"; finishModal.style.display = "flex";
}
function updateBots() {
const N = racingLine.length, now = performance.now();
for (let i = 0; i < bots.length; i++) {
let b = bots.at(i);
if (now > b.nextSwitch) { b.targetLane = m(Math.random() - 0.5, 0.56); b.wave = 0.04 + m(Math.random(), 0.14); b.nextSwitch = now + 1800 + m(Math.random(), 2800); }
b.curLane += m(b.targetLane - b.curLane, 0.03);
const bp = racingLine.at(b.targetIdx), np = racingLine.at((b.targetIdx + 4) % N);
const off = m(Math.max(-0.35, Math.min(0.35, b.curLane + m(Math.sin(m(b.targetIdx, b.freq) + b.phase), b.wave) + b.evade)), tr.w);
const dx = bp.x + m(bp.nx, off) - b.x, dy = bp.y + m(bp.ny, off) - b.y, dT = Math.hypot(dx, dy);
if (dT < 75 || ((m(dx, np.x - bp.x) + m(dy, np.y - bp.y)) < 0 && dT < m(tr.w, 1.4))) b.targetIdx = (b.targetIdx + 4) % N;
b.evade = m(b.evade, 0.94);
const dP = Math.hypot(car.x - b.x, car.y - b.y);
if (dP < 85 && dP > 22) b.evade += m((m(car.x - b.x, bp.nx) + m(car.y - b.y, bp.ny)) > 0 ? -1 : 1, 0.022);
let diff = Math.atan2(dy, dx) - b.a; while (diff > Math.PI) diff -= 6.283; while (diff < -Math.PI) diff += 6.283;
const mT = 0.068 + m(save.steer, 0.003); b.a += Math.max(-mT, Math.min(mT, m(diff, 0.25)));
let tS = bp.brake ? m(b.baseV, b.cornerGrip) : b.baseV; if (Math.abs(diff) > 0.65) tS = m(tS, 0.55);
b.v += m(tS - b.v, b.accelRate); b.x += m(Math.cos(b.a), b.v); b.y += m(Math.sin(b.a), b.v);
if (b.targetIdx > m(N, 0.4) && b.targetIdx < m(N, 0.6)) b.passedHalf = 1;
if (b.passedHalf && b.targetIdx < 15) { b.lap++; b.passedHalf = 0; }
if (dP < 24 && dP > 0.1) { const nx = (car.x - b.x) / dP, ny = (car.y - b.y) / dP, p = m(24 - dP, 0.5); car.x += m(nx, p); car.y += m(ny, p); car.vx += m(nx, 1.4); car.vy += m(ny, 1.4); b.x -= m(nx, p); b.y -= m(ny, p); }
for (let j = i + 1; j < bots.length; j++) { let b2 = bots.at(j), d2 = Math.hypot(b2.x - b.x, b2.y - b.y); if (d2 < 23 && d2 > 0.1) { const nx = (b2.x - b.x) / d2, ny = (b2.y - b.y) / d2, p = m(23 - d2, 0.5); b2.x += m(nx, p); b2.y += m(ny, p); b.x -= m(nx, p); b.y -= m(ny, p); } }
}
}
function loop() {
if (!run) return;
const py = tr.w / 2 + 44, inPit = car.x > -80 && car.x < 410 && car.y > tr.w / 2 && car.y < py + 26;
const info = closestTrackInfo(car.x, car.y); car.idx = info.idx; const onRoad = info.dist < m(tr.w, 0.52) || inPit;
pitW.style.display = inPit ? "block" : "none";
if (raceStarted) {
updateBots();
const maxV = inPit ? 3.2 : m(6.8 + m(save.engine, 0.45), onRoad ? 1 : 0.48), accel = 0.21 + m(save.tires, 0.02);
const fx = Math.cos(car.a), fy = Math.sin(car.a), rx = -fy, ry = fx;
if (k.u) { car.vx += m(fx, accel); car.vy += m(fy, accel); }
if (k.d) { car.vx -= m(fx, 0.28); car.vy -= m(fy, 0.28); }
let fwd = m(car.vx, fx) + m(car.vy, fy), lat = m(car.vx, rx) + m(car.vy, ry); car.wa = m(k.r - k.l, 0.45);
if (Math.abs(fwd) > 0.2) { const dir = fwd >= 0 ? 1 : -1, trR = m(0.046 + m(save.steer, 0.0038), 1 + Math.min(0.35, m(Math.abs(lat), 0.08))); if (k.l) car.a -= m(trR, dir); if (k.r) car.a += m(trR, dir); }
const dG = Math.max(0.045, (onRoad ? (0.14 + m(save.tires, 0.011)) : 0.08) - m(Math.min(1, Math.abs(fwd) / 8.5), 0.055));
lat = m(lat, 1 - dG); fwd = m(fwd, onRoad ? 0.975 : 0.91); if (fwd > maxV) fwd = maxV; if (fwd < -2.5) fwd = -2.5;
const nfx = Math.cos(car.a), nfy = Math.sin(car.a), nrx = -nfy, nry = nfx;
car.vx = m(nfx, fwd) + m(nrx, lat); car.vy = m(nfy, fwd) + m(nry, lat); car.v = m(Math.hypot(car.vx, car.vy), fwd >= 0 ? 1 : -1);
if (onRoad && Math.abs(lat) > 1.35 && Math.abs(fwd) > 3.5) { const bx = car.x - m(nfx, 14), by = car.y - m(nfy, 14); skids.push({ x1: bx - m(nrx, 13), y1: by - m(nry, 13), x2: bx + m(nrx, 13), y2: by + m(nry, 13), a: Math.min(0.45, m(Math.abs(lat) - 1.2, 0.22)) }); if (skids.length > 260) skids.shift(); }
car.x += car.vx; car.y += car.vy; time.textContent = ((performance.now() - t0) / 1000).toFixed(2);
}
sVal.textContent = Math.round(m(Math.abs(car.v), 11.2));
const N = track.length, myP = m(lap - 1, N) + ((car.idx > N - 30 && lap === 1 && !half) ? car.idx - N : car.idx);
let place = 1; for (let b of bots) if ((m(b.lap - 1, N) + ((b.targetIdx > N - 30 && b.lap === 1 && !b.passedHalf) ? b.targetIdx - N : b.targetIdx)) > myP) place++;
pos.textContent = place + "/4";
const mid = tr.pts.at(Math.floor(tr.pts.length / 2)); if (Math.hypot(car.x - mid.x, car.y - mid.y) < 160) half = 1;
if (raceStarted && half && !inPit && Math.hypot(car.x, car.y) < 115) {
const lt = (performance.now() - t0) / 1000; if (!bestSession || lt < bestSession) bestSession = lt;
const rVal = Reflect.get(save.records, tr.id); if (!rVal || lt < rVal) { Reflect.set(save.records, tr.id, lt); best.textContent = lt.toFixed(2) + "с"; saveG(); }
if (lap >= TOTAL_LAPS) { finishRace(place); return; }
lap++; t0 = performance.now(); half = 0; document.getElementById("lap").textContent = lap + "/" + TOTAL_LAPS;
}
ctx.clearRect(0, 0, c.width, c.height); ctx.save(); ctx.translate(c.width / 2 - car.x, c.height / 2 - car.y); ctx.lineCap = "round"; ctx.lineJoin = "round";
ctx.strokeStyle = "#2b2f36"; ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(-110, 20); ctx.lineTo(-30, py); ctx.lineTo(360, py); ctx.lineTo(440, 20); ctx.stroke();
ctx.strokeStyle = "#ffd700"; ctx.lineWidth = 3; ctx.setLineDash(new Array(12, 10)); ctx.beginPath(); ctx.moveTo(-25, py - 18); ctx.lineTo(355, py - 18); ctx.stroke(); ctx.setLineDash(new Array());
ctx.fillStyle = "#181a1f"; ctx.fillRect(-10, py + 24, 350, 46); ctx.fillStyle = "#e10600"; ctx.fillRect(-10, py + 24, 350, 8);
for (let i = 0; i < 4; i++) { ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 2; ctx.strokeRect(10 + m(i, 84), py - 12, 64, 30); ctx.fillStyle = "#fff"; ctx.font = "bold 10px sans-serif"; ctx.fillText("BOX " + (i + 1), 24 + m(i, 84), py + 52); }
ctx.beginPath(); track.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
ctx.strokeStyle = tr.city ? "#1c1f24" : "#8c8270"; ctx.lineWidth = tr.w + 34; ctx.stroke();
ctx.strokeStyle = "#e10600"; ctx.lineWidth = tr.w + 18; ctx.stroke();
ctx.setLineDash(new Array(20, 20)); ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.setLineDash(new Array());
ctx.strokeStyle = "#2b2f36"; ctx.lineWidth = tr.w; ctx.stroke();
for (let s of skids) { ctx.fillStyle = "rgba(10,10,12," + s.a + ")"; ctx.fillRect(s.x1 - 2.5, s.y1 - 2.5, 5, 5); ctx.fillRect(s.x2 - 2.5, s.y2 - 2.5, 5, 5); }
for (let i = 0; i < racingLine.length; i += 2) { const p1 = racingLine.at(i), p2 = racingLine.at((i + 1) % racingLine.length); ctx.strokeStyle = p1.brake ? "rgba(255,59,48,.65)" : "rgba(0,230,118,.45)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); }
ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; for (let g = 1; g <= 4; g++) ctx.strokeRect(-49 - m(g, 38), m(g % 2 ? -1 : 1, m(tr.w, 0.22)) - 9, 22, 18);
ctx.fillStyle = "#fff"; ctx.fillRect(-8, -tr.w / 2, 16, tr.w); ctx.fillStyle = "#111"; for (let y = -tr.w / 2; y < tr.w / 2; y += 16) { ctx.fillRect(-8, y, 8, 8); ctx.fillRect(0, y + 8, 8, 8); }
for (let t of trees) { ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.arc(t.x + 6, t.y + 6, t.r, 0, 6.28); ctx.fill(); ctx.fillStyle = t.c; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, 6.28); ctx.fill(); }
for (let b of bots) drawKartSprite(ctx, b.x, b.y, b.a, 0, 1, b.col, b.helm);
drawKartSprite(ctx, car.x, car.y, car.a, car.wa, 1, "#e10600", "#ffd700");
ctx.restore(); requestAnimationFrame(loop);
}