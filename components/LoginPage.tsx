import React, { useState } from 'react';
import Cube from './Cube';
import { SOLVED_CUBE_STATE } from '../constants';

interface LoginPageProps {
  onLogin: (username: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center justify-center p-4 font-mono">
      <style>{`
        @keyframes rotate-cube {
          from { transform: rotateX(-30deg) rotateY(45deg); }
          to { transform: rotateX(-30deg) rotateY(405deg); }
        }
        .rotating-cube > div > div {
          animation: rotate-cube 20s linear infinite;
        }
      `}</style>
      <div className="w-full max-w-md mx-auto bg-gray-800 bg-opacity-50 shadow-2xl rounded-lg border border-gray-700 p-8 text-center">
        <h1 className="text-3xl font-bold text-cyan-400 mb-4">CUBEMASTER PRO</h1>
        <p className="text-gray-400 mb-8">Enter your name to begin.</p>
        
        <div className="rotating-cube h-48 w-48 mx-auto mb-8 flex items-center justify-center">
             <Cube state={SOLVED_CUBE_STATE} className="w-48 h-48 [--cube-size:12rem]" />
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your name"
            className="w-full bg-gray-900 text-white p-3 rounded border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all duration-200"
            aria-label="Username"
            required
          />
          <button
            type="submit"
            className="w-full mt-4 bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed"
            disabled={!username.trim()}
          >
            Start Solving
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
