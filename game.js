const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hud = document.getElementById("hud");

const W = canvas.width;
const H = canvas.height;
const WORLD_W = 2800;
const GRAVITY = 1650;

const keys = new Set();
addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);
  if (e.code === "KeyR") reset();
});
addEventListener("keyup", (e) => keys.delete(e.code));

const solids = [
  { x: 0, y: 450, w: 760, h: 120 },
  { x: 840, y: 420, w: 520, h: 150 },
  { x: 1440, y: 450, w: 620, h: 120 },
  { x: 2140, y: 410, w: 660, h: 160 },
  { x: 340, y: 345, w: 150, h: 24 },
  { x: 600, y: 295, w: 140, h: 24 },
  { x: 1020, y: 315, w: 160, h: 24 },
  { x: 1640, y: 340, w: 160, h: 24 },
  { x: 1890, y: 275, w: 150, h: 24 },
];

const mushroomHouses =;
const villageSign = { x: 2630, y: 310, w: 54, h: 100 };

let smurf;
let smurfberries;
let cats;
let camX;
let state;

function reset() {
  smurf = { x: 90, y: 360, w: 30, h: 46, vx: 0, vy: 0, onGround: false, face: 1, hearts: 3, invuln: 0 };
  smurfberries = [,
 ,
 ,
 ,
 ,
 ,
 ,
 ,
  ].map(([x, y]) => ({ x, y, got: false }));

  cats = [
    { x: 520, y: 424, min: 340, max: 710, vx: 95, alive: true },
    { x: 1120, y: 394, min: 865, max: 1320, vx: -115, alive: true },
    { x: 1760, y: 424, min: 1470, max: 2010, vx: 125, alive: true },
    { x: 2350, y: 384, min: 2170, max: 2540, vx: -110, alive: true },
  ];

  camX = 0;
  state = "play";
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update(dt) {
  if (state !== "play") return;

  const move =
    (keys.has("ArrowRight") || keys.has("KeyD") ? 1 : 0) -
    (keys.has("ArrowLeft") || keys.has("KeyA") ? 1 : 0);

  smurf.vx = move * 290;
  if (move) smurf.face = move;

  const jump = keys.has("Space") || keys.has("ArrowUp") || keys.has("KeyW");
  if (jump && smurf.onGround) {
    smurf.vy = -640;
    smurf.onGround = false;
  }

  smurf.vy += GRAVITY * dt;
  smurf.invuln = Math.max(0, smurf.invuln - dt);

  smurf.x = Math.max(0, Math.min(WORLD_W - smurf.w, smurf.x + smurf.vx * dt));
  for (const s of solids) {
    if (!overlap(smurf, s)) continue;
    if (smurf.vx > 0) smurf.x = s.x - smurf.w;
    else if (smurf.vx < 0) smurf.x = s.x + s.w;
  }

  smurf.y += smurf.vy * dt;
  smurf.onGround = false;
  for (const s of solids) {
    if (!overlap(smurf, s)) continue;
    if (smurf.vy > 0) {
      smurf.y = s.y - smurf.h;
      smurf.vy = 0;
      smurf.onGround = true;
    } else if (smurf.vy < 0) {
      smurf.y = s.y + s.h;
      smurf.vy = 0;
    }
  }

  if (smurf.y > H + 80) {
    smurf.hearts -= 1;
    if (smurf.hearts <= 0) state = "lose";
    else {
      smurf.x = Math.max(80, smurf.x - 160);
      smurf.y = 260;
      smurf.vy = 0;
      smurf.invuln = 1.2;
    }
  }

  for (const b of smurfberries) {
    if (!b.got && Math.hypot(smurf.x + 15 - b.x, smurf.y + 23 - b.y) < 26) {
      b.got = true;
    }
  }

  for (const c of cats) {
    if (!c.alive) continue;
    c.x += c.vx * dt;
    if (c.x < c.min || c.x > c.max) c.vx *= -1;
    const box = { x: c.x, y: c.y, w: 36, h: 26 };
    if (!overlap(smurf, box)) continue;
    if (smurf.vy > 80 && smurf.y + smurf.h - smurf.vy * dt <= c.y + 10) {
      c.alive = false;
      smurf.vy = -440;
    } else if (smurf.invuln <= 0) {
      smurf.hearts -= 1;
      smurf.invuln = 1.2;
      smurf.vy = -320;
      if (smurf.hearts <= 0) state = "lose";
    }
  }

  if (overlap(smurf, villageSign)) state = "win";

  const targetCam = Math.max(0, Math.min(WORLD_W - W, smurf.x - W * 0.35));
  camX += (targetCam - camX) * Math.min(1, dt * 8);
}

function drawBlock25D(x, y, w, h, topCol, frontCol, sideCol, d = 14) {
  ctx.fillStyle = topCol;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + d, y - d * 0.65);
  ctx.lineTo(x + w + d, y - d * 0.65);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = sideCol;
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + d, y - d * 0.65);
  ctx.lineTo(x + w + d, y + h - d * 0.65);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = frontCol;
  ctx.fillRect(x, y, w, h);
}

