const canvas = document.getElementById("room");
let ctx = canvas.getContext("2d");
ctx.scale(2, 2); // sharp lines
ctx.translate(50, 0); // side space

const WHITE = "#efe6d2"; // laser
const BLUE = "#6fb7ff"; // sound
const RED = "#ff3b1f"; // bumper, hits
const YELLOW = "#ffc400"; // exit
const BLACK = "#1a1712";

function drawLine(x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawCircle(x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawArc(x, y, radius, from, to, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, radius, from, to);
  ctx.stroke();
}

function drawText(text, x, y, color, sideways) {
  ctx.save();
  ctx.translate(x, y);
  if (sideways) ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = color;
  ctx.font = "bold 20px 'Atkinson Hyperlegible', Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// lights on
function drawRoom() {
  ctx.fillStyle = "#cdb98f";
  ctx.fillRect(20, 20, 960, 560);

  for (const f of level.furniture) {
    ctx.fillStyle = f.color;
    ctx.fillRect(f.x, f.y, f.w, f.h);
    drawText(f.name, f.x + f.w / 2, f.y + f.h / 2, "#fff", f.h > f.w * 1.5);
  }
  for (const [x1, y1, x2, y2, type] of level.walls) {
    let color = WHITE;
    if (type === "glass") color = "#8fd0ea";
    if (type === "exit") color = YELLOW;
    drawLine(x1, y1, x2, y2, color, 8);
    if (type === "glass") drawText(TEXTS.glass, x1 - 18, (y1 + y2) / 2, BLACK, true);
  }
}

function drawWave(w, color, width) {
  drawArc(w.x, w.y, w.radius, w.angle - SOUND_WIDTH, w.angle + SOUND_WIDTH, color, width);
}

// robot map
function drawMap(lightOn) {
  for (const d of laserDots) drawCircle(d.x, d.y, 3, d.type === "exit" ? YELLOW : lightOn ? BLACK : WHITE);
  // echo arcs
  ctx.globalAlpha = 0.35;
  for (const { wave } of soundDots) drawWave(wave, lightOn ? "#1f5c99" : BLUE, 2);
  ctx.globalAlpha = 1;
  for (const d of soundDots) {
    let color = lightOn ? "#1f5c99" : BLUE;
    if (d.type === "soft") color = lightOn ? "#9db8d6" : "#3d6690"; // weak echo
    if (d.type === "exit") color = YELLOW;
    drawCircle(d.x, d.y, 5, color);
  }
  for (const h of hits) {
    if (sensors.includes("bumper")) {
      drawCircle(h.x, h.y, 5, RED);
    } else {
      drawLine(h.x - 9, h.y - 9, h.x + 9, h.y + 9, RED, 4);
      drawLine(h.x + 9, h.y - 9, h.x - 9, h.y + 9, RED, 4);
    }
  }
}

// exit text
function drawOut() {
  const exit = level.walls.find((w) => w[4] === "exit");
  drawText(TEXTS.out, 1014, (exit[1] + exit[3]) / 2, YELLOW);
}

function drawRobot() {
  drawCircle(robot.x, robot.y, RADIUS, WHITE);
  drawCircle(robot.x, robot.y, 6, "#000");
  if (sensors.includes("bumper")) {
    drawArc(robot.x, robot.y, RADIUS, robot.angle - 1, robot.angle + 1, RED, 4);
  }
}

function draw() {
  const lightOn = state === "won" || state === "lost";
  ctx.clearRect(-50, 0, 1100, 600);
  if (lightOn) drawRoom();
  drawMap(lightOn);
  if (exitFound || lightOn) drawOut();

  if (beam) drawLine(robot.x, robot.y, beam.x, beam.y, RED, 2);
  for (const w of waves) drawWave(w, BLUE, 3);
  drawRobot();
  if (message) drawText(message, robot.x, robot.y - 34, lightOn ? BLACK : WHITE);
}
