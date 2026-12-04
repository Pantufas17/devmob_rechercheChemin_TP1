//ca va etre pour dessiner la grille avec les cellules

export default class AutomatonRenderer2D {
  constructor({
    automaton,
    ctx,
    cellSize = 10,
    colorAlive = "#e6e6e6",
    colorDead = "#20242b",
  }) {
    //references aux donnes a dessiner et au contexte du canvas
    this.automaton = automaton;
    this.ctx = ctx;

    //parametres visuels de la grilles
    this.cellSize = cellSize;
    this.colorAlive = colorAlive;
    this.colorDead = colorDead;
  }

  //fonction pour dessiner du coup chaque cellule de la grille
  //en fonction de son etat (si elle est vivante ou morte)
  //etant du coup vivante en blanc et morte en noir
  draw() {
    const matrix = this.automaton.getMatrix2D();

    matrix.forEach((row, col) => {
      const x = col * this.cellSize;
      const y = row * this.cellSize;
      const color = this.automaton.isAlive(row, col)
        ? this.colorAlive
        : this.colorDead;

      this.ctx.fillStyle = color;

      //une petite parge pour bien separer les cellules
      //et pour que on voit bien la grille et ca donne cette effet de grille
      this.ctx.fillRect(x + 1, y + 1, this.cellSize - 1, this.cellSize - 1);
    });
  }

  drawFlowMap(flowMap) {
    this.ctx.save();
    this.ctx.strokeStyle = "#ff4fd8";
    this.ctx.shadowColor = this.ctx.strokeStyle;
    this.ctx.shadowBlur = this.cellSize * 0.18;
    this.ctx.lineWidth = Math.max(1, this.cellSize * 0.1);
    this.ctx.lineCap = "round";

    for (let row = 0; row < this.automaton.rows; row++) {
      for (let col = 0; col < this.automaton.cols; col++) {
        const nextCell = flowMap[row][col];

        // false signifie qu'il n'y a pas de prochaine cellule à dessiner.
        if (nextCell === false) continue;

        const directionRow = nextCell.row - row;
        const directionCol = nextCell.col - col;
        const directionLength = Math.hypot(directionRow, directionCol);
        const unitX = directionCol / directionLength;
        const unitY = directionRow / directionLength;

        const centerX = col * this.cellSize + this.cellSize / 2;
        const centerY = row * this.cellSize + this.cellSize / 2;
        const tipX = centerX + unitX * this.cellSize * 0.35;
        const tipY = centerY + unitY * this.cellSize * 0.35;
        const baseX = tipX - unitX * this.cellSize * 0.18;
        const baseY = tipY - unitY * this.cellSize * 0.18;
        const perpendicularX = -unitY;
        const perpendicularY = unitX;
        const headWidth = this.cellSize * 0.13;

        this.ctx.beginPath();
        this.ctx.moveTo(
          centerX - unitX * this.cellSize * 0.1,
          centerY - unitY * this.cellSize * 0.1,
        );
        this.ctx.lineTo(tipX, tipY);
        this.ctx.moveTo(
          baseX + perpendicularX * headWidth,
          baseY + perpendicularY * headWidth,
        );
        this.ctx.lineTo(tipX, tipY);
        this.ctx.lineTo(
          baseX - perpendicularX * headWidth,
          baseY - perpendicularY * headWidth,
        );
        this.ctx.stroke();
      }
    }

    this.ctx.restore();
  }

  //pour redessiner la grille
  //efface du coup le canvas en reinitialisant sa largeur et sa hauteur
  //et redessine la grille avec les cellules
  redraw() {
    this.ctx.canvas.width = this.ctx.canvas.clientWidth;
    this.ctx.canvas.height = this.ctx.canvas.clientHeight;
    this.draw();
  }
}
