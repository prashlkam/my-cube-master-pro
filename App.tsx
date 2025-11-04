import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { CubeState, Move } from './types';
import { SOLVED_CUBE_STATE } from './constants';
import Cube from './components/Cube';
import LoginPage from './components/LoginPage';
import { performMove, scrambleCube, serializeCubeState, parseSolution } from './lib/cube-logic';
import { solveCubeWithAI } from './services/geminiService';

// SVGs as React Components
const PlayIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w.org/2000/svg"><path d="M8 5V19L19 12L8 5Z" /></svg>;
const NextIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w.org/2000/svg"><path d="M5 18H7V6H5V18ZM19 12L9 6V18L19 12Z"/></svg>;
const SettingsIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M19.43 12.98C19.47 12.66 19.5 12.34 19.5 12C19.5 11.66 19.47 11.34 19.43 11.02L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.48 5.31 14.87 5.07L14.49 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.51 2.42L9.13 5.07C8.52 5.31 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11.02C4.53 11.34 4.5 11.66 4.5 12C4.5 12.34 4.53 12.66 4.57 12.98L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.04 4.95 18.95L7.44 17.95C7.96 18.34 8.52 18.69 9.13 18.93L9.51 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.49 21.58L14.87 18.93C15.48 18.69 16.04 18.34 16.56 17.95L19.05 18.95C19.27 19.04 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.98ZM12 15.5C10.07 15.5 8.5 13.93 8.5 12C8.5 10.07 10.07 8.5 12 8.5C13.93 8.5 15.5 10.07 15.5 12C15.5 13.93 13.93 15.5 12 15.5Z" /></svg>;
const UndoIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v6h6"/><path d="M21 12A9 9 0 0 0 6.42 6.57L3 10"/></svg>;
const RedoIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 3v6h-6"/><path d="M3 12a9 9 0 0 0 14.58 6.43L21 14"/></svg>;

