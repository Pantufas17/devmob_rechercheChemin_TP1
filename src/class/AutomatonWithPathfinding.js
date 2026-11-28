import Automaton from "./Automaton.js";

export default class AutomatonWithPathfinding extends Automaton {
  //retourne les voisins qui sont vivants et donc qui sont des cases libres
  //et qui sur lesqueles on peut se deplacer
  getWalkableNeighbors({ row, col }) {
    const neighbors = [];
    const indexes = this.matrix.getNeighborhoodIndexes(row, col);

    for (const [neighborRow, neighborCol] of indexes) {
      //une cellule qui est vivante est accessible et donc on peut se deplacer dessus
      if (!this.isAlive(neighborRow, neighborCol)) continue;

      const isDiagonal = neighborRow !== row && neighborCol !== col;

      //pour le deplacer en diagonale, il faut que les deux cellules
      //adjacentes soient vivantes et donc accessibles pour pouvoir se deplacer en diagonale
      if (isDiagonal) {
        const verticalCellIsFree = this.isAlive(neighborRow, col);
        const horizontalCellIsFree = this.isAlive(row, neighborCol);

        if (!verticalCellIsFree || !horizontalCellIsFree) continue;
      }

      neighbors.push({ row: neighborRow, col: neighborCol });
    }

    return neighbors;
  }

  //pour creer un tableau de rows et cols
  //et initialiser toutes les valeurs a false
  initFlowMap() {
    this.flowMap = [];

    for (let row = 0; row < this.rows; row++) {
      this.flowMap[row] = [];

      for (let col = 0; col < this.cols; col++) {
        this.flowMap[row][col] = false;
      }
    }
  }

  flowFieldTo(row, col) {
    this.initFlowMap();

    const frontier = [];
    frontier.push({ row, col });

    //mets temporairement la cellule de destination comme etant deja visitée
    this.flowMap[row][col] = { row, col };

    while (frontier.length > 0) {
      const cell = frontier.shift();

      this.getWalkableNeighbors(cell).forEach((next) => {
        if (this.flowMap[next.row][next.col] === false) {
          frontier.push(next);

          
          this.flowMap[next.row][next.col] = cell;
        }
      });
    }
    //on est deja sur la destination
    //elle n'a pas de prochaine case a rejoindre.
    this.flowMap[row][col] = false;
  }
}
