import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Trophy, Zap, ArrowLeft, Star, ChevronRight, Check, X, Flame, Target, Puzzle, ShoppingBag, Coins, Lock, Sparkles, Users, Timer, Gift, TrendingUp, Award, Calendar, Settings, User, CreditCard, Clock, Globe, LogOut, Mail, UserPlus, LogIn, Eye, EyeOff } from 'lucide-react';
import confetti from 'canvas-confetti';

// ==================== TYPES ====================
type Screen = 'splash' | 'login' | 'register' | 'home' | 'challenge' | 'shop' | 'wallet' | 'tournaments' | 'missions' | 'daily' | 'roulette' | 'ranking' | 'clan' | 'profile' | 'settings' | 'bet' | 'achievements' | 'store' | 'withdraw';

type UserData = {
  username: string;
  email: string;
  password: string;
  points: number;
  virtualMoney: number;
  xp: number;
  level: number;
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  correctAnswers: number;
  joinDate: string;
};

type Challenge = {
  id: number;
  category: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: 'medium' | 'hard' | 'extreme' | 'impossible';
  points: number;
  timeLimit: number;
};

// ==================== DATA ====================
const challenges: Challenge[] = [
  { id: 1, category: 'Lógica', question: 'Un lógico llega a una bifurcación. Un camino lleva a la libertad, el otro a la muerte. Hay dos guardianes: uno siempre miente y el otro siempre dice la verdad. Puedes hacer UNA sola pregunta. ¿Qué pregunta garantiza encontrar el camino a la libertad?', options: ['"¿Eres tú el que dice la verdad?"', '"¿Qué diría el otro guardián si le preguntara cuál es el camino a la libertad?"', '"¿Cuál es el camino a la libertad?"', '"¿El otro guardián mentiría sobre tu identidad?"'], correct: 1, explanation: 'Al preguntar "¿Qué diría el otro?", ambos te señalarán el camino de la muerte. Toma el camino OPUESTO.', difficulty: 'hard', points: 50, timeLimit: 45 },
  { id: 2, category: 'Lógica', question: 'Si P → Q y Q → R son verdaderas, ¿cuál es NECESARIAMENTE verdadera?', options: ['R → P', '¬P → ¬R', 'P → R', 'R → Q'], correct: 2, explanation: 'Silogismo hipotético: transitividad de la implicación. P→Q y Q→R implica P→R.', difficulty: 'medium', points: 30, timeLimit: 30 },
  { id: 3, category: 'Lógica', question: 'En el problema de Monty Hall, si el presentador SIEMPRE abre una puerta con cabra y ofrece cambiar, ¿cuál es la probabilidad de ganar si cambias?', options: ['1/2', '2/3', '3/4', '1/3'], correct: 1, explanation: 'Cambiar da 2/3 de probabilidad. El presentador concentra la probabilidad en la otra puerta.', difficulty: 'hard', points: 50, timeLimit: 40 },
  { id: 4, category: 'Matemáticas', question: '¿Cuál es el valor de Σ(1/n²) para n=1 hasta ∞?', options: ['π²/6', 'π/4', 'e/2', 'ln(2)'], correct: 0, explanation: 'El problema de Basilea resuelto por Euler: Σ(1/n²) = π²/6 ≈ 1.6449.', difficulty: 'impossible', points: 200, timeLimit: 60 },
  { id: 5, category: 'Matemáticas', question: 'Si f(x) = x³ - 6x² + 11x - 6, ¿cuántas raíces reales tiene f(x) = 0?', options: ['1', '2', '3', '0'], correct: 2, explanation: 'f(x) = (x-1)(x-2)(x-3). Raíces: x=1, x=2, x=3.', difficulty: 'hard', points: 50, timeLimit: 45 },
  { id: 6, category: 'Ciencia', question: 'El principio de incertidumbre de Heisenberg establece que:', options: ['La energía siempre se conserva', 'No se puede conocer simultáneamente con precisión arbitraria la posición y el momento', 'Los electrones orbitan en trayectorias definidas', 'La luz solo es onda'], correct: 1, explanation: 'Δx·Δp ≥ ℏ/2. Es un límite fundamental de la naturaleza.', difficulty: 'hard', points: 50, timeLimit: 40 },
  { id: 7, category: 'Ciencia', question: '¿Qué establece el teorema de incompletitud de Gödel?', options: ['Las matemáticas son inconsistentes', 'En cualquier sistema consistente suficientemente potente, hay proposiciones verdaderas indemostrables', 'Todo problema tiene solución', 'La lógica es inútil'], correct: 1, explanation: 'Gödel: cualquier sistema formal que incluya aritmética básica tiene enunciados verdaderos pero indemostrables.', difficulty: 'hard', points: 50, timeLimit: 45 },
  { id: 8, category: 'Patrones', question: 'En "Look and Say" de Conway: 1, 11, 21, 1211, 111221... ¿Siguiente término?', options: ['312211', '123321', '212211', '312221'], correct: 0, explanation: 'Se "lee" el anterior: "tres unos, dos doses, un uno" = 312211.', difficulty: 'hard', points: 50, timeLimit: 40 },
  { id: 9, category: 'Acertijos', question: 'Cuanto más me quitas, más grande me hago. ¿Qué soy?', options: ['Un agujero', 'El tiempo', 'La deuda', 'El conocimiento'], correct: 0, explanation: 'Un agujero: cuanto más tierra quitas, más grande se hace.', difficulty: 'medium', points: 30, timeLimit: 25 },
  { id: 10, category: 'Acertijos', question: 'Tengo ciudades pero no casas, montañas pero no árboles, agua pero no peces. ¿Qué soy?', options: ['Un sueño', 'Un mapa', 'Una pintura', 'Un videojuego'], correct: 1, explanation: 'Un mapa representa todo eso sin contener los objetos reales.', difficulty: 'medium', points: 30, timeLimit: 25 },
];

