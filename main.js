// game logic

const RADIUS = 16; // robot size
const SPEED = 170; // cm per second
const SOUND_SPEED = 900;
const MAX_HITS = 3; // without bumper

const getEl = (id) => document.getElementById(id);

let levelNum = 0;
let level = LEVELS[0];
let allWalls = [];
let sensors = [];
let state = "menu"; // menu, play, won, lost

let robot, laserDots, soundDots, hits, waves;
let beam, beamTime; // laser
let message, messageTime; // text above robot
let exitFound, hitCount, hitTimer, waitTime, lidarAngle;

const keys = {};
const mouse = { x: 500, y: 300, down: false };

// levels

function openLevel(index) {
  levelNum = index;
  level = LEVELS[index];
  sensors = index === 3 ? picked : level.sensors;
  getEl("intro").hidden = true;
  getEl("end").hidden = true;
  getEl("chooser").hidden = index !== 3;
  for (let i = 0; i < 4; i++) {
    getEl("nav").children[i].className = i === index ? "active" : "";
  }
  reset();
  if (index === 3)
    state = "menu"; // wait for pick
  else startLevel();
}

function reset() {
  allWalls = makeWalls(level);
  robot = {
    x: level.start[0],
    y: level.start[1],
    speedX: 0,
    speedY: 0,
    angle: 0,
  };
  laserDots = [];
  soundDots = [];
  hits = [];
  waves = [];
  beam = null;
  beamTime = 0;
  message = "";
  messageTime = 0;
  exitFound = false;
  hitCount = 0;
  hitTimer = 0;
  waitTime = 0;
  lidarAngle = 0;
  getEl("result").hidden = true;
  getEl("controls").hidden = false;
}

function startLevel() {
  reset();
  state = "play";
  const clicking = sensors.includes("laser") || sensors.includes("sound");
  getEl("mouse").hidden = !clicking;
  getEl("mouseText").textContent = levelNum === 0 ? TEXTS.laser : TEXTS.sound;
  showHitsLeft();
  getEl("hint").textContent = getTexts().start;
  getEl("links").innerHTML = "";
  for (const name of sensors) getEl("links").append(makeLink(name));
}

// hits left
function showHitsLeft() {
  const left = sensors.includes("bumper") ? TEXTS.noLimit : MAX_HITS - hitCount;
  getEl("hits").hidden = levelNum < 3;
  getEl("hits").textContent = TEXTS.hitsLeft + left;
}

// level texts
function getTexts() {
  if (levelNum < 3) return TEXTS.levels[levelNum];
  if (!sensors.includes("bumper")) return TEXTS.lidarSound;
  return sensors.includes("lidar") ? TEXTS.lidarBumper : TEXTS.soundBumper;
}

function finish(newState) {
  state = newState;
  getEl("hint").textContent = "";
  getEl("controls").hidden = true;
  getEl("result").hidden = false;
  if (state === "lost") {
    getEl("resultText").textContent = TEXTS.lost;
    getEl("next").textContent = TEXTS.again;
  } else {
    getEl("resultText").textContent = getTexts().win;
    getEl("next").textContent = levelNum === 3 ? TEXTS.finish : TEXTS.next;
  }
  getEl("next").focus();
}

function goNext() {
  if (state === "lost") openLevel(levelNum);
  else if (levelNum < 3) openLevel(levelNum + 1);
  else showEnd();
}

// final screen
function showEnd() {
  const mainCtx = ctx;
  ctx = getEl("endMap").getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 50, 0);
  ctx.clearRect(-50, 0, 1100, 600);
  drawMap(false);
  if (exitFound) drawOut();
  ctx = getEl("endRoom").getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 50, 0);
  ctx.clearRect(-50, 0, 1100, 600);
  drawRoom();
  drawOut();
  ctx = mainCtx;
  state = "menu";
  getEl("endStats").textContent = TEXTS.endStats + hitCount;
  getEl("end").hidden = false;
}

// sensors

// new dot
function addDot(list, x, y, gap, type, wave) {
  for (const d of list) {
    if (Math.abs(d.x - x) < gap && Math.abs(d.y - y) < gap) return;
  }
  list.push({ x, y, type, wave });
  if (type === "exit" && !exitFound) {
    exitFound = true;
    getEl("hint").textContent = TEXTS.found;
  }
}

function showMessage(text) {
  message = text;
  messageTime = 1;
}

function fireLaser(angle) {
  const hit = shootRay(robot.x, robot.y, angle, true);
  if (!hit) return;
  beam = hit;
  beamTime = 0.08;
  addDot(laserDots, hit.x, hit.y, 4, hit.type);
  return hit;
}

function fireSound(angle) {
  const hit = shootSound(robot.x, robot.y, angle);
  waves.push({ x: robot.x, y: robot.y, angle, radius: 0, hit });
}

function moveWaves(dt) {
  for (const w of waves) {
    w.radius += SOUND_SPEED * dt;
    const end = w.hit ? w.hit.distance : SOUND_RANGE;
    if (w.radius < end) continue;
    w.radius = end;
    w.done = true;
    if (w.hit) addDot(soundDots, w.hit.x, w.hit.y, 6, w.hit.type, w);
    showMessage(w.hit ? Math.round(end) + " cm" : TEXTS.noEcho);
  }
  waves = waves.filter((w) => !w.done);
}

function useSensors(dt) {
  if (sensors.includes("lidar")) {
    for (let i = 0; i < 8; i++) {
      lidarAngle += (3 * dt) / 8;
      fireLaser(lidarAngle);
    }
  }

  waitTime -= dt;
  if (waitTime > 0) return;
  const mouseAngle = Math.atan2(mouse.y - robot.y, mouse.x - robot.x);

  if (mouse.down && sensors.includes("sound")) {
    fireSound(mouseAngle);
    waitTime = 0.25;
  } else if (mouse.down && sensors.includes("laser")) {
    const hit = fireLaser(mouseAngle);
    if (hit) showMessage(Math.round(hit.distance) + " cm");
    waitTime = 0.09;
  }
}

