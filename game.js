const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const maxGridColumn = 48;
const maxGridRow = 30;

const size = canvas.width / 48;

let isGameOver = false;
let isRewind = false;

const snakeBody = [
  {
    col: 24,
    row: 15,
  },
  {
    col: 23,
    row: 15,
  },
  {
    col: 22,
    row: 15,
  },
  {
    col: 21,
    row: 15,
  },
  {
    col: 20,
    row: 15,
  },
  {
    col: 19,
    row: 15,
  },
];

let requestFrameId = null;
const textScore = document.getElementById("textScore");
let score = 6;

textScore.textContent = `Score: ${score}`;
const textTime = document.getElementById("textTime");

textTime.textContent = score;
let velocityX = 1;
let velocityY = 0;

const movement = () => {
  window.addEventListener("keydown", (e) => {
    if (e.key === "d" || e.key === "ArrowRight") {
      if (velocityX === -1) {
        return;
      }
      velocityX = 1;
      velocityY = 0;
    }

    if (e.key === "a" || e.key === "ArrowLeft") {
      if (velocityX === 1) {
        return;
      }
      velocityX = -1;
      velocityY = 0;
    }
    if (e.key === "w" || e.key === "ArrowUp") {
      if (velocityY === 1) {
        return;
      }
      velocityX = 0;
      velocityY = -1;
    }

    if (e.key === "s" || e.key === "ArrowDown") {
      if (velocityY === -1) {
        return;
      }
      velocityX = 0;
      velocityY = 1;
    }
  });
};

const foods = [];
const MIN_FOOD = 3;
const FOOD_LIFESPAN_MS = 5000;
const FOOD_SPAWN_INTERVAL_MS = 3000;

const getRandomPosition = () => {
  let col,
    row,
    valid = false;

  while (!valid) {
    col = Math.floor(Math.random() * maxGridColumn);
    row = Math.floor(Math.random() * maxGridRow);

    const isSnake = snakeBody.some(
      (snake) => snake.col === col && snake.row === row
    );
    const isFood = foods.some((food) => food.col === col && food.row === row);

    if (!isSnake && !isFood) valid = true;
  }

  return { col: col, row: row };
};

const spawnNewFood = () => {
  const { col, row } = getRandomPosition();

  foods.push({ col: col, row: row, spawnTime: Date.now() });
};

let lastSpawnFoodTime = Date.now();

const controlPellets = () => {
  while (foods.length < MIN_FOOD) spawnNewFood();

  setInterval(() => {
    const now = Date.now();

    for (let i = foods.length - 1; i >= 0; i--) {
      if (now - foods[i].spawnTime >= FOOD_LIFESPAN_MS) {
        foods.splice(i, 1);
      }
    }

    while (foods.length < MIN_FOOD) spawnNewFood();

    if (now - lastSpawnFoodTime >= FOOD_SPAWN_INTERVAL_MS) {
      spawnNewFood();
      lastSpawnFoodTime = now;
    }
  }, 1000);
};

const drawFood = () => {
  for (let i = 0; i < foods.length; i++) {
    ctx.fillStyle = "yellow";
    ctx.fillRect(foods[i].col * size, foods[i].row * size, size, size);
  }
};

const drawSnake = () => {
  for (let i = 0; i < snakeBody.length; i++) {
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.strokeRect(
      snakeBody[i].col * size,
      snakeBody[i].row * size,
      size,
      size
    );
    ctx.fillStyle = "rgb(113, 75, 30)";
    ctx.fillRect(snakeBody[i].col * size, snakeBody[i].row * size, size, size);
  }
};

let lastMoveTime = Date.now();
const moveTimeGrid = 250;

const history = [];

let lastSaveHistory = Date.now();
const intervalSaveHistory = 1000;

const saveHistory = () => {
  const currentTime = Date.now();

  if (currentTime - lastSaveHistory >= intervalSaveHistory) {
    const snakeHistory = snakeBody.map((segment) => ({ ...segment }));
    const foodsHistory = foods.map((food) => ({ ...food }));

    history.unshift({
      snake: snakeHistory,
      foods: foodsHistory,
      score: score,
      timer: secondsPassed,
    });

    if (history.length > 5) {
      history.pop();
    }

    lastSaveHistory = currentTime;
  }
};

