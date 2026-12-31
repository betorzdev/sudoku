/** The screens the layout tests cover: width, height, top inset and bottom inset. */
export const screens = {
  'small, three-button navigation': [360, 640, 24, 48],
  'small, gestures': [360, 640, 24, 24],
  'common Android': [360, 800, 32, 48],
  'large Android': [412, 915, 32, 24],
  'large iPhone': [430, 932, 59, 34],
  'iPhone SE': [375, 667, 20, 0],
  tablet: [768, 1024, 24, 20],
} as const;
