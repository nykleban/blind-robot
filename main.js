const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const hint = document.getElementById("hint");

const RADIUS = 12; // розмір робота в пікселях
const SPEED = 130; // пікселів за секунду

// Стіни - це відрізки від (x1, y1) до (x2, y2)
const walls = [
  { x1: 40, y1: 40, x2: 760, y2: 40 },
  { x1: 40, y1: 460, x2: 760, y2: 460 },
  { x1: 40, y1: 40, x2: 40, y2: 460 },
  { x1: 760, y1: 130, x2: 760, y2: 460 },
  { x1: 250, y1: 40, x2: 250, y2: 330 },
  { x1: 480, y1: 170, x2: 480, y2: 460 },
  { x1: 760, y1: 40, x2: 760, y2: 130, exit: true },
];

let robot, dots, beam, shots, won;
const keys = new Set();

function reset() {
  robot = { x: 100, y: 400 };
  dots = [];
  beam = null;
  shots = 0;
  won = false;
  hint.textContent = TEXTS.start;
}

// Де промінь із точки (x, y) у напрямку (dx, dy) перетне стіну.
// Повертає відстань або null, якщо промінь її не зачепив.
function rayHit(x, y, dx, dy, w) {
  const wx = w.x2 - w.x1;
  const wy = w.y2 - w.y1;
  const cross = dx * wy - dy * wx;
  if (Math.abs(cross) < 1e-9) return null; // паралельні
  const distance = ((w.x1 - x) * wy - (w.y1 - y) * wx) / cross;
  const along = ((w.x1 - x) * dy - (w.y1 - y) * dx) / cross; // 0..1 - місце на стіні
  return distance > 0 && along >= 0 && along <= 1 ? distance : null;
}

function fireLaser(targetX, targetY) {
  const length = Math.hypot(targetX - robot.x, targetY - robot.y);
  if (won || length === 0) return;
  const dx = (targetX - robot.x) / length;
  const dy = (targetY - robot.y) / length;

  let nearest = null;
  for (const wall of walls) {
    const distance = rayHit(robot.x, robot.y, dx, dy, wall);
    if (distance !== null && (!nearest || distance < nearest.distance)) {
      nearest = { distance, wall };
    }
  }
  if (!nearest) return;

  shots++;
  const dot = {
    x: robot.x + dx * nearest.distance,
    y: robot.y + dy * nearest.distance,
    exit: Boolean(nearest.wall.exit),
  };
  dots.push(dot);
  beam = { x1: robot.x, y1: robot.y, x2: dot.x, y2: dot.y, life: 0.25 };
  const cm = Math.round(nearest.distance);
  hint.textContent = dot.exit ? TEXTS.exit(cm) : TEXTS.wall(cm);
}

// Найкоротша відстань від точки до стіни
function distanceToWall(x, y, w) {
  const wx = w.x2 - w.x1;
  const wy = w.y2 - w.y1;
  const t = ((x - w.x1) * wx + (y - w.y1) * wy) / (wx * wx + wy * wy);
  const k = Math.max(0, Math.min(1, t));
  return Math.hypot(x - (w.x1 + k * wx), y - (w.y1 + k * wy));
}

function move(dt) {
  const held = (...codes) => codes.some((code) => keys.has(code));
  const dx = held("ArrowRight", "KeyD") - held("ArrowLeft", "KeyA");
  const dy = held("ArrowDown", "KeyS") - held("ArrowUp", "KeyW");
  if (won || (!dx && !dy)) return;
  const step = (SPEED * dt) / Math.hypot(dx, dy);
  const x = robot.x + dx * step;
  const y = robot.y + dy * step;

  const touched = walls.find((w) => distanceToWall(x, y, w) < RADIUS);
  if (!touched) {
    robot = { x, y };
  } else if (touched.exit) {
    won = true;
    hint.textContent = TEXTS.win(shots);
  } else {
    hint.textContent = TEXTS.bump;
  }
}

function line(s, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(s.x1, s.y1);
  ctx.lineTo(s.x2, s.y2);
  ctx.stroke();
}

function circle(x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (won) walls.forEach((w) => line(w, w.exit ? "#5dff9b" : "#59627a", 4)); // світло ввімкнено
  if (beam) line(beam, "#ff4d6d", 2);
  dots.forEach((d) => circle(d.x, d.y, 3, d.exit ? "#5dff9b" : "#ff8fa3"));
  circle(robot.x, robot.y, RADIUS, "#7fe3ff");
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05); // не стрибати після паузи вкладки
  last = now;
  move(dt);
  if (beam && (beam.life -= dt) <= 0) beam = null;
  draw();
  requestAnimationFrame(frame);
}

canvas.addEventListener("pointerdown", (e) => {
  const box = canvas.getBoundingClientRect();
  fireLaser(
    ((e.clientX - box.left) * canvas.width) / box.width,
    ((e.clientY - box.top) * canvas.height) / box.height
  );
});
addEventListener("keydown", (e) => {
  if (e.code.startsWith("Arrow")) e.preventDefault();
  if (e.code === "KeyR" && !e.ctrlKey && !e.metaKey) reset();
  keys.add(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());

document.getElementById("title").textContent = TEXTS.title;
document.getElementById("controls").textContent = TEXTS.controls;
reset();
requestAnimationFrame(frame);
