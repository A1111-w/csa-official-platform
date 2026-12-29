"use strict";

const $ = (selector) => document.querySelector(selector);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const motion = $("#motion");
let paused = false;
let elapsed = 0;
const activeMotion = () => !paused && !reduceMotion.matches;
const scene = $("#scene");
const astronaut = $("#astronaut");
const waveLine = $("#wave-line");
const space = $("#space");
const ctx = space.getContext("2d");
const heroFigure = astronaut.querySelector(".sprite");
const dockFigure = $("#launcher .sprite");
const chatFigure = $("#chat .sprite");
const station = $(".station");
const hero = $(".hero");
const outpost = createOutpost(scene, activeMotion, ()=>{
  flightFlash=elapsed;
  resume();
});
const inspection=attachInspector(scene,outpost,activeMotion);
const greetings = ["击掌成功！", "收到你的信号。", "一起去看看项目？"];
const camera = { x: 0, y: 0, targetX: 0, targetY: 0 };
let waveStart = -Infinity;
let contacted = false;
let waves = 0;
let sparks = [];
let bounds;
let visible = true;
let raf = 0;
let previous = 0;
let paintedFrame = "";
let lastPointer = null;
let hoveringPilot = false;
let flightFlash = -Infinity;
let satellitePoint = { x: 0, y: 0 };

// The far-plane clipping path masks the far half of the orbit behind the
// dome, dish and antenna while the near half can pass in front of the rocks.
const openSky = new Path2D(
  "M-80 -80H1616V1104H-80Z " +
  "M508 547L535 508 548 504 548 448 587 429 587 363 592 363 592 428 " +
  "L676 397 676 375 720 344 760 330 762 289 " +
  "Q693 319 696 281 Q709 241 755 215 L730 195 740 186 771 204 " +
  "Q858 158 845 212 Q829 249 782 281 L799 316 849 291 880 275 " +
  "L890 172 868 173 868 108 871 108 871 74 875 74 875 116 893 116 " +
  "L905 96 922 90 926 30 931 30 931 103 951 106 951 181 938 178 " +
  "L949 263 969 263 969 213 " +
  "Q971 160 1016 125 Q1050 94 1100 102 Q1194 111 1239 216 " +
  "L1240 263 1256 276 1257 326 1293 343 1326 341 1326 205 1331 205 " +
  "L1331 355 1343 363 1344 366 1400 394 1400 461 1386 472 1403 497 " +
  "L1386 551 1354 567 1344 604 1264 664 1242 736 1148 758 1058 859 " +
  "L963 936 929 974 895 900 798 853 723 779 628 738 529 637Z"
);

// Coordinates are in the shared station canvas.
const stars = Array.from({ length: 168 }, (_, i) => ({
  x: (233 * i + 175 * Math.cos(i)) % 1536,
  y: (109 * i + 112 * Math.sin(i)) % 1024,
  phase: i * 5.6, size: i % 3 + 1
})).filter(s => s.x < 485 || s.x > 1410 || s.y < 110 ||
  (s.y < 325 && s.x < 660) || (s.y > 850 && (s.x < 700 || s.x > 1150)));

function measure() {
  bounds = space.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  space.width = Math.round(bounds.width * dpr);
  space.height = Math.round(bounds.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(performance.now());
}

function glint(x, y, unit, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x-unit, y-5*unit, unit*2, unit*10);
  ctx.fillRect(x-5*unit, y-unit, unit*10, unit*2);
  ctx.fillRect(x-2*unit, y-2*unit, unit*4, unit*4);
}

