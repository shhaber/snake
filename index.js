const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

class SnakePart {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

let gameLoopTimeout;
let speed, tileCount, tileSize;
let headX, headY, snakeParts, tailLength;
let appleX, appleY;
let inputsXVelocity, inputsYVelocity, xVelocity, yVelocity;
let score;
let gulpSound;

function initGame() {
  speed = 7;
  tileCount = 20;
  tileSize = canvas.width / tileCount - 2;

  headX = 10;
  headY = 10;
  snakeParts = [];
  tailLength = 2;

  appleX = 5;
  appleY = 5;

  inputsXVelocity = 0;
  inputsYVelocity = 0;
  xVelocity = 0;
  yVelocity = 0;

  score = 0;

  try {
    gulpSound = new Audio("gulp.mp3");
  } catch (e) {
    gulpSound = { play: () => {} };
  }

  restartBtn.style.display = "none";

  if (gameLoopTimeout) clearTimeout(gameLoopTimeout);

  drawGame();
}

// game loop
function drawGame() {
  xVelocity = inputsXVelocity;
  yVelocity = inputsYVelocity;

  changeSnakePosition();
  let result = isGameOver();
  if (result) {
    restartBtn.style.display = "block";
    return;
  }

  clearScreen();
  checkAppleCollision();
  drawApple();
  drawSnake();
  drawScore();

  speed = 7 + Math.floor(score / 3);

  gameLoopTimeout = setTimeout(drawGame, 1000 / speed);
}

function isGameOver() {
  let gameOver = false;

  if (yVelocity === 0 && xVelocity === 0) return false;

  if (headX < 0 || headX === tileCount || headY < 0 || headY === tileCount) {
    gameOver = true;
  }

  for (let part of snakeParts) {
    if (part.x === headX && part.y === headY) {
      gameOver = true;
      break;
    }
  }

  if (gameOver) {
    ctx.fillStyle = "white";
    ctx.font = "50px Verdana";
    let gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop("0", "magenta");
    gradient.addColorStop("0.5", "blue");
    gradient.addColorStop("1.0", "red");
    ctx.fillStyle = gradient;
    ctx.fillText("Game Over!", canvas.width / 6.5, canvas.height / 2);
  }

  return gameOver;
}

function drawScore() {
  ctx.fillStyle = "white";
  ctx.font = "20px Verdana";
  ctx.fillText("Score: " + score, canvas.width - 100, 20);
}

function clearScreen() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // حدود ملونة
  ctx.strokeStyle = "lime";
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
  ctx.fillStyle = "green";
  for (let part of snakeParts) {
    ctx.fillRect(part.x * tileCount, part.y * tileCount, tileSize, tileSize);
  }

  snakeParts.push(new SnakePart(headX, headY));
  while (snakeParts.length > tailLength) {
    snakeParts.shift();
  }

  ctx.fillStyle = "orange";
  ctx.fillRect(headX * tileCount, headY * tileCount, tileSize, tileSize);
}

function changeSnakePosition() {
  headX += xVelocity;
  headY += yVelocity;
}

function drawApple() {
  ctx.fillStyle = "red";
  ctx.fillRect(appleX * tileCount, appleY * tileCount, tileSize, tileSize);
}

function checkAppleCollision() {
  if (appleX === headX && appleY === headY) {
    appleX = Math.floor(Math.random() * tileCount);
    appleY = Math.floor(Math.random() * tileCount);
    tailLength++;
    score++;
    gulpSound.play();
  }
}

// =====================
// التحكم بالكيبورد
// =====================
document.body.addEventListener("keydown", keyDown);

function keyDown(event) {
  if (event.keyCode == 38 || event.keyCode == 87) {
    if (inputsYVelocity == 1) return;
    inputsYVelocity = -1; inputsXVelocity = 0;
  }
  if (event.keyCode == 40 || event.keyCode == 83) {
    if (inputsYVelocity == -1) return;
    inputsYVelocity = 1; inputsXVelocity = 0;
  }
  if (event.keyCode == 37 || event.keyCode == 65) {
    if (inputsXVelocity == 1) return;
    inputsYVelocity = 0; inputsXVelocity = -1;
  }
  if (event.keyCode == 39 || event.keyCode == 68) {
    if (inputsXVelocity == -1) return;
    inputsYVelocity = 0; inputsXVelocity = 1;
  }
}

// =====================
// التحكم عبر MicroBlocks WiFi
// =====================
async function getDirection() {
  try {
    const res = await fetch("http://192.168.4.1:8080"); // IP البورد
    const dir = await res.text();

    if (dir === "up" && yVelocity !== 1) {
      inputsXVelocity = 0; inputsYVelocity = -1;
    }
    if (dir === "down" && yVelocity !== -1) {
      inputsXVelocity = 0; inputsYVelocity = 1;
    }
    if (dir === "left" && xVelocity !== 1) {
      inputsXVelocity = -1; inputsYVelocity = 0;
    }
    if (dir === "right" && xVelocity !== -1) {
      inputsXVelocity = 1; inputsYVelocity = 0;
    }
  } catch (e) {
    console.log("No response from board");
  }
}

// يسحب الاتجاه كل 0.3 ثانية
setInterval(getDirection, 300);

// زر إعادة التشغيل
restartBtn.addEventListener("click", initGame);

// بدء اللعبة
initGame();
