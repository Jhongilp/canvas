// Multiplayer Snake/Tron (Best for Real-time Collision)

// Concept:
// A classic grid-based game where multiple players control simple "snakes" or "worms" moving in four directions.

// Gameplay: Default Players will start with only three blocks length.
// Gameplay: There will be random power-ups spawning on the grid that increase length.
// Gameplay: Players leave a pixel trail behind them. The goal is to survive and/or crash other players.

interface Point {
  x: number;
  y: number;
}

interface Player {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  trail: Point[];
  alive: boolean;
  score: number;
  name: string;
  length: number;
  maxLength: number;
}

export const setupMultiPlayerSnakeTron = (canvas: HTMLCanvasElement) => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext("2d")!;

  const GRID_SIZE = 5; // Size of each pixel/block
  const SPEED = 8; // Moves per second
  const INITIAL_LENGTH = 3; // Starting trail length
  const POWERUP_SPAWN_INTERVAL = 3000; // Spawn power-up every 3 seconds
  const POWERUP_LENGTH_INCREASE = 5; // How much to increase length per power-up

  let gameRunning = true;
  let lastUpdateTime = 0;
  const updateInterval = 1000 / SPEED;
  let lastPowerUpSpawn = 0;

  // Initialize players
  const players: Player[] = [
    {
      id: 1,
      x: Math.floor(canvas.width / 4 / GRID_SIZE) * GRID_SIZE,
      y: Math.floor(canvas.height / 2 / GRID_SIZE) * GRID_SIZE,
      dx: GRID_SIZE,
      dy: 0,
      color: "#00FFFF", // Cyan
      trail: [],
      alive: true,
      score: 0,
      name: "Player 1 (WASD)",
      length: 0,
      maxLength: INITIAL_LENGTH,
    },
  ];

  // Add initial positions to trails
  players.forEach((player) => {
    player.trail.push({ x: player.x, y: player.y });
  });

  // Keyboard controls
  const keys = new Set<string>();

  window.addEventListener("keydown", (e) => {
    keys.add(e.key.toLowerCase());
    handleInput();
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  function handleInput() {
    if ((keys.has("w") || keys.has("arrowup")) && players[0].dy === 0) {
      players[0].dx = 0;
      players[0].dy = -GRID_SIZE;
    } else if (
      (keys.has("s") || keys.has("arrowdown")) &&
      players[0].dy === 0
    ) {
      players[0].dx = 0;
      players[0].dy = GRID_SIZE;
    } else if (
      (keys.has("a") || keys.has("arrowleft")) &&
      players[0].dx === 0
    ) {
      players[0].dx = -GRID_SIZE;
      players[0].dy = 0;
    } else if (
      (keys.has("d") || keys.has("arrowright")) &&
      players[0].dx === 0
    ) {
      players[0].dx = GRID_SIZE;
      players[0].dy = 0;
    }
  }

  function updateGame() {
    if (!gameRunning) return;

    players.forEach((player) => {
      // Move player
      player.x += player.dx;
      player.y += player.dy;

      // Add current position to trail
      player.trail.push({ x: player.x, y: player.y });
      player.length++;

      // Limit trail to max length
      if (player.length > player.maxLength) {
        player.trail.shift();
        player.length--;
      }
    });
  }

  function draw() {
    // Clear canvas with dark background
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid (optional)
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += GRID_SIZE * 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += GRID_SIZE * 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw trails and players
    players.forEach((player) => {
      ctx.fillStyle = player.color;

      // Draw trail
      player.trail.forEach((point) => {
        ctx.fillRect(point.x, point.y, GRID_SIZE, GRID_SIZE);
      });

      // Draw player head (brighter)
      if (player.alive) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = "yellow";
        ctx.fillRect(player.x, player.y, GRID_SIZE, GRID_SIZE);
        ctx.shadowBlur = 0;
      }
    });
  }

  function gameLoop(timestamp: number) {
    const deltaTime = timestamp - lastUpdateTime;

    if (deltaTime >= updateInterval) {
      updateGame();
      lastUpdateTime = timestamp;
    }

    draw();
    requestAnimationFrame(gameLoop);
  }

  // Start game loop
  requestAnimationFrame(gameLoop);

  // Handle window resize
  window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
};
