import "./style.css";
import AutomatonRenderer2D from "./class/AutomatonRenderer2D.js";
import Circle from "./class/Circle.js";
import Vector2D from "./class/Vector2D.js";
import Tweens from "./class/Tweens.js";
import createPlayableTerrain from "./createPlayableTerrain.js";
import CirclePathAnimator from "./class/CirclePathAnimator.js";
import SirenEffect from "./class/SirenEffect.js";

const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d");
const sirenEffect = new SirenEffect(ctx);
const tweens = new Tweens();

const cellSize = 40;
const circleSpeed = 0.2;
const rows = Math.floor(canvas.clientHeight / cellSize);
const cols = Math.floor(canvas.clientWidth / cellSize);
const startCell = { row: 0, col: 0 };
const bottomRightCell = { row: rows - 1, col: cols - 1 };

const automaton = createPlayableTerrain({
  rows,
  cols,
  startCell,
  destinationCell: bottomRightCell,
});

function cellToCanvasPosition({ row, col }) {
  return new Vector2D({
    x: col * cellSize + cellSize / 2,
    y: row * cellSize + cellSize / 2,
  });
}

function canvasPositionToCell({ x, y }) {
  return {
    row: Math.floor(y / cellSize),
    col: Math.floor(x / cellSize),
  };
}

const circle = new Circle({
  position: cellToCanvasPosition(startCell),
  radius: cellSize * 0.35,
  color: "#ffae42",
  velocity: new Vector2D(),
});

const circleAnimator = new CirclePathAnimator({
  automaton,
  circle,
  tweens,
  startCell,
  cellSize,
  speed: circleSpeed,
});

const renderer = new AutomatonRenderer2D({
  automaton,
  ctx,
  cellSize,
  colorAlive: "#6550b8",
  colorDead: "#25113f",
});

let destinationCell = bottomRightCell;
let destinationIsReachable = true;

function drawScene() {
  renderer.redraw();
  if (destinationCell !== null && destinationIsReachable) {
    renderer.drawFlowMap(automaton.flowMap);
  }

  if (destinationCell !== null) {
    const destinationColor = destinationIsReachable ? "#ff4fd8" : "#ff426d";

    ctx.save();
    ctx.fillStyle = destinationColor;
    ctx.shadowColor = destinationColor;
    ctx.shadowBlur = cellSize * 0.35;
    ctx.fillRect(
      destinationCell.col * cellSize,
      destinationCell.row * cellSize,
      cellSize,
      cellSize,
    );
    ctx.restore();
  }

  
  circle.draw(ctx);
  sirenEffect.draw();
  
}

function handleWallEdit(cell) {
  if (!automaton.isAlive(cell.row, cell.col)) return;

  const circlePositionCell = canvasPositionToCell(circle.position);
  const isCircleCell =
    cell.row === circlePositionCell.row && cell.col === circlePositionCell.col;
  const isDestinationCell =
    cell.row === destinationCell.row && cell.col === destinationCell.col;

  if (isCircleCell || isDestinationCell) return;

  const wasCircleMoving = circleAnimator.stop();

  automaton.switchState(cell.row, cell.col);
  automaton.flowFieldTo(destinationCell.row, destinationCell.col);

  const isCircleAtDestination =
    circleAnimator.currentCell.row === destinationCell.row &&
    circleAnimator.currentCell.col === destinationCell.col;

  destinationIsReachable =
    isCircleAtDestination ||
    automaton.flowMap[circleAnimator.currentCell.row][
      circleAnimator.currentCell.col
    ] !== false;

  if (wasCircleMoving && destinationIsReachable) {
    circleAnimator.moveAlongFlow(destinationCell);
  }
}

canvas.addEventListener("pointerdown", (event) => {
  const cell = canvasPositionToCell({
    x: event.offsetX,
    y: event.offsetY,
  });

  if (!automaton.matrix.isValidIndex(cell.row, cell.col)) return;

  if (event.ctrlKey && event.button === 0) {
    handleWallEdit(cell);
    return;
  }

  if (circleAnimator.isMoving) return;
  if (!automaton.isAlive(cell.row, cell.col)) return;

  destinationCell = cell;
  automaton.flowFieldTo(cell.row, cell.col);

  const isCurrentCell =
    cell.row === circleAnimator.currentCell.row &&
    cell.col === circleAnimator.currentCell.col;

  if (isCurrentCell) {
    destinationIsReachable = true;
    circleAnimator.moveAlongFlow(destinationCell);
    return;
  }

  if (
    automaton.flowMap[circleAnimator.currentCell.row][
      circleAnimator.currentCell.col
    ] === false
  ) {
    destinationIsReachable = false;
    return;
  }

  destinationIsReachable = true;
  circleAnimator.moveAlongFlow(destinationCell);
});

//personalisation qunad clic R ca refresh le terrain
window.addEventListener("keydown", (event) => {
  if (
    event.repeat ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.key.toLowerCase() !== "r"
  ) {
    return;
  }

  window.location.reload();
});

MainLoop.setSimulationTimestep(1000 / 60);
MainLoop.setUpdate((dt) => {
  tweens.update(dt);
  sirenEffect.update(dt, circleAnimator.isMoving);
})
  .setDraw(drawScene)
  .start();
