
export type Color = 'W' | 'Y' | 'R' | 'O' | 'B' | 'G';

export type Cubie = Color;

export type FaceState = [
  [Cubie, Cubie, Cubie],
  [Cubie, Cubie, Cubie],
  [Cubie, Cubie, Cubie]
];

export interface CubeState {
  U: FaceState;
  D: FaceState;
  L: FaceState;
  R: FaceState;
  F: FaceState;
  B: FaceState;
}

export type Move = 
  'U' | "U'" | 'U2' |
  'D' | "D'" | 'D2' |
  'L' | "L'" | 'L2' |
  'R' | "R'" | 'R2' |
  'F' | "F'" | 'F2' |
  'B' | "B'" | 'B2';
