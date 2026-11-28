//ca va etre pour dessiner la grille avec les cellules

export default class AutomatonRenderer2D {
  constructor({
    automaton,
    ctx,
    cellSize = 10,
    colorAlive = '#e6e6e6',
    colorDead = '#20242b',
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
      this.ctx.fillRect(
        x + 1,
        y + 1,
        this.cellSize - 1,
        this.cellSize - 1,
      );
    });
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