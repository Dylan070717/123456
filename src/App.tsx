import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Lightbulb, Trophy, Zap, ArrowLeft, Star, ChevronRight, Check, X, Flame, Target, Puzzle, ShoppingBag, Coins, Crown, Gem, Rocket, Shield, Lock, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

type Challenge = {
  id: number;
  category: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: 'medium' | 'hard' | 'extreme';
  points: number;
};

const challenges: Challenge[] = [
  {
    id: 1,
    category: 'Lógica',
    question: 'Un lógico llega a una bifurcación. Un camino lleva a la libertad, el otro a la muerte. Hay dos guardianes: uno siempre miente y el otro siempre dice la verdad, pero no sabes cuál es cuál. Puedes hacer UNA sola pregunta a UNO de ellos. ¿Qué pregunta garantiza que encuentres el camino a la libertad?',
    options: [
      '"¿Eres tú el que dice la verdad?"',
      '"¿Qué diría el otro guardián si le preguntara cuál es el camino a la libertad?"',
      '"¿Cuál es el camino a la libertad?"',
      '"¿El otro guardián mentiría sobre tu identidad?"'
    ],
    correct: 1,
    explanation: 'Al preguntar "¿Qué diría el otro guardián?", ambos te señalarán el camino de la muerte. El mentiroso miente sobre la respuesta veraz, y el veraz dice la verdad sobre la mentira del otro. Así que siempre tomas el camino OPUESTO al que te indiquen.',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 2,
    category: 'Matemáticas',
    question: 'Si f(x) = x³ - 6x² + 11x - 6, ¿cuántas raíces reales tiene f(x) = 0?',
    options: ['1', '2', '3', '0'],
    correct: 2,
    explanation: 'f(x) = (x-1)(x-2)(x-3). Las raíces son x=1, x=2, x=3. Son 3 raíces reales distintas.',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 3,
    category: 'Ciencia',
    question: 'En mecánica cuántica, el principio de incertidumbre de Heisenberg establece que:',
    options: [
      'La energía de un sistema siempre se conserva',
      'No se puede conocer simultáneamente con precisión arbitraria la posición y el momento de una partícula',
      'Los electrones orbitan el núcleo en trayectorias definidas',
      'La luz solo se comporta como onda, nunca como partícula'
    ],
    correct: 1,
    explanation: 'Δx·Δp ≥ ℏ/2. Cuanto más precisamente conoces la posición (Δx), menos precisamente puedes conocer el momento (Δp), y viceversa. Es un límite fundamental de la naturaleza, no de los instrumentos.',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 4,
    category: 'Lógica',
    question: 'Tres dioses: Verdad (siempre dice la verdad), Falsedad (siempre miente) y Aleatorio (responde al azar). No sabes quién es quién. Haz 3 preguntas de sí/no para identificarlos. ¿A quién DEBES preguntar primero para tener una estrategia válida?',
    options: [
      'A cualquiera, da igual',
      'Al que crees que es Aleatorio',
      'A uno que NO sea Aleatorio (pero como no sabes quién es, preguntas a cualquiera y la pregunta debe estar diseñada para funcionar)',
      'No es posible resolverlo en 3 preguntas'
    ],
    correct: 2,
    explanation: 'La clave es hacer una pregunta que, sin importar a quién preguntes, te permita identificar a alguien que NO sea Aleatorio. Luego usas las 2 preguntas restantes con ese dios fiable. La primera pregunta debe ser del tipo "¿Si te preguntara si X es Aleatorio, dirías que sí?"',
    difficulty: 'extreme',
    points: 100
  },
  {
    id: 5,
    category: 'Matemáticas',
    question: '¿Cuál es el valor de la suma infinita: 1 + 1/4 + 1/9 + 1/16 + 1/25 + ...?',
    options: ['π²/6', 'π/4', 'e/2', 'ln(2)'],
    correct: 0,
    explanation: 'Es la serie Σ(1/n²) para n=1 hasta ∞. Euler demostró en 1734 que converge a π²/6 ≈ 1.6449. Este es el famoso "problema de Basilea".',
    difficulty: 'extreme',
    points: 100
  },
  {
    id: 6,
    category: 'Ciencia',
    question: 'La entropía de un agujero negro según la fórmula de Bekenstein-Hawking es proporcional a:',
    options: [
      'Su masa al cubo',
      'El área de su horizonte de eventos',
      'Su radio al cuadrado',
      'Su volumen'
    ],
    correct: 1,
    explanation: 'S = kA·c³/(4ℏG). La entropía es proporcional al ÁREA del horizonte de eventos, no al volumen. Esto llevó al "principio holográfico": la información de un volumen puede codificarse en su superficie.',
    difficulty: 'extreme',
    points: 100
  },
  {
    id: 7,
    category: 'Patrones',
    question: 'En la sucesión de Golomb: 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6... ¿Cuántas veces aparece el número 10?',
    options: ['4 veces', '5 veces', '6 veces', '10 veces'],
    correct: 2,
    explanation: 'En la sucesión de Golomb, el número n aparece exactamente f(n) veces, donde f es la propia sucesión. f(10) = 6, por lo que el 10 aparece 6 veces.',
    difficulty: 'extreme',
    points: 100
  },
  {
    id: 8,
    category: 'Lógica',
    question: 'El problema de la habitación china de Searle argumenta que:',
    options: [
      'Las máquinas nunca podrán calcular tan rápido como humanos',
      'Un sistema que manipula símbolos sin comprenderlos no tiene verdadera comprensión, aunque parezca inteligente desde fuera',
      'El chino es demasiado complejo para ser procesado por máquinas',
      'La conciencia requiere un sustrato biológico específicamente humano'
    ],
    correct: 1,
    explanation: 'Searle argumenta que seguir reglas sintácticas (como un programa) no equivale a comprensión semántica. Una persona en una habitación que sigue reglas para responder en chino "entiende" el chino tanto como una IA: nada en absoluto.',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 9,
    category: 'Matemáticas',
    question: '¿Cuántos grafos no isomorfos existen con exactamente 4 vértices?',
    options: ['6', '11', '10', '8'],
    correct: 1,
    explanation: 'Con 4 vértices etiquetados hay 2^6 = 64 grafos posibles. Pero sin etiquetar (no isomorfos), solo existen 11 grafos diferentes. Se puede verificar enumerando por número de aristas.',
    difficulty: 'extreme',
    points: 100
  },
  {
    id: 10,
    category: 'Ciencia',
    question: 'La paradoja EPR (Einstein-Podolsky-Rosen) cuestiona la mecánica cuántica porque sugiere:',
    options: [
      'Que la energía no se conserva a nivel cuántico',
      'Que el entrelazamiento cuántico implica comunicación más rápida que la luz, violando la relatividad',
      'Que los átomos no pueden existir en superposición',
      'Que el principio de exclusión de Pauli es incorrecto'
    ],
    correct: 1,
    explanation: 'Einstein llamó a esto "acción fantasmal a distancia". Sin embargo, Bell demostró que las correlaciones cuánticas no pueden explicarse con variables ocultas locales, y experimentos confirman que el entrelazamiento es real — aunque NO permite comunicación superlumínica.',
    difficulty: 'extreme',
    points: 100
  },
  {
    id: 11,
    category: 'Lógica',
    question: 'En el problema de Monty Hall, si el presentador SIEMPRE abre una puerta con una cabra y SIEMPRE te ofrece cambiar, ¿cuál es la probabilidad exacta de ganar el auto si cambias?',
    options: ['1/2', '2/3', '3/4', '1/3'],
    correct: 1,
    explanation: 'Al cambiar, ganas si tu elección inicial fue incorrecta (probabilidad 2/3). El presentador, al revelar una cabra, concentra toda la probabilidad restante en la otra puerta cerrada. Cambiar da 2/3 de probabilidad de ganar.',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 12,
    category: 'Matemáticas',
    question: '¿Cuál es la derivada de f(x) = ln(sen(x²))?',
    options: [
      '1/sen(x²)',
      '2x·cos(x²)/sen(x²)',
      'cos(x²)/sen(x²)',
      '2x/sen(x²)'
    ],
    correct: 1,
    explanation: 'Regla de la cadena: f\'(x) = [1/sen(x²)] · cos(x²) · 2x = 2x·cot(x²). Es decir, 2x·cos(x²)/sen(x²).',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 13,
    category: 'Patrones',
    question: 'La constante de Kaprekar para números de 4 dígitos es 6174. ¿Cuántas iteraciones máximo se necesitan para llegar a 6174 desde cualquier número de 4 dígitos (no todos iguales)?',
    options: ['5', '7', '10', '3'],
    correct: 1,
    explanation: 'El proceso de Kaprekar (ordenar dígitos descendente menos ascendente) siempre llega a 6174 en como máximo 7 iteraciones para cualquier número de 4 dígitos con al menos 2 dígitos diferentes.',
    difficulty: 'extreme',
    points: 100
  },
  {
    id: 14,
    category: 'Ciencia',
    question: '¿Qué establece el teorema de incompletitud de Gödel?',
    options: [
      'Que las matemáticas son inconsistentes',
      'Que en cualquier sistema axiomático consistente y suficientemente potente, existen proposiciones verdaderas que no pueden demostrarse dentro del sistema',
      'Que todo problema matemático tiene solución',
      'Que la lógica formal es inútil para las matemáticas'
    ],
    correct: 1,
    explanation: 'Gödel demostró que cualquier sistema formal que incluya la aritmética básica, si es consistente, contiene enunciados verdaderos pero indemostrables. Esto no significa que las matemáticas sean inútiles, sino que tienen límites inherentes.',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 15,
    category: 'Lógica',
    question: 'Si P → Q es verdadera y Q → R es verdadera, ¿cuál de las siguientes es NECESARIAMENTE verdadera?',
    options: [
      'R → P',
      '¬P → ¬R',
      'P → R',
      'R → Q'
    ],
    correct: 2,
    explanation: 'Es la regla del silogismo hipotético (transitividad): si P implica Q y Q implica R, entonces P implica R. Las otras opciones son falacias (afirmación del consecuente, negación del antecedente, o inversión).',
    difficulty: 'medium',
    points: 30
  },
  {
    id: 16,
    category: 'Matemáticas',
    question: '¿Cuántos números primos existen entre 1 y 100?',
    options: ['23', '25', '27', '21'],
    correct: 1,
    explanation: 'Los primos entre 1 y 100 son: 2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97. Son exactamente 25.',
    difficulty: 'medium',
    points: 30
  },
  {
    id: 17,
    category: 'Ciencia',
    question: 'La radiación de Hawking predice que los agujeros negros:',
    options: [
      'Absorben toda la materia sin excepción',
      'Emiten radiación térmica y eventualmente se evaporan',
      'Son eternos e inmutables',
      'Solo emiten radiación si tienen carga eléctrica'
    ],
    correct: 1,
    explanation: 'Hawking demostró que efectos cuánticos cerca del horizonte de eventos producen radiación térmica. Los agujeros negros pierden masa gradualmente y, tras un tiempo enormemente largo, se evaporan completamente.',
    difficulty: 'hard',
    points: 50
  },
  {
    id: 18,
    category: 'Patrones',
    question: 'En la sucesión de Conway "Look and Say": 1, 11, 21, 1211, 111221... ¿Cuál es el siguiente término?',
    options: ['312211', '123321', '212211', '312221'],
    correct: 0,
    explanation: 'Se "lee" el término anterior: 111221 tiene "tres unos, dos doses, un uno" = 312211. Cada término describe al anterior.',
    difficulty: 'hard',
    points: 50
  }
];