let isPaused = false;

const pauseGame = () => {
  if (requestFrameId) {
    cancelAnimationFrame(requestFrameId);
    requestFrameId = null;
    isPaused = true;
  }
};

const resumeGame = () => {
  if (!requestFrameId && !isRewind) {
    isPaused = false;
    requestFrameId = requestAnimationFrame(gameLoop);
  }
};

const sliderRewind = document.getElementById("sliderRewind");

const textRewindValue = document.getElementById("textRewindValue");
const containerSlider = document.getElementById("container-slider");

sliderRewind.addEventListener("input", (e) => {
  textRewindValue.textContent = `Rewind ${sliderRewind.value} second`;
  drawRewind();
});

const buttonRewind = document.getElementById("button-rewind");
const buttonStartRewind = document.getElementById("start-rewind");
const buttonCancelRewind = document.getElementById("cancel-rewind");
const containerStartRewind = document.getElementById("containerStartRewind");

buttonCancelRewind.addEventListener("click", (e) => {
  isRewind = false;
  containerStartRewind.classList.add("hidden");
  containerSlider.classList.add("hidden");
  buttonRewind.classList.remove("hidden");
  resumeGame();
});

buttonStartRewind.addEventListener("click", (e) => {
  isRewind = false;
  containerStartRewind.classList.add("hidden");
  containerSlider.classList.add("hidden");
  buttonRewind.classList.remove("hidden");

  const historyIndex = sliderRewind.value - 1;

  const stateRewind = history[historyIndex];

  const foodsRewind = stateRewind.foods;
  const snakeRewind = stateRewind.snake;
  const scoreRewind = stateRewind.score;
  const timerRewind = stateRewind.timer;

  foods.splice(0, foods.length, ...foodsRewind);
  snakeBody.splice(0, snakeBody.length, ...snakeRewind);
  secondsPassed = timerRewind;

  score = scoreRewind;
  resumeGame();
});

buttonRewind.addEventListener("click", () => {
  containerSlider.classList.remove("hidden");
  containerStartRewind.classList.remove("hidden");
  buttonRewind.classList.add("hidden");
  sliderRewind.min = 1;
  sliderRewind.max = history.length;

  isRewind = true;
  pauseGame();

  if (history.length > 0) {
    sliderRewind.value = history.length;
    textRewindValue.textContent = `Rewind ${sliderRewind.value} second`;
    drawRewind();
  }
});

const drawRewind = () => {
  if (history.length === 0) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  const historyIndex = sliderRewind.value - 1;

  const stateRewind = history[historyIndex];

  const foodsRewind = stateRewind.foods;
  const snakeRewind = stateRewind.snake;
  const scoreRewind = stateRewind.score;
  const timerRewind = stateRewind.timer;

  for (let i = 0; i < foodsRewind.length; i++) {
    ctx.fillStyle = "yellow";
    ctx.fillRect(
      foodsRewind[i].col * size,
      foodsRewind[i].row * size,
      size,
      size
    );
  }

  for (let i = 0; i < snakeRewind.length; i++) {
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.strokeRect(
      snakeRewind[i].col * size,
      snakeRewind[i].row * size,
      size,
      size
    );
    ctx.fillStyle = "gray";
    ctx.fillRect(
      snakeRewind[i].col * size,
      snakeRewind[i].row * size,
      size,
      size
    );
  }

  textScore.textContent = `Score: ${scoreRewind}`;
  textTime.textContent = `${formatTime(timerRewind)}`;
};

let secondsPassed = 0;

function formatTime(sec) {
  let hrs = Math.floor(sec / 3600);
  let mins = Math.floor((sec % 3600) / 60);
  let secs = sec % 60;

  return (
    String(hrs).padStart(2, "0") +
    ":" +
    String(mins).padStart(2, "0") +
    ":" +
    String(secs).padStart(2, "0")
  );
}

