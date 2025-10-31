const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let frames = 0;
const DEGREE = Math.PI / 180;
let state = "start";

//Bird
const bird = {
  x: 50,
  y: 150,
  w: 30,
  h: 30,
  gravity: 0.25,
  jump: 4.6,
  speed: 0,
  rotation: 0,
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.beginPath();
    ctx.fillStyle = "yellow";
    ctx.arc(0, 0, this.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.closePath();
    ctx.restore();
  },
  update() {
    this.speed += this.gravity;
    this.y += this.speed;

    if (this.y + this.h / 2 >= canvas.height) {
      state = "over";
      saveScore(score);
      playSound(gameOverSound);
    }

    this.rotation = this.speed >= this.jump ? 90 * DEGREE : -25 * DEGREE;
  },
  flap() {
    this.speed = -this.jump;
  },
  reset() {
    this.y = 150;
    this.speed = 0;
    this.rotation = 0;
  }
};

//tubos
let pipes = [];
const pipeWidth = 55;
const gap = 120;

function drawPipes() {
  ctx.fillStyle = "green";
  pipes.forEach(pipe => {
    ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
    ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipeWidth, pipe.bottom);
  });
}

function updatePipes() {
  if (frames % 100 === 0) {
    let top = Math.floor(Math.random() * (canvas.height - gap - 100)) + 50;
    let bottom = canvas.height - top - gap;
    pipes.push({ x: canvas.width, top: top, bottom: bottom });
  }

  pipes.forEach((pipe, i) => {
    pipe.x -= 2;

    //Colisión
    if (
      bird.x + bird.w / 2 > pipe.x &&
      bird.x - bird.w / 2 < pipe.x + pipeWidth &&
      (bird.y - bird.h / 2 < pipe.top || bird.y + bird.h / 2 > canvas.height - pipe.bottom)
    ) {
      state = "over";
      saveScore(score);
      playSound(gameOverSound);
    }

    if (pipe.x + pipeWidth < 0) {
      pipes.splice(i, 1);
      score++;
      playSound(pointSound);
    }
  });
}

// Score
let score = 0;

function drawScore() {
  ctx.fillStyle = "#fff";
  ctx.font = "30px 'Poppins', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(score, canvas.width / 2, 50);
}

// Pantalla inicial
function drawStartScreen() {
  ctx.textAlign = "center";
  ctx.fillStyle = "black";
  ctx.font = "28px 'Poppins', sans-serif";
  ctx.fillText("Flappy Bird", canvas.width / 2, 200);

  ctx.font = "20px 'Poppins', sans-serif";
  ctx.fillText("Controles:", canvas.width / 2, 270);
  ctx.fillText("Espacio o Click = Volar", canvas.width / 2, 300);
  ctx.fillText("S = Activar/Desactivar Sonidos", canvas.width / 2, 330);

  ctx.fillStyle = "blue";
  ctx.font = "16px 'Poppins', sans-serif";
  ctx.fillText("Presiona Espacio o Click para empezar", canvas.width / 2, 380);
}

// Guardar puntajes
function saveScore(newScore) {
  let scores = JSON.parse(localStorage.getItem("scores")) || [];
  scores.push(newScore);
  scores.sort((a, b) => b - a);
  scores = scores.slice(0, 5);
  localStorage.setItem("scores", JSON.stringify(scores));
}

//  Tabla de puntuaciones
function drawScoreTable() {
  let scores = JSON.parse(localStorage.getItem("scores")) || [];

  ctx.textAlign = "center";
  ctx.fillStyle = "black";
  ctx.font = "18px 'Poppins', sans-serif";
  ctx.fillText("🏆 Mejores Puntuaciones 🏆", canvas.width / 2, canvas.height / 2 + 100);

  scores.forEach((s, i) => {
    ctx.fillText(`${i + 1}. ${s}`, canvas.width / 2, canvas.height / 2 + 140 + i * 25);
  });
}

// Game Over
function drawGameOver() {
  ctx.textAlign = "center";
  ctx.fillStyle = "red";
  ctx.font = "40px 'Poppins', sans-serif";
  ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 30);

  ctx.fillStyle = "black";
  ctx.font = "20px 'Poppins', sans-serif";
  ctx.fillText("Puntaje: " + score, canvas.width / 2, canvas.height / 2 + 20);

  ctx.fillStyle = "blue";
  ctx.font = "16px 'Poppins', sans-serif";
  ctx.fillText("Presiona Espacio o Click para reiniciar", canvas.width / 2, canvas.height / 2 + 60);

  drawScoreTable();
}

// Reset
function resetGame() {
  score = 0;
  pipes = [];
  bird.reset();
  frames = 0;
  state = "play";
}

const flapSound = new Audio("flap.mp3");
const gameOverSound = new Audio("die.mp3");
const pointSound = new Audio("point.mp3");

flapSound.volume = 0.7;
gameOverSound.volume = 0.8;
pointSound.volume = 0.8;

let soundEnabled = true;

function toggleSound() {
  soundEnabled = !soundEnabled;
}

function playSound(effect) {
  if (!soundEnabled) return;
  effect.currentTime = 0;
  effect.play();
}

// Controles
function handleInput() {
  if (state === "start") {
    resetGame();
  } else if (state === "play") {
    bird.flap();
    playSound(flapSound);
  } else if (state === "over") {
    resetGame();
  }
}

document.addEventListener("keydown", e => {
  if (e.code === "Space") handleInput();
  if (e.code === "KeyS") toggleSound();
});

canvas.addEventListener("click", handleInput);


function drawSoundStatus() {
  ctx.fillStyle = "gray";
  ctx.font = "14px 'Poppins', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(` Sonidos: ${soundEnabled ? "ON" : "OFF"}`, 10, 20);
}

//Loop principal
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state === "start") {
    drawStartScreen();
  } else if (state === "play") {
    bird.update();
    bird.draw();
    updatePipes();
    drawPipes();
    drawScore();
    frames++;
  } else if (state === "over") {
    drawGameOver();
  }

  drawSoundStatus();
  requestAnimationFrame(loop);
}

loop();