// A solar-powered satellite in the same pixel style as the astronaut.
function satellite(t, angle, depth, flash) {
  ctx.save();
  ctx.translate(satellitePoint.x, satellitePoint.y);
  // The panels face the light. They bank gently as the orbit turns.
  ctx.rotate(.29 * Math.cos(angle) - .06 + .04 * Math.cos(t));
  const size = 4.6 + depth * .65;
  ctx.scale(size, size);
  const box = (x,y,w,h,c) => { ctx.fillStyle = c; ctx.fillRect(x,y,w,h); };
  box(-14,-1,28,2,"#86a3ae");
  for (const start of [-14,5]) {
    box(start,-4,9,7,"#243b51");
    for (let i=0;i<3;i++) for (let j=0;j<2;j++) {
      box(start+i*3,-4+j*3,2.5,2.5,j ? "#36586c" : "#528596");
      box(start+i*3,-4+j*3,2.5,.45,j ? "#698a9d" : "#9ac4cb");
      box(start+i*3,-4+j*3,.3,2.5,"#9bc4c6");
    }
    box(start,-4,9,.45,"#bfdad8");
    box(start,2,9,.45,"#588697");
    box(start+.25,-2,.6,3,"#faaf7b");
  }
  box(-3,-4,6,8,"#889394"); box(-3,-4,5,6,"#efe3c9"); box(-2,-4,4,1,"#fff5d8");
  box(-3,-2,5,2,"#cc8150"); box(-2,3,4,2,"#586573");
  box(-1,1,2,1,"#325e62"); box(-1,1,1,.72,"#95ffc5");
  box(-1,-6,2,2,"#c0b7a5"); box(-3,-7,6,1,"#efe3c9"); box(-4,-8,8,1,"#efe3c9");
  box(0,-10,.5,3,"#ada69d"); box(-.5,-11,1.5,1.5,"#ffb369");
  const signal = flash < 1 ? flash : (t * 1.2) % 1;
  ctx.globalAlpha = (flash < 1 ? 1 : .55) * Math.sin(signal * Math.PI);
  ctx.strokeStyle = flash < 1 ? "#fff3cd" : "#9df8cd";
  ctx.lineWidth = .5;
  for (const radius of [2,4.5]) {
    ctx.beginPath();
    ctx.arc(0,-10,radius+signal*(flash < 1 ? 10 : 4),Math.PI*1.2,Math.PI*1.8);
    ctx.stroke();
  }
  ctx.restore();
}

const turn = Math.PI * 2;
const orbitX = 947, orbitY = 506;
const radiusX = 535, radiusY = 348;
const bank = .515;
const sinBank = Math.sin(bank), cosBank = Math.cos(bank);
function onOrbit(angle) {
  const x = radiusX * Math.cos(angle), y = radiusY * Math.sin(angle);
  return { x: orbitX + x * cosBank - y * sinBank, y: orbitY + x * sinBank + y * cosBank };
}

function orbitalPlane(t, dx, dy) {
  const phase = t * turn / 43000;
  const angle = Math.PI + phase;
  const depth = Math.sin(angle);
  satellitePoint = onOrbit(angle);
  const flash = Math.max(0, t - flightFlash) / 900;
  ctx.save();
  ctx.translate(dx, dy);
  for (const far of [true, false]) {
    ctx.save();
    if (far) ctx.clip(openSky, "evenodd");
    const start = far ? Math.PI : 0;
    ctx.beginPath();
    ctx.ellipse(orbitX, orbitY, radiusX, radiusY, bank, start, start + Math.PI);
    ctx.strokeStyle = far ? "#9be3db44" : "#a4ffdd78";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(orbitX, orbitY, radiusX + 17, radiusY + 15, bank, start, start + Math.PI);
    ctx.setLineDash([4,17]);
    ctx.strokeStyle = far ? "#92c8d74d" : "#92c8d780";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    for (const [offset, color] of [[.38,"#ffc594"], [1.74,"#acffdf"]]) {
      const a = phase + offset;
      if ((Math.sin(a) < 0) !== far) continue;
      const point = onOrbit(a);
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(point.x, point.y, far ? 4 : 6, 0, turn);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(orbitX, orbitY, radiusX, radiusY, bank, a - .105, a);
      ctx.stroke();
      ctx.restore();
    }
    if ((depth < 0) === far) satellite(t / 3400, angle, depth, flash);
    ctx.restore();
  }
  ctx.restore();
}

function sky(t) {
  const scale = bounds.width / 1536;
  // Keep the receiver, interactive parts and orbital foreground in the
  // same coordinate space as the original floating observatory.
  const dx=3*Math.sin(t/1900)+13*camera.x;
  const dy=9*Math.cos(t/1450)-6+10*camera.y;
  station.style.transform="translate("+(dx*scale).toFixed(2)+"px,"+(dy*scale).toFixed(2)+"px)";
  outpost.pads.style.transform="translate("+Math.round(dx*scale)+"px,"+Math.round(dy*scale)+"px)";
  outpost.paint(t, onOrbit(Math.PI + t * turn / 43000));
  ctx.save();
  ctx.scale(scale, scale);
  ctx.save();
  ctx.translate(-10 * camera.x, -8 * camera.y);
  for (const s of stars) {
    ctx.fillStyle = "rgba(187,235,220," + (.52 + .30 * Math.sin(t/1400+s.phase)) + ")";
    ctx.fillRect(s.x,s.y,s.size,s.size);
  }
  glint(460,93,2,"#ffbd80");
  glint(1418,95,2.35,"#aeefd9");
  glint(280,458,2.6,"#91dfbf");
  glint(650,937,2,"#b9dbe9");
  glint(1430,845,2.35,"#ffc698");
  ctx.restore();
  orbitalPlane(t, dx, dy);
  ctx.restore();
}