setInterval(() => {
  if (!isGameOver && !isPaused && !isRewind) {
    secondsPassed++;
    textTime.textContent = `${formatTime(secondsPassed)}`;
  }
}, 1000);

const update = () => {
  const currentTime = Date.now();
  if (currentTime - lastMoveTime >= moveTimeGrid) {
    lastMoveTime = currentTime;

    const oldHeadCol = snakeBody[0].col;
    const oldHeadRow = snakeBody[0].row;

    const newHead = {
      col: oldHeadCol + velocityX,
      row: oldHeadRow + velocityY,
    };

    if (newHead.col < 0) newHead.col = maxGridColumn - 1;
    if (newHead.col >= maxGridColumn) newHead.col = 0;
    if (newHead.row < 0) newHead.row = maxGridRow - 1;
    if (newHead.row >= maxGridRow) newHead.row = 0;

    snakeBody.unshift(newHead);

    for (let i = 2; i < snakeBody.length; i++) {
      if (
        snakeBody[i].col === newHead.col &&
        snakeBody[i].row === newHead.row
      ) {
        cancelAnimationFrame(requestFrameId);
        requestFrameId = null;
        isGameOver = true;
        return;
      }
    }

    let foodEaten = false;

    for (let i = 0; i < foods.length; i++) {
      if (newHead.col === foods[i].col && newHead.row === foods[i].row) {
        foods.splice(i, 1);
        score++;
        const heightScore = localStorage.getItem("heightScore") || 6;
        if (score > heightScore) {
          localStorage.setItem("heightScore", score);
        }
        textScore.textContent = `Score: ${score}`;

        foodEaten = true;
      }
    }
    if (!foodEaten) {
      snakeBody.pop();
    }
  }

  saveHistory();
};

const drawGrid = () => {
  for (let indexY = 0; indexY < maxGridRow; indexY++) {
    for (let indexX = 0; indexX < maxGridColumn; indexX++) {
      if ((indexX + indexY) % 2 === 0) {
        ctx.fillStyle = "rgb(5, 5, 35)";
      } else {
        ctx.fillStyle = "rgb(10, 90, 143)";
      }

      ctx.fillRect(indexX * size, indexY * size, size, size);
    }
  }
};

const gameOver = document.getElementById("gameOver");
const scoreGameOver = document.getElementById("scoreGameOver");
const heightScoreGameOver = document.getElementById("heightScoreGameOver");

const drawGameOver = () => {
  secondsPassed = 0
  gameOver.classList.remove("hidden");
  scoreGameOver.textContent = `${score}`;
  buttonRewind.classList.add("hidden");
  heightScoreGameOver.textContent = localStorage.getItem("heightScore") || 6;
};

const buttonResume = document.getElementById("buttonResume");

buttonResume.addEventListener("click", () => {
  buttonRewind.classList.remove("hidden");
  isGameOver = false;
  isRewind = false;
  gameOver.classList.add("hidden");

  const snakeBodyNew = [
    { col: 24, row: 15 },
    { col: 23, row: 15 },
    { col: 22, row: 15 },
    { col: 21, row: 15 },
    { col: 20, row: 15 },
    { col: 19, row: 15 },
  ];
  snakeBody.splice(0, snakeBody.length, ...snakeBodyNew);

  velocityX = 1;
  velocityY = 0;
  foods.splice(0, foods.length);
  for (let i = 0; i < MIN_FOOD; i++) {
    spawnNewFood();
  }
  lastSpawnFoodTime = Date.now();
  score = snakeBodyNew.length;
  textScore.textContent = `Score: ${score}`;
  history.splice(0, history.length);

  gameLoop();
});
const gameLoop = () => {
  drawGrid();

  if (isRewind) {
    drawRewind();
  } else if (!isGameOver) {
    update();
    drawSnake();
    drawFood();
    requestFrameId = requestAnimationFrame(gameLoop);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawGameOver();
  }
};

movement();
controlPellets();
