
import type { CubeState, Move, FaceState } from '../types';

const deepCopy = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

const rotateFace = (face: FaceState, clockwise: boolean): FaceState => {
  const newFace: FaceState = deepCopy(face);
  if (clockwise) {
    newFace[0][0] = face[2][0];
    newFace[0][1] = face[1][0];
    newFace[0][2] = face[0][0];
    newFace[1][0] = face[2][1];
    newFace[1][2] = face[0][1];
    newFace[2][0] = face[2][2];
    newFace[2][1] = face[1][2];
    newFace[2][2] = face[0][2];
  } else {
    newFace[0][0] = face[0][2];
    newFace[0][1] = face[1][2];
    newFace[0][2] = face[2][2];
    newFace[1][0] = face[0][1];
    newFace[1][2] = face[2][1];
    newFace[2][0] = face[0][0];
    newFace[2][1] = face[1][0];
    newFace[2][2] = face[2][0];
  }
  return newFace;
};

export const performMove = (state: CubeState, move: Move): CubeState => {
  const newState = deepCopy(state);

  switch (move) {
    case 'U': {
      newState.U = rotateFace(state.U, true);
      const temp = newState.F[0];
      newState.F[0] = newState.R[0];
      newState.R[0] = newState.B[0];
      newState.B[0] = newState.L[0];
      newState.L[0] = temp;
      break;
    }
    case "U'": {
      return performMove(performMove(performMove(state, 'U'), 'U'), 'U');
    }
    case 'U2': {
        return performMove(performMove(state, 'U'), 'U');
    }
    case 'D': {
      newState.D = rotateFace(state.D, true);
      const temp = newState.F[2];
      newState.F[2] = newState.L[2];
      newState.L[2] = newState.B[2];
      newState.B[2] = newState.R[2];
      newState.R[2] = temp;
      break;
    }
    case "D'": {
        return performMove(performMove(performMove(state, 'D'), 'D'), 'D');
    }
    case 'D2': {
        return performMove(performMove(state, 'D'), 'D');
    }
    case 'R': {
      newState.R = rotateFace(state.R, true);
      for (let i = 0; i < 3; i++) {
        const temp = newState.F[i][2];
        newState.F[i][2] = newState.D[i][2];
        newState.D[i][2] = newState.B[2 - i][0];
        newState.B[2 - i][0] = newState.U[i][2];
        newState.U[i][2] = temp;
      }
      break;
    }
     case "R'": {
        return performMove(performMove(performMove(state, 'R'), 'R'), 'R');
    }
    case 'R2': {
        return performMove(performMove(state, 'R'), 'R');
    }
    case 'L': {
      newState.L = rotateFace(state.L, true);
       for (let i = 0; i < 3; i++) {
        const temp = newState.F[i][0];
        newState.F[i][0] = newState.U[i][0];
        newState.U[i][0] = newState.B[2-i][2];
        newState.B[2-i][2] = newState.D[i][0];
        newState.D[i][0] = temp;
      }
      break;
    }
    case "L'": {
        return performMove(performMove(performMove(state, 'L'), 'L'), 'L');
    }
    case 'L2': {
        return performMove(performMove(state, 'L'), 'L');
    }
    case 'F': {
      newState.F = rotateFace(state.F, true);
      const temp = deepCopy(newState.U[2]);
      for (let i = 0; i < 3; i++) {
        newState.U[2][i] = newState.L[2 - i][2];
      }
      for (let i = 0; i < 3; i++) {
        newState.L[i][2] = newState.D[0][i];
      }
       for (let i = 0; i < 3; i++) {
        newState.D[0][i] = newState.R[2 - i][0];
      }
      for (let i = 0; i < 3; i++) {
        newState.R[i][0] = temp[i];
      }
      break;
    }
     case "F'": {
        return performMove(performMove(performMove(state, 'F'), 'F'), 'F');
    }
    case 'F2': {
        return performMove(performMove(state, 'F'), 'F');
    }
    case 'B': {
      newState.B = rotateFace(state.B, true);
       const temp = deepCopy(newState.U[0]);
      for (let i = 0; i < 3; i++) {
        newState.U[0][i] = newState.R[i][2];
      }
       for (let i = 0; i < 3; i++) {
        newState.R[i][2] = newState.D[2][2-i];
      }
      for (let i = 0; i < 3; i++) {
        newState.D[2][i] = newState.L[i][0];
      }
      for (let i = 0; i < 3; i++) {
        newState.L[i][0] = temp[2-i];
      }
      break;
    }
    case "B'": {
        return performMove(performMove(performMove(state, 'B'), 'B'), 'B');
    }
    case 'B2': {
        return performMove(performMove(state, 'B'), 'B');
    }
  }

  return newState;
};

export const serializeCubeState = (state: CubeState): string => {
  const order: (keyof CubeState)[] = ['U', 'L', 'F', 'R', 'B', 'D'];
  return order.map(faceKey => state[faceKey].flat().join('')).join('');
}

const ALL_MOVES: Move[] = ["U", "U'", "D", "D'", "L", "L'", "R", "R'", "F", "F'", "B", "B'"];

export const scrambleCube = (state: CubeState): CubeState => {
  let scrambledState = deepCopy(state);
  let lastMove: Move | null = null;
  for (let i = 0; i < 20; i++) {
    let randomMove: Move;
    do {
      randomMove = ALL_MOVES[Math.floor(Math.random() * ALL_MOVES.length)];
    } while (randomMove === lastMove);
    scrambledState = performMove(scrambledState, randomMove);
    lastMove = randomMove;
  }
  return scrambledState;
};

export const parseSolution = (solution: string): Move[] => {
    const moves: Move[] = [];
    const regex = /([UDRLFB])(2|')?/g;
    let match;
    while((match = regex.exec(solution)) !== null) {
        const move = match[1] as 'U'|'D'|'R'|'L'|'F'|'B';
        const modifier = match[2];
        if (modifier === '2') {
            moves.push(`${move}2` as Move);
        } else if (modifier === "'") {
            moves.push(`${move}'` as Move);
        } else {
            moves.push(move);
        }
    }
    return moves;
}