function drawMushroomHouse(wx) {
  const x = wx - camX * 0.72;
  const y = 395;
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(x - 26, y - 48, 52, 48);
  ctx.fillStyle = "#78350f";
  ctx.fillRect(x - 9, y - 28, 18, 28);
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(x, y - 46, 42, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#fef2f2";
  ctx.beginPath();
  ctx.arc(x - 16, y - 64, 6, 0, Math.PI * 2);
  ctx.arc(x + 14, y - 60, 7, 0, Math.PI * 2);
  ctx.fill();
}

function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#38bdf8");
  sky.addColorStop(1, "#bae6fd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#4d7c0f";
  for (let i = -1; i < 9; i++) {
    const hx = i * 240 - ((camX * 0.25) % 240);
    ctx.beginPath();
    ctx.arc(hx + 120, 460, 175, Math.PI, 0);
    ctx.fill();
  }

  ctx.fillStyle = "#166534";
  for (let i = -1; i < 14; i++) {
    const tx = i * 140 - ((camX * 0.45) % 140);
    ctx.beginPath();
    ctx.moveTo(tx + 40, 260);
    ctx.lineTo(tx, 430);
    ctx.lineTo(tx + 80, 430);
    ctx.closePath();
    ctx.fill();
  }

  for (const wx of mushroomHouses) drawMushroomHouse(wx);

  ctx.save();
  ctx.translate(-camX, 0);

  for (const s of solids) {
    drawBlock25D(s.x, s.y, s.w, s.h, "#4ade80", "#92400e", "#78350f", 16);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(s.x, s.y, s.w, 10);
  }

  drawBlock25D(villageSign.x, villageSign.y, villageSign.w, villageSign.h, "#fde047", "#ca8a04", "#a16207", 14);

  for (const b of smurfberries) {
    if (b.got) continue;
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(b.x - 3, b.y - 14, 6, 5);
  }

  for (const c of cats) {
    if (!c.alive) continue;
    ctx.fillStyle = "rgba(15,23,42,0.28)";
    ctx.beginPath();
    ctx.ellipse(c.x + 18, c.y + 26, 17, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c2410c";
    ctx.fillRect(c.x + 4, c.y + 8, 28, 18);
    ctx.beginPath();
    ctx.moveTo(c.x + 6, c.y + 8);
    ctx.lineTo(c.x + 11, c.y);
    ctx.lineTo(c.x + 16, c.y + 8);
    ctx.moveTo(c.x + 20, c.y + 8);
    ctx.lineTo(c.x + 25, c.y);
    ctx.lineTo(c.x + 30, c.y + 8);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(c.x + 11, c.y + 13, 4, 4);
    ctx.fillRect(c.x + 21, c.y + 13, 4, 4);
  }

  if (Math.floor(smurf.invuln * 14) % 2 === 0) {
    const px = smurf.x;
    const py = smurf.y;
    ctx.fillStyle = "rgba(15,23,42,0.28)";
    ctx.beginPath();
    ctx.ellipse(px + 15, py + smurf.h, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(px + 5, py + 28, 20, 18);
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(px + 4, py + 13, 22, 17);
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(px + 3, py + 15);
    ctx.lineTo(px + 15 - smurf.face * 5, py - 2);
    ctx.lineTo(px + 27, py + 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(px + (smurf.face > 0 ? 19 : 8), py + 18, 3, 4);
  }

  ctx.restore();

  ctx.fillStyle = "#14532d";
  for (let i = -1; i < 10; i++) {
    const fx = i * 160 - ((camX * 1.2) % 160);
    ctx.beginPath();
    ctx.arc(fx + 60, H + 12, 54, Math.PI, 0);
    ctx.fill();
  }

  const got = smurfberries.filter((b) => b.got).length;
  hud.textContent = `Smurfberries: ${got}/${smurfberries.length} · Hearts: ${smurf.hearts}`;

  if (state !== "play") {
    ctx.fillStyle = "rgba(15,23,42,0.72)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.font = "700 32px system-ui, sans-serif";
    ctx.fillText(state === "win" ? "Smurf Village Reached!" : "Out of Hearts", W / 2, H / 2 - 10);
    ctx.font = "500 16px system-ui, sans-serif";
    ctx.fillText(`Smurfberries: ${got}/${smurfberries.length} — Press R to play again`, W / 2, H / 2 + 24);
    ctx.textAlign = "left";
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

reset();
requestAnimationFrame(loop);
