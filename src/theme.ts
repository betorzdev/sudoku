// Every colour, size and spacing value of the app: look "Olive leaf" (design/decisions.md).
export const theme = {
  color: {
    background: '#fafbf7',
    surface: '#ffffff',
    ink: '#2b3324',
    /** Her digits, the chosen cell and the main button. */
    accent: '#4c6a2c',
    onAccent: '#ffffff',
    /** Row, column and box of the chosen cell. */
    related: '#f3f6ec',
    /** Digits equal to the chosen one, and a key while it is pressed. */
    leaf: '#dfe9cd',
    action: '#ebf0e0',
    /** The digit of a key at rest, straight on the background. */
    atRest: '#5c6a4a',
    /** Cell lines and control borders: 3:1 on every surface above. */
    line: '#7a8864',
    boxLine: '#64764c',
    wrong: '#ad2b23',
    wrongSurface: '#fbe9e5',
    /** The digits in the small picture of her game. */
    pictureGiven: '#4c5a3c',
    pictureOwn: '#9db57e',
  },
  /** Keys are font names as loaded in App.tsx: weight comes from the font, never from fontWeight. */
  font: { bold: 'YsabeauOffice_700Bold', medium: 'YsabeauOffice_500Medium' },
  fontSize: {
    name: { compact: 23, tall: 28 },
    message: { compact: 21, tall: 25 },
    praise: { compact: 28, tall: 34 },
    praiseLine: 1.15,
    button: 17,
    mainButton: 19,
    /** The level choice: its question, the easy level, the other three and the way back. */
    question: { compact: 24, tall: 28 },
    easyLevel: { compact: 34, tall: 40 },
    level: { compact: 23, tall: 26 },
    back: 20,
    /** Digits fill their place, so they follow it instead of the phone's font size. */
    digitPerCell: 0.88,
    /** How far below the middle of its line the font draws a digit. */
    digitDrop: 0.0535,
    keyPerHeight: 0.62,
    keyMax: 44,
    /** How far words follow a larger system font. */
    maxScale: 1.3,
    /** How far a word may shrink to stay in its button. */
    minFit: 0.6,
  },
  size: {
    touch: 48,
    /** The room the app takes in a browser: at most a large phone's. On its side it scrolls, with words that fit. */
    browser: { maxWidth: 430, maxHeight: 932, minHeight: 470 },
    keyMax: 74,
    /** Share of the pad's width that goes to the actions, in keys. */
    actionPerKey: 1.65,
    header: { compact: 50, tall: 76 },
    /** Usable height from which a phone counts as tall. */
    tallFrom: 700,
    newButton: 38,
    mainButton: 56,
    icon: 20,
    iconStroke: 1.9,
    /** The check on the key of a finished digit. Its line is on the 20 units it is drawn in. */
    check: { compact: 18, tall: 22 },
    checkStroke: 2.6,
    /** Below these an action has no room for its icon above, or beside, a larger word. */
    actionInline: 125,
    actionStacked: 52,
    sprig: { compact: 50, tall: 62, finished: 170 },
    /** On the 92 units a sprig is drawn in. */
    sprigStroke: { compact: 1.7, tall: 1.7, finished: 1.1 },
    cellLine: 1,
    boxLine: 2,
    frame: 1.5,
    border: 1,
    wrongBorder: 2,
    questionHeader: { compact: 58, tall: 84 },
    /** Share of the free height for each level, easy first and tallest. */
    levelShares: [0.31, 0.245, 0.23, 0.215],
    easyMark: { compact: 48, tall: 64 },
    levelMark: { compact: 36, tall: 48 },
    levelMarkStroke: 1.5,
    backButton: { compact: 60, tall: 76 },
    picture: { compact: 44, tall: 56 },
    /** On the 56 units the picture is drawn in. */
    pictureFrame: 1.5,
    pictureLine: 1,
    pictureDot: 2.9,
    strike: { width: 0.64, height: 2, angle: '-38deg' },
  },
  space: {
    side: { compact: 12, tall: 16 },
    key: { compact: 8, tall: 10 },
    /** Free height kept around the board and the pad. */
    around: { least: 14, compact: 26, tall: 80 },
    /** Shares of the free height; what is left goes under the pad. */
    aboveBoard: { compact: 0.15, tall: 0.1 },
    abovePad: { compact: 0.52, tall: 0.5 },
    headerGap: 10,
    sprigGap: 6,
    sprigRise: 6,
    icon: 7,
    iconStacked: 1,
    actionSide: 5,
    /** From the middle of the key to the check: aside, by the digit's size, and up to its top. */
    checkAside: 0.32,
    checkRise: { compact: 20, tall: 25 },
    newSide: 14,
    mainSide: 34,
    finished: 18,
    level: { compact: 9, tall: 12 },
    levelSide: { compact: 24, tall: 30 },
    aboveBack: { compact: 12, tall: 22 },
    belowBack: { compact: 8, tall: 18 },
    levelGap: 12,
    picture: 9,
    /** Gap between a cell's edge and its mark. */
    mark: { selected: 1, wrong: 2, same: 3 },
  },
  /** The levels that aren't being started. */
  fadedOpacity: 0.4,
  /** Two opposite corners round and two almost square: the outline of a leaf. */
  leaf: {
    board: [20, 5],
    key: [20, 5],
    newButton: [15, 4],
    mainButton: [26, 6],
    selected: [16, 3],
    same: [14, 3],
  },
} as const;

export const leafCorners = ([round, square]: readonly [number, number]) => ({
  borderTopLeftRadius: round,
  borderTopRightRadius: square,
  borderBottomRightRadius: round,
  borderBottomLeftRadius: square,
});
