import { setupMultiPlayerSnakeTron } from "./multiPlayerSnakeTron";

export function setupCanvas() {
  const canvas = document.querySelector<HTMLCanvasElement>("#canvas")!;
  setupMultiPlayerSnakeTron(canvas);
}