const App: React.FC = () => {
  const [username, setUsername] = useState<string | null>(null);
  const [history, setHistory] = useState<CubeState[]>([SOLVED_CUBE_STATE]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const cubeState = history[historyIndex];

  const [time, setTime] = useState(0);
  const [moves, setMoves] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [bestMoves, setBestMoves] = useState<number | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  const [solution, setSolution] = useState<Move[]>([]);
  const [currentSolutionStep, setCurrentSolutionStep] = useState(0);
  const [isAISolving, setIsAISolving] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const intervalRef = useRef<number | null>(null);
  const autoPlayIntervalRef = useRef<number | null>(null);
  
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const isSolved = useCallback(() => {
    return serializeCubeState(cubeState) === serializeCubeState(SOLVED_CUBE_STATE);
  }, [cubeState]);

  const applyMove = useCallback((move: Move) => {
    if (!timerActive && !isSolved()) {
      setTimerActive(true);
    }
    const newState = performMove(cubeState, move);
    // When a new move is made, truncate any "redo" history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newState);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setMoves(prev => prev + 1);
  }, [cubeState, history, historyIndex, timerActive, isSolved]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLButtonElement) {
        return;
    }
    if (isAISolving || isAutoPlaying) return;

    let move: Move | null = null;
    const key = event.key;

    // Use lowercase for clockwise, uppercase (Shift + key) for counter-clockwise
    switch (key) {
      case 'u': move = 'U'; break;
      case 'U': move = "U'"; break;
      case 'd': move = 'D'; break;
      case 'D': move = "D'"; break;
      case 'l': move = 'L'; break;
      case 'L': move = "L'"; break;
      case 'r': move = 'R'; break;
      case 'R': move = "R'"; break;
      case 'f': move = 'F'; break;
      case 'F': move = "F'"; break;
      case 'b': move = 'B'; break;
      case 'B': move = "B'"; break;
    }
    
    if (move) {
      event.preventDefault();
      applyMove(move);
    }
  }, [isAISolving, isAutoPlaying, applyMove]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  useEffect(() => {
    if (timerActive) {
      intervalRef.current = window.setInterval(() => {
        setTime((prevTime) => prevTime + 10);
      }, 10);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [timerActive]);

  useEffect(() => {
    if (isSolved() && moves > 0) {
      setTimerActive(false);
      if (bestTime === null || time < bestTime) {
        setBestTime(time);
      }
      if (bestMoves === null || moves < bestMoves) {
        setBestMoves(moves);
      }
    }
  }, [isSolved, moves, time, bestTime, bestMoves]);

  const resetTimerAndMoves = () => {
    setTimerActive(false);
    setTime(0);
    setMoves(0);
  };
  
  const handleScramble = () => {
    const scrambledState = scrambleCube(SOLVED_CUBE_STATE);
    setHistory([scrambledState]);
    setHistoryIndex(0);
    resetTimerAndMoves();
    setTimerActive(true);
    setSolution([]);
    setCurrentSolutionStep(0);
  };

  const handleReset = () => {
    setHistory([SOLVED_CUBE_STATE]);
    setHistoryIndex(0);
    resetTimerAndMoves();
    setSolution([]);
    setCurrentSolutionStep(0);
  };

  const handleSolveWithAI = async () => {
    setIsAISolving(true);
    setSolution([]);
    setCurrentSolutionStep(0);
    setTimerActive(false);
    try {
      const serialized = serializeCubeState(cubeState);
      const solutionString = await solveCubeWithAI(serialized);
      const parsed = parseSolution(solutionString);
      setSolution(parsed);
    } catch (error) {
      console.error(error);
      // You could add a user-facing error message here
    } finally {
      setIsAISolving(false);
    }
  };

  const applyNextSolutionStep = useCallback(() => {
    if (currentSolutionStep < solution.length) {
      const nextMove = solution[currentSolutionStep];
      applyMove(nextMove);
      setCurrentSolutionStep((prev) => prev + 1);
    } else {
        if(autoPlayIntervalRef.current) clearInterval(autoPlayIntervalRef.current);
        setIsAutoPlaying(false);
    }
  }, [currentSolutionStep, solution, applyMove]);
  
  const handleAutoPlay = () => {
     if(isAutoPlaying) {
        if(autoPlayIntervalRef.current) clearInterval(autoPlayIntervalRef.current);
        setIsAutoPlaying(false);
        return;
     }

    setIsAutoPlaying(true);
    autoPlayIntervalRef.current = window.setInterval(() => {
        applyNextSolutionStep();
    }, 500);
  }

  const handleUndo = () => {
    if (canUndo) {
        setHistoryIndex(prev => prev - 1);
        setMoves(prev => prev - 1);
    }
  };

  const handleRedo = () => {
    if (canRedo) {
        setHistoryIndex(prev => prev + 1);
        setMoves(prev => prev + 1);
    }
  };

  useEffect(() => {
      if(currentSolutionStep >= solution.length) {
          if(autoPlayIntervalRef.current) clearInterval(autoPlayIntervalRef.current);
          setIsAutoPlaying(false);
      }
  }, [currentSolutionStep, solution.length]);


  const formatTime = (timeMs: number) => {
    const totalSeconds = Math.floor(timeMs / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    const milliseconds = (timeMs % 1000).toString().padStart(3, '0').slice(0, 2);
    return `${minutes}:${seconds}.${milliseconds}`;
  };

  const handleLogin = (name: string) => {
    if (name.trim()) {
      setUsername(name.trim());
    }
  };

  if (!username) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center justify-center p-4 font-mono">
      <div className="w-full max-w-6xl mx-auto bg-gray-800 bg-opacity-50 shadow-2xl rounded-lg border border-gray-700 p-4 md:p-8">
        <header className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-cyan-400 border-b-2 border-cyan-400/30 pb-2">CUBEMASTER PRO</h1>
          <div className="text-right">
            <span className="text-gray-400 text-sm">Welcome,</span>
            <p className="font-bold text-white">{username}</p>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex items-center justify-center">
            <Cube state={cubeState} />
          </div>

          <div className="flex flex-col space-y-6 text-sm">
            {/* CUBE SIZE */}
            <section>
              <h2 className="text-gray-400 font-bold mb-2">CUBE SIZE</h2>
              <div className="flex items-center justify-between">
                <div className="flex space-x-2">
                  {['2x2', '3x2', '4x2', '5x5'].map((size, i) => (
                    <button key={size} className={`px-4 py-1 rounded ${i === 1 ? 'bg-cyan-500 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                      {size}
                    </button>
                  ))}
                </div>
                <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                    <input type="checkbox" name="toggle" id="toggle" className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"/>
                    <label htmlFor="toggle" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-700 cursor-pointer"></label>
                </div>
              </div>
            </section>
            
            <hr className="border-gray-700"/>

            {/* KEYBOARD CONTROLS */}
            <section>
              <h2 className="text-gray-400 font-bold mb-2">KEYBOARD CONTROLS</h2>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <strong>Clockwise:</strong> Press keys <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">u</kbd>
                  <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">d</kbd>
                  <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">l</kbd>
                  <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">r</kbd>
                  <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">f</kbd>
                  <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">b</kbd>
                </li>
                <li>
                  <strong>Counter-Clockwise:</strong> Hold <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">Shift</kbd> and press a face key.
                </li>
                 <li>
                  <strong>180° Turn:</strong> Press a face key twice (e.g., <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">r</kbd> <kbd className="font-sans bg-gray-700 rounded px-1.5 py-0.5 mx-1">r</kbd> for R2).
                </li>
              </ul>
            </section>
            
            <hr className="border-gray-700"/>

            {/* SOLVER */}
            <section>
              <h2 className="text-gray-400 font-bold mb-2">SOLVER</h2>
              <div className="flex items-center space-x-2 mb-2">
                <button 
                  onClick={handleSolveWithAI}
                  disabled={isAISolving}
                  className="flex-grow bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition-colors duration-200">
                  {isAISolving ? 'ANALYZING...' : 'SOLVE WITH AI'}
                </button>
                <button 
                  onClick={handleAutoPlay}
                  disabled={solution.length === 0 || currentSolutionStep >= solution.length} 
                  className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded text-cyan-400">
                  <PlayIcon />
                </button>
                <button 
                  onClick={applyNextSolutionStep}
                  disabled={solution.length === 0 || isAutoPlaying || currentSolutionStep >= solution.length} 
                  className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded">
                  <NextIcon />
                </button>
              </div>
              <div className="bg-gray-900 p-2 rounded h-10 flex items-center overflow-x-auto">
                <p className="text-gray-400 whitespace-nowrap">
                  {solution.length > 0 ? solution.slice(currentSolutionStep).join(' ') : 'F2 R BE WITH AI...'}
                </p>
              </div>
            </section>

            <hr className="border-gray-700"/>

            {/* STATS */}
            <section>
              <h2 className="text-gray-400 font-bold mb-2">STATS</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <p>TIME: <span className="text-white font-semibold">{formatTime(time)}</span></p>
                <p>Step <span className="text-white font-semibold">{currentSolutionStep} / {solution.length}</span></p>
                <p>MOVES: <span className="text-white font-semibold">{moves}</span></p>
                <p>BEST: <span className="text-white font-semibold">{bestTime !== null ? formatTime(bestTime) : '--:--.--'}</span></p>
              </div>
            </section>
            
            {/* ACTIONS */}
            <section className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-2">
              <button onClick={handleUndo} disabled={!canUndo} className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed font-bold py-2 px-4 rounded flex items-center justify-center space-x-2">
                <UndoIcon />
                <span>UNDO</span>
              </button>
              <button onClick={handleRedo} disabled={!canRedo} className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed font-bold py-2 px-4 rounded flex items-center justify-center space-x-2">
                <RedoIcon />
                <span>REDO</span>
              </button>
              <button onClick={handleScramble} className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded w-full">SCRAMBLE</button>
              <button onClick={handleReset} className="bg-gray-700 hover:bg-gray-600 font-bold py-2 px-4 rounded w-full">RESET</button>
              <button className="bg-gray-700 hover:bg-gray-600 font-bold py-2 px-4 rounded flex items-center justify-center space-x-2 md:col-span-1 col-span-2">
                <SettingsIcon/>
                <span>SETTINGS</span>
              </button>
            </section>
          </div>
        </main>
      </div>
      <style>{`
        .toggle-checkbox:checked { right: 0; border-color: #06b6d4; }
        .toggle-checkbox:checked + .toggle-label { background-color: #06b6d4; }
      `}</style>
    </div>
  );
};

export default App;
