//ca vai stocker les cellules


import { moduloEuclidian } from '../lib/math.js';


//ca va etre pour stocker les cellules et les manipuler
//avec ce stocke de valeurs en row et col
export default class Matrix2D {
  constructor(rows, cols) {
    //dimensions de la matrice
    this.rows = rows;
    this.cols = cols;
    this.matrix = [];

    //pour creer chaque ligne et initialiser les valeurs a 0 (cellule morte)
    for (let row = 0; row < rows; row++) {
      const currentRow = [];

      for (let col = 0; col < cols; col++) {
        currentRow.push(0);
      }

      this.matrix.push(currentRow);
    }
  }

  //lit donc la valeur dune cellule a la position ropw et col
  get(row, col) {
    return this.matrix[row][col];
  }

  //change la valuer dune cellule a la position de row et col
  set(row, col, value) {
    this.matrix[row][col] = value;
  }

  //pour bine verifier quune cellule appartinet a la grille
  isValidIndex(row, col) {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  //retourne les voisins qui restent dans la grille (sans inclure la cellule elle meme)
  getNeighborhoodIndexes(row, col) {
    const indexes = [];

    for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
      for (let colOffset = -1; colOffset <= 1; colOffset++) {
        if (rowOffset === 0 && colOffset === 0) continue;

        const neighborRow = row + rowOffset;
        const neighborCol = col + colOffset;

        if (this.isValidIndex(neighborRow, neighborCol)) {
          indexes.push([neighborRow, neighborCol]);
        }
      }
    }

    return indexes;
  }

  //retourne les voisins en faisant reboucler les bords
  //un peu a l idee de pacman et premier tp, genre on sort a droite et on rentre a gauche, pareil pour le haut et le bas
  getNeighborhoodFlatTorusIndexes(row, col) {
    const indexes = [];

    for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
      for (let colOffset = -1; colOffset <= 1; colOffset++) {
        if (rowOffset === 0 && colOffset === 0) continue;

        indexes.push([
          moduloEuclidian(row + rowOffset, this.rows),
          moduloEuclidian(col + colOffset, this.cols),
        ]);
      }
    }

    return indexes;
  }

  //parcours du coup toutes les cellules de la matrice et applique la fonction callback sur chaque cellule
  forEach(callback) {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        callback(row, col, this.get(row, col));
      }
    }
  }
}