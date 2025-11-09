import React, { useState, useCallback, useEffect } from 'react';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import GameScreen from './components/GameScreen';
import StartScreen from './components/StartScreen';
import ApiKeyScreen from './components/ApiKeyScreen';
import { Scene, Content } from './types';

// Placeholder for initial state before AI generates the first image
const BLANK_IMAGE_DATA_URL = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
const API_KEY_STORAGE_KEY = 'gemini-api-key';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [ai, setAi] = useState<GoogleGenAI | null>(null);
  const [gameState, setGameState] = useState<'loading' | 'playing' | 'error'>('playing');
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [storyHistory, setStoryHistory] = useState<Content[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check for a saved API key when the app loads
    const savedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    if (savedKey) {
      handleKeySubmit(savedKey);
    }
  }, []);

  const handleKeySubmit = useCallback((key: string) => {
    if (key.trim()) {
      setApiKey(key);
      setAi(new GoogleGenAI({ apiKey: key }));
      localStorage.setItem(API_KEY_STORAGE_KEY, key);
    }
  }, []);
  
  const resetGameAndKey = useCallback(() => {
    setApiKey(null);
    setAi(null);
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    setCurrentScene(null);
    setStoryHistory([]);
    setError(null);
  }, []);


  const storySchema = {
    type: Type.OBJECT,
    properties: {
      text: {
        type: Type.STRING,
        description: "The next part of the story in Moroccan Darija. It should be a short, funny paragraph (3-6 sentences)."
      },
      choices: {
        type: Type.ARRAY,
        description: "An array of exactly 3 choices for the player.",
        items: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "The text for the choice button, in Moroccan Darija."
            },
            action: {
              type: Type.STRING,
              description: "A short, internal description of the action for the next AI prompt (e.g., 'Player acts professionally')."
            }
          },
          required: ['text', 'action']
        }
      },
      isEnding: {
        type: Type.BOOLEAN,
        description: "Set to true only if this is a definitive end to the story."
      }
    },
    required: ['text', 'choices', 'isEnding']
  };

  const generateScene = async (prompt: string) => {
    if (!ai) {
      setError("مفتاح API غير متوفر. المرجو إدخاله أولاً.");
      setGameState('error');
      return;
    }

    setError(null);
    setGameState('loading');
    
    // Set a temporary scene for the loading state
    if (!currentScene || prompt.includes("المشهد الافتتاحي")) {
      setCurrentScene({
        text: '...القصة تتكون',
        image: BLANK_IMAGE_DATA_URL,
        choices: [],
      });
    }

    try {
      const newHistory: Content[] = [...storyHistory, { role: 'user', parts: [{ text: prompt }] }];
      
      const systemInstruction = `أنت كاتب سيناريو لعبة "طرول فوت". اللعبة عبارة عن قصة تفاعلية فكاهية بالدارجة المغربية عن شاب يحلم بأن يصبح نجم كرة قدم. مهمتك هي كتابة قصة مضحكة وغير متوقعة. في كل مرة، قدم فقرة قصيرة (3-6 جمل) تصف الموقف، ثم اقترح 3 خيارات: واحد معقول، واحد طرولي ومضحك، وواحد مجنون تمامًا. يجب أن تكون النتائج دائمًا مفاجئة. حافظ على الأسلوب الساخر والمغربي. لا تكرر نفس الأحداث. اجعل القصة تتقدم. إذا وصل اللاعب إلى نهاية منطقية (سواء كانت جيدة أو سيئة)، اجعل isEnding: true.`;

      // --- Text Generation ---
      const textPromise = ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: newHistory,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: storySchema,
        }
      });
      
      const { text: responseText } = await textPromise;
      const sceneData = JSON.parse(responseText);

      // --- Image Generation ---
      const imagePrompt = `A funny, cartoon-style image for a scene in a Moroccan football story: ${sceneData.text}. The style should be humorous and exaggerated.`;
      
      const imagePromise = ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: imagePrompt }] },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      const imageResponse = await imagePromise;
      let imageUrl = BLANK_IMAGE_DATA_URL;
      const part = imageResponse.candidates?.[0]?.content?.parts?.[0];
      if (part && part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }

      const newScene: Scene = {
        text: sceneData.text,
        image: imageUrl,
        choices: sceneData.choices,
        isEnding: sceneData.isEnding,
      };

      setCurrentScene(newScene);
      setStoryHistory([...newHistory, { role: 'model', parts: [{ text: responseText }] }]);
      setGameState('playing');

    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error && e.message.includes('API key not valid')
        ? "مفتاح API الذي أدخلته غير صالح. المرجو التحقق منه."
        : "حدث خطأ ما أثناء الاتصال بالذكاء الاصطناعي. المرجو المحاولة مرة أخرى.";
      setError(errorMessage);
      setGameState('error');
    }
  };
  
  const startGame = useCallback(() => {
    setStoryHistory([]);
    setCurrentScene(null);
    generateScene("لنبدأ اللعبة. أعطني المشهد الافتتاحي.");
  }, [ai]); // ai is the main dependency now

  const handleChoice = useCallback((action: string) => {
    generateScene(`اللاعب اختار: ${action}`);
  }, [ai, storyHistory]);

  const renderContent = () => {
    // First, check if API key is provided
    if (!apiKey || !ai) {
      return <ApiKeyScreen onKeySubmit={handleKeySubmit} />;
    }

    // If key is provided, check the game state
    if (!currentScene && gameState !== 'error') {
       return <StartScreen onStart={startGame} onResetKey={resetGameAndKey} />;
    }

    switch (gameState) {
      case 'loading':
      case 'playing':
        if (!currentScene) return null; // Should not happen if logic is correct
        return (
          <GameScreen 
              scene={currentScene} 
              onChoice={handleChoice}
              onReset={startGame} // "Play Again" now starts a new game
              loading={gameState === 'loading'}
          />
        );
      case 'error':
        return (
          <div className="text-center text-red-400 bg-red-900/50 p-6 rounded-lg max-w-2xl w-full mx-4">
            <p className="font-bold text-lg mb-2">خطأ!</p>
            <p>{error}</p>
            <button
              onClick={resetGameAndKey}
              className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg"
            >
              إدخال مفتاح آخر
            </button>
          </div>
        );
      default:
        return null;
    }
  }
  
  const showTitle = !!apiKey && (!currentScene || currentScene.isEnding || gameState === 'error');

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 to-teal-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl flex flex-col items-center">
        <div className={`text-center mb-8 transition-opacity duration-500 ${!showTitle && 'opacity-0 h-0'}`}>
              <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-500 mb-2">
              طرول فوت
              </h1>
        </div>
        
        {renderContent()}

        <footer className="mt-8 text-center text-gray-500 text-sm">
            <p>صنعت بكل ذكاء وطرولة اصطناعية</p>
        </footer>
      </div>
    </main>
  );
};

export default App;
