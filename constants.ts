
import type { CubeState, Color } from './types';

export const SOLVED_CUBE_STATE: CubeState = {
  U: [['W', 'W', 'W'], ['W', 'W', 'W'], ['W', 'W', 'W']],
  D: [['Y', 'Y', 'Y'], ['Y', 'Y', 'Y'], ['Y', 'Y', 'Y']],
  L: [['O', 'O', 'O'], ['O', 'O', 'O'], ['O', 'O', 'O']],
  R: [['R', 'R', 'R'], ['R', 'R', 'R'], ['R', 'R', 'R']],
  F: [['G', 'G', 'G'], ['G', 'G', 'G'], ['G', 'G', 'G']],
  B: [['B', 'B', 'B'], ['B', 'B', 'B'], ['B', 'B', 'B']],
};

export const COLOR_MAP: Record<Color, string> = {
  W: 'bg-white',
  Y: 'bg-yellow-400',
  R: 'bg-red-500',
  O: 'bg-orange-500',
  B: 'bg-blue-500',
  G: 'bg-green-500',
};