// Per-pose elbow, palm and boot offsets. A high five starts with a short
// wind-up, contacts at 260 ms and floats back to rest without snapping.
const poses = [
  [21,21,21,24,0], [22,20,23,22,1], [22,19,25,17,1],
  [23,17,25,13,1], [23,15,26,10,2], [23,16,27,12,2],
  [22,17,23,13,1], [21,21,19,22,-1]
];
const salute = [[85,7],[155,1],[220,2],[260,3],[415,4],[550,5],[735,3],
  [900,6],[1060,3],[1230,6],[1380,3],[1500,2],[1640,1]];

function pixelPerson(canvas, pose = 0, look = 0, blink = false) {
  const g = canvas.getContext("2d");
  g.clearRect(0,0,30,32);
  const box = (x,y,w,h,c) => { g.fillStyle = c; g.fillRect(x,y,w,h); };
  const edge = "#243947", suit = "#d9dbcc", light = "#fff3d8", shade = "#96abae";
  const [elbowX, elbowY, handX, handY, kick] = poses[pose];
  const striking = pose === 4 || pose === 5;
  const segment = (x1,y1,x2,y2,width,color) => {
    const steps = Math.max(1, Math.abs(x2-x1), Math.abs(y2-y1));
    for (let i=0;i<=steps;i++) {
      box(Math.round(x1+(x2-x1)*i/steps)-(width>>1), Math.round(y1+(y2-y1)*i/steps)-(width>>1),width,width,color);
    }
  };
  // Pack and independently braced legs.
  box(3,15,8,10,edge); box(4,16,6,8,"#b56b4a");
  box(4,16,4,7,"#e88950"); box(4,17,3,1,"#ffcf84");
  for (const side of [-1,1]) {
    const hip = side < 0 ? 12 : 17;
    const boot = hip + side * (1 + kick);
    const height = side < 0 ? 28 - Math.max(0,kick) : 28;
    segment(hip,24,boot,height,5,edge);
    segment(hip,24,boot,height,3,side < 0 ? suit : shade);
    box(boot-2,height,5,2,"#70959b"); box(boot-2,height+2,5,1,edge);
  }
  box(9,16,11,10,edge); box(10,17,9,7,suit);
  box(11,18,7,5,"#476975"); box(12,19,5,3,"#25525a");
  box(13,19,2,2,"#9af6c7"); box(16,21,1,1,"#f7b577");
  segment(9,19,7-kick,22,4,edge); segment(9,19,7-kick,22,3,shade);
  box(5-kick,22,4,3,light);
  for (const w of [5,3]) {
    segment(19,18,elbowX,elbowY,w,w===5 ? edge : suit);
    segment(elbowX,elbowY,handX,handY,w,w===5 ? edge : shade);
  }

  // Helmet and visor. The face follows the visitor, not the orbit.
  const head = pose === 7 ? 1 : striking ? -1 : 0;
  g.save();
  g.translate(0,head);
  box(7,4,15,12,edge); box(9,2,11,15,edge);
  box(8,5,13,10,suit); box(10,3,9,2,light);
  box(9,6,13,8,"#3b6872"); box(10,7,11,6,"#184653");
  box(11,7,5,1,"#79b7ac"); box(10,8,2,1,"#79b7ac");
  for (const x of [12+look,17+look]) {
    if (striking) {
      box(x,9,2,1,"#b5f7d5");box(x-1,10,1,1,"#b5f7d5");box(x+2,10,1,1,"#b5f7d5");
    } else box(x,10,2,blink ? 1 : 2,"#b5f7d5");
  }
  box(9,15,11,2,shade); box(7,8,2,4,"#ea9967");
  g.restore();

  // The palm is in front of the visor during the return salute.
  box(handX-2,handY-2,5,5,edge);
  box(handX-1,handY-1,3,3,striking ? "#ffe19d" : light);
  if (striking) {
    box(handX-2,handY,1,2,"#ffc17e"); box(handX-1,handY-2,1,2,light); box(handX+1,handY-2,1,2,light);
  }
}

