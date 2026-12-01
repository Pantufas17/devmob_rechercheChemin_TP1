import "./style.css";
import AutomatonWithPathfinding from "./class/AutomatonWithPathfinding.js";
import AutomatonRenderer2D from "./class/AutomatonRenderer2D.js";
import Circle from "./class/Circle.js";
import Vector2D from "./class/Vector2D.js";
import Tweens from "./class/Tweens.js";

const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d");
const tweens = new Tweens();

const cellSize = 40;
const circleSpeed = 0.2;
const rows = Math.floor(canvas.clientHeight / cellSize);
const cols = Math.floor(canvas.clientWidth / cellSize);
const startCell = { row: 0, col: 0 };
const bottomRightCell = { row: rows - 1, col: cols - 1 };

//les cellules qui sont vivantes du coup sont libres on pourra passer dessus
//et cellules mortes font etre comme des murs et on pourra pas passer dessus
const automaton = new AutomatonWithPathfinding({
  rows,
  cols,
  birth: [6, 7, 8],
  survival: [3, 4, 5, 6, 7, 8],
});

function generateTerrain() {
  automaton.randomize(0.55);

  for (let generation = 0; generation < 8; generation++) {
    automaton.applyRule();
  }
}

let pathBetweenCornersExists = false;

while (!pathBetweenCornersExists) {
  generateTerrain();

  const startIsFree = automaton.isAlive(startCell.row, startCell.col);
  const destinationIsFree = automaton.isAlive(
    bottomRightCell.row,
    bottomRightCell.col,
  );

  if (!startIsFree || !destinationIsFree) continue;

  automaton.flowFieldTo(bottomRightCell.row, bottomRightCell.col);

  const sameCell =
    startCell.row === bottomRightCell.row &&
    startCell.col === bottomRightCell.col;

  pathBetweenCornersExists =
    sameCell || automaton.flowMap[startCell.row][startCell.col] !== false;
}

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

let circleCell = startCell;

const circle = new Circle({
  position: cellToCanvasPosition(startCell),
  radius: cellSize * 0.35,
  color: "#e63946",
  velocity: new Vector2D(),
});

const renderer = new AutomatonRenderer2D({
  automaton,
  ctx,
  cellSize,
  colorAlive: "#e6e6e6",
  colorDead: "#20242b",
});

let destinationCell = bottomRightCell;
let destinationIsReachable = true;
let circleIsMoving = false;
let activeCircleTween = null;

function drawScene() {
  renderer.redraw();
  if (destinationCell !== null && destinationIsReachable) {
    renderer.drawFlowMap(automaton.flowMap);
  }

  if (destinationCell !== null) {
    ctx.fillStyle = destinationIsReachable ? "#2196f3" : "#e63946";
    ctx.fillRect(
      destinationCell.col * cellSize,
      destinationCell.row * cellSize,
      cellSize,
      cellSize,
    );
  }

  circle.draw(ctx);
}

function animateCircleToCell(targetCell, onComplete) {
  const startPosition = circle.position.clone();
  const endPosition = cellToCanvasPosition(targetCell);

  const distance = Math.hypot(
    endPosition.x - startPosition.x,
    endPosition.y - startPosition.y,
  );

  if (distance === 0) {
    circleCell = targetCell;
    onComplete();
    return;
  }

  activeCircleTween = tweens.create({
    from: 0,
    to: 1,
    dur: distance / circleSpeed,
    ease: "linear",
    animate: (progress) => {
      circle.position = startPosition.clone().lerp(endPosition, progress);
    },
    onComplete: () => {
      circleCell = targetCell;
      activeCircleTween = null;
      onComplete();
    },
  });
}

function moveCircleAlongFlow() {
  const nextCell = automaton.flowMap[circleCell.row][circleCell.col];

  if (nextCell === false) {
    const isAtDestination =
      circleCell.row === destinationCell.row &&
      circleCell.col === destinationCell.col;

    if (isAtDestination) {
      animateCircleToCell(destinationCell, () => {
        circleIsMoving = false;
      });
    } else {
      circleIsMoving = false;
    }

    return;
  }

  animateCircleToCell(nextCell, moveCircleAlongFlow);
}

//fonction pour changer etat au clique de cellule vivante en morte
//pour faire cet effet de mur et recalculer le nouveau flot
function handleWallEdit(cell) {
  if (!automaton.isAlive(cell.row, cell.col)) return;

  const circlePositionCell = canvasPositionToCell(circle.position);
  const isCircleCell =
    cell.row === circlePositionCell.row && cell.col === circlePositionCell.col;
  const isDestinationCell =
    cell.row === destinationCell.row && cell.col === destinationCell.col;

  // On protège la cellule du cercle et sa destination.
  if (isCircleCell || isDestinationCell) return;

  const wasCircleMoving = circleIsMoving;

  if (wasCircleMoving) {
    if (activeCircleTween !== null) {
      tweens.delete(activeCircleTween);
      activeCircleTween = null;
    }

    circleCell = circlePositionCell;
    circleIsMoving = false;
  }

  // La cellule était vivante : elle devient un mur.
  automaton.switchState(cell.row, cell.col);

  // Le flot doit être recalculé en tenant compte du nouveau mur.
  automaton.flowFieldTo(destinationCell.row, destinationCell.col);

  const isCircleAtDestination =
    circleCell.row === destinationCell.row &&
    circleCell.col === destinationCell.col;

  destinationIsReachable =
    isCircleAtDestination ||
    automaton.flowMap[circleCell.row][circleCell.col] !== false;

  if (wasCircleMoving && destinationIsReachable) {
    circleIsMoving = true;
    moveCircleAlongFlow();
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
  if (!automaton.isAlive(cell.row, cell.col)) return;

  if (circleIsMoving) {
    if (activeCircleTween !== null) {
      tweens.delete(activeCircleTween);
      activeCircleTween = null;
    }

    //reprend le parcours depuis la cellule sous le cercle à cet instant
    circleCell = canvasPositionToCell(circle.position);
    circleIsMoving = false;
  }

  destinationCell = cell;
  automaton.flowFieldTo(cell.row, cell.col);

  const isCurrentCell =
    cell.row === circleCell.row && cell.col === circleCell.col;

  if (isCurrentCell) {
    destinationIsReachable = true;
    circleIsMoving = true;
    moveCircleAlongFlow();
    return;
  }

  if (automaton.flowMap[circleCell.row][circleCell.col] === false) {
    destinationIsReachable = false;
    return;
  }

  destinationIsReachable = true;
  circleIsMoving = true;
  moveCircleAlongFlow();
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
MainLoop.setUpdate((dt) => tweens.update(dt))
  .setDraw(drawScene)
  .start();
