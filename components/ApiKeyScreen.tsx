import React, { useState } from 'react';

interface ApiKeyScreenProps {
  onKeySubmit: (key: string) => void;
}

const ApiKeyScreen: React.FC<ApiKeyScreenProps> = ({ onKeySubmit }) => {
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim() === '') {
      setError('المرجو إدخال مفتاح API.');
      return;
    }
    setError('');
    onKeySubmit(apiKey);
  };

  return (
    <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 max-w-md w-full mx-4 text-center">
      <h2 className="text-2xl font-bold text-white mb-2">مرحبا بك في طرول فوت!</h2>
      <p className="text-gray-400 mb-6">باش تبدا، خاصك تدخل مفتاح Gemini API ديالك.</p>
      
      <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="أدخل مفتاح API هنا"
          className="bg-gray-700 text-white placeholder-gray-500 text-center rounded-lg px-4 py-3 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
          aria-label="Gemini API Key"
        />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button
          type="submit"
          className="bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75"
        >
          حفظ والمتابعة
        </button>
      </form>
      
      <div className="mt-6 text-sm text-gray-500">
        <p>
          يمكن لك تحصل على مفتاح API من{' '}
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-400 hover:underline"
          >
            Google AI Studio
          </a>.
        </p>
      </div>
    </div>
  );
};

export default ApiKeyScreen;
