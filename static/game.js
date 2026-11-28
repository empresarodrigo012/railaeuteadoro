(() => {
"use strict";
const cv = document.getElementById("game"), ctx = cv.getContext("2d"), $ = id => document.getElementById(id);
const H = 540, FLOOR = 452, PI = Math.PI, sin = Math.sin, cos = Math.cos;
let W = 960;
const MAR = ["#eee6d6", "#fffaf0", "#b9ad94"];

/* ---------- DADOS DAS FASES ---------- */
const LV = [
 { n:"Grécia Antiga", q:"Alcance o Templo de Atena!", ic:"🏛️", secs:10, seed:11, gp:.22, en:.30, hz:.18, tint:"rgba(255,235,170,.10)",
   sky:["#5fa8e0","#b9def0","#f8e9c4"], g:["#8fa04e","#cdb88c","#94795a","#6e5a3d"],
   o:{dress:"#f6f0e4", trim:"#e2b43c", sash:"#2f7fb5", hair:"#3b2118"},
   deco:["olive","cypress","amph","ruin","olive","bush"],
   intro:"Atenas espera! Atravesse oliveiras e ruínas até o Templo de Atena." },
 { n:"Império Romano", q:"Cruze o Coliseu até o portão de Roma!", ic:"🦅", secs:11, seed:23, gp:.24, en:.38, hz:.24, tint:"rgba(255,150,70,.12)",
   sky:["#ec8f55","#f4bb7e","#fde3b0"], g:["#b39367","#c9a574","#98774f","#5e4429"],
   o:{dress:"#d8d0c0", trim:"#e2b43c", sash:"#8f2430", hair:"#3b2118"},
   deco:["col","banner","amph","ruin","banner","barrel"],
   intro:"Roma, enfim! Cuidado com os guardas e o fogo dos braseiros." },
 { n:"Monte Olimpo", q:"Suba até o trono dos deuses!", ic:"⚡", secs:11, seed:37, gp:.30, en:.30, hz:.25, tint:"rgba(170,140,255,.12)",
   sky:["#251650","#6e52b0","#f3b4d0"], g:["#e9e6ff","#cfc9f0","#9f94d0","#8379b8"],
   o:{dress:"#f2ecff", trim:"#ffd45a", sash:"#8a5bd8", hair:"#3b2118"},
   deco:["col","lamp","ruin","lamp","col"],
   intro:"Entre as nuvens, os deuses observam. Desvie dos raios, eles avisam antes de cair!" },
 { n:"A Jornada de Dom Pedro", q:"Encontre o cavalo na colina do Ipiranga!", ic:"🐎", secs:11, seed:53, gp:.22, en:.36, hz:.22, tint:"rgba(255,230,140,.10)",
   sky:["#6cbcea","#bfe5f2","#fff1c2"], g:["#5f9a4a","#a47a4e","#7c5a38","#5b4029"],
   o:{dress:"#2f8a4e", trim:"#f5c542", sash:"#fff1c9", hair:"#3b2118"},
   deco:["palm","ipe","fence","bush","palm","fence"],
   intro:"1822. Caminhos de terra, palmeiras e uma colina histórica. Um cavalo espera por você." }
];

/* ---------- ESTADO ---------- */
const K = { l:false, r:false, j:false };
let lv = 0, state = "intro", frame = 0, cam = 0, score = 0, coins = 0, lives = 5, snap = { score:0, coins:0 };
let P, Lv, parts = [], shake = 0, flash = 0, rideT = 0, HR, onBtn = null, toastT = 0, startLv = 0, ac;
const q = new URLSearchParams(location.search).get("fase");
if (q && +q >= 1 && +q <= 4) startLv = +q - 1;

/* ---------- ÁUDIO (simples, baixo) ---------- */
function sfx(f, d = .1, ty = "square", v = .03, s = 0) {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = ty; o.frequency.setValueAtTime(f, t); if (s) o.frequency.exponentialRampToValueAtTime(s, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) {}
}

/* ---------- GERAÇÃO DAS FASES ---------- */
function build(i) {
  const c = LV[i]; let s = c.seed * 977; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gaps = [], pl = [], en = [], hz = [], ck = [], co = [], bolts = [], n = c.secs;
  const L = 600 + n * 520 + 900 + (i === 3 ? 1500 : 0);
  for (let k = 0; k < n; k++) {
    const x0 = 600 + k * 520, t = rnd(), rest = k === 0 || k % 7 === 6 || k === n - 1;
    if (rest) { if (k % 7 === 6) ck.push(x0 + 120); pl.push([x0 + 300, FLOOR - 110, 130]); for (let j = 0; j < 4; j++) co.push([x0 + 190 + j * 38, FLOOR - 40]); }
    else if (t < c.gp) { const w = 100 + (rnd() * 45 | 0); gaps.push([x0 + 200, w]); pl.push([x0 + 200 + w / 2 - 60, FLOOR - 110 - (rnd() * 30 | 0), 120]); }
    else if (t < c.gp + c.en) { en.push([x0 + 250, i === 2 ? (rnd() < .6 ? 2 : 0) : (rnd() < .15 + i * .18 ? 1 : 0)]); pl.push([x0 + 40, FLOOR - 110, 120]); }
    else if (t < c.gp + c.en + c.hz) { if (i === 2) bolts.push(x0 + 260); else hz.push(x0 + 250); pl.push([x0 + 60, FLOOR - 120, 130]); }
    else { pl.push([x0 + 40, FLOOR - 80, 110], [x0 + 190, FLOOR - 140, 110], [x0 + 340, FLOOR - 80, 110]); if (rnd() < .5) en.push([x0 + 260, i === 2 ? 2 : 0]); }
  }
  const sol = []; let sx = 0;
  for (const g of gaps) { sol.push({ x:sx, y:FLOOR, w:g[0] - sx, h:H - FLOOR, g:1 }); sx = g[0] + g[1]; }
  sol.push({ x:sx, y:FLOOR, w:L - sx, h:H - FLOOR, g:1 });
  for (const p of pl) { sol.push({ x:p[0], y:p[1], w:p[2], h:18, g:0 }); for (let j = 1; j <= 3; j++) co.push([p[0] + p[2] * j / 4, p[1] - 32]); }
  for (const g of gaps) for (let j = -1; j <= 1; j++) co.push([g[0] + g[1] / 2 + j * 34, FLOOR - 150 - (j ? 0 : 22)]);
  const inGap = x => gaps.some(g => x > g[0] - 40 && x < g[0] + g[1] + 40);
  const deco = []; for (let x = 140; x < L - 700; x += 150 + rnd() * 110) if (!inGap(x)) deco.push({ x, k:c.deco[rnd() * c.deco.length | 0], s:.8 + rnd() * .5 });
  const enemies = en.map(([x, kind]) => {
    const sg = sol.find(o => o.g && x >= o.x && x <= o.x + o.w) || sol[0], fl = kind === 2;
    return { x, y:fl ? FLOOR - 130 : FLOOR - 44, by:FLOOR - 130, cx:x, w:34, h:44, kind, hp:kind === 1 ? 2 : 1, alive:true, d:1, sp:.8 + rnd() * .4, flash:0, kb:0, hitId:0, ph:rnd() * 6,
      min:fl ? x - 170 : Math.max(sg.x + 10, x - 150), max:fl ? x + 170 : Math.min(sg.x + sg.w - 44, x + 150) };
  });
  return { L, sol, coins:co.map(([x, y]) => ({ x, y, t:false })), en:enemies, hz:hz.map(x => ({ x, y:FLOOR - 28, w:52, h:28 })), ck:ck.map(x => ({ x, on:false })), bolts, deco, goal:L - (i === 3 ? 1800 : 380) };
}
function loadLevel() {
  Lv = build(lv); parts = []; cam = 0; snap = { score, coins }; HR = null; rideT = 0;
  P = { x:70, y:FLOOR - 60, w:34, h:54, vx:0, vy:0, on:false, face:1, inv:0, walk:0, coy:0, atk:0, cd:0, atkId:0, buf:0, rt:0, cp:70 };
  state = "play"; $("overlay").classList.add("hidden");
  $("questIcon").textContent = LV[lv].ic; $("questSub").textContent = `FASE ${lv + 1} DE 4 · ${LV[lv].q}`; $("questTitle").textContent = LV[lv].n;
  hud(); say(`FASE ${lv + 1} · ${LV[lv].n}`); setTimeout(() => state === "play" && say(LV[lv].intro), 1900);
}

/* ---------- HUD, CARTAS E AVISOS ---------- */
function hud() {
  $("lives").textContent = lives; $("coins").textContent = coins; $("score").textContent = score;
  const pct = Math.max(0, Math.min(100, Math.round(P.x / Lv.goal * 100)));
  $("progressText").textContent = pct + "%"; $("progressBar").style.width = pct + "%";
}
function say(t) { const m = $("message"); m.textContent = t; m.classList.remove("hidden"); clearTimeout(toastT); toastT = setTimeout(() => m.classList.add("hidden"), 2600); }
function card(emb, eye, tit, txt, btn, ins, fn, ded) {
  $("cEmb").textContent = emb; $("cEye").textContent = eye; $("cTit").innerHTML = tit; $("cTxt").textContent = txt;
  $("cDed").innerHTML = ded || "Com carinho, <b>Dri</b> preparou esta aventura para você. ♥";
  $("startBtn").innerHTML = btn + " <span>➜</span>"; $("cIns").textContent = ins; onBtn = fn; $("overlay").classList.remove("hidden");
}
function newGame() { lv = startLv; score = 0; coins = 0; lives = 5; loadLevel(); }
$("startBtn").addEventListener("click", () => onBtn && onBtn());
onBtn = newGame;
function levelDone() {
  state = "done"; const b = 500 + lives * 100; score += b; hud(); sfx(520, .5, "triangle", .05, 1040);
  const last = lv + 1;
  card("🏛️✨", `FASE ${last} CONCLUÍDA!`, `${LV[lv].n}<br><em>superada!</em>`, `Muito bem, Raila! Moedas: ${coins} · Pontos: ${score} (bônus de ${b}). Prepare a espada para o próximo mundo!`, `IR PARA A FASE ${last + 1}`, LV[lv + 1].intro, () => { lv++; lives = Math.min(5, lives + 1); loadLevel(); });
}
function gameOver() { state = "over"; card("💗", "TODA HEROÍNA PODE TENTAR DE NOVO", "Vamos tentar<br><em>mais uma vez?</em>", "Não tem problema! Você volta ao começo da fase, com as vidas renovadas.", "TENTAR A FASE NOVAMENTE", "Dica: ataque com X e use os checkpoints!", () => { score = snap.score; coins = snap.coins; lives = 5; loadLevel(); }); }
function finalWin() { state = "win"; card("👑✨", "A GRANDE JORNADA CHEGOU AO FIM!", "Raila, heroína<br><em>de quatro mundos!</em>", `Da Grécia ao Ipiranga, a Princesinha Raila foi até o fim. Moedas: ${coins} · Pontos finais: ${score}. Você é uma verdadeira heroína!`, "JOGAR NOVAMENTE", "Obrigada por jogar!", () => { lv = 0; score = 0; coins = 0; lives = 5; loadLevel(); }, "Um jogo feito com todo o carinho do mundo por <b>Dri</b>. ♥"); }

/* ---------- ENTRADAS ---------- */
function jump() { if (state === "play") P.buf = 8; }
function attack() { if (state === "play" && P.cd <= 0) { P.atk = 14; P.cd = 22; P.atkId++; sfx(300, .14, "sawtooth", .03, 700); } }
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "a", "d", "w", "x"].includes(k)) e.preventDefault();
  if (k === "arrowleft" || k === "a") K.l = true;
  if (k === "arrowright" || k === "d") K.r = true;
  if (k === " " || k === "arrowup" || k === "w") { if (!K.j) jump(); K.j = true; }
  if (k === "x" && !e.repeat) attack();
  if (k === "f" && !e.repeat) toggleFs();
  if (k === "enter" && state !== "play" && state !== "ride" && onBtn) onBtn();
});
window.addEventListener("keyup", e => {
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") K.l = false;
  if (k === "arrowright" || k === "d") K.r = false;
  if (k === " " || k === "arrowup" || k === "w") K.j = false;
});
window.addEventListener("blur", () => { K.l = K.r = K.j = false; });
function bind(id, down, up) {
  const el = $(id);
  el.addEventListener("pointerdown", e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add("down"); down(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => el.addEventListener(ev, () => { el.classList.remove("down"); up(); }));
  el.addEventListener("contextmenu", e => e.preventDefault());
}
bind("leftBtn", () => K.l = true, () => K.l = false); bind("rightBtn", () => K.r = true, () => K.r = false);
bind("jumpBtn", () => { if (!K.j) jump(); K.j = true; }, () => K.j = false); bind("atkBtn", attack, () => {});
document.addEventListener("touchmove", e => { if (state === "play" && e.target.closest && e.target.closest(".stage,.controls")) e.preventDefault(); }, { passive:false });

/* ---------- TELA CHEIA ---------- */
const box = $("gameBox"), fsb = $("fsBtn");
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function setFull(on) {
  box.classList.toggle("full", on); fsb.classList.toggle("on", on); fsb.textContent = on ? "✕" : "⛶";
  fsb.setAttribute("aria-label", on ? "Sair da tela cheia" : "Tela cheia"); document.documentElement.classList.toggle("lock", on); fit();
}
function toggleFs() {
  if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  if (box.classList.contains("pfs")) { box.classList.remove("pfs"); setFull(false); return; }
  const fallback = () => { box.classList.add("pfs"); setFull(true); };   // iPhone: tela cheia simulada
  const rq = box.requestFullscreen || box.webkitRequestFullscreen;
  if (!rq) return fallback();
  try { const r = rq.call(box); if (r && r.catch) r.catch(fallback); } catch (e) { fallback(); }
}
fsb.addEventListener("click", toggleFs);
["fullscreenchange", "webkitfullscreenchange"].forEach(ev => document.addEventListener(ev, () => setFull(!!fsEl())));
function fit() { const nw = innerHeight > innerWidth ? 600 : 960; if (nw !== W) { W = nw; cv.width = W; } cv.style.aspectRatio = W + "/" + H; }
window.addEventListener("resize", fit); window.addEventListener("orientationchange", () => setTimeout(fit, 200)); fit();

/* ---------- LÓGICA ---------- */
const rect = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function burst(x, y, c, n, s = 4, g = .13) { for (let i = 0; i < n; i++) parts.push({ x, y, vx:(Math.random() - .5) * s, vy:(Math.random() - .8) * s, g, life:30 + Math.random() * 12, max:40, c, r:2 + Math.random() * 2.5 }); }
function hurt(msg) {
  if (P.inv > 0 || state !== "play") return;
  lives--; P.inv = 110; P.vy = -8; shake = 10; burst(P.x + 17, P.y + 20, "#f3a8c2", 14); sfx(180, .25, "sawtooth", .04, 60); hud();
  if (lives <= 0) { state = "dying"; setTimeout(gameOver, 500); } else say(msg || "Ai! Cuidado, Raila! 💗");
}
function die() {
  lives--; hud(); sfx(200, .4, "triangle", .04, 50);
  if (lives <= 0) { state = "dying"; setTimeout(gameOver, 400); return; }
  P.x = P.cp; P.y = FLOOR - 140; P.vx = P.vy = 0; P.inv = 100; cam = Math.max(0, Math.min(Lv.L - W, P.x - W * .4)); say("Ops! Voltamos ao último ponto seguro.");
}
function killEnemy(e) { e.alive = false; score += e.kind === 1 ? 250 : 150; burst(e.x + 17, e.y + 20, "#ffd98a", 16, 6); sfx(440, .2, "square", .04, 880); if (Math.random() < .5) Lv.coins.push({ x:e.x + 17, y:e.y - 10, t:false }); }
function update() {
  frame++; if (shake > 0) shake--; if (flash > 0) flash--;
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life--; } parts = parts.filter(p => p.life > 0);
  if (state === "ride") return ride();
  if (state !== "play") return;
  const mv = (K.r ? 1 : 0) - (K.l ? 1 : 0);
  P.rt = mv ? P.rt + 1 : 0; P.vx = mv * (P.rt > 40 ? 4.7 : 3.7); if (mv) P.face = mv;
  P.x = Math.max(0, Math.min(Lv.L - P.w, P.x + P.vx)); P.walk += Math.abs(P.vx) * .14;
  const oy = P.y, was = P.on; P.vy = Math.min(P.vy + .52, 13); P.y += P.vy; P.on = false;
  for (const s of Lv.sol) if (P.x + P.w > s.x && P.x < s.x + s.w && oy + P.h <= s.y + 8 && P.y + P.h >= s.y && P.vy >= 0) { P.y = s.y - P.h; P.vy = 0; P.on = true; }
  if (P.on && !was) burst(P.x + 17, P.y + P.h, "#e8d8b8", 4, 2, .05);
  P.coy = P.on ? 7 : Math.max(0, P.coy - 1);
  if (K.j && P.on) P.buf = 1;
  if (P.buf > 0) { P.buf--; if (P.on || P.coy > 0) { P.vy = -14.2; P.on = false; P.coy = 0; P.buf = 0; burst(P.x + 17, P.y + P.h, "#ffe2a0", 6, 3); sfx(330, .15, "square", .025, 660); } }
  if (!K.j && P.vy < -4.5) P.vy *= .86;
  if (P.y > H + 80) die();
  if (P.inv > 0) P.inv--; if (P.atk > 0) P.atk--; if (P.cd > 0) P.cd--;
  const sw = P.atk > 4 && P.atk < 12 ? { x:P.face > 0 ? P.x + 18 : P.x - 42, y:P.y - 8, w:58, h:P.h + 10 } : null;
  for (const e of Lv.en) {
    if (!e.alive) continue;
    if (e.flash > 0) e.flash--;
    if (e.kb) { e.x += e.kb; e.kb *= .8; if (Math.abs(e.kb) < .5) e.kb = 0; }
    const dx = P.x - e.x, near = Math.abs(dx) < 260 && Math.abs(P.y - e.y) < 140;
    if (e.kind === 2) { e.ph += .04; e.y = e.by + sin(e.ph * 2) * 26; const tx = near ? P.x : e.cx; if (Math.abs(tx - e.x) > 4) e.x += Math.sign(tx - e.x) * (near ? 1.4 : .6); e.d = dx > 0 ? 1 : -1; }
    else { if (near) e.d = Math.sign(dx) || 1; else if (e.x < e.min) e.d = 1; else if (e.x > e.max) e.d = -1; e.x += e.d * e.sp * (near ? 1.9 : 1); }
    e.x = Math.max(e.min - 40, Math.min(e.max + 40, e.x));
    if (sw && e.hitId !== P.atkId && rect(sw, e)) { e.hitId = P.atkId; e.hp--; e.flash = 8; e.kb = P.face * 9; score += 50; burst(e.x + 17, e.y + 20, "#fff", 8, 5); sfx(520, .08, "square", .04); if (e.hp <= 0) killEnemy(e); }
    if (e.alive && rect(P, e)) {
      if (P.vy > 1 && P.y + P.h - e.y < 28) { e.hp--; e.flash = 8; P.vy = -9.5; if (e.hp <= 0) killEnemy(e); else sfx(400, .1); }
      else hurt("Um guardião! Ataque com X ou pule em cima! ⚔");
    }
  }
  for (const c of Lv.coins) if (!c.t && Math.hypot(P.x + 17 - c.x, P.y + 27 - c.y) < 32) {
    c.t = true; coins++; score += 100; burst(c.x, c.y, "#ffdc79", 8); sfx(900, .1, "square", .025, 1400);
    if (coins % 30 === 0) { lives++; say("Vida extra! ❤️"); sfx(600, .4, "triangle", .05, 1200); }
  }
  for (const h of Lv.hz) if (rect(P, h)) hurt("Opa! Pule por cima dos obstáculos!");
  for (const bx of Lv.bolts) { const ph = (frame + bx) % 200; if (ph >= 70 && ph < 84 && Math.abs(P.x + 17 - bx) < 24) hurt("Um raio! Fique de olho no aviso! ⚡"); if (ph === 70) { flash = 6; sfx(90, .3, "sawtooth", .05, 40); } }
  for (const c of Lv.ck) if (!c.on && P.x > c.x) { c.on = true; P.cp = c.x; say("Checkpoint! ✨"); burst(c.x, FLOOR - 60, "#ffe6a0", 20, 6); sfx(700, .3, "triangle", .04, 1000); }
  if (lv === 2 && frame % 260 === 0) flash = 10;
  const tg = P.x - W * .4 + P.face * 40; cam += (Math.max(0, Math.min(Lv.L - W, tg)) - cam) * .12;
  if (lv < 3) { if (P.x + P.w > Lv.goal + 20 && P.x < Lv.goal + 110) levelDone(); }
  else if (P.x + P.w > Lv.goal - 30) startRide();
  hud();
}
function startRide() { state = "ride"; rideT = 0; HR = { x:Lv.goal + 60, rear:0, gal:0 }; K.l = K.r = K.j = false; score += 1000; }
function ride() {
  rideT++; const t = rideT;
  if (t < 90) { HR.rear = Math.min(.9, t / 40); if (t === 20) { say("Independência ou Morte! 🇧🇷"); sfx(520, .6, "triangle", .05, 1040); } if (t % 6 === 0) burst(HR.x, FLOOR - 120, "#ffe27a", 4, 5, .02); }
  else { HR.rear = Math.max(0, HR.rear - .05); HR.gal += .32; HR.x += Math.min(11, 1 + (t - 90) * .09); if (t % 4 === 0) burst(HR.x - 60, FLOOR - 6, "#d9c39a", 3, 3, .05); }
  cam += (Math.max(0, Math.min(Lv.L - W, HR.x - W * .35)) - cam) * .08;
  if (t > 300) finalWin();
}

