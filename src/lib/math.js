//ca va contenir les fonctions utiles pour faires les trucs et calculs


//ca va me retourner un entier aleatoire entre le min et le max
//(min et max inclus)
export function randomInt(min, max) {
  if (min > max) {
    throw new RangeError('min must be <= max');
  }

  return Math.floor(Math.random() * (max - min + 1)) + min;
}


//pour que les trucs negatifs soient pris en compte et mis en positif
export function moduloEuclidian(op1, op2) {
  return ((op1 % op2) + op2) % op2;
}