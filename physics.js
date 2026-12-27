// sensors, collisions

const SOUND_RANGE = 450; // max range
const SOUND_WIDTH = 0.26; // beam width

// all walls
function makeWalls(level) {
  const list = [];
  for (const [x1, y1, x2, y2, type] of level.walls) {
    list.push({ x1, y1, x2, y2, type });
  }
  for (const f of level.furniture) {
    const type = f.soft ? "soft" : "wall";
    const right = f.x + f.w;
    const bottom = f.y + f.h;
    list.push({ x1: f.x, y1: f.y, x2: right, y2: f.y, type });
    list.push({ x1: f.x, y1: bottom, x2: right, y2: bottom, type });
    list.push({ x1: f.x, y1: f.y, x2: f.x, y2: bottom, type });
    list.push({ x1: right, y1: f.y, x2: right, y2: bottom, type });
  }
  return list;
}

// one ray
function shootRay(x, y, angle, throughGlass) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let closest = null;

  for (const wall of allWalls) {
    if (throughGlass && wall.type === "glass") continue;

    // distance
    const vertical = wall.x1 === wall.x2;
    const distance = vertical ? (wall.x1 - x) / dx : (wall.y1 - y) / dy;
    if (!(distance > 0) || distance === Infinity) continue; // behind

    // on wall?
    const hitX = x + dx * distance;
    const hitY = y + dy * distance;
    const onWall = vertical ? hitY >= wall.y1 && hitY <= wall.y2 : hitX >= wall.x1 && hitX <= wall.x2;

    if (onWall && (!closest || distance < closest.distance)) {
      closest = { x: hitX, y: hitY, distance, type: wall.type };
    }
  }
  return closest;
}

// wide ray
function shootSound(x, y, angle) {
  let closest = null;
  for (let i = -8; i <= 8; i++) {
    const hit = shootRay(x, y, angle + (SOUND_WIDTH * i) / 8, false);
    if (!hit) continue;
    if (hit.distance > SOUND_RANGE) continue;
    if (!closest || hit.distance < closest.distance) closest = hit;
  }
  return closest;
}

// collision
function checkTouch(x, y) {
  for (const wall of allWalls) {
    const nearX = Math.max(wall.x1, Math.min(x, wall.x2));
    const nearY = Math.max(wall.y1, Math.min(y, wall.y2));
    if (Math.hypot(x - nearX, y - nearY) < RADIUS) {
      return { x: nearX, y: nearY, type: wall.type };
    }
  }
  return null;
}
