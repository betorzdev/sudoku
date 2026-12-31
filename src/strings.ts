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
  finishedDigit: (digit: number) => `El ${digit} ya está`,
  hinted: (digit: number) => `Aquí va un ${digit}`,
  wrongLeft: (count: number) => (count === 1 ? 'Hay un número mal' : `Hay ${count} números mal`),

  cell: (row: number, column: number) => `Fila ${row}, columna ${column}`,
  cellEmpty: 'vacía',
  cellFixed: 'fijo',
  cellWrong: 'no va aquí',
  key: (digit: number) => `Poner un ${digit}`,
  keyFinished: (digit: number) => `Poner un ${digit}, ya están todos`,

  askLevel: '¿Cómo lo quieres?',
  levels: { easy: 'Fácil', medium: 'Medio', hard: 'Difícil', expert: 'Muy difícil' },
  preparing: 'Preparando…',
  keepGame: 'Seguir con este',
  keepGameLabel: 'Seguir con este sudoku',
  notNow: 'Ahora no',
} as const;