const roulettePrizes = [
  { label: '10 pts', value: 10, color: '#8B5CF6', type: 'points' as const },
  { label: '50 pts', value: 50, color: '#EC4899', type: 'points' as const },
  { label: '100 coins', value: 100, color: '#F59E0B', type: 'coins' as const },
  { label: '200 pts', value: 200, color: '#10B981', type: 'points' as const },
  { label: '500 coins', value: 500, color: '#EF4444', type: 'coins' as const },
  { label: 'x2 Multi', value: 2, color: '#6366F1', type: 'multiplier' as const },
  { label: '1000 pts', value: 1000, color: '#14B8A6', type: 'points' as const },
  { label: 'JACKPOT', value: 5000, color: '#FFD700', type: 'jackpot' as const },
];

// ==================== MAIN APP ====================
export default function App() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [streak, setStreak] = useState(0);
  const [usedChallenges, setUsedChallenges] = useState<number[]>([]);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [rouletteSpinning, setRouletteSpinning] = useState(false);
  const [rouletteResult, setRouletteResult] = useState<number | null>(null);
  const [rouletteAngle, setRouletteAngle] = useState(0);
  const [betAmount, setBetAmount] = useState(50);
  const [betResult, setBetResult] = useState<'win' | 'lose' | null>(null);
  const [dailyClaimed, setDailyClaimed] = useState(false);
  
  // Auth states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load user from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('mindgym_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setScreen('home');
    } else {
      setTimeout(() => setScreen('login'), 2000);
    }
  }, []);

  // Save user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('mindgym_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  // Timer countdown
  useEffect(() => {
    if (timerActive && timer > 0) {
      timerRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            if (selectedAnswer === null && currentChallenge) {
              handleTimeout();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerActive]);

  // Auth functions
  const handleRegister = () => {
    if (!registerUsername || !registerEmail || !registerPassword) {
      setAuthError('Todos los campos son obligatorios');
      return;
    }
    if (registerPassword.length < 6) {
      setAuthError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    
    const users = JSON.parse(localStorage.getItem('mindgym_users') || '[]');
    if (users.find((u: any) => u.email === registerEmail)) {
      setAuthError('Este email ya está registrado');
      return;
    }

    const newUser: UserData = {
      username: registerUsername,
      email: registerEmail,
      password: registerPassword,
      points: 100,
      virtualMoney: 50,
      xp: 0,
      level: 1,
      streak: 0,
      bestStreak: 0,
      totalAnswered: 0,
      correctAnswers: 0,
      joinDate: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('mindgym_users', JSON.stringify(users));
    setCurrentUser(newUser);
    setScreen('home');
    confetti({ particleCount: 200, spread: 120, origin: { y: 0.5 } });
  };

  const handleLogin = () => {
    if (!loginEmail || !loginPassword) {
      setAuthError('Email y contraseña son obligatorios');
      return;
    }

    const users = JSON.parse(localStorage.getItem('mindgym_users') || '[]');
    const user = users.find((u: any) => u.email === loginEmail && u.password === loginPassword);
    
    if (!user) {
      setAuthError('Email o contraseña incorrectos');
      return;
    }

    setCurrentUser(user);
    setScreen('home');
    setAuthError('');
  };

  const handleLogout = () => {
    localStorage.removeItem('mindgym_user');
    setCurrentUser(null);
    setScreen('login');
    setLoginEmail('');
    setLoginPassword('');
  };

  const updateUser = (updates: Partial<UserData>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
  };

  const handleTimeout = () => {
    setSelectedAnswer(-1);
    setShowExplanation(true);
    setIsCorrect(false);
    setStreak(0);
    if (currentUser) {
      updateUser({ totalAnswered: currentUser.totalAnswered + 1, streak: 0 });
    }
    setUsedChallenges(prev => [...prev, currentChallenge!.id]);
  };

  const categories = [
    { name: 'Lógica', icon: Brain, color: 'from-violet-500 to-purple-600', description: 'Silogismos y paradojas', count: challenges.filter(c => c.category === 'Lógica').length },
    { name: 'Matemáticas', icon: Zap, color: 'from-amber-500 to-orange-600', description: 'Cálculo y teoría', count: challenges.filter(c => c.category === 'Matemáticas').length },
    { name: 'Ciencia', icon: Globe, color: 'from-emerald-500 to-teal-600', description: 'Física y más', count: challenges.filter(c => c.category === 'Ciencia').length },
    { name: 'Patrones', icon: Puzzle, color: 'from-rose-500 to-pink-600', description: 'Secuencias', count: challenges.filter(c => c.category === 'Patrones').length },
    { name: 'Acertijos', icon: Target, color: 'from-cyan-500 to-blue-600', description: 'Enigmas', count: challenges.filter(c => c.category === 'Acertijos').length },
  ];

  const getLevelTitle = (lvl: number) => {
    if (lvl >= 20) return '🌌 Entidad Cósmica';
    if (lvl >= 15) return '👑 Emperador del Saber';
    if (lvl >= 10) return '🔮 Oráculo Supremo';
    if (lvl >= 7) return '🧠 Genio Supremo';
    if (lvl >= 4) return '💡 Pensador Agudo';
    return '🌱 Aspirante';
  };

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
    setTimer(random.timeLimit);
    setTimerActive(true);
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
    setTimer(random.timeLimit);
    setTimerActive(true);
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null || !currentUser) return;
    setTimerActive(false);
    setSelectedAnswer(index);
    setShowExplanation(true);
    
    const correct = index === currentChallenge?.correct;
    setIsCorrect(correct);
    
    if (correct) {
      const streakMultiplier = streak >= 10 ? 5 : streak >= 5 ? 3 : streak >= 3 ? 2 : 1;
      const timeBonus = Math.floor(timer / 5) * 5;
      const earnedPoints = (currentChallenge!.points + timeBonus) * streakMultiplier;
      const newStreak = streak + 1;
      const newXp = currentUser.xp + 50;
      const newLevel = Math.floor(newXp / 100) + 1;
      
      setLastPointsEarned(earnedPoints);
      setStreak(newStreak);
      
      updateUser({
        points: currentUser.points + earnedPoints,
        virtualMoney: currentUser.virtualMoney + Math.floor(earnedPoints / 2),
        xp: newXp,
        level: newLevel,
        streak: newStreak,
        bestStreak: Math.max(currentUser.bestStreak, newStreak),
        totalAnswered: currentUser.totalAnswered + 1,
        correctAnswers: currentUser.correctAnswers + 1,
      });
      
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
      if (newLevel > currentUser.level) {
        setTimeout(() => confetti({ particleCount: 300, spread: 160, origin: { y: 0.5 } }), 500);
      }
    } else {
      setStreak(0);
      updateUser({
        totalAnswered: currentUser.totalAnswered + 1,
        streak: 0,
      });
    }
    
    setUsedChallenges(prev => [...prev, currentChallenge!.id]);
  };

  const nextChallenge = () => {
    setSelectedAnswer(null);
    setShowExplanation(false);
    setIsCorrect(null);
    const available = challenges.filter(c => {
      if (selectedCategory && c.category !== selectedCategory) return false;
      if (usedChallenges.includes(c.id)) return false;
      return true;
    });
    
    let next;
    if (available.length === 0) {
      setUsedChallenges([]);
      const pool = selectedCategory ? challenges.filter(c => c.category === selectedCategory) : challenges;
      next = pool[Math.floor(Math.random() * pool.length)];
    } else {
      next = available[Math.floor(Math.random() * available.length)];
    }
    
    setCurrentChallenge(next);
    setTimer(next.timeLimit);
    setTimerActive(true);
  };

  const spinRoulette = () => {
    if (!currentUser || currentUser.points < 100 || rouletteSpinning) return;
    updateUser({ points: currentUser.points - 100 });
    setRouletteSpinning(true);
    setRouletteResult(null);
    
    const randomIndex = Math.floor(Math.random() * roulettePrizes.length);
    const segmentAngle = 360 / roulettePrizes.length;
    const targetAngle = 360 * 5 + (360 - randomIndex * segmentAngle - segmentAngle / 2);
    
    setRouletteAngle(targetAngle);
    
    setTimeout(() => {
      setRouletteSpinning(false);
      setRouletteResult(randomIndex);
      const prize = roulettePrizes[randomIndex];
      
      if (prize.type === 'points') updateUser({ points: currentUser.points - 100 + prize.value });
      else if (prize.type === 'coins') updateUser({ virtualMoney: currentUser.virtualMoney + prize.value });
      else if (prize.type === 'multiplier') updateUser({ points: currentUser.points - 100 + 500 });
      else if (prize.type === 'jackpot') {
        updateUser({ 
          points: currentUser.points - 100 + 5000,
          virtualMoney: currentUser.virtualMoney + 1000
        });
        confetti({ particleCount: 500, spread: 200, origin: { y: 0.5 } });
      }
      
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 } });
    }, 4000);
  };

  const placeBet = (choice: 'higher' | 'lower') => {
    if (!currentUser || currentUser.points < betAmount) return;
    
    const nextNumber = Math.floor(Math.random() * 100) + 1;
    const currentNumber = Math.floor(Math.random() * 100) + 1;
    const won = (choice === 'higher' && nextNumber > currentNumber) || (choice === 'lower' && nextNumber < currentNumber);
    
    if (won) {
      updateUser({ points: currentUser.points - betAmount + (betAmount * 2) });
      setBetResult('win');
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    } else {
      updateUser({ points: currentUser.points - betAmount });
      setBetResult('lose');
    }
    
    setTimeout(() => setBetResult(null), 2000);
  };

  const claimDaily = () => {
    if (!currentUser || dailyClaimed) return;
    setDailyClaimed(true);
    const reward = Math.floor(Math.random() * 500) + 200;
    updateUser({
      points: currentUser.points + reward,
      virtualMoney: currentUser.virtualMoney + Math.floor(reward / 2),
    });
    confetti({ particleCount: 200, spread: 120, origin: { y: 0.5 } });
  };

  const difficultyColor = (d: string) => {
    if (d === 'medium') return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    if (d === 'hard') return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
    if (d === 'extreme') return 'bg-red-500/20 text-red-300 border-red-500/30';
    return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
  };

  const difficultyLabel = (d: string) => {
    if (d === 'medium') return '⚡ Difícil';
    if (d === 'hard') return '🔥 Muy Difícil';
    if (d === 'extreme') return '💀 Extremo';
    return '☠️ Imposible';
  };

  // ==================== RENDER ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-4 min-h-screen flex flex-col">
        {/* Header */}
        {currentUser && screen !== 'splash' && screen !== 'login' && screen !== 'register' && (
          <header className="flex items-center justify-between mb-4 flex-wrap gap-2">
            {screen !== 'home' ? (
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => setScreen('home')} className="p-2 rounded-xl bg-white/10">
                <ArrowLeft size={18} />
              </motion.button>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Brain size={16} />
                </div>
                <span className="font-bold text-sm hidden sm:inline">MindGym</span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <button onClick={() => setScreen('wallet')} className="flex items-center gap-1 bg-amber-500/20 px-2 py-1 rounded-full">
                <Coins size={11} className="text-amber-400" />
                <span className="text-[10px] font-bold text-amber-300">{currentUser.virtualMoney.toLocaleString()}</span>
              </button>
              <div className="flex items-center gap-1 bg-purple-500/20 px-2 py-1 rounded-full">
                <Sparkles size={11} className="text-purple-400" />
                <span className="text-[10px] font-bold text-purple-300">{currentUser.points.toLocaleString()}</span>
              </div>
              <button onClick={() => setScreen('profile')} className="p-1.5 rounded-full bg-white/10">
                <User size={12} />
              </button>
            </div>
          </header>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pb-20">
          <AnimatePresence mode="wait">
            {/* SPLASH */}
            {screen === 'splash' && (
              <motion.div key="splash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center min-h-screen">
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-center">
                  <div className="text-7xl mb-4">🧠</div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 bg-clip-text text-transparent">MindGym</h1>
                  <p className="text-slate-400 text-sm mt-2">Entrena tu mente. Gana premios reales.</p>
                </motion.div>
              </motion.div>
            )}

            {/* LOGIN */}
            {screen === 'login' && (
              <motion.div key="login" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex items-center justify-center min-h-screen">
                <div className="w-full max-w-md space-y-6">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🧠</div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">MindGym</h1>
                    <p className="text-slate-400 mt-2">Inicia sesión para continuar</p>
                  </div>

                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Email</label>
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full bg-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="tu@email.com"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Contraseña</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          className="w-full bg-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                          placeholder="••••••••"
                        />
                        <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    {authError && <p className="text-red-400 text-xs">{authError}</p>}
                    <motion.button whileTap={{ scale: 0.95 }} onClick={handleLogin} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-sm">
                      Iniciar Sesión
                    </motion.button>
                    <p className="text-center text-xs text-slate-400">
                      ¿No tienes cuenta?{' '}
                      <button onClick={() => { setScreen('register'); setAuthError(''); }} className="text-purple-400 font-bold">Regístrate</button>
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* REGISTER */}
            {screen === 'register' && (
              <motion.div key="register" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex items-center justify-center min-h-screen">
                <div className="w-full max-w-md space-y-6">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🎮</div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Crear Cuenta</h1>
                    <p className="text-slate-400 mt-2">Únete a MindGym hoy</p>
                  </div>

                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Nombre de usuario</label>
                      <input
                        type="text"
                        value={registerUsername}
                        onChange={(e) => setRegisterUsername(e.target.value)}
                        className="w-full bg-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="GenioMaster"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Email</label>
                      <input
                        type="email"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        className="w-full bg-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="tu@email.com"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Contraseña</label>
                      <input
                        type="password"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        className="w-full bg-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Mínimo 6 caracteres"
                      />
                    </div>
                    {authError && <p className="text-red-400 text-xs">{authError}</p>}
                    <motion.button whileTap={{ scale: 0.95 }} onClick={handleRegister} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-sm">
                      Crear Cuenta
                    </motion.button>
                    <p className="text-center text-xs text-slate-400">
                      ¿Ya tienes cuenta?{' '}
                      <button onClick={() => { setScreen('login'); setAuthError(''); }} className="text-purple-400 font-bold">Inicia sesión</button>
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* HOME */}
            {screen === 'home' && currentUser && (
              <motion.div key="home" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-4">
                {!dailyClaimed && (
                  <motion.button initial={{ scale: 0.9 }} animate={{ scale: 1 }} whileTap={{ scale: 0.95 }} onClick={claimDaily} className="w-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl p-3 flex items-center gap-3">
                    <div className="text-2xl">🎁</div>
                    <div className="text-left flex-1">
                      <div className="text-sm font-bold text-amber-300">¡Recompensa Diaria!</div>
                      <div className="text-[10px] text-slate-400">Toca para reclamar tu premio gratis</div>
                    </div>
                    <ChevronRight size={16} className="text-amber-400" />
                  </motion.button>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { icon: <Sparkles size={14} className="text-purple-400" />, value: currentUser.points.toLocaleString(), label: 'Puntos', bg: 'from-purple-500/10' },
                    { icon: <Coins size={14} className="text-amber-400" />, value: currentUser.virtualMoney.toLocaleString(), label: 'Monedas', bg: 'from-amber-500/10' },
                    { icon: <Flame size={14} className="text-orange-400" />, value: currentUser.streak.toString(), label: 'Racha', bg: 'from-orange-500/10' },
                    { icon: <Star size={14} className="text-pink-400" />, value: `Nv.${currentUser.level}`, label: getLevelTitle(currentUser.level).split(' ')[0], bg: 'from-pink-500/10' },
                  ].map((stat, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`bg-gradient-to-br ${stat.bg} to-transparent rounded-xl p-2 border border-white/5 text-center`}>
                      <div className="flex justify-center mb-1">{stat.icon}</div>
                      <div className="text-sm font-bold">{stat.value}</div>
                      <div className="text-[8px] text-slate-400">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>

                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-slate-300">{getLevelTitle(currentUser.level)}</span>
                    <span className="text-[9px] text-slate-500">{currentUser.xp % 100}/100 XP</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-1.5">
                    <motion.div className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full" animate={{ width: `${currentUser.xp % 100}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={startRandom} className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-3 text-center">
                    <span className="text-lg">🎲</span>
                    <div className="text-[10px] font-bold mt-1">Aleatorio</div>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('daily')} className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-3 text-center">
                    <span className="text-lg">📅</span>
                    <div className="text-[10px] font-bold mt-1">Diarios</div>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('roulette')} className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl p-3 text-center">
                    <span className="text-lg">🎰</span>
                    <div className="text-[10px] font-bold mt-1">Ruleta</div>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('bet')} className="bg-gradient-to-r from-red-600 to-rose-600 rounded-xl p-3 text-center">
                    <span className="text-lg">🎯</span>
                    <div className="text-[10px] font-bold mt-1">Apuestas</div>
                  </motion.button>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">Categorías</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {categories.map((cat, i) => (
                      <motion.button key={cat.name} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} whileTap={{ scale: 0.95 }} onClick={() => startCategory(cat.name)} className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10">
                        <div className={`p-2 rounded-lg bg-gradient-to-br ${cat.color}`}>
                          <cat.icon size={14} />
                        </div>
                        <div className="text-left">
                          <div className="text-[11px] font-semibold">{cat.name}</div>
                          <div className="text-[8px] text-slate-500">{cat.count} desafíos</div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">Menú Principal</h2>
                  {[
                    { icon: <Trophy size={16} />, label: 'Torneos', screen: 'tournaments' as Screen, color: 'from-amber-500/20 border-amber-500/20' },
                    { icon: <Target size={16} />, label: 'Misiones', screen: 'missions' as Screen, color: 'from-emerald-500/20 border-emerald-500/20' },
                    { icon: <ShoppingBag size={16} />, label: 'Tienda de Premios', screen: 'store' as Screen, color: 'from-pink-500/20 border-pink-500/20' },
                    { icon: <TrendingUp size={16} />, label: 'Ranking Global', screen: 'ranking' as Screen, color: 'from-blue-500/20 border-blue-500/20' },
                    { icon: <Award size={16} />, label: 'Logros', screen: 'achievements' as Screen, color: 'from-cyan-500/20 border-cyan-500/20' },
                    { icon: <CreditCard size={16} />, label: 'Retirar Premios', screen: 'withdraw' as Screen, color: 'from-green-500/20 border-green-500/20' },
                  ].map((item, i) => (
                    <motion.button key={item.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} whileTap={{ scale: 0.98 }} onClick={() => setScreen(item.screen)} className={`w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${item.color} border`}>
                      <div className="text-slate-200">{item.icon}</div>
                      <div className="text-left flex-1">
                        <div className="text-xs font-bold">{item.label}</div>
                      </div>
                      <ChevronRight size={14} className="text-slate-500" />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* CHALLENGE */}
            {screen === 'challenge' && currentChallenge && currentUser && (
              <motion.div key="challenge" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-3 max-w-2xl mx-auto">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{currentChallenge.category}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${difficultyColor(currentChallenge.difficulty)}`}>
                    {difficultyLabel(currentChallenge.difficulty)}
                  </span>
                </div>

                <div className="relative">
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <motion.div className={`h-2 rounded-full ${timer <= 10 ? 'bg-red-500' : timer <= 20 ? 'bg-amber-500' : 'bg-emerald-500'}`} animate={{ width: `${(timer / currentChallenge.timeLimit) * 100}%` }} />
                  </div>
                  <div className="absolute right-0 -top-5 text-xs font-mono font-bold">
                    <Timer size={10} className="inline mr-1" />
                    <span className={timer <= 10 ? 'text-red-400' : 'text-slate-300'}>{timer}s</span>
                  </div>
                </div>

                {currentUser.streak >= 3 && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
                    <span className="text-[10px] bg-gradient-to-r from-orange-500 to-red-500 px-3 py-0.5 rounded-full font-bold">
                      🔥 Racha x{currentUser.streak >= 10 ? '5' : currentUser.streak >= 5 ? '3' : '2'}
                    </span>
                  </motion.div>
                )}

                <motion.div key={currentChallenge.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <p className="text-sm font-medium leading-relaxed">{currentChallenge.question}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-purple-400 font-bold">+{currentChallenge.points} pts</span>
                    <span className="text-[10px] text-slate-500">⏱ +{Math.floor(timer/5)*5} bonus</span>
                  </div>
                </motion.div>

                <div className="space-y-2">
                  {currentChallenge.options.map((option, i) => {
                    let style = 'bg-white/5 border-white/10 hover:border-white/30';
                    if (selectedAnswer !== null) {
                      if (i === currentChallenge.correct) style = 'bg-emerald-500/20 border-emerald-500/50';
                      else if (i === selectedAnswer && i !== currentChallenge.correct) style = 'bg-red-500/20 border-red-500/50';
                      else style = 'bg-white/5 border-white/5 opacity-40';
                    }
                    return (
                      <motion.button key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} whileTap={selectedAnswer === null ? { scale: 0.97 } : {}} onClick={() => handleAnswer(i)} disabled={selectedAnswer !== null} className={`w-full text-left p-3 rounded-xl border flex items-center gap-2 ${style}`}>
                        <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold flex-shrink-0">{String.fromCharCode(65 + i)}</span>
                        <span className="flex-1 text-xs leading-relaxed">{option}</span>
                        {selectedAnswer !== null && i === currentChallenge.correct && <Check size={14} className="text-emerald-400" />}
                        {selectedAnswer === i && i !== currentChallenge.correct && <X size={14} className="text-red-400" />}
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {showExplanation && isCorrect && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                      <span className="inline-block bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-1 rounded-full text-xs font-bold">
                        +{lastPointsEarned} puntos
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showExplanation && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className={`p-3 rounded-xl border ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                        <span className={`font-bold text-xs ${isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>{isCorrect ? '✅ ¡Correcto!' : selectedAnswer === -1 ? '⏰ ¡Tiempo!' : '❌ Incorrecto'}</span>
                        <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{currentChallenge.explanation}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {selectedAnswer !== null && (
                  <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.95 }} onClick={nextChallenge} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-sm">
                    Siguiente →
                  </motion.button>
                )}
              </motion.div>
            )}

            {/* Other screens simplified for space */}
            {screen === 'wallet' && currentUser && (
              <motion.div key="wallet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4 max-w-2xl mx-auto">
                <div className="text-center py-3">
                  <div className="text-4xl mb-2">💰</div>
                  <h2 className="text-lg font-bold">Billetera</h2>
                </div>
                <div className="bg-gradient-to-br from-amber-500/20 to-yellow-600/10 rounded-2xl p-5 border border-amber-500/20 text-center">
                  <Coins size={24} className="text-amber-400 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-amber-300">{currentUser.virtualMoney.toLocaleString()}</div>
                  <div className="text-xs text-slate-400">Monedas Virtuales</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-center">
                    <div className="text-xs text-slate-400">Puntos</div>
                    <div className="text-lg font-bold text-purple-400">{currentUser.points.toLocaleString()}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-center">
                    <div className="text-xs text-slate-400">Nivel</div>
                    <div className="text-lg font-bold text-pink-400">{currentUser.level}</div>
                  </div>
                </div>
              </motion.div>
            )}

            {screen === 'profile' && currentUser && (
              <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4 max-w-2xl mx-auto">
                <div className="text-center py-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mx-auto flex items-center justify-center text-3xl mb-3">🧠</div>
                  <h2 className="text-lg font-bold">{currentUser.username}</h2>
                  <p className="text-xs text-slate-400">{currentUser.email}</p>
                  <p className="text-xs text-slate-400 mt-1">{getLevelTitle(currentUser.level)}</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                    <div className="text-lg font-bold">{currentUser.correctAnswers}</div>
                    <div className="text-[9px] text-slate-400">Aciertos</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                    <div className="text-lg font-bold">{currentUser.totalAnswered > 0 ? Math.round((currentUser.correctAnswers / currentUser.totalAnswered) * 100) : 0}%</div>
                    <div className="text-[9px] text-slate-400">Precisión</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                    <div className="text-lg font-bold">{currentUser.bestStreak}</div>
                    <div className="text-[9px] text-slate-400">Mejor racha</div>
                  </div>
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={handleLogout} className="w-full py-3 rounded-xl bg-red-500/20 border border-red-500/30 font-bold text-sm flex items-center justify-center gap-2 text-red-400">
                  <LogOut size={16} /> Cerrar Sesión
                </motion.button>
              </motion.div>
            )}

            {/* Placeholder screens */}
            {(screen === 'tournaments' || screen === 'missions' || screen === 'daily' || screen === 'roulette' || screen === 'ranking' || screen === 'clan' || screen === 'achievements' || screen === 'store' || screen === 'withdraw' || screen === 'bet') && currentUser && (
              <motion.div key={screen} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-20">
                <div className="text-4xl mb-4">🚧</div>
                <h2 className="text-lg font-bold mb-2">Próximamente</h2>
                <p className="text-sm text-slate-400">Esta función estará disponible pronto</p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom Navigation */}
        {currentUser && screen !== 'splash' && screen !== 'login' && screen !== 'register' && (
          <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-white/10 px-4 py-2 z-40">
            <div className="max-w-6xl mx-auto flex justify-around">
              {[
                { icon: <Brain size={18} />, label: 'Inicio', screen: 'home' as Screen },
                { icon: <Trophy size={18} />, label: 'Torneos', screen: 'tournaments' as Screen },
                { icon: <Gift size={18} />, label: 'Premios', screen: 'store' as Screen },
                { icon: <TrendingUp size={18} />, label: 'Ranking', screen: 'ranking' as Screen },
                { icon: <User size={18} />, label: 'Perfil', screen: 'profile' as Screen },
              ].map((item) => (
                <motion.button key={item.label} whileTap={{ scale: 0.9 }} onClick={() => setScreen(item.screen)} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg ${screen === item.screen ? 'text-purple-400' : 'text-slate-500'}`}>
                  {item.icon}
                  <span className="text-[8px]">{item.label}</span>
                </motion.button>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