function drawPilot() {
  const age = elapsed - waveStart;
  const lift = Math.exp(-Math.pow((age - 310)/240, 2));
  const bob = Math.sin(elapsed/850);
  const x = camera.x * 5 + Math.sin(elapsed/1370)*2.4 + 4*lift;
  const y = camera.y * 4 + 4.5*bob - 7*lift;
  heroFigure.style.transform = "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px)";
  if (!contacted && age >= 260 && age < 500) {
    contacted = true;
    const pilot = heroFigure.getBoundingClientRect();
    const view = space.getBoundingClientRect();
    burst(pilot.left + .88 * pilot.width - view.left, pilot.top + .3 * pilot.height - view.top, true);
  }
  const idle = hoveringPilot ? 2 : bob < -.45 ? 1 : 0;
  const pose = salute.find(([end]) => age < end)?.[1] ?? idle;
  const look = hoveringPilot ? 0 : Math.round(camera.x);
  const blink = age > 1700 && elapsed%4700 > 4530;
  const frame = [pose, look, blink].join();
  if (frame !== paintedFrame) {
    pixelPerson(heroFigure, pose, look, blink);
    paintedFrame = frame;
  }
}

function draw(now) {
  if (!bounds || !bounds.width) return;
  const delta = previous && activeMotion() ? Math.max(0,Math.min(75,now-previous)) : 0;
  previous = now;
  elapsed += delta;
  if (lastPointer) {
    const area = space.getBoundingClientRect();
    const unit = (n) => Math.max(-1, Math.min(1,n));
    camera.targetX = unit(2*(lastPointer.x-area.left)/area.width - 1);
    camera.targetY = unit(2*(lastPointer.y-area.top)/area.height - 1);
    lastPointer = null;
  }
  // Exponential following uses the same settling time on all refresh rates.
  const follow = 1 - Math.exp(-delta/155);
  camera.x += (camera.targetX-camera.x)*follow;
  camera.y += (camera.targetY-camera.y)*follow;
  ctx.clearRect(0,0,bounds.width,bounds.height);
  sky(elapsed);
  drawPilot();
  const dt = delta / 16.67;
  sparks = sparks.filter(p => p.age < p.life);
  for (const p of sparks) {
    p.x += p.vx*dt; p.y += p.vy*dt; p.vy += .025*dt; p.age += dt;
    p.vx *= Math.exp(-dt*.025);
    ctx.globalAlpha = Math.max(0,1-p.age/p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x,p.y,p.size,p.size);
  }
  ctx.globalAlpha = 1;
}

function animate(now) {
  raf = 0;
  if (document.hidden || !visible || inspection.open) return;
  if (!previous || now - previous >= 1000/60 - 1) draw(now);
  if (activeMotion()) raf = requestAnimationFrame(animate);
}
function resume() {
  cancelAnimationFrame(raf);
  previous = 0;
  raf = 0;
  if (!document.hidden && visible && !inspection.open) raf = requestAnimationFrame(animate);
}
function neutralCamera() {
  lastPointer = null;
  camera.targetX = camera.targetY = 0;
}
function syncMotion() {
  motion.hidden = reduceMotion.matches;
  inspection.refresh();
  const label = paused ? "播放动画" : "暂停动画";
  motion.title = label;
  motion.setAttribute("aria-label",label);
  document.body.classList.toggle("paused",!activeMotion());
  if (!activeMotion()) neutralCamera();
  if (reduceMotion.matches) {
    camera.x = camera.y = 0;
    waveStart = -Infinity;
    sparks = [];
  }
  resume();
}
inspection.onOpen(()=>{
  cancelAnimationFrame(raf);
  raf=0;
});
inspection.onClose(resume);
motion.addEventListener("click", () => { paused = !paused; syncMotion(); });

