import Vector2D from "./Vector2D.js";

export default class CirclePathAnimator {
  constructor({ automaton, circle, tweens, startCell, cellSize, speed }) {
    this.automaton = automaton;
    this.circle = circle;
    this.tweens = tweens;
    this.currentCell = { ...startCell };
    this.cellSize = cellSize;
    this.speed = speed;

    this.isMoving = false;
    this.activeTween = null;
  }

  cellToCanvasPosition({ row, col }) {
    return new Vector2D({
      x: col * this.cellSize + this.cellSize / 2,
      y: row * this.cellSize + this.cellSize / 2,
    });
  }

  canvasPositionToCell({ x, y }) {
    return {
      row: Math.floor(y / this.cellSize),
      col: Math.floor(x / this.cellSize),
    };
  }
  animateToCell(targetCell, onComplete) {
    const startPosition = this.circle.position.clone();
    const endPosition = this.cellToCanvasPosition(targetCell);

    const distance = Math.hypot(
      endPosition.x - startPosition.x,
      endPosition.y - startPosition.y,
    );

    if (distance === 0) {
      this.currentCell = targetCell;
      onComplete();
      return;
    }

    this.activeTween = this.tweens.create({
      from: 0,
      to: 1,
      dur: distance / this.speed,
      ease: "linear",
      animate: (progress) => {
        this.circle.position = startPosition
          .clone()
          .lerp(endPosition, progress);
      },
      onComplete: () => {
        this.currentCell = targetCell;
        this.activeTween = null;
        onComplete();
      },
    });
  }

  moveAlongFlow(destinationCell) {
    const nextCell =
      this.automaton.flowMap[this.currentCell.row][this.currentCell.col];

    if (nextCell === false) {
      const isAtDestination =
        this.currentCell.row === destinationCell.row &&
        this.currentCell.col === destinationCell.col;

      if (isAtDestination) {
        this.animateToCell(destinationCell, () => {
          this.isMoving = false;
        });
      } else {
        this.isMoving = false;
      }

      return;
    }

    this.isMoving = true;
    this.animateToCell(nextCell, () => this.moveAlongFlow(destinationCell));
  }

  stop() {
    const wasMoving = this.isMoving;

    if (this.activeTween !== null) {
      this.tweens.delete(this.activeTween);
      this.activeTween = null;
    }

    this.currentCell = this.canvasPositionToCell(this.circle.position);
    this.isMoving = false;

    return wasMoving;
  }
}