/* ---------- DESENHO: UTILITÁRIOS ---------- */
function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function mtn(par, base, hs, col, sd) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); const off = cam * par; for (let x = -40; x <= W + 40; x += 40) { const wx = x + off; ctx.lineTo(x, base - hs * (.55 + .45 * sin(wx * .0071 + sd) * sin(wx * .0023 + sd * 2) + .25 * sin(wx * .017 + sd))); } ctx.lineTo(W + 40, H); ctx.fill(); }
function rep(par, gap, fn) { const o = cam * par; for (let i = Math.floor(o / gap) - 1; i <= (o + W) / gap + 1; i++) fn(i * gap - o, i); }
function glow(x, y, r, c) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function cloud(x, y, s, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#fff"; for (const [dx, dy, r] of [[0, 0, 26], [28, -10, 32], [62, 0, 26], [34, 8, 28], [-22, 8, 18]]) { ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.3, r * s * .8, 0, 0, 7); ctx.fill(); } ctx.restore(); }
function col(x, y, w, h, c) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, c[1]); g.addColorStop(.4, c[0]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = "rgba(0,0,0,.1)"; for (let i = 1; i < 4; i++) ctx.fillRect(x + w * i / 4 - .5, y - h + 8, 1.3, h - 14);
  ctx.fillStyle = c[0]; ctx.fillRect(x - 4, y - h - 8, w + 8, 9); ctx.fillRect(x - 3, y - 7, w + 6, 7); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(x - 4, y - h - 8, w + 8, 2);
}
function temple(x, y, n, s, c) {
  const cw = 20 * s, gp = 44 * s, h = 110 * s, tw = (n - 1) * gp + cw, top = y - 24 * s - h;
  ctx.fillStyle = c[2]; ctx.fillRect(x - 24 * s, y - 8 * s, tw + 48 * s, 8 * s); ctx.fillStyle = c[1]; ctx.fillRect(x - 16 * s, y - 16 * s, tw + 32 * s, 8 * s); ctx.fillStyle = c[0]; ctx.fillRect(x - 8 * s, y - 24 * s, tw + 16 * s, 8 * s);
  ctx.fillStyle = "rgba(40,25,50,.6)"; ctx.fillRect(x + tw * .36, top + 4, tw * .28, h - 4);
  for (let i = 0; i < n; i++) col(x + i * gp, y - 24 * s, cw, h, c);
  ctx.fillStyle = c[2]; ctx.fillRect(x - 10 * s, top - 16 * s, tw + 20 * s, 12 * s);
  ctx.fillStyle = c[0]; ctx.beginPath(); ctx.moveTo(x - 16 * s, top - 16 * s); ctx.lineTo(x + tw / 2, top - 70 * s); ctx.lineTo(x + tw + 16 * s, top - 16 * s); ctx.fill();
  ctx.fillStyle = c[2]; ctx.beginPath(); ctx.moveTo(x + tw * .1, top - 20 * s); ctx.lineTo(x + tw / 2, top - 58 * s); ctx.lineTo(x + tw * .9, top - 20 * s); ctx.fill();
}
function colosseum(x, y, w, h) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w * .62, y - h); ctx.lineTo(x + w * .72, y - h * .82); ctx.lineTo(x + w * .8, y - h * .88); ctx.lineTo(x + w * .9, y - h * .6); ctx.lineTo(x + w, y - h * .55); ctx.lineTo(x + w, y); ctx.closePath(); ctx.clip();
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#e8c08e"); g.addColorStop(.6, "#c9966a"); g.addColorStop(1, "#8f5f4a"); ctx.fillStyle = g; ctx.fillRect(x, y - h, w, h);
  const th = h / 3, n = Math.round(w / 46);
  for (let t = 0; t < 3; t++) { const ty = y - h + t * th; ctx.fillStyle = "rgba(60,30,30,.28)"; ctx.fillRect(x, ty, w, 4);
    for (let i = 0; i < n; i++) { const ax = x + i * (w / n) + 6, aw = w / n - 12; ctx.fillStyle = "#4a2b3c"; ctx.fillRect(ax, ty + th * .3, aw, th * .7 - 4); ctx.beginPath(); ctx.arc(ax + aw / 2, ty + th * .3, aw / 2, PI, 0); ctx.fill(); ctx.fillStyle = "rgba(255,235,200,.25)"; ctx.fillRect(ax - 3, ty + th * .28, 3, th * .72); } }
  ctx.restore();
}
function aqueduct(x, y) {
  ctx.fillStyle = "#a66f58"; ctx.fillRect(x, y - 100, 11 * 56 + 16, 12); ctx.fillRect(x, y - 150, 11 * 56 + 16, 9);
  for (let i = 0; i < 11; i++) { ctx.fillStyle = "#a66f58"; ctx.fillRect(x + i * 56, y - 88, 16, 88); ctx.fillRect(x + i * 56 + 4, y - 141, 8, 41); if (i < 10) { ctx.fillStyle = "rgba(70,35,45,.55)"; ctx.beginPath(); ctx.arc(x + i * 56 + 36, y - 60, 20, PI, 0); ctx.fill(); ctx.fillRect(x + i * 56 + 16, y - 60, 40, 60); } }
}
function tree(x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = "round";
  if (k === "palm") {
    ctx.strokeStyle = "#8b6b4a"; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -90, 4, -175); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 2; for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-5, -i * 19); ctx.lineTo(10, -i * 19); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(4, -175); ctx.rotate(-PI * .95 + i * PI * .9 / 7 + sin(frame * .03 + i) * .04); ctx.fillStyle = i % 2 ? "#2f7d3a" : "#3f9a48"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(34, -30, 70, 8); ctx.quadraticCurveTo(34, -8, 0, 0); ctx.fill(); ctx.restore(); }
  } else if (k === "cypress") {
    ctx.fillStyle = "#4b3a2a"; ctx.fillRect(-3, -14, 6, 14); ctx.fillStyle = "#2f5d3a"; ctx.beginPath(); ctx.ellipse(0, -62, 15, 56, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#3d7448"; ctx.beginPath(); ctx.ellipse(-4, -70, 7, 40, 0, 0, 7); ctx.fill();
  } else {
    ctx.strokeStyle = "#6d5a45"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-12, -30, 12, -50, -2, -78); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-2, -58); ctx.lineTo(24, -88); ctx.stroke();
    const cl = k === "ipe" ? ["#f5c518", "#ffe066"] : ["#7e9a6b", "#a9c08a"];
    for (const [dx, dy, r] of [[-26, -92, 26], [10, -108, 30], [34, -88, 24], [-4, -80, 28], [20, -70, 22]]) { circ(dx, dy, r, cl[0]); circ(dx - 6, dy - 6, r * .6, cl[1]); }
  }
  ctx.restore();
}
function deco(d) {
  const x = d.x - cam, y = FLOOR, s = d.s; if (x < -120 || x > W + 120) return;
  switch (d.k) {
    case "olive": case "cypress": case "palm": case "ipe": tree(x, y + 4, s * (d.k === "palm" ? .9 : 1), d.k); break;
    case "bush": circ(x, y - 12, 18 * s, "#3f7d3f"); circ(x + 16, y - 9, 14 * s, "#4f9448"); circ(x - 16, y - 8, 13 * s, "#376d38"); break;
    case "amph": ctx.fillStyle = "#b8643a"; ctx.beginPath(); ctx.ellipse(x, y - 24 * s, 15 * s, 24 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#8f4a2a"; ctx.fillRect(x - 6 * s, y - 56 * s, 12 * s, 14 * s); ctx.fillStyle = "#e9c36b"; ctx.fillRect(x - 15 * s, y - 28 * s, 30 * s, 4); break;
    case "ruin": col(x, y, 24 * s, 64 * s + (d.x % 40), MAR); col(x + 44, y, 22 * s, 30 * s, MAR); ctx.fillStyle = MAR[2]; ctx.fillRect(x + 12, y - 8, 20, 8); break;
    case "col": col(x, y, 26 * s, 110 * s, MAR); break;
    case "banner": ctx.fillStyle = "#6e5a45"; ctx.fillRect(x, y - 130, 5, 130); ctx.fillStyle = "#e2b43c"; circ(x + 2, y - 133, 6, "#e2b43c"); ctx.fillStyle = "#a8232c"; ctx.beginPath(); ctx.moveTo(x + 5, y - 124); for (let i = 0; i <= 8; i++) ctx.lineTo(x + 5 + i * 5, y - 124 + sin(frame * .1 + i * .7) * 3); ctx.lineTo(x + 45, y - 78); ctx.lineTo(x + 5, y - 78); ctx.fill(); ctx.fillStyle = "#f2c94c"; ctx.fillRect(x + 12, y - 106, 22, 4); break;
    case "barrel": ctx.fillStyle = "#8a5a35"; ctx.beginPath(); ctx.ellipse(x, y - 20, 18, 22, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#4b3a2a"; ctx.fillRect(x - 17, y - 30, 34, 3); ctx.fillRect(x - 17, y - 14, 34, 3); break;
    case "lamp": col(x, y, 14, 90, MAR); glow(x + 7, y - 108, 38, "rgba(255,236,150,.9)"); circ(x + 7, y - 106, 8, "#fff2a8"); break;
    case "fence": ctx.fillStyle = "#7c5a38"; for (let i = 0; i < 4; i++) ctx.fillRect(x + i * 34, y - 44, 7, 44); ctx.fillRect(x, y - 36, 109, 5); ctx.fillRect(x, y - 20, 109, 5); break;
  }
}
function bird(x, y, s) { ctx.strokeStyle = "#5a3a40"; ctx.lineWidth = 2; const w = sin(frame * .2 + x) * 5; ctx.beginPath(); ctx.moveTo(x - 10 * s, y - w); ctx.quadraticCurveTo(x - 4 * s, y - 6 * s, x, y); ctx.quadraticCurveTo(x + 4 * s, y - 6 * s, x + 10 * s, y - w); ctx.stroke(); }

/* ---------- DESENHO: CENÁRIOS ---------- */
function drawBG() {
  const c = LV[lv]; let g = ctx.createLinearGradient(0, 0, 0, H); c.sky.forEach((s, i) => g.addColorStop(i / 2, s)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (lv === 0) {
    glow(W * .74, 110, 150, "rgba(255,244,200,.9)"); circ(W * .74, 110, 36, "#fff6d0");
    rep(.08, 900, (x, i) => cloud(x - frame * .12 + 60, 90 + (i * 47 % 70), 1, .75));
    mtn(.05, 340, 160, "#9db8d6", 1); mtn(.1, 372, 130, "#88a6ac", 4);
    rep(.2, 1700, x => temple(x + 120, 372, 8, .85, MAR)); mtn(.18, 440, 80, "#7e9a6b", 7);
    rep(.45, 340, (x, i) => tree(x, FLOOR - 24, .55, i % 3 ? "olive" : "cypress"));
  } else if (lv === 1) {
    glow(W * .22, 170, 200, "rgba(255,230,170,.8)"); circ(W * .22, 170, 42, "#fff0c0");
    mtn(.05, 370, 110, "#c98a78", 3);
    rep(.14, 2000, x => colosseum(x - 100, 432, 860, 310));
    rep(.3, 900, x => aqueduct(x, 440));
    rep(.1, 900, (x, i) => cloud(x - frame * .15, 70 + (i * 41 % 60), .9, .55));
    for (let i = 0; i < 5; i++) bird(((frame * .9 + i * 210) % (W + 80)) - 40, 90 + i * 22 + sin(frame * .03 + i) * 8, 1);
  } else if (lv === 2) {
    for (let i = 0; i < 60; i++) { ctx.globalAlpha = .4 + .5 * sin(frame * .04 + i); circ((i * 137) % W, (i * 71) % 270, 1.4, "#fff"); } ctx.globalAlpha = 1;
    glow(W * .5, 330, 340, "rgba(255,210,120,.55)");
    mtn(.06, 390, 190, "#8a74c4", 2); mtn(.12, 440, 140, "#6b58ad", 5);
    rep(.18, 950, (x, i) => { const y = 170 + (i * 53 % 90) + sin(frame * .02 + i) * 5; ctx.fillStyle = "#6b5a9c"; ctx.beginPath(); ctx.ellipse(x + 330, y + 8, 120, 16, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#8f7cc4"; ctx.beginPath(); ctx.moveTo(x + 220, y + 8); ctx.lineTo(x + 440, y + 8); ctx.lineTo(x + 380, y + 62); ctx.lineTo(x + 280, y + 62); ctx.fill(); temple(x + 270, y + 6, 5, .55, MAR); });
    rep(.3, 520, (x, i) => cloud(x - frame * .25, 400 + (i * 29 % 60), 1.6, .5));
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash / 16})`; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.shadowColor = "#cfd0ff"; ctx.shadowBlur = 16; ctx.beginPath(); let bx = W * (.2 + (frame * 7 % 60) / 100), by = 0; ctx.moveTo(bx, by); while (by < 300) { by += 30; bx += (by % 60 ? 18 : -22); ctx.lineTo(bx, by); } ctx.stroke(); ctx.shadowBlur = 0; }
  } else {
    glow(W * .75, 100, 190, "rgba(255,240,170,.9)"); circ(W * .75, 100, 40, "#fff4c0");
    rep(.07, 800, (x, i) => cloud(x - frame * .14, 80 + (i * 37 % 60), 1.1, .8));
    mtn(.05, 350, 150, "#7fa6b8", 3); mtn(.1, 410, 110, "#6a9b6a", 8);
    rep(.12, 2400, x => { ctx.fillStyle = "#5c8c5a"; ctx.beginPath(); ctx.ellipse(x + 400, 410, 170, 36, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#2c3556"; for (let j = 0; j < 5; j++) { const rx = x + 345 + j * 22; ctx.fillRect(rx, 380, 7, 15); ctx.beginPath(); ctx.ellipse(rx + 3, 395, 11, 5, 0, 0, 7); ctx.fill(); circ(rx + 3, 377, 4, "#2c3556"); } ctx.strokeStyle = "#2c3556"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 400, 378); ctx.lineTo(x + 404, 362); ctx.stroke(); ctx.fillStyle = "#2f8a4e"; ctx.fillRect(x + 380, 352, 14, 9); });
    mtn(.2, 455, 70, "#4f8350", 11);
    rep(.5, 300, (x, i) => tree(x, FLOOR - 24, .7, i % 2 ? "palm" : "ipe"));
  }
}
function drawGoal() {
  const x = Lv.goal - cam, p = .5 + .5 * sin(frame * .08); if (x < -400 || x > W + 100) return;
  if (lv === 0) { temple(x - 150, FLOOR, 6, 1.45, MAR); glow(x + 60, FLOOR - 70, 70 + p * 12, "rgba(255,230,140,.8)"); ctx.fillStyle = "#fff0c0"; ctx.font = "700 16px Cinzel,serif"; ctx.textAlign = "center"; ctx.fillText("TEMPLO DE ATENA", x + 60, FLOOR - 205); }
  else if (lv === 1) { colosseum(x - 330, FLOOR, 520, 330); ctx.fillStyle = "#3a2236"; ctx.beginPath(); ctx.arc(x + 65, FLOOR - 110, 60, PI, 0); ctx.fill(); ctx.fillRect(x + 5, FLOOR - 110, 120, 110); glow(x + 65, FLOOR - 70, 80 + p * 10, "rgba(255,210,110,.85)"); ctx.fillStyle = "#e2b43c"; ctx.font = "700 15px Cinzel,serif"; ctx.textAlign = "center"; ctx.fillText("S P Q R", x + 65, FLOOR - 190); }
  else if (lv === 2) { temple(x - 150, FLOOR, 6, 1.45, ["#f4f0ff", "#ffffff", "#a89ee0"]); glow(x + 60, FLOOR - 80, 90 + p * 14, "rgba(255,225,120,.9)"); ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 4; ctx.shadowColor = "#ffd34d"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(x + 66, FLOOR - 220); ctx.lineTo(x + 50, FLOOR - 190); ctx.lineTo(x + 66, FLOOR - 190); ctx.lineTo(x + 52, FLOOR - 158); ctx.stroke(); ctx.shadowBlur = 0; }
  else { ctx.fillStyle = "#6b4a2d"; ctx.fillRect(x + 170, FLOOR - 190, 5, 190); ctx.fillStyle = "#2f8a4e"; ctx.beginPath(); ctx.moveTo(x + 175, FLOOR - 188); for (let i = 0; i <= 8; i++) ctx.lineTo(x + 175 + i * 7, FLOOR - 188 + sin(frame * .1 + i * .6) * 3); ctx.lineTo(x + 231, FLOOR - 140); ctx.lineTo(x + 175, FLOOR - 140); ctx.fill(); ctx.fillStyle = "#f5c542"; ctx.beginPath(); ctx.moveTo(x + 203, FLOOR - 180); ctx.lineTo(x + 222, FLOOR - 164); ctx.lineTo(x + 203, FLOOR - 148); ctx.lineTo(x + 184, FLOOR - 164); ctx.fill(); ctx.fillStyle = "#fff1c9"; ctx.font = "700 14px Cinzel,serif"; ctx.textAlign = "center"; ctx.fillText("COLINA DO IPIRANGA · 1822", x + 70, FLOOR - 215); }
  if (lv === 3 && !HR) horse(x + 60, FLOOR, 1, 0, .12 + .1 * sin(frame * .05) + (Math.abs(P.x - Lv.goal) < 300 ? .25 : 0), false);
}
function drawSolid(s) {
  const t = LV[lv].g, x = s.x - cam; if (x > W + 5 || x + s.w < -5) return; const y = s.y, h = Math.min(s.h, 110);
  ctx.save(); ctx.beginPath(); ctx.rect(Math.max(x, -2), y - 6, Math.min(x + s.w, W + 2) - Math.max(x, -2), h + 20); ctx.clip();
  const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, t[1]); gr.addColorStop(1, t[2]); ctx.fillStyle = gr; ctx.fillRect(x, y, s.w, s.g ? H - y : h);
  ctx.strokeStyle = t[3]; ctx.lineWidth = 2; const bh = s.g ? 30 : 18;
  for (let r = 0, yy = y + (s.g ? 26 : 0); yy < y + (s.g ? 110 : h) - 4; yy += bh, r++) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + s.w, yy); ctx.stroke(); for (let bx = x + (r % 2 ? 24 : 0) + Math.max(0, Math.floor((-x - 50) / 48)) * 48; bx < x + s.w && bx < W + 50; bx += 48) { ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx, yy + bh); ctx.stroke(); } }
  const sh = ctx.createLinearGradient(0, y, 0, y + 28); sh.addColorStop(0, "rgba(0,0,0,.28)"); sh.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = sh; ctx.fillRect(x, y, s.w, 28);
  ctx.fillStyle = t[0]; ctx.fillRect(x, y, s.w, 8); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(x, y, s.w, 2);
  if (lv === 0 || lv === 3) { ctx.fillStyle = lv ? "#4f8a3c" : "#7f9446"; for (let bx = x + 4; bx < x + s.w; bx += 14) { if (bx < -10 || bx > W + 10) continue; ctx.beginPath(); ctx.moveTo(bx, y + 2); ctx.lineTo(bx + 3, y - 7 - (bx % 5)); ctx.lineTo(bx + 7, y + 2); ctx.fill(); } }
  if (lv === 2) { ctx.fillStyle = "rgba(255,255,255,.55)"; for (let bx = x + 10; bx < x + s.w; bx += 46) { if (bx < -40 || bx > W + 40) continue; ctx.beginPath(); ctx.ellipse(bx, y + (s.g ? 108 : h + 2), 30, 14, 0, 0, 7); ctx.fill(); } }
  ctx.restore();
}

/* ---------- DESENHO: PERSONAGEM ---------- */
function curl(x, y, r, c) { circ(x, y, r, c); ctx.strokeStyle = "rgba(255,190,140,.38)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, r * .55, .4, 4.2); ctx.stroke(); }
function raila(cx, top, f, st) {
  const o = LV[lv].o, sc = st.sc || 1, t = st.t, mv = st.mv, sk = "#efc29a";
  ctx.save(); ctx.translate(cx, top); ctx.scale(f * sc, sc); ctx.lineCap = "round";
  if (!st.air && mv && !st.sit) ctx.translate(0, -Math.abs(sin(t)) * 2);
  if (lv === 1) { ctx.fillStyle = "#a8232c"; ctx.beginPath(); ctx.moveTo(-5, 22); ctx.quadraticCurveTo(-22 - sin(frame * .2) * 5 - (mv ? 6 : 0), 34, -17 + sin(frame * .15) * 3, 52); ctx.lineTo(-3, 44); ctx.fill(); }
  if (lv === 2) glow(0, 28, 44, "rgba(255,246,192,.45)");
  ctx.save(); ctx.translate(-4, 24); ctx.rotate(-.9); ctx.fillStyle = "#5b3a2a"; ctx.fillRect(-2, -2, 4, 26); ctx.fillStyle = o.trim; ctx.fillRect(-4, -4, 8, 3); ctx.fillRect(-1.5, -10, 3, 7); ctx.restore();
  [[-13, 12, 7.5], [-16, 21, 7.5], [-14, 30, 7.5], [-9, 38, 7], [-18, 31, 6]].forEach(([x, y, r], i) => curl(x + sin(frame * .1 + i) * .8, y, r, o.hair));
  if (!st.sit) { const a = st.air ? (st.vy < 0 ? .7 : -.35) : sin(t) * (st.run ? .9 : .6); for (const [lx, ag] of [[-4, -a], [4, a]]) { ctx.save(); ctx.translate(lx, 43); ctx.rotate(ag); ctx.fillStyle = sk; ctx.fillRect(-2.2, 0, 4.4, 9); ctx.fillStyle = o.trim; ctx.fillRect(-3, 8, 7, 3.5); ctx.restore(); } }
  const sw = st.air ? 3 : sin(t) * 2.5 * mv;
  ctx.fillStyle = o.dress; ctx.beginPath(); ctx.moveTo(-8, 30); ctx.lineTo(8, 30); ctx.lineTo(15 + sw, 50); ctx.quadraticCurveTo(0, 54 + sw * .3, -15 + sw, 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = o.trim; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1; for (const k of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(k * .6, 32); ctx.lineTo(k * 2.4 + sw, 50); ctx.stroke(); }
  ctx.fillStyle = o.dress; ctx.beginPath(); ctx.roundRect(-8, 20, 16, 15, 4); ctx.fill();
  if (lv === 1) { const g = ctx.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, "#fff"); g.addColorStop(1, "#9aa5b5"); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-8, 20, 16, 13, 4); ctx.fill(); ctx.fillStyle = o.trim; ctx.fillRect(-8, 25, 16, 1.5); circ(-6, 21, 4.5, "#c9d0dc"); }
  else { ctx.fillStyle = o.sash; ctx.beginPath(); ctx.moveTo(-8, 22); ctx.lineTo(-3, 20); ctx.lineTo(8, 34); ctx.lineTo(3, 35); ctx.fill(); if (lv === 2) circ(0, 27, 2.6, "#ffd45a"); }
  ctx.fillStyle = o.trim; ctx.fillRect(-8, 32, 16, 3);
  ctx.strokeStyle = sk; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-6, 23); ctx.lineTo(-9 + sin(t + PI) * 4 * mv, 35); ctx.stroke();
  circ(0, 11, 10.5, sk);
  for (const ex of [-1, 6]) { ctx.fillStyle = "#2b1a22"; ctx.beginPath(); ctx.ellipse(ex, 11, 1.7, 2.5, 0, 0, 7); ctx.fill(); circ(ex + .6, 10, .7, "#fff"); }
  ctx.strokeStyle = "#2b1a22"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(1, 7.5); ctx.moveTo(4, 7.5); ctx.lineTo(8, 8.5); ctx.stroke();
  ctx.globalAlpha = .35; circ(8, 15, 2.6, "#e8607e"); ctx.globalAlpha = 1; ctx.strokeStyle = "#c4566e"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(3, 14.5, 3, .3, 2.6); ctx.stroke();
  ctx.fillStyle = o.hair; ctx.beginPath(); ctx.arc(0, 9, 11.5, PI, 0); ctx.fill();
  [[-11, 8, 5], [-6, 0, 5.5], [1, -3, 6], [8, 0, 5.5], [12, 8, 4.5], [-3, -6, 5], [6, -6, 5], [-10, 16, 5]].forEach(([x, y, r]) => curl(x, y, r, o.hair));
  if (lv === 0) { for (let i = 0; i < 7; i++) { const a = PI * (1.08 + i * .14); ctx.fillStyle = "#4f9a3c"; ctx.beginPath(); ctx.ellipse(cos(a) * 12, 8 + sin(a) * 12, 4, 1.8, a + PI / 2, 0, 7); ctx.fill(); } circ(0, -3, 1.6, o.trim); }
  else { const n = lv === 2 ? 5 : 3; ctx.fillStyle = o.trim; ctx.beginPath(); ctx.moveTo(-8, -1); for (let i = 0; i < n; i++) { ctx.lineTo(-8 + (i + .5) * 16 / n, -11 - (lv === 2 ? 3 : 0)); ctx.lineTo(-8 + (i + 1) * 16 / n, -2); } ctx.lineTo(8, 1); ctx.lineTo(-8, 1); ctx.fill(); circ(0, -2, 1.8, lv === 3 ? "#2fbf6a" : "#e8607e"); if (lv === 1) { ctx.strokeStyle = "#a8232c"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(-8, -18, -14, -8 + sin(frame * .2) * 2); ctx.stroke(); } if (lv === 2) glow(0, -6, 18, "rgba(255,230,120,.8)"); }
  let th; if (st.atk > 0) { const u = 1 - st.atk / 14; th = -2.6 + 4.4 * (1 - (1 - u) * (1 - u)); } else th = st.air ? 1.6 : (mv ? 1.9 + sin(t * 1.2) * .12 : 2.2 + sin(frame * .05) * .05);
  ctx.save(); ctx.translate(6, 24); ctx.rotate(-th);
  ctx.strokeStyle = sk; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke(); ctx.strokeStyle = o.trim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2.5, 9); ctx.lineTo(2.5, 9); ctx.stroke();
  circ(0, 13, 2.8, sk); ctx.fillStyle = "#6b3b2a"; ctx.fillRect(-1.5, 12, 3, 6); ctx.fillStyle = o.trim; ctx.fillRect(-6, 17, 12, 2.6); circ(0, 20.5, 2.2, o.trim);
  const g = ctx.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, "#9fb0c4"); g.addColorStop(.5, "#fff"); g.addColorStop(1, "#8794a8"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-3, 21); ctx.lineTo(3, 21); ctx.lineTo(2.2, 50); ctx.lineTo(0, 56); ctx.lineTo(-2.2, 50); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (st.atk > 0) { const e = 1 - (1 - (1 - st.atk / 14)) * (1 - (1 - st.atk / 14)); const phi = PI / 2 - (-2.6 + 4.4 * e); ctx.save(); ctx.globalAlpha = Math.min(1, st.atk / 14 * 1.8); ctx.strokeStyle = "#fff"; ctx.shadowColor = o.trim; ctx.shadowBlur = 14; ctx.lineWidth = 3 + 6 * st.atk / 14; ctx.beginPath(); ctx.arc(6, 24, 50, phi, Math.min(4.3, phi + 1.9)); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function horse(x, y, f, gal, rear, rider) {
  ctx.save(); ctx.translate(x, y); ctx.scale(f * 1.35, 1.35);
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(0, 0, 52, 6, 0, 0, 7); ctx.fill();
  const body = "#7a4524", dark = "#4d2b18", lite = "#9a5d33";
  ctx.translate(-22, 0); ctx.rotate(-rear * .55); ctx.translate(22, 0);
  const leg = (lx, a1, a2, c) => { ctx.save(); ctx.translate(lx, -52); ctx.rotate(a1); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(4, 26); ctx.lineTo(-4, 26); ctx.fill(); ctx.translate(0, 26); ctx.rotate(a2); ctx.fillRect(-3.5, 0, 7, 22); ctx.fillStyle = "#2a1a12"; ctx.fillRect(-5, 20, 10, 7); ctx.restore(); };
  const gp = (o) => sin(gal + o) * .75, gk = (o) => Math.max(0, -sin(gal + o)) * .9, fr = rear;
  leg(-14, gp(PI), gk(PI), dark); leg(32, fr ? -1.2 * fr : gp(PI + 1), fr ? -.9 * fr : gk(PI + 1), dark);
  const bg = ctx.createLinearGradient(0, -85, 0, -35); bg.addColorStop(0, lite); bg.addColorStop(1, body); ctx.fillStyle = bg;
  ctx.beginPath(); ctx.ellipse(0, -60, 42, 22, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(28, -60, 18, 20, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-26, -60, 22, 23, 0, 0, 7); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(22, -72); ctx.quadraticCurveTo(38, -92, 50, -108); ctx.lineTo(66, -96); ctx.quadraticCurveTo(56, -78, 40, -50); ctx.fill();
  ctx.save(); ctx.translate(58, -102); ctx.rotate(.75); ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 18, 8.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = lite; ctx.beginPath(); ctx.ellipse(13, 1, 7.5, 6.5, 0, 0, 7); ctx.fill(); circ(17, 1, 1.4, "#2a1a12"); circ(-2, -2.5, 2, "#fff"); circ(-1.6, -2.5, 1.2, "#1a0f0a"); ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(-6, -15); ctx.lineTo(-2, -6); ctx.fill(); ctx.restore();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(22, -74); ctx.quadraticCurveTo(28 + sin(frame * .2) * 3, -100, 46, -112); ctx.lineTo(52, -104); ctx.quadraticCurveTo(38 + sin(frame * .25) * 3, -96, 30, -66); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-60, -72); ctx.quadraticCurveTo(-84 - sin(frame * .2) * 6, -52, -78 + sin(frame * .25) * 8, -16); ctx.stroke(); ctx.strokeStyle = "#6b3e22"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#1f6b3a"; ctx.beginPath(); ctx.roundRect(-12, -86, 32, 26, 6); ctx.fill(); ctx.strokeStyle = "#f2c94c"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#5b3a22"; ctx.beginPath(); ctx.ellipse(4, -86, 15, 5, 0, 0, 7); ctx.fill();
  leg(-26, gp(0), gk(0), body); leg(24, fr ? -1.1 * fr : gp(1), fr ? -.8 * fr : gk(1), body);
  if (rider) raila(2, -122, 1, { t:0, sit:1, sc:.8, air:0, mv:0, atk:0 });
  ctx.restore();
}
function drawEnemy(e) {
  const x = e.x - cam + 17, d = e.d < 0 ? -1 : 1, w = sin(frame * .22 + e.ph) * 2.5; if (x < -50 || x > W + 50) return;
  ctx.save(); ctx.translate(x, e.y + e.h); ctx.scale(d, 1); if (e.flash > 0) { ctx.shadowColor = "#fff"; ctx.shadowBlur = e.flash * 2; }
  ctx.fillStyle = "rgba(0,0,0,.2)"; if (e.kind !== 2) { ctx.beginPath(); ctx.ellipse(0, 0, 16, 4, 0, 0, 7); ctx.fill(); }
  if (lv === 0) {
    ctx.fillStyle = "#c89a6a"; ctx.fillRect(-8, -12, 6, 12 + w * .4); ctx.fillRect(2, -12, 6, 12 - w * .4);
    ctx.fillStyle = "#b9462f"; ctx.beginPath(); ctx.roundRect(-11, -31, 22, 21, 4); ctx.fill(); circ(0, -37, 7, "#e2b48a");
    ctx.fillStyle = "#b8864a"; ctx.beginPath(); ctx.arc(0, -38, 8, PI, 0); ctx.fill(); ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(-2, -46); ctx.quadraticCurveTo(0, -56, 12, -50); ctx.lineTo(4, -44); ctx.fill();
    circ(11, -22, 10, "#b8864a"); circ(11, -22, 6, "#e2c068"); ctx.strokeStyle = "#777"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(-13, -50); ctx.stroke(); if (e.kind === 1) circ(-6, -30, 4, "#e2c068");
  } else if (lv === 1) {
    ctx.fillStyle = "#d9b38a"; ctx.fillRect(-8, -12, 6, 12 + w * .4); ctx.fillRect(2, -12, 6, 12 - w * .4);
    ctx.fillStyle = "#a8232c"; ctx.beginPath(); ctx.roundRect(-11, -31, 22, 21, 4); ctx.fill(); ctx.fillStyle = "#c4ccd8"; for (let i = 0; i < 3; i++) ctx.fillRect(-10, -30 + i * 6, 20, 3);
    circ(0, -37, 7, "#e2b48a"); ctx.fillStyle = "#b8c0cc"; ctx.beginPath(); ctx.arc(0, -38, 8, PI, 0); ctx.fill(); ctx.fillStyle = "#c0392b"; ctx.fillRect(-9, -56, 18, 5); ctx.fillRect(-2, -52, 4, 6);
    ctx.fillStyle = "#b52b34"; ctx.beginPath(); ctx.roundRect(5, -36, 14, 30, 3); ctx.fill(); ctx.strokeStyle = "#e2b43c"; ctx.lineWidth = 2; ctx.stroke(); circ(12, -21, 3, "#e2b43c"); if (e.kind === 1) { ctx.fillStyle = "#e2b43c"; ctx.fillRect(-11, -32, 22, 3); }
  } else if (lv === 2) {
    const by = -22 + sin(frame * .08 + e.ph) * 3; glow(0, by, 32, "rgba(200,190,255,.6)");
    for (const [dx, dy, r] of [[0, 0, 15], [-13, 4, 10], [13, 4, 10], [-5, -9, 10], [7, -8, 9]]) circ(dx, by + dy, r, "#ece8ff");
    ctx.fillStyle = "#8e86c8"; ctx.beginPath(); ctx.ellipse(0, by + 10, 18, 6, 0, 0, 7); ctx.fill(); circ(-5, by - 1, 3, "#ffd34d"); circ(6, by - 1, 3, "#ffd34d"); circ(-5, by - 1, 1.2, "#2b1a22"); circ(6, by - 1, 1.2, "#2b1a22");
    ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-2, by + 14); ctx.lineTo(-6, by + 20); ctx.lineTo(0, by + 21); ctx.lineTo(-4, by + 28); ctx.stroke();
  } else {
    ctx.fillStyle = "#e8e4d8"; ctx.fillRect(-8, -12, 6, 12 + w * .4); ctx.fillRect(2, -12, 6, 12 - w * .4); ctx.fillStyle = "#222"; ctx.fillRect(-9, -3, 8, 3); ctx.fillRect(1, -3, 8, 3);
    ctx.fillStyle = "#2d4a8a"; ctx.beginPath(); ctx.roundRect(-11, -31, 22, 21, 4); ctx.fill(); ctx.strokeStyle = "#f2efe6"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -30); ctx.lineTo(10, -12); ctx.moveTo(10, -30); ctx.lineTo(-10, -12); ctx.stroke();
    circ(0, -37, 7, "#e2b48a"); ctx.fillStyle = "#222"; ctx.fillRect(-7, -52, 14, 14); ctx.fillStyle = "#e2b43c"; ctx.fillRect(-4, -48, 8, 4); ctx.strokeStyle = "#5a3a22"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(18, -34); ctx.stroke(); if (e.kind === 1) { ctx.fillStyle = "#e2b43c"; ctx.fillRect(-11, -32, 22, 3); }
  }
  ctx.restore();
  if (e.hp > 0 && e.kind === 1) { ctx.fillStyle = "#0008"; ctx.fillRect(e.x - cam, e.y - 12, 34, 5); ctx.fillStyle = "#f3a8c2"; ctx.fillRect(e.x - cam, e.y - 12, 17 * e.hp, 5); }
}
function drawThings() {
  for (const c of Lv.ck) { const x = c.x - cam; ctx.fillStyle = "#6b4a2d"; ctx.fillRect(x, FLOOR - 70, 4, 70); ctx.fillStyle = c.on ? "#f5c542" : "#9a8fa8"; ctx.beginPath(); ctx.moveTo(x + 4, FLOOR - 68); for (let i = 0; i <= 5; i++) ctx.lineTo(x + 4 + i * 6, FLOOR - 68 + (c.on ? sin(frame * .15 + i) * 3 : 0)); ctx.lineTo(x + 34, FLOOR - 42); ctx.lineTo(x + 4, FLOOR - 42); ctx.fill(); if (c.on) glow(x + 16, FLOOR - 55, 30, "rgba(255,230,140,.5)"); }
  for (const h of Lv.hz) { const x = h.x - cam; if (x < -60 || x > W + 60) continue;
    if (lv === 1) { ctx.fillStyle = "#4b3a2a"; ctx.fillRect(x + 8, h.y + 14, 36, 14); ctx.fillRect(x + 14, h.y + 6, 24, 10); for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? "#ffcf4d" : "#ff7a2f"; ctx.beginPath(); ctx.moveTo(x + 12 + i * 12, h.y + 8); ctx.quadraticCurveTo(x + 8 + i * 12 + sin(frame * .3 + i) * 3, h.y - 14, x + 20 + i * 12, h.y - 20 - sin(frame * .2 + i) * 4); ctx.quadraticCurveTo(x + 26 + i * 12, h.y - 4, x + 26 + i * 12, h.y + 8); ctx.fill(); } glow(x + 26, h.y - 4, 44, "rgba(255,140,50,.35)"); }
    else { ctx.fillStyle = lv === 3 ? "#7a5a3a" : "#8a8272"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 13, h.y + 28); ctx.lineTo(x + i * 13 + 6, h.y - (i % 2 ? 0 : 6)); ctx.lineTo(x + i * 13 + 13, h.y + 28); ctx.fill(); } } }
  for (const bx of Lv.bolts) { const x = bx - cam, ph = (frame + bx) % 200; if (x < -60 || x > W + 60) continue; ctx.fillStyle = "#c9c2f0"; ctx.beginPath(); ctx.ellipse(x, 56, 40, 18, 0, 0, 7); ctx.fill(); circ(x - 22, 50, 16, "#ddd8fa"); circ(x + 22, 50, 16, "#ddd8fa");
    if (ph > 20 && ph < 70) { ctx.globalAlpha = .25 + .35 * (frame % 6 < 3); ctx.fillStyle = "#ffe066"; ctx.fillRect(x - 24, 70, 48, FLOOR - 70); ctx.globalAlpha = 1; }
    if (ph >= 70 && ph < 84) { ctx.strokeStyle = "#fff"; ctx.shadowColor = "#ffe066"; ctx.shadowBlur = 20; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 66); for (let y = 66, i = 0; y < FLOOR; y += 36, i++) ctx.lineTo(x + (i % 2 ? 16 : -16), y + 36); ctx.stroke(); ctx.shadowBlur = 0; glow(x, FLOOR - 10, 60, "rgba(255,240,150,.9)"); } }
  for (const c of Lv.coins) { if (c.t) continue; const x = c.x - cam; if (x < -20 || x > W + 20) continue; const sx = Math.abs(cos(frame * .08 + c.x)) * .8 + .2; ctx.save(); ctx.translate(x, c.y + sin(frame * .06 + c.x) * 2); ctx.scale(sx, 1); circ(0, 0, 11, "#9a592f"); circ(0, 0, 8.5, "#ffdc72"); ctx.fillStyle = "#fff2b6"; ctx.font = "bold 11px serif"; ctx.textAlign = "center"; ctx.fillText("★", 0, 4); ctx.restore(); }
}
function draw() {
  if (!Lv) return;
  ctx.save(); if (shake > 0) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  const cx = Math.round(cam), sv = cam; cam = cx;
  drawBG(); for (const d of Lv.deco) deco(d); drawGoal(); for (const s of Lv.sol) drawSolid(s); drawThings();
  for (const e of Lv.en) if (e.alive) drawEnemy(e);
  if (state === "ride" && HR) horse(HR.x - cam, FLOOR, 1, HR.gal, HR.rear, true);
  else if (P && state !== "dying" && !(P.inv > 0 && ((frame / 5) | 0) % 2)) raila(P.x - cam + 17, P.y, P.face, { t:P.walk, air:!P.on, vy:P.vy, mv:Math.abs(P.vx) > 0 ? 1 : 0, run:P.rt > 40, atk:P.atk });
  for (const p of parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x - cam, p.y, p.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.fillStyle = LV[lv].tint; ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, W * .75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,5,20,.35)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  cam = sv; ctx.restore();
}
let last = 0, acc = 0;
function loop(t) { const dt = Math.min(100, t - last); last = t; acc += dt; while (acc >= 16.667) { update(); acc -= 16.667; } draw(); requestAnimationFrame(loop); }
lv = startLv; Lv = build(lv); P = { x:70, y:FLOOR - 54, w:34, h:54, vx:0, vy:0, on:true, face:1, inv:0, walk:0, atk:0, rt:0 };
requestAnimationFrame(loop);
})();
