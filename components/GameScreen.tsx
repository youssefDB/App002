import React from 'react';
import { Scene, Choice } from '../types';

interface GameScreenProps {
  scene: Scene;
  onChoice: (action: string) => void;
  onReset: () => void;
  loading: boolean;
}

const GameScreen: React.FC<GameScreenProps> = ({ scene, onChoice, onReset, loading }) => {
  return (
    <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden max-w-2xl w-full mx-4 transition-all duration-500 ease-in-out">
      <div className="relative w-full h-64 bg-gray-700">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-teal-500 border-dashed rounded-full animate-spin"></div>
          </div>
        )}
        <img
          key={scene.image} // Use image content as key to force re-render
          src={scene.image}
          alt="Scene"
          className={`w-full h-full object-cover transition-opacity duration-500 ${loading ? 'opacity-25' : 'opacity-100'}`}
        />
      </div>
      <div className="p-6 md:p-8">
        <div className="min-h-[120px] mb-6">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-4 bg-gray-600 rounded w-full"></div>
              <div className="h-4 bg-gray-600 rounded w-5/6"></div>
              <div className="h-4 bg-gray-600 rounded w-3/4"></div>
            </div>
          ) : (
            <p className="text-lg md:text-xl text-gray-200 leading-relaxed">
              {scene.text}
            </p>
          )}
        </div>
        <div className="flex flex-col space-y-4">
          {!loading && scene.choices && scene.choices.map((choice: Choice, index: number) => (
            <button
              key={index}
              onClick={() => onChoice(choice.action)}
              disabled={loading}
              className="w-full text-right bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {choice.text}
            </button>
          ))}
          {!loading && scene.isEnding && (
             <button
              onClick={onReset}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75"
            >
              لعب مرة أخرى
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameScreen;
