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
  id: string;
  x: number;
  y: number;
  color: string;
  trail: Point[];
  alive: boolean;
  score: number;
  name: string;
  length: number;
  maxLength: number;
}

interface PowerUp {
  x: number;
  y: number;
  type: 'length';
  active: boolean;
}

interface GameState {
  players: Player[];
  powerUps?: PowerUp[];
  gameRunning: boolean;
}

export const setupMultiPlayerSnakeTron = (
  canvas: HTMLCanvasElement,
  websocket: WebSocket | null
) => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext("2d")!;

  const GRID_SIZE = 5; // Size of each pixel/block

  let gameState: GameState = {
    players: [],
    powerUps: [],
    gameRunning: false,
  };

  let myPlayerId: string | null = null;
  let currentDirection = "right"; // Track current direction to avoid sending duplicate messages

  // Handle WebSocket messages from server
  if (websocket) {
    
    websocket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        switch (message.type) {
          case "player_id":
            myPlayerId = message.payload.id;
            console.log("My player ID:", myPlayerId);
            break;
          
          case "game_state":
            gameState = message.payload;
            break;
          
          case "game_update":
            // Update specific parts of the game state
            if (message.payload.players) {
              gameState.players = message.payload.players;
            }
            if (message.payload.powerUps !== undefined) {
              gameState.powerUps = message.payload.powerUps;
            }
            if (message.payload.gameRunning !== undefined) {
              gameState.gameRunning = message.payload.gameRunning;
            }
            break;
          
          default:
            console.log("Unknown message type:", message.type);
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };
  }

  // Keyboard controls - send direction to server
  const keys = new Set<string>();

  window.addEventListener("keydown", (e) => {
    keys.add(e.key.toLowerCase());
    handleInput();
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  function handleInput() {
    if (!websocket || websocket.readyState !== WebSocket.OPEN) return;

    let newDirection = currentDirection;

    // Determine new direction based on keys
    if (keys.has("w") || keys.has("arrowup")) {
      newDirection = "up";
    } else if (keys.has("s") || keys.has("arrowdown")) {
      newDirection = "down";
    } else if (keys.has("a") || keys.has("arrowleft")) {
      newDirection = "left";
    } else if (keys.has("d") || keys.has("arrowright")) {
      newDirection = "right";
    }

    // Only send if direction changed
    if (newDirection !== currentDirection) {
      currentDirection = newDirection;
      const message = {
        type: "player_input",
        payload: {
          direction: newDirection,
        },
      };
      websocket.send(JSON.stringify(message));
    }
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

    // Draw power-ups if available
    if (gameState.powerUps) {
      gameState.powerUps.forEach((powerUp) => {
        if (powerUp.active) {
          ctx.fillStyle = "#FFD700"; // Gold color
          ctx.shadowBlur = 15;
          ctx.shadowColor = "#FFD700";
          ctx.fillRect(powerUp.x, powerUp.y, GRID_SIZE, GRID_SIZE);

          // Draw a plus sign inside
          ctx.fillStyle = "#000000";
          const center = GRID_SIZE / 2;
          ctx.fillRect(powerUp.x + center - 0.5, powerUp.y + 1, 1, GRID_SIZE - 2);
          ctx.fillRect(powerUp.x + 1, powerUp.y + center - 0.5, GRID_SIZE - 2, 1);
          ctx.shadowBlur = 0;
        }
      });
    }

    // Draw trails and players
    gameState.players.forEach((player: Player) => {
      ctx.fillStyle = player.color;

      // Draw trail
      player.trail.forEach((point: Point) => {
        ctx.fillRect(point.x, point.y, GRID_SIZE, GRID_SIZE);
      });

      // Draw player head (brighter)
      if (player.alive) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = player.id === myPlayerId ? "yellow" : player.color;
        ctx.fillRect(player.x, player.y, GRID_SIZE, GRID_SIZE);
        ctx.shadowBlur = 0;
      }
    });

    // Draw UI
    ctx.font = "20px monospace";
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";

    gameState.players.forEach((player: Player, index: number) => {
      const y = 30 + index * 30;
      ctx.fillStyle = player.color;
      const status = player.alive ? "ALIVE" : "DEAD";
      const isMe = player.id === myPlayerId ? " (YOU)" : "";
      ctx.fillText(
        `${player.name}${isMe}: Score ${player.score} - Length ${player.maxLength} - ${status}`,
        10,
        y
      );
    });

    // Draw game over message if needed
    if (!gameState.gameRunning && gameState.players.length > 0) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.fillRect(0, canvas.height / 2 - 80, canvas.width, 160);

      ctx.font = "48px monospace";
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);

      const alivePlayers = gameState.players.filter((p) => p.alive);
      if (alivePlayers.length === 1) {
        ctx.font = "32px monospace";
        ctx.fillStyle = alivePlayers[0].color;
        const isMe = alivePlayers[0].id === myPlayerId ? " (YOU WIN!)" : "";
        ctx.fillText(
          `${alivePlayers[0].name}${isMe} WINS!`,
          canvas.width / 2,
          canvas.height / 2 + 20
        );
      } else {
        ctx.font = "32px monospace";
        ctx.fillStyle = "#FFFF00";
        ctx.fillText("TIE!", canvas.width / 2, canvas.height / 2 + 20);
      }

      ctx.font = "24px monospace";
      ctx.fillStyle = "#AAAAAA";
      ctx.fillText(
        "Waiting for server to restart...",
        canvas.width / 2,
        canvas.height / 2 + 60
      );
    }

    // Show connection status
    if (!websocket || websocket.readyState !== WebSocket.OPEN) {
      ctx.fillStyle = "rgba(255, 0, 0, 0.8)";
      ctx.font = "24px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        "Disconnected from server",
        canvas.width / 2,
        canvas.height / 2
      );
    } else if (gameState.players.length === 0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.font = "24px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        "Connected. Waiting for players...",
        canvas.width / 2,
        canvas.height / 2
      );
    }

    ctx.textAlign = "left";
  }

  function gameLoop() {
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
