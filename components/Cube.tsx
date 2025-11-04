import React from 'react';
import type { CubeState, FaceState, Cubie, Color } from '../types';
import { COLOR_MAP } from '../constants';

interface CubieFaceProps {
  color: Color;
}

const CubieFace: React.FC<CubieFaceProps> = ({ color }) => (
  <div className={`w-full h-full ${COLOR_MAP[color]} border border-black/50`}></div>
);

interface FaceProps {
  faceState: FaceState;
}

const Face: React.FC<FaceProps> = ({ faceState }) => (
  <div className="absolute w-full h-full grid grid-cols-3 grid-rows-3 gap-1 p-1 bg-black">
    {faceState.flat().map((cubie, index) => (
      <CubieFace key={index} color={cubie} />
    ))}
  </div>
);

interface CubeProps {
  state: CubeState;
  className?: string;
}

const Cube: React.FC<CubeProps> = ({ state, className }) => {
  const sizeClasses = className || "w-64 h-64 md:w-80 md:h-80 [--cube-size:16rem] md:[--cube-size:20rem]";

  return (
    <div className={sizeClasses} style={{ perspective: '1000px' }}>
      <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-30deg) rotateY(45deg)' }}>
        <div className="absolute w-full h-full" style={{ transform: 'translateZ(calc(var(--cube-size) / 2))' }}>
          <Face faceState={state.F} />
        </div>
        <div className="absolute w-full h-full" style={{ transform: 'rotateY(90deg) translateZ(calc(var(--cube-size) / 2))' }}>
          <Face faceState={state.R} />
        </div>
        <div className="absolute w-full h-full" style={{ transform: 'rotateX(-90deg) translateZ(calc(var(--cube-size) / 2))' }}>
          <Face faceState={state.U} />
        </div>
        <div className="absolute w-full h-full" style={{ transform: 'rotateY(-90deg) translateZ(calc(var(--cube-size) / 2))' }}>
            <Face faceState={state.L} />
        </div>
        <div className="absolute w-full h-full" style={{ transform: 'rotateX(90deg) translateZ(calc(var(--cube-size) / 2))' }}>
            <Face faceState={state.D} />
        </div>
        <div className="absolute w-full h-full" style={{ transform: 'rotateY(180deg) translateZ(calc(var(--cube-size) / 2))' }}>
            <Face faceState={state.B} />
        </div>
      </div>
    </div>
  );
};

export default Cube;
