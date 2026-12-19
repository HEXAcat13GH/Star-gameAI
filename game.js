const canvas = document.getElementById("screen");
const engine = new Engine(canvas);

const size = 36;
const half = size / 2;
const starRadius = 14;
const obstacleSize = 34;
const obstacleHalf = obstacleSize / 2;
const obstacleSpeed = 0.45; // скорость движущегося препятствия

let x = canvas.width / 2;
let y = canvas.height / 2;
let targetX = x;
let targetY = y;
let score = 0;
let obstacle = null;
let obstacleSpawnCount = 0;

function placeStar() {
  let candidate;

  for (let attempt = 0; attempt < 150; attempt++) {
    candidate = {
      x: starRadius + 6 +
        Math.random() * (canvas.width - 2 * (starRadius + 6)),
      y: 60 +
        Math.random() * (canvas.height - 60 - starRadius - 6)
    };

    const farFromPlayer = Math.hypot(candidate.x - x, candidate.y - y) >= 80;
    const farFromObstacle =
      !obstacle ||
      Math.hypot(candidate.x - obstacle.x, candidate.y - obstacle.y) >=
        obstacleHalf + starRadius + 18;

    if (farFromPlayer && farFromObstacle) {
      return candidate;
    }
  }

  return candidate;
}

function placeObstacle() {
  obstacleSpawnCount++;

  let candidate;

  for (let attempt = 0; attempt < 150; attempt++) {
    candidate = {
      x: obstacleHalf + 6 +
        Math.random() * (canvas.width - obstacleSize - 12),
      y: 60 + obstacleHalf +
        Math.random() * (canvas.height - 60 - obstacleSize - 6)
    };

    const farFromPlayer = Math.hypot(candidate.x - x, candidate.y - y) >= 70;
    const farFromStar =
      Math.hypot(candidate.x - star.x, candidate.y - star.y) >=
        obstacleHalf + starRadius + 18;

    if (farFromPlayer && farFromStar) {
      break;
    }
  }

  return {
    x: candidate.x,
    y: candidate.y,
    moving: obstacleSpawnCount % 2 === 0,
    penalty: 2 ** (obstacleSpawnCount - 1)
  };
}

function drawStar(ctx, centerX, centerY) {
  const points = 10;
  const innerRadius = starRadius * 0.45;

  ctx.beginPath();

  for (let i = 0; i < points; i++) {
    const radius = i % 2 === 0 ? starRadius : innerRadius;
    const angle = -Math.PI / 2 + i * (2 * Math.PI / points);
    const pointX = centerX + Math.cos(angle) * radius;
    const pointY = centerY + Math.sin(angle) * radius;

    if (i === 0) {
      ctx.moveTo(pointX, pointY);
    } else {
      ctx.lineTo(pointX, pointY);
    }
  }

  ctx.closePath();
  ctx.fillStyle = "#ffd166";
  ctx.fill();
}

let star = placeStar();
obstacle = placeObstacle();

engine.onTap((tapX, tapY) => {
  targetX = Math.max(half, Math.min(canvas.width - half, tapX));
  targetY = Math.max(half, Math.min(canvas.height - half, tapY));
});

engine.start((ctx) => {
  // Квадрат плавно движется к месту нажатия
  x += (targetX - x) * 0.08;
  y += (targetY - y) * 0.08;

  // Проверяем, коснулся ли квадрат звезды
  const closestStarX = Math.max(x - half, Math.min(star.x, x + half));
  const closestStarY = Math.max(y - half, Math.min(star.y, y + half));

  if (Math.hypot(star.x - closestStarX, star.y - closestStarY) < starRadius) {
    score++;
    star = placeStar();
  }

  // Каждое второе препятствие медленно движется к игроку
  if (obstacle.moving) {
    const dx = x - obstacle.x;
    const dy = y - obstacle.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 0) {
      const step = Math.min(obstacleSpeed, distance);
      obstacle.x += (dx / distance) * step;
      obstacle.y += (dy / distance) * step;
    }
  }

  // Проверяем столкновение квадрата с препятствием
  const hitObstacle =
    Math.abs(x - obstacle.x) < half + obstacleHalf &&
    Math.abs(y - obstacle.y) < half + obstacleHalf;

  if (hitObstacle) {
    score -= obstacle.penalty;
obstacle = placeObstacle();
  }

  // Счёт
  ctx.fillStyle = "#ffffff";
  ctx.font = "20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Звёзды: " + score, 12, 28);

  // Звезда
  drawStar(ctx, star.x, star.y);

  // Препятствие: красное — движется, розовое — стоит
  ctx.fillStyle = obstacle.moving ? "#ef476f" : "#a83252";
  ctx.fillRect(
    obstacle.x - obstacleHalf,
    obstacle.y - obstacleHalf,
    obstacleSize,
    obstacleSize
  );

  // Игровой квадрат
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x - half, y - half, size, size);
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js");
  });
}