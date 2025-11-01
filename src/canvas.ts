import { setupMultiPlayerSnakeTron } from ".";

export function setupCanvas() {
  const canvas = document.querySelector<HTMLCanvasElement>("#canvas")!;
  setupMultiPlayerSnakeTron(canvas);
}