type ShopItem = {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  virtualMoney: number;
  owned: boolean;
};

const shopItems: ShopItem[] = [
  { id: 'coins-100', name: '100 Monedas', description: 'Cambia 50 puntos por 100 monedas virtuales', icon: '🪙', cost: 50, virtualMoney: 100, owned: false },
  { id: 'coins-500', name: '500 Monedas', description: 'Cambia 200 puntos por 500 monedas virtuales', icon: '💰', cost: 200, virtualMoney: 500, owned: false },
  { id: 'coins-2000', name: '2,000 Monedas', description: 'Cambia 700 puntos por 2,000 monedas virtuales', icon: '🏦', cost: 700, virtualMoney: 2000, owned: false },
  { id: 'coins-10000', name: '10,000 Monedas', description: 'Cambia 3,000 puntos por 10,000 monedas virtuales', icon: '💎', cost: 3000, virtualMoney: 10000, owned: false },
  { id: 'mega-pack', name: 'Pack Millonario', description: 'Cambia 10,000 puntos por 50,000 monedas virtuales', icon: '👑', cost: 10000, virtualMoney: 50000, owned: false },
];

type Screen = 'home' | 'challenge' | 'shop' | 'wallet';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [points, setPoints] = useState(0);
  const [virtualMoney, setVirtualMoney] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [usedChallenges, setUsedChallenges] = useState<number[]>([]);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);
  const [showPurchaseAnimation, setShowPurchaseAnimation] = useState(false);
  const [purchasedAmount, setPurchasedAmount] = useState(0);

  const categories = [
    { name: 'Lógica', icon: Brain, color: 'from-violet-500 to-purple-600', description: 'Silogismos y paradojas' },
    { name: 'Matemáticas', icon: Zap, color: 'from-amber-500 to-orange-600', description: 'Cálculo y teoría de números' },
    { name: 'Ciencia', icon: Lightbulb, color: 'from-emerald-500 to-teal-600', description: 'Física cuántica y más' },
    { name: 'Patrones', icon: Puzzle, color: 'from-rose-500 to-pink-600', description: 'Secuencias avanzadas' },
  ];

  const getLevelTitle = (lvl: number) => {
    if (lvl >= 20) return '👑 Leyenda Intelectual';
    if (lvl >= 15) return '🧠 Genio Supremo';
    if (lvl >= 10) return '🔬 Científico Brillante';
    if (lvl >= 7) return '🎓 Mente Maestra';
    if (lvl >= 4) return '💡 Pensador Agudo';
    if (lvl >= 2) return '📚 Estudiante Avanzado';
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
      const streakMultiplier = streak >= 5 ? 3 : streak >= 3 ? 2 : 1;
      const earnedPoints = currentChallenge!.points * streakMultiplier;
      setPoints(prev => prev + earnedPoints);
      setLastPointsEarned(earnedPoints);
      setCorrectAnswers(prev => prev + 1);
      setStreak(prev => {
        const newStreak = prev + 1;
        if (newStreak > bestStreak) setBestStreak(newStreak);
        return newStreak;
      });
      const xpGain = currentChallenge?.difficulty === 'extreme' ? 50 : currentChallenge?.difficulty === 'hard' ? 30 : 15;
      setXp(prev => {
        const newXp = prev + xpGain;
        const newLevel = Math.floor(newXp / 100) + 1;
        if (newLevel > level) setLevel(newLevel);
        return newXp;
      });
      
      confetti({
        particleCount: 150,
        spread: 90,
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
    getNextChallenge(undefined);
  };

  const purchaseItem = (item: ShopItem) => {
    if (points < item.cost) return;
    setPoints(prev => prev - item.cost);
    setVirtualMoney(prev => prev + item.virtualMoney);
    setPurchasedItems(prev => [...prev, item.id]);
    setPurchasedAmount(item.virtualMoney);
    setShowPurchaseAnimation(true);
    setTimeout(() => setShowPurchaseAnimation(false), 2000);
    
    confetti({
      particleCount: 200,
      spread: 120,
      origin: { y: 0.5 },
      colors: ['#FFD700', '#FFA500', '#FF6347']
    });
  };

  const difficultyColor = (d: string) => {
    if (d === 'medium') return 'bg-yellow-100 text-yellow-700';
    if (d === 'hard') return 'bg-orange-100 text-orange-700';
    return 'bg-red-100 text-red-700';
  };

  const difficultyLabel = (d: string) => {
    if (d === 'medium') return '⚡ Difícil';
    if (d === 'hard') return '🔥 Muy Difícil';
    return '💀 Extremo';
  };

  const pointsColor = (d: string) => {
    if (d === 'medium') return 'text-yellow-400';
    if (d === 'hard') return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Purchase Animation Overlay */}
      <AnimatePresence>
        {showPurchaseAnimation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-gradient-to-br from-amber-500 to-yellow-600 rounded-3xl p-8 shadow-2xl shadow-amber-500/50 text-center">
              <div className="text-6xl mb-2">💰</div>
              <div className="text-3xl font-bold">+{purchasedAmount.toLocaleString()}</div>
              <div className="text-amber-200">¡Monedas obtenidas!</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
          
          <div className="flex items-center gap-2">
            {streak > 0 && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1 bg-orange-500/20 px-2 py-1 rounded-full"
              >
                <Flame size={12} className="text-orange-400" />
                <span className="text-xs font-bold text-orange-300">{streak}</span>
              </motion.div>
            )}
            <div className="flex items-center gap-1 bg-purple-500/20 px-2 py-1 rounded-full">
              <Star size={12} className="text-purple-400" />
              <span className="text-xs font-bold text-purple-300">{level}</span>
            </div>
            <button 
              onClick={() => setScreen('wallet')}
              className="flex items-center gap-1 bg-amber-500/20 px-2 py-1 rounded-full"
            >
              <Coins size={12} className="text-amber-400" />
              <span className="text-xs font-bold text-amber-300">{virtualMoney.toLocaleString()}</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pb-4">
          <AnimatePresence mode="wait">
            {/* HOME SCREEN */}
            {screen === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-5"
              >
                {/* Hero */}
                <div className="text-center py-4">
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                    className="text-5xl mb-3"
                  >
                    🧠
                  </motion.div>
                  <h1 className="text-2xl font-bold mb-1 bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">
                    MindGym
                  </h1>
                  <p className="text-slate-400 text-xs">Desafíos extremos • Gana puntos • Canjea por dinero</p>
                </div>

                {/* Points & Money Bar */}
                <div className="grid grid-cols-2 gap-3">
                  <motion.div 
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setScreen('shop')}
                    className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-purple-500/20 cursor-pointer"
                  >
                    <Sparkles size={20} className="text-purple-400 mx-auto mb-1" />
                    <div className="text-2xl font-bold text-purple-300">{points.toLocaleString()}</div>
                    <div className="text-xs text-slate-400">Puntos</div>
                  </motion.div>
                  <motion.div 
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setScreen('wallet')}
                    className="bg-gradient-to-br from-amber-500/20 to-amber-600/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-amber-500/20 cursor-pointer"
                  >
                    <Coins size={20} className="text-amber-400 mx-auto mb-1" />
                    <div className="text-2xl font-bold text-amber-300">{virtualMoney.toLocaleString()}</div>
                    <div className="text-xs text-slate-400">Monedas</div>
                  </motion.div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/5 backdrop-blur-sm rounded-xl p-2.5 text-center border border-white/10">
                    <Trophy size={14} className="text-amber-400 mx-auto mb-0.5" />
                    <div className="text-lg font-bold">{correctAnswers}</div>
                    <div className="text-[10px] text-slate-400">Aciertos</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-xl p-2.5 text-center border border-white/10">
                    <Target size={14} className="text-emerald-400 mx-auto mb-0.5" />
                    <div className="text-lg font-bold">{totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0}%</div>
                    <div className="text-[10px] text-slate-400">Precisión</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-xl p-2.5 text-center border border-white/10">
                    <Flame size={14} className="text-orange-400 mx-auto mb-0.5" />
                    <div className="text-lg font-bold">{bestStreak}</div>
                    <div className="text-[10px] text-slate-400">Mejor racha</div>
                  </div>
                </div>

                {/* Level Progress */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-slate-300">{getLevelTitle(level)}</span>
                    <span className="text-[10px] text-slate-400">{xp % 100}/100 XP</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-1.5">
                    <motion.div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(xp % 100)}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* Categories */}
                <div className="space-y-2">
                  <h2 className="text-sm font-semibold text-slate-200">Categorías</h2>
                  {categories.map((cat, i) => (
                    <motion.button
                      key={cat.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => startCategory(cat.name)}
                      className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition group"
                    >
                      <div className={`p-2.5 rounded-xl bg-gradient-to-br ${cat.color}`}>
                        <cat.icon size={18} />
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-semibold text-sm">{cat.name}</div>
                        <div className="text-[10px] text-slate-400">{cat.description}</div>
                      </div>
                      <ChevronRight size={16} className="text-slate-500 group-hover:text-white transition" />
                    </motion.button>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startRandom}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold shadow-lg shadow-purple-500/25"
                  >
                    🎲 Desafío Aleatorio
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setScreen('shop')}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 font-bold shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2"
                  >
                    <ShoppingBag size={18} />
                    Tienda - Canjear Puntos
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* CHALLENGE SCREEN */}
            {screen === 'challenge' && currentChallenge && (
              <motion.div
                key="challenge"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {/* Category & Difficulty */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">{currentChallenge.category}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColor(currentChallenge.difficulty)}`}>
                      {difficultyLabel(currentChallenge.difficulty)}
                    </span>
                    <span className={`text-xs font-bold ${pointsColor(currentChallenge.difficulty)}`}>
                      +{currentChallenge.points} pts
                    </span>
                  </div>
                </div>

                {/* Streak Multiplier */}
                {streak >= 3 && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-center py-1"
                  >
                    <span className="text-xs bg-gradient-to-r from-orange-500 to-red-500 px-3 py-1 rounded-full font-bold">
                      🔥 Racha x{streak >= 5 ? '3' : '2'} — ¡Puntos multiplicados!
                    </span>
                  </motion.div>
                )}

                {/* Question */}
                <motion.div
                  key={currentChallenge.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10"
                >
                  <p className="text-sm font-medium leading-relaxed">{currentChallenge.question}</p>
                </motion.div>

                {/* Options */}
                <div className="space-y-2.5">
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
                        transition={{ delay: i * 0.08 }}
                        whileTap={selectedAnswer === null ? { scale: 0.97 } : {}}
                        onClick={() => handleAnswer(i)}
                        disabled={selectedAnswer !== null}
                        className={`w-full text-left p-3 rounded-xl border backdrop-blur-sm transition-all flex items-center gap-3 ${optionStyle}`}
                      >
                        <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="flex-1 text-sm">{option}</span>
                        {selectedAnswer !== null && i === currentChallenge.correct && (
                          <Check size={18} className="text-emerald-400" />
                        )}
                        {selectedAnswer === i && i !== currentChallenge.correct && (
                          <X size={18} className="text-red-400" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Points Earned */}
                <AnimatePresence>
                  {showExplanation && isCorrect && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-center"
                    >
                      <span className="inline-block bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-1.5 rounded-full text-sm font-bold">
                        +{lastPointsEarned} puntos {streak >= 3 && `(x${streak >= 5 ? 3 : 2})`}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Explanation */}
                <AnimatePresence>
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className={`p-3 rounded-xl border ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          {isCorrect ? (
                            <span className="text-emerald-400 font-bold text-sm">✅ ¡Correcto!</span>
                          ) : (
                            <span className="text-red-400 font-bold text-sm">❌ Incorrecto</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{currentChallenge.explanation}</p>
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
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold shadow-lg shadow-purple-500/25"
                  >
                    Siguiente Desafío →
                  </motion.button>
                )}
              </motion.div>
            )}

            {/* SHOP SCREEN */}
            {screen === 'shop' && (
              <motion.div
                key="shop"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                <div className="text-center py-3">
                  <ShoppingBag size={32} className="text-amber-400 mx-auto mb-2" />
                  <h2 className="text-xl font-bold">Tienda</h2>
                  <p className="text-xs text-slate-400">Cambia tus puntos por dinero virtual</p>
                </div>

                {/* Points Balance */}
                <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl p-4 border border-purple-500/20 text-center">
                  <div className="text-xs text-slate-400 mb-1">Tus puntos disponibles</div>
                  <div className="text-3xl font-bold text-purple-300">{points.toLocaleString()}</div>
                  <div className="text-xs text-slate-400 mt-1">Responde desafíos para ganar más</div>
                </div>

                {/* Shop Items */}
                <div className="space-y-3">
                  {shopItems.map((item, i) => {
                    const canAfford = points >= item.cost;
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`rounded-2xl p-4 border backdrop-blur-sm ${
                          canAfford 
                            ? 'bg-white/5 border-white/10' 
                            : 'bg-white/3 border-white/5 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-3xl">{item.icon}</div>
                          <div className="flex-1">
                            <div className="font-bold text-sm">{item.name}</div>
                            <div className="text-[10px] text-slate-400">{item.description}</div>
                          </div>
                          <motion.button
                            whileTap={canAfford ? { scale: 0.9 } : {}}
                            onClick={() => canAfford && purchaseItem(item)}
                            disabled={!canAfford}
                            className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                              canAfford
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25'
                                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {canAfford ? `${item.cost} pts` : (
                              <span className="flex items-center gap-1">
                                <Lock size={10} />
                                {item.cost}
                              </span>
                            )}
                          </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Info */}
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <p className="text-[10px] text-slate-400 text-center">
                    💡 Gana puntos respondiendo correctamente. Las rachas multiplican tus puntos x2 (3+ aciertos) y x3 (5+ aciertos).
                  </p>
                </div>
              </motion.div>
            )}

            {/* WALLET SCREEN */}
            {screen === 'wallet' && (
              <motion.div
                key="wallet"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                <div className="text-center py-4">
                  <div className="text-5xl mb-3">💰</div>
                  <h2 className="text-xl font-bold">Tu Billetera</h2>
                </div>

                {/* Balance */}
                <div className="bg-gradient-to-br from-amber-500/20 to-yellow-600/10 rounded-3xl p-6 border border-amber-500/20 text-center">
                  <Coins size={28} className="text-amber-400 mx-auto mb-2" />
                  <div className="text-4xl font-bold text-amber-300 mb-1">
                    {virtualMoney.toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-400">Monedas Virtuales</div>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-center">
                    <div className="text-xs text-slate-400 mb-1">Total ganado</div>
                    <div className="text-lg font-bold text-emerald-400">{points.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-500">puntos disponibles</div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-center">
                    <div className="text-xs text-slate-400 mb-1">Nivel</div>
                    <div className="text-lg font-bold text-purple-400">{level}</div>
                    <div className="text-[10px] text-slate-500">{getLevelTitle(level)}</div>
                  </div>
                </div>

                {/* Achievements */}
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Crown size={14} className="text-amber-400" />
                    Logros
                  </h3>
                  <div className="space-y-2">
                    {[
                      { name: 'Primer Acierto', done: correctAnswers >= 1, icon: '🎯' },
                      { name: 'Racha de 3', done: bestStreak >= 3, icon: '🔥' },
                      { name: 'Racha de 5', done: bestStreak >= 5, icon: '💥' },
                      { name: '10 Aciertos', done: correctAnswers >= 10, icon: '⭐' },
                      { name: '1,000 Monedas', done: virtualMoney >= 1000, icon: '💰' },
                      { name: 'Nivel 5', done: level >= 5, icon: '🏆' },
                      { name: 'Millonario', done: virtualMoney >= 10000, icon: '👑' },
                    ].map((achievement, i) => (
                      <div key={i} className={`flex items-center gap-2 p-2 rounded-lg ${achievement.done ? 'bg-emerald-500/10' : 'bg-white/3'}`}>
                        <span className="text-lg">{achievement.icon}</span>
                        <span className={`text-xs flex-1 ${achievement.done ? 'text-emerald-300' : 'text-slate-500'}`}>
                          {achievement.name}
                        </span>
                        {achievement.done ? (
                          <Check size={14} className="text-emerald-400" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-slate-600"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Go to shop */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setScreen('shop')}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={16} />
                  Ir a la Tienda
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="mt-4 text-center text-[10px] text-slate-500">
          <p>Desafía tu mente • Gana puntos • Hazte rico 💪</p>
        </footer>
      </div>
    </div>
  );
}
