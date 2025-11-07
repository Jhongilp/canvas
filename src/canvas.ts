import { setupMultiPlayerSnakeTron } from ".";

export function setupCanvas(websocket: WebSocket | null) {
  const canvas = document.querySelector<HTMLCanvasElement>("#canvas")!;
  setupMultiPlayerSnakeTron(canvas, websocket);
}