function burst(x, y, highFive = false) {
  if (!activeMotion()) return;
  const colors = ["#adefc8","#ffac72","#d1e6e6"];
  const count = highFive ? 28 : 16;
  const range = Math.min(1,bounds.width/650);
  for (let i=0;i<count;i++) {
    const a = turn * i/count;
    const speed = (.7 + Math.random()*2.4)*range;
    sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-.4,age:0,
      life:highFive ? 38 : 27,size:i%3+1,color:colors[i%colors.length]});
  }
  if (sparks.length > 150) sparks = sparks.slice(-150);
}
hero.addEventListener("pointermove", e => {
  if (activeMotion() && e.pointerType !== "touch") lastPointer = { x:e.clientX,y:e.clientY };
});
hero.addEventListener("pointerleave",neutralCamera);
hero.addEventListener("pointercancel",neutralCamera);
// A tap is confirmed only after release. Swiping the page never fires a burst.
space.addEventListener("click", e => {
  if (!activeMotion()) return;
  const view = space.getBoundingClientRect();
  burst(e.clientX-view.left, e.clientY-view.top);
});
astronaut.addEventListener("pointerenter", e => { hoveringPilot = e.pointerType !== "touch"; });
astronaut.addEventListener("pointerleave", () => { hoveringPilot = false; });
astronaut.addEventListener("focus", () => { hoveringPilot = astronaut.matches(":focus-visible"); });
astronaut.addEventListener("blur", () => { hoveringPilot = false; });
let waveTimer;
astronaut.addEventListener("click", () => {
  if (activeMotion()) {
    waveStart = elapsed;
    contacted = false;
  }
  waveLine.textContent = greetings[waves++ % greetings.length];
  astronaut.classList.add("responding");
  clearTimeout(waveTimer);
  waveTimer = setTimeout(() => {
    waveLine.textContent = "";
    astronaut.classList.remove("responding");
  },1900);
});
pixelPerson(dockFigure);
pixelPerson(chatFigure, 2);
new ResizeObserver(measure).observe(scene);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) neutralCamera();
  resume();
}).observe(scene);
document.addEventListener("visibilitychange",resume);
reduceMotion.addEventListener("change",syncMotion);
measure();
syncMotion();

const pet = $("#pet-dock");
const greeting = $("#pet-greeting");
const launcher = $("#launcher");
const petToggle = $("#pet-toggle");
const chat = $("#chat");
const chatClose = $("#chat-close");
const field = $("#question");
const form = $("#chat-form");
const feed = $("#chat-feed");
const quick = $("#quick");
const quickButtons = quick.querySelectorAll("button");
const sendButton = form.querySelector("button");
const chatOpeners = document.querySelectorAll("[data-open-chat]");
const greetingKey = "orbit-guide-greeting-dismissed";
const guideHistory = [];
let trigger = launcher;
let sending = false;
let readingOffset = 0;
let unreadReply;
let petOffset = { x: 0, y: 0 };
let drag;
let skipLauncherClick = false;

function greetVisitor() {
  if (activeMotion() && !drag) pixelPerson(dockFigure, 6);
}
function restPilot() {
  pixelPerson(dockFigure);
}
launcher.addEventListener("pointerenter", greetVisitor);
launcher.addEventListener("pointerleave", restPilot);
launcher.addEventListener("focus", greetVisitor);
launcher.addEventListener("blur", restPilot);

try {
  greeting.hidden = sessionStorage.getItem(greetingKey) === "1";
} catch {
  greeting.hidden = false;
}

function dismissGreeting() {
  if (greeting.hidden) return;
  greeting.hidden = true;
  try { sessionStorage.setItem(greetingKey, "1"); } catch { /* The greeting can still be dismissed. */ }
}

function positionPet(x, y) {
  const rect = pet.getBoundingClientRect();
  const left = rect.left - petOffset.x;
  const top = rect.top - petOffset.y;
  const edge = 8;
  petOffset = {
    x: Math.max(edge - left, Math.min(x, document.documentElement.clientWidth - edge - left - rect.width)),
    y: Math.max(edge - top, Math.min(y, window.innerHeight - edge - top - rect.height))
  };
  pet.style.transform = `translate(${petOffset.x}px, ${petOffset.y}px)`;
}

function keepPetInView() {
  if (!pet.hidden && (petOffset.x || petOffset.y)) positionPet(petOffset.x, petOffset.y);
}

function resetPetPosition() {
  petOffset = { x: 0, y: 0 };
  pet.style.removeProperty("transform");
}
matchMedia("(max-width: 1460px)").addEventListener("change", resetPetPosition);

