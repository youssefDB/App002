import React from 'react';

interface StartScreenProps {
  onStart: () => void;
  onResetKey: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart, onResetKey }) => {
  return (
    <div className="text-center bg-gray-800/50 p-8 rounded-2xl shadow-xl">
      <p className="text-gray-300 text-lg mb-8">مغامرتك الكروية المضحكة... بالذكاء الاصطناعي!</p>
      <button
        onClick={onStart}
        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 px-8 rounded-lg transition duration-300 ease-in-out transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 text-xl"
      >
        بدا اللعب
      </button>
      <div className="mt-6">
        <button onClick={onResetKey} className="text-gray-500 hover:text-gray-300 text-sm transition-colors duration-200">
          تغيير مفتاح API
        </button>
      </div>
    </div>
  );
};

export default StartScreen;
