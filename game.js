const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const bgMusic = document.getElementById("bgMusic");
bgMusic.volume = 0.5;

function toggleMusic() {
  bgMusic.paused ? bgMusic.play() : bgMusic.pause();
}

const playerImage = new Image();
playerImage.src = "player.png"; // Sprite sheet (e.g., 6 frames horizontally)

const obstacleImage = new Image();
obstacleImage.src = "obstacle.png"; // Single image

let player = {
  x: canvas.width / 2 - 30,
  y: canvas.height - 120,
  width: 60,
  height: 100,
  speed: 6,
  isJumping: false,
  jumpSpeed: 0,
  gravity: 0.5,
  frame: 0,
  frameCount: 6,
  frameDelay: 5,
  delayCounter: 0
};

let keys = {};
let obstacles = [];
let score = 0;
let gameSpeed = 4;
let gameOver = false;
let obstacleTimer = 0;
let bgY = 0;

document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

function drawBackground() {
  bgY += 2;
  if (bgY >= canvas.height) bgY = 0;

  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#222";
  ctx.lineWidth = 2;
  for (let i = 0; i < canvas.height / 40; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * 40 + bgY) % canvas.height);
    ctx.lineTo(canvas.width, (i * 40 + bgY) % canvas.height);
    ctx.stroke();
  }
}

function drawPlayer() {
  // Animate sprite frame
  player.delayCounter++;
  if (player.delayCounter >= player.frameDelay) {
    player.frame = (player.frame + 1) % player.frameCount;
    player.delayCounter = 0;
  }

  const frameWidth = playerImage.width / player.frameCount;
  ctx.drawImage(
    playerImage,
    frameWidth * player.frame, 0,
    frameWidth, playerImage.height,
    player.x, player.y,
    player.width, player.height
  );
}

function updatePlayer() {
  if (keys["ArrowLeft"] && player.x > 0) player.x -= player.speed;
  if (keys["ArrowRight"] && player.x + player.width < canvas.width) player.x += player.speed;

  if (keys["ArrowUp"] && !player.isJumping) {
    player.isJumping = true;
    player.jumpSpeed = -10;
  }

  if (player.isJumping) {
    player.y += player.jumpSpeed;
    player.jumpSpeed += player.gravity;
    if (player.y >= canvas.height - 120) {
      player.y = canvas.height - 120;
      player.isJumping = false;
    }
  }
}

function createObstacle() {
  const width = 60;
  const height = 60;
  const x = Math.floor(Math.random() * (canvas.width - width));
  obstacles.push({ x, y: -height, width, height });
}

function drawObstacles() {
  for (let obs of obstacles) {
    ctx.drawImage(obstacleImage, obs.x, obs.y, obs.width, obs.height);
  }
}

function updateObstacles() {
  for (let obs of obstacles) {
    obs.y += gameSpeed;
  }

  obstacles = obstacles.filter(obs => {
    if (obs.y > canvas.height) {
      score++;
      document.getElementById("score").innerText = "Score: " + score;
      return false;
    }

    if (
      player.x < obs.x + obs.width &&
      player.x + player.width > obs.x &&
      player.y < obs.y + obs.height &&
      player.y + player.height > obs.y
    ) {
      gameOver = true;
    }

    return true;
  });
}

function gameLoop() {
  if (gameOver) {
    ctx.fillStyle = "white";
    ctx.font = "40px Arial";
    ctx.fillText("Game Over", canvas.width / 2 - 100, canvas.height / 2);
    return;
  }

  drawBackground();
  updatePlayer();
  drawPlayer();
  drawObstacles();
  updateObstacles();

  obstacleTimer++;
  if (obstacleTimer > 60) {
    createObstacle();
    obstacleTimer = 0;
  }

  requestAnimationFrame(gameLoop);
}

document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("instructionsScreen").style.display = "none";
  document.getElementById("gameUI").style.display = "block";
  gameLoop();
});