launcher.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  skipLauncherClick = false;
  if (pet.classList.contains("is-compact")) return;
  drag = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    offset: petOffset,
    moved: false
  };
  launcher.setPointerCapture(event.pointerId);
});

launcher.addEventListener("pointermove", (event) => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved) {
    if (Math.hypot(dx, dy) < 7) return;
    if (event.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) return;
    drag.moved = true;
    dismissGreeting();
    if (activeMotion()) pixelPerson(dockFigure, 1);
    pet.classList.add("is-dragging");
  }
  positionPet(drag.offset.x + dx, drag.offset.y + dy);
});

function finishDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const touchTap = event.type === "pointerup" && event.pointerType === "touch" && !drag.moved;
  skipLauncherClick = drag.moved;
  drag = null;
  pet.classList.remove("is-dragging");
  restPilot();
  if (touchTap) {
    // Chromium can skip the click after a touch drag with pointer capture.
    requestAnimationFrame(() => {
      if (!drag && chat.hidden) setOpen(true, launcher);
    });
  }
}

for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  launcher.addEventListener(type, finishDrag);
}

$("#greeting-close").addEventListener("click", () => {
  dismissGreeting();
  launcher.focus({ preventScroll: true });
});

petToggle.addEventListener("click", () => {
  const compact = pet.classList.toggle("is-compact");
  const label = compact ? "展开小轨" : "收起小轨";
  petToggle.textContent = compact ? "↗" : "−";
  petToggle.setAttribute("aria-label", label);
  petToggle.title = label;
  resetPetPosition();
  dismissGreeting();
});

function fitChat() {
  const viewport = window.visualViewport;
  if (chat.hidden || !viewport) return;
  const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
  chat.style.setProperty("--chat-viewport", viewport.height + "px");
  chat.style.setProperty("--chat-inset", inset + "px");
  chat.classList.toggle("is-short", viewport.height < 365);
}

function revealReply(reply) {
  if (chat.hidden) {
    unreadReply = reply;
    return;
  }
  // Show short replies in full and start a long reply at its first line.
  const distance = reply.getBoundingClientRect().top - feed.getBoundingClientRect().top - 12;
  feed.scrollTop += Math.max(0, distance);
  unreadReply = null;
}

function setOpen(open, origin) {
  const entering = open && chat.hidden;
  if (open) {
    trigger = pet.contains(origin) ? launcher : origin;
    dismissGreeting();
  } else readingOffset = feed.scrollTop;
  chat.hidden = !open;
  pet.hidden = open;
  launcher.setAttribute("aria-expanded", String(open));
  chatOpeners.forEach((button) => button.setAttribute("aria-expanded", String(open)));
  if (open) {
    fitChat();
    if (entering) {
      feed.scrollTop = readingOffset;
      if (unreadReply) revealReply(unreadReply);
    }
    const focusTarget = matchMedia("(pointer: coarse)").matches ? chatClose : field;
    focusTarget.focus({ preventScroll: true });
  } else {
    keepPetInView();
    trigger.focus({ preventScroll: true });
  }
}

launcher.addEventListener("click", (event) => {
  if (chat.hidden && (!skipLauncherClick || event.detail === 0)) setOpen(true, launcher);
  skipLauncherClick = false;
});
chatOpeners.forEach((button) => button.addEventListener("click", () => setOpen(true, button)));
chatClose.addEventListener("click", () => setOpen(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !inspection.open && !chat.hidden && !e.isComposing) setOpen(false);
});
window.addEventListener("resize", keepPetInView);
window.visualViewport?.addEventListener("resize", fitChat);
window.visualViewport?.addEventListener("scroll", fitChat);

function bubble(side, text) {
  const el = document.createElement("div");
  el.className = "bubble " + side;
  el.textContent = text;
  feed.append(el);
  feed.scrollTop = feed.scrollHeight;
  return el;
}
const destinations = {
  caseStudy: ["客服系统技术方案", "/career/#note-support"],
  csa: ["进入计协官网", "/csa/"],
  competitions: ["打开比赛与活动", "/csa/competitions"],
  resources: ["浏览协会资源", "/csa/resources"],
  support: ["打开客服系统", "/support/"],
  github: ["作者的 GitHub", "https://github.com/A1111-w"],
  source: ["GitHub 查看源码", "https://github.com/A1111-w/csa-official-platform"]
};

