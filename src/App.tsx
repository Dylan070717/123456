import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Lightbulb, Trophy, Zap, ArrowLeft, RotateCcw, Star, ChevronRight, Check, X, Flame, Target, Puzzle } from 'lucide-react';
import confetti from 'canvas-confetti';

type Challenge = {
  id: number;
  category: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
};

const challenges: Challenge[] = [
  {
    id: 1,
    category: 'Lógica',
    question: 'Si todos los Zorks son Morks, y algunos Morks son Borks, ¿cuál afirmación es necesariamente cierta?',
    options: [
      'Todos los Borks son Zorks',
      'Algunos Zorks podrían ser Borks',
      'Ningún Zork es Bork',
      'Todos los Morks son Zorks'
    ],
    correct: 1,
    explanation: 'Si todos los Zorks son Morks y algunos Morks son Borks, existe la posibilidad de que algunos Zorks (que son Morks) sean también Borks, pero no es seguro.',
    difficulty: 'medium'
  },
  {
    id: 2,
    category: 'Matemáticas',
    question: '¿Cuál es el siguiente número en la secuencia: 1, 1, 2, 3, 5, 8, 13, ...?',
    options: ['18', '20', '21', '26'],
    correct: 2,
    explanation: 'Es la secuencia de Fibonacci: cada número es la suma de los dos anteriores. 8 + 13 = 21.',
    difficulty: 'easy'
  },
  {
    id: 3,
    category: 'Ciencia',
    question: '¿Qué partícula subatómica tiene carga negativa?',
    options: ['Protón', 'Neutrón', 'Electrón', 'Positrón'],
    correct: 2,
    explanation: 'El electrón tiene carga eléctrica negativa (-1). El positrón es su antipartícula con carga positiva.',
    difficulty: 'easy'
  },
  {
    id: 4,
    category: 'Lógica',
    question: 'Un granjero tiene 17 ovejas. Todas menos 9 se escapan. ¿Cuántas le quedan?',
    options: ['8', '9', '17', '0'],
    correct: 1,
    explanation: '"Todas menos 9" significa que quedan exactamente 9 ovejas. Es un acertijo clásico de lenguaje.',
    difficulty: 'easy'
  },
  {
    id: 5,
    category: 'Patrones',
    question: 'Completa el patrón: 🔄🔺🔺🔄🔺🔺🔄🔺...',
    options: ['🔄', '🔺', '🔻', '⬜'],
    correct: 1,
    explanation: 'El patrón se repite cada 3 elementos: 🔄🔺🔺. Después de 🔄🔺 viene 🔺 para completar el ciclo.',
    difficulty: 'easy'
  },
  {
    id: 6,
    category: 'Matemáticas',
    question: 'Si x + y = 10 y x × y = 21, ¿cuánto vale x² + y²?',
    options: ['58', '79', '100', '121'],
    correct: 0,
    explanation: 'x² + y² = (x + y)² - 2xy = 100 - 42 = 58.',
    difficulty: 'hard'
  },
  {
    id: 7,
    category: 'Ciencia',
    question: '¿Cuál es el elemento más abundante en el universo?',
    options: ['Oxígeno', 'Carbono', 'Helio', 'Hidrógeno'],
    correct: 3,
    explanation: 'El hidrógeno constituye aproximadamente el 75% de toda la materia del universo.',
    difficulty: 'medium'
  },
  {
    id: 8,
    category: 'Lógica',
    question: 'Tengo ciudades pero no casas, bosques pero no árboles, y agua pero no peces. ¿Qué soy?',
    options: ['Un sueño', 'Un mapa', 'Una pintura', 'Un videojuego'],
    correct: 1,
    explanation: 'Un mapa muestra ciudades, bosques y agua, pero no contiene los objetos reales.',
    difficulty: 'medium'
  },
  {
    id: 9,
    category: 'Patrones',
    question: '¿Qué número completa la serie: 2, 6, 12, 20, 30, ...?',
    options: ['40', '42', '44', '36'],
    correct: 1,
    explanation: 'Las diferencias son 4, 6, 8, 10, 12... (números pares consecutivos). 30 + 12 = 42. También: n×(n+1): 1×2, 2×3, 3×4, 4×5, 5×6, 6×7=42.',
    difficulty: 'hard'
  },
  {
    id: 10,
    category: 'Ciencia',
    question: '¿Qué teoría explica que el universo se expande aceleradamente?',
    options: ['Materia oscura', 'Energía oscura', 'Agujeros negros', 'Radiación cósmica'],
    correct: 1,
    explanation: 'La energía oscura es la fuerza misteriosa que causa la expansión acelerada del universo, constituyendo ~68% del universo.',
    difficulty: 'hard'
  },
  {
    id: 11,
    category: 'Lógica',
    question: 'Si 5 máquinas hacen 5 piezas en 5 minutos, ¿cuánto tardan 100 máquinas en hacer 100 piezas?',
    options: ['100 minutos', '5 minutos', '50 minutos', '20 minutos'],
    correct: 1,
    explanation: 'Cada máquina tarda 5 minutos en hacer 1 pieza. Con 100 máquinas trabajando en paralelo, cada una hace 1 pieza en 5 minutos = 100 piezas en 5 minutos.',
    difficulty: 'hard'
  },
  {
    id: 12,
    category: 'Matemáticas',
    question: '¿Cuántos triángulos hay en un pentágono con todas sus diagonales dibujadas?',
    options: ['10', '15', '35', '20'],
    correct: 2,
    explanation: 'En un pentágono con todas sus diagonales, se forman 35 triángulos diferentes al contar todas las combinaciones posibles.',
    difficulty: 'hard'
  }
];

