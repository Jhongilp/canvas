import './style.css'
import { setupCanvas } from './canvas.ts'
import { connectWebsocket } from "./websocket/connection.ts"

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <canvas id="canvas"></canvas>
`

const ws = connectWebsocket()
setupCanvas(ws)