function setSending(active) {
  sending = active;
  sendButton.disabled = active;
  quickButtons.forEach((button) => button.disabled = active);
  feed.querySelectorAll(".retry").forEach(button => button.disabled = active);
  pixelPerson(chatFigure, active ? 7 : 2, active ? 1 : 0);
}

function failedReply(reply, message, question) {
  reply.textContent = message;
  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "retry";
  retry.textContent = "重新发送";
  retry.addEventListener("click", () => {
    if (sending) return;
    retry.remove();
    ask(question);
  });
  reply.append(retry);
}

// 让主页上的快捷问题和公开介绍保持一致。其他问题照常交给站点向导。
function profileReply(text) {
  if (/源码|开源|仓库|github/i.test(text)) {
    if (/客服|WhatsApp/i.test(text) && !/计协|协会|CSA/i.test(text)) {
      return { answer: "WhatsApp AI 客服没有公开源码。可以在求职主页查看技术方案。", links: ["caseStudy"] };
    }
    if (/计协|协会|CSA|项目|源码|开源|仓库/i.test(text)) {
      return { answer: "计协官网代码可以在 GitHub 阅读。WhatsApp AI 客服没有公开源码。", links: ["source"] };
    }
    return { answer: "这里是 a111 的个人轨道站。公开项目可以在 GitHub 查看。", links: ["github"] };
  }
  if (/作者|站长|a111|谁做|谁写|个人介绍|昵称|姓名|真名|叫什么|联系方式|邮箱|电话|简历|求职|个人信息/i.test(text)) {
    return { answer: "站长是 a111，主要做后端和 AI 应用。这里可以访问计协官网和 WhatsApp AI 客服。", links: ["github"] };
  }
  if (/技术栈|用了哪些技术|用什么开发|什么框架|开发语言|什么技术/i.test(text)) {
    return { answer: "计协平台用 Java 17、Spring Boot 3、MySQL、Redis 和 Next.js。WhatsApp 客服用 Node.js、Fastify、LangGraph、MySQL、React 和 RAG。", links: ["source","caseStudy"] };
  }
  return null;
}

async function ask(question, typed = false) {
  question = question.trim().slice(0, 400);
  if (!question || sending) return;
  setSending(true);
  if (typed) field.value = "";
  bubble("me", question);
  const reply = bubble("bot thinking", "小轨在查阅项目资料…");
  // Don't pull a visitor away from previous answers if they scroll up mid-request.
  let follow = true;
  function trackScroll() {
    if (!chat.hidden) follow = feed.scrollHeight-feed.scrollTop-feed.clientHeight < 40;
  }
  feed.addEventListener("scroll",trackScroll);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    let data = profileReply(question);
    if (!data) {
      const res = await fetch("/api/guide", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history: guideHistory.slice(-4) }), signal: controller.signal
      });
      if (!res.ok) {
        failedReply(reply, res.status === 429 ? "小轨正在处理其他提问，请稍后再试。" : "这次连接没有成功。", question);
        return;
      }
      data = await res.json();
    }
    if (typeof data?.answer !== "string" || !data.answer.trim()) {
      failedReply(reply, "小轨没有收到有效回复，请再试一次。", question);
      return;
    }
    reply.textContent = data.answer;
    for (const key of new Set(Array.isArray(data.links) ? data.links : [])) {
      if (typeof key !== "string" || !Object.hasOwn(destinations, key)) continue;
      const [label, href] = destinations[key];
      const link = document.createElement("a");
      link.textContent = label; link.href = href; link.target = "_blank"; link.rel = "noopener";
      reply.append(link);
    }
    guideHistory.push({ role: "user", content: question }, { role: "assistant", content: data.answer });
    if (guideHistory.length > 6) guideHistory.splice(0, guideHistory.length - 6);
  } catch (error) {
    failedReply(reply, error.name === "AbortError" ? "这次回复用时较长，请再试一次。" : "连接失败，请再试一次。",question);
  } finally {
    clearTimeout(timer);
    feed.removeEventListener("scroll",trackScroll);
    reply.classList.remove("thinking");
    setSending(false);
    if (follow) revealReply(reply);
  }
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (field.value.trim()) ask(field.value,true);
  else {
    field.setCustomValidity("输入问题后再发送。");
    field.reportValidity();
  }
});
field.addEventListener("input", () => field.setCustomValidity(""));
quick.addEventListener("click", (event) => {
  const question = event.target.closest("button")?.dataset.question;
  if (question) ask(question);
});