// movement

function moveRobot(dt) {
  let dx = 0;
  let dy = 0;
  if (keys.KeyA || keys.ArrowLeft) dx -= 1;
  if (keys.KeyD || keys.ArrowRight) dx += 1;
  if (keys.KeyW || keys.ArrowUp) dy -= 1;
  if (keys.KeyS || keys.ArrowDown) dy += 1;
  if (dx && dy) {
    dx *= 0.7; // diagonal
    dy *= 0.7;
  }
  if (dx || dy) robot.angle = Math.atan2(dy, dx);

  // smooth start
  robot.speedX += (dx * SPEED - robot.speedX) * 9 * dt;
  robot.speedY += (dy * SPEED - robot.speedY) * 9 * dt;

  // x, then y
  const touchX = checkTouch(robot.x + robot.speedX * dt, robot.y);
  if (touchX) robot.speedX = 0;
  else robot.x += robot.speedX * dt;

  const touchY = checkTouch(robot.x, robot.y + robot.speedY * dt);
  if (touchY) robot.speedY = 0;
  else robot.y += robot.speedY * dt;

  hitTimer -= dt;
  const touch = touchX || touchY;
  if (touch) hitWall(touch);
}

function hitWall(touch) {
  if (touch.type === "exit") {
    finish("won");
    return;
  }
  const bumper = sensors.includes("bumper");
  const newHit = hitTimer <= 0; // one hit
  hitTimer = 0.6;

  if (bumper) addDot(hits, touch.x, touch.y, 5);
  if (!newHit) return;

  hitCount++;
  if (bumper) {
    getEl("hint").textContent = TEXTS.bump;
    return;
  }
  hits.push({ x: touch.x, y: touch.y });
  getEl("hint").textContent = TEXTS.crash;
  showHitsLeft();
  if (hitCount >= MAX_HITS) finish("lost");
}

// main loop

let lastTime = 0;

function gameLoop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  if (state === "play") {
    useSensors(dt);
    moveWaves(dt);
    moveRobot(dt);
  } else {
    waves = [];
    beam = null;
  }

  beamTime -= dt;
  if (beamTime <= 0) beam = null;
  messageTime -= dt;
  if (messageTime <= 0) message = "";

  draw();
  requestAnimationFrame(gameLoop);
}

// controls

function moveMouse(e) {
  mouse.x = (e.offsetX / canvas.clientWidth) * 1100 - 50;
  mouse.y = (e.offsetY / canvas.clientHeight) * 600;
}
canvas.addEventListener("pointermove", moveMouse);
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return; // left button
  moveMouse(e);
  mouse.down = true;
});
addEventListener("pointerup", () => (mouse.down = false));
addEventListener("pointercancel", () => (mouse.down = false));

// no menu
addEventListener("contextmenu", (e) => {
  if (state === "play" && e.target.tagName !== "A") e.preventDefault();
});

addEventListener("keydown", (e) => {
  if (e.code === "KeyR" && !e.ctrlKey && state !== "menu") startLevel();
  if (state === "play" && e.code.startsWith("Arrow")) e.preventDefault();
  keys[e.code] = true;
});
addEventListener("keyup", (e) => (keys[e.code] = false));

// lost focus
addEventListener("blur", () => {
  mouse.down = false;
  for (const code in keys) keys[code] = false;
});

// phone keys
for (const button of document.querySelectorAll("[data-key]")) {
  button.addEventListener("pointerdown", () => (keys[button.dataset.key] = true));
  button.addEventListener("pointerup", () => (keys[button.dataset.key] = false));
  button.addEventListener("pointerleave", () => (keys[button.dataset.key] = false));
}

getEl("restart").onclick = startLevel;
getEl("play").onclick = () => openLevel(0);
getEl("replay").onclick = () => openLevel(0);
getEl("next").onclick = goNext;
getEl("go").onclick = () => {
  getEl("chooser").hidden = true;
  startLevel();
};

// sensor cards

let picked = [];

function makeLink(name) {
  const sensor = TEXTS.sensors[name === "laser" ? "lidar" : name];
  const link = document.createElement("a");
  link.href = sensor.wiki;
  link.target = "_blank";
  link.textContent = sensor.question;
  return link;
}

function choose(name) {
  if (picked.includes(name)) picked = picked.filter((n) => n !== name);
  else picked = [...picked, name].slice(-2); // max two
  sensors = picked;
  for (const card of document.querySelectorAll(".card")) {
    card.classList.toggle("active", picked.includes(card.dataset.sensor));
  }
  getEl("go").disabled = picked.length < 2;
}

for (const name of ["lidar", "sound", "bumper"]) {
  const sensor = TEXTS.sensors[name];
  const card = document.createElement("button");
  card.className = "card";
  card.dataset.sensor = name;
  card.innerHTML = `<b>${sensor.name}</b><span>+ ${sensor.good}</span><span>- ${sensor.bad}</span>`;
  card.onclick = () => choose(name);

  const box = document.createElement("div");
  box.append(card, makeLink(name));
  getEl("cards").append(box);
}

// start

for (const element of document.querySelectorAll("[data-text]")) {
  element.textContent = TEXTS[element.dataset.text];
}

for (let i = 0; i < 4; i++) {
  const button = document.createElement("button");
  button.textContent = i + 1 + " " + TEXTS.levels[i].name;
  button.onclick = () => openLevel(i);
  getEl("nav").append(button);
}

reset();
getEl("play").focus({ preventScroll: true });
requestAnimationFrame(gameLoop);