type Screen = 'home' | 'category' | 'challenge' | 'result' | 'stats';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [usedChallenges, setUsedChallenges] = useState<number[]>([]);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  const categories = [
    { name: 'Lógica', icon: Brain, color: 'from-violet-500 to-purple-600', description: 'Silogismos y acertijos' },
    { name: 'Matemáticas', icon: Zap, color: 'from-amber-500 to-orange-600', description: 'Números y fórmulas' },
    { name: 'Ciencia', icon: Lightbulb, color: 'from-emerald-500 to-teal-600', description: 'Física, química y más' },
    { name: 'Patrones', icon: Puzzle, color: 'from-rose-500 to-pink-600', description: 'Secuencias y series' },
  ];

  const getLevelTitle = (lvl: number) => {
    if (lvl >= 10) return '🧠 Genio Supremo';
    if (lvl >= 7) return '🔬 Científico Brillante';
    if (lvl >= 5) return '🎓 Mente Maestra';
    if (lvl >= 3) return '💡 Pensador Agudo';
    return '🌱 Aspirante';
  };

  const getNextChallenge = useCallback((category?: string) => {
    const available = challenges.filter(c => {
      if (category && c.category !== category) return false;
      if (usedChallenges.includes(c.id)) return false;
      return true;
    });

    if (available.length === 0) {
      setUsedChallenges([]);
      const pool = category ? challenges.filter(c => c.category === category) : challenges;
      const random = pool[Math.floor(Math.random() * pool.length)];
      setCurrentChallenge(random);
      return;
    }

    const random = available[Math.floor(Math.random() * available.length)];
    setCurrentChallenge(random);
  }, [usedChallenges]);

  const startCategory = (category: string) => {
    setSelectedCategory(category);
    setScreen('challenge');
    setSelectedAnswer(null);
    setShowExplanation(false);
    setIsCorrect(null);
    setUsedChallenges([]);
    const available = challenges.filter(c => c.category === category);
    const random = available[Math.floor(Math.random() * available.length)];
    setCurrentChallenge(random);
  };

  const startRandom = () => {
    setSelectedCategory('');
    setScreen('challenge');
    setSelectedAnswer(null);
    setShowExplanation(false);
    setIsCorrect(null);
    setUsedChallenges([]);
    const random = challenges[Math.floor(Math.random() * challenges.length)];
    setCurrentChallenge(random);
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    setShowExplanation(true);
    setTotalAnswered(prev => prev + 1);
    
    const correct = index === currentChallenge?.correct;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 1);
      setCorrectAnswers(prev => prev + 1);
      setStreak(prev => {
        const newStreak = prev + 1;
        if (newStreak > bestStreak) setBestStreak(newStreak);
        return newStreak;
      });
      const xpGain = currentChallenge?.difficulty === 'hard' ? 30 : currentChallenge?.difficulty === 'medium' ? 20 : 10;
      setXp(prev => {
        const newXp = prev + xpGain;
        const newLevel = Math.floor(newXp / 100) + 1;
        if (newLevel > level) setLevel(newLevel);
        return newXp;
      });
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } else {
      setStreak(0);
    }
    
    setUsedChallenges(prev => [...prev, currentChallenge!.id]);
  };

  const nextChallenge = () => {
    setSelectedAnswer(null);
    setShowExplanation(false);
    setIsCorrect(null);
    getNextChallenge(selectedCategory || undefined);
  };

  const difficultyColor = (d: string) => {
    if (d === 'easy') return 'bg-green-100 text-green-700';
    if (d === 'medium') return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  const difficultyLabel = (d: string) => {
    if (d === 'easy') return 'Fácil';
    if (d === 'medium') return 'Medio';
    return 'Difícil';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-lg mx-auto px-4 py-6 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          {screen !== 'home' ? (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setScreen('home')}
              className="p-2 rounded-xl bg-white/10 backdrop-blur-sm hover:bg-white/20 transition"
            >
              <ArrowLeft size={20} />
            </motion.button>
          ) : (
            <div className="flex items-center gap-2">
              <Brain className="text-purple-400" size={24} />
              <span className="font-bold text-lg">MindGym</span>
            </div>
          )}
          
          <div className="flex items-center gap-3">
            {streak > 0 && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1 bg-orange-500/20 px-3 py-1 rounded-full"
              >
                <Flame size={14} className="text-orange-400" />
                <span className="text-sm font-bold text-orange-300">{streak}</span>
              </motion.div>
            )}
            <div className="flex items-center gap-1 bg-purple-500/20 px-3 py-1 rounded-full">
              <Star size={14} className="text-purple-400" />
              <span className="text-sm font-bold text-purple-300">Nv.{level}</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            {/* HOME SCREEN */}
            {screen === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Hero */}
                <div className="text-center py-6">
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="text-6xl mb-4"
                  >
                    🧠
                  </motion.div>
                  <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">
                    MindGym
                  </h1>
                  <p className="text-slate-400 text-sm">Entrena tu mente con desafíos inteligentes</p>
                </div>

                {/* Stats Bar */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/10">
                    <Trophy size={18} className="text-amber-400 mx-auto mb-1" />
                    <div className="text-xl font-bold">{score}</div>
                    <div className="text-xs text-slate-400">Aciertos</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/10">
                    <Target size={18} className="text-emerald-400 mx-auto mb-1" />
                    <div className="text-xl font-bold">{totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0}%</div>
                    <div className="text-xs text-slate-400">Precisión</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/10">
                    <Flame size={18} className="text-orange-400 mx-auto mb-1" />
                    <div className="text-xl font-bold">{bestStreak}</div>
                    <div className="text-xs text-slate-400">Racha</div>
                  </div>
                </div>

                {/* Level Progress */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-slate-300">{getLevelTitle(level)}</span>
                    <span className="text-xs text-slate-400">{xp % 100}/100 XP</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <motion.div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(xp % 100)}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* Categories */}
                <div className="space-y-3">
                  <h2 className="text-lg font-semibold text-slate-200">Categorías</h2>
                  {categories.map((cat, i) => (
                    <motion.button
                      key={cat.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => startCategory(cat.name)}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition group"
                    >
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${cat.color}`}>
                        <cat.icon size={22} />
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-semibold">{cat.name}</div>
                        <div className="text-xs text-slate-400">{cat.description}</div>
                      </div>
                      <ChevronRight size={18} className="text-slate-500 group-hover:text-white transition" />
                    </motion.button>
                  ))}
                </div>

                {/* Random Challenge Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startRandom}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-lg shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition"
                >
                  🎲 Desafío Aleatorio
                </motion.button>
              </motion.div>
            )}

            {/* CHALLENGE SCREEN */}
            {screen === 'challenge' && currentChallenge && (
              <motion.div
                key="challenge"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-5"
              >
                {/* Category & Difficulty */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">{currentChallenge.category}</span>
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${difficultyColor(currentChallenge.difficulty)}`}>
                    {difficultyLabel(currentChallenge.difficulty)}
                  </span>
                </div>

                {/* Question */}
                <motion.div
                  key={currentChallenge.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/5 backdrop-blur-sm rounded-3xl p-6 border border-white/10"
                >
                  <p className="text-lg font-medium leading-relaxed">{currentChallenge.question}</p>
                </motion.div>

                {/* Options */}
                <div className="space-y-3">
                  {currentChallenge.options.map((option, i) => {
                    let optionStyle = 'bg-white/5 border-white/10 hover:border-white/30';
                    if (selectedAnswer !== null) {
                      if (i === currentChallenge.correct) {
                        optionStyle = 'bg-emerald-500/20 border-emerald-500/50';
                      } else if (i === selectedAnswer && i !== currentChallenge.correct) {
                        optionStyle = 'bg-red-500/20 border-red-500/50';
                      } else {
                        optionStyle = 'bg-white/5 border-white/5 opacity-50';
                      }
                    }

                    return (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        whileTap={selectedAnswer === null ? { scale: 0.97 } : {}}
                        onClick={() => handleAnswer(i)}
                        disabled={selectedAnswer !== null}
                        className={`w-full text-left p-4 rounded-2xl border backdrop-blur-sm transition-all flex items-center gap-3 ${optionStyle}`}
                      >
                        <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="flex-1">{option}</span>
                        {selectedAnswer !== null && i === currentChallenge.correct && (
                          <Check size={20} className="text-emerald-400" />
                        )}
                        {selectedAnswer === i && i !== currentChallenge.correct && (
                          <X size={20} className="text-red-400" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Explanation */}
                <AnimatePresence>
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className={`p-4 rounded-2xl border ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                        <div className="flex items-center gap-2 mb-2">
                          {isCorrect ? (
                            <span className="text-emerald-400 font-bold">✅ ¡Correcto!</span>
                          ) : (
                            <span className="text-red-400 font-bold">❌ Incorrecto</span>
                          )}
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed">{currentChallenge.explanation}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Next Button */}
                {selectedAnswer !== null && (
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={nextChallenge}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-lg shadow-lg shadow-purple-500/25"
                  >
                    Siguiente Desafío →
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="mt-6 text-center text-xs text-slate-500">
          <p>Desafía tu mente cada día 💪</p>
        </footer>
      </div>
    </div>
  );
}
