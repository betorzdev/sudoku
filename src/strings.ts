// Every string the player sees or hears.
export const strings = {
  appName: 'Ferdoku',
  newGame: 'Nuevo',
  newGameLabel: 'Nuevo sudoku',
  erase: 'Borrar',
  undo: 'Deshacer',
  hint: 'Pista',
  hintLabel: 'Pista, rellena una casilla',
  anotherGame: 'Otro sudoku',
  praise: '¡Muy bien,\nFermina!',
  praiseSpoken: '¡Muy bien, Fermina! Sudoku terminado.',

  pickCell: 'Toca una casilla',
  fixedDigit: 'Este número es fijo',
  wrongDigit: (digit: number) => `El ${digit} no va aquí`,
  hinted: (digit: number) => `Aquí va un ${digit}`,
  wrongLeft: (count: number) => (count === 1 ? 'Hay un número mal' : `Hay ${count} números mal`),

  cell: (row: number, column: number) => `Fila ${row}, columna ${column}`,
  cellEmpty: 'vacía',
  cellFixed: 'fijo',
  cellWrong: 'no va aquí',
  key: (digit: number) => `Poner un ${digit}`,

  replaceTitle: '¿Empezar otro sudoku?',
  replaceBody: 'El que tienes a medias se borrará.',
  replaceNo: 'Seguir con este',
  replaceYes: 'Empezar otro',
} as const;
