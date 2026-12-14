import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Lightbulb, Trophy, Zap, ArrowLeft, Star, ChevronRight, Check, X, Flame, Target, Puzzle, ShoppingBag, Coins, Crown, Lock, Sparkles, Users, Timer, Gift, TrendingUp, Award, Calendar, Settings, User, CreditCard, Clock, Globe } from 'lucide-react';
import confetti from 'canvas-confetti';

// ==================== TYPES ====================
type Screen = 'splash' | 'home' | 'challenge' | 'shop' | 'wallet' | 'tournaments' | 'missions' | 'daily' | 'roulette' | 'ranking' | 'clan' | 'profile' | 'settings' | 'bet' | 'achievements' | 'store' | 'withdraw' | 'leaderboard';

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

type Tournament = {
  id: string;
  name: string;
  prize: string;
  entry: number;
  players: number;
  maxPlayers: number;
  timeLeft: string;
  status: 'open' | 'live' | 'finished';
};

type Mission = {
  id: string;
  title: string;
  description: string;
  reward: number;
  rewardType: 'points' | 'coins' | 'prize';
  progress: number;
  target: number;
  icon: string;
};

type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: number;
  reward: number;
  category: string;
};

type RealPrize = {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  category: 'gift-card' | 'crypto' | 'cash' | 'product';
  value: string;
};

// ==================== DATA ====================
const challenges: Challenge[] = [
  // LÓGICA
  { id: 1, category: 'Lógica', question: 'Un lógico llega a una bifurcación. Un camino lleva a la libertad, el otro a la muerte. Hay dos guardianes: uno siempre miente y el otro siempre dice la verdad. Puedes hacer UNA sola pregunta. ¿Qué pregunta garantiza encontrar el camino a la libertad?', options: ['"¿Eres tú el que dice la verdad?"', '"¿Qué diría el otro guardián si le preguntara cuál es el camino a la libertad?"', '"¿Cuál es el camino a la libertad?"', '"¿El otro guardián mentiría sobre tu identidad?"'], correct: 1, explanation: 'Al preguntar "¿Qué diría el otro?", ambos te señalarán el camino de la muerte. Toma el camino OPUESTO.', difficulty: 'hard', points: 50, timeLimit: 45 },
  { id: 2, category: 'Lógica', question: 'Tres dioses: Verdad, Falsedad y Aleatorio. No sabes quién es quién. Haz 3 preguntas de sí/no para identificarlos. ¿Cuál es la estrategia correcta?', options: ['Preguntar a cada uno si es Verdad', 'Usar preguntas contrafácticas para primero identificar a uno que no sea Aleatorio', 'Es imposible resolverlo', 'Preguntar directamente quién es Aleatorio'], correct: 1, explanation: 'La primera pregunta debe identificar a alguien que NO sea Aleatorio usando preguntas contrafácticas anidadas.', difficulty: 'impossible', points: 200, timeLimit: 60 },
  { id: 3, category: 'Lógica', question: 'Si P → Q y Q → R son verdaderas, ¿cuál es NECESARIAMENTE verdadera?', options: ['R → P', '¬P → ¬R', 'P → R', 'R → Q'], correct: 2, explanation: 'Silogismo hipotético: transitividad de la implicación. P→Q y Q→R implica P→R.', difficulty: 'medium', points: 30, timeLimit: 30 },
  { id: 4, category: 'Lógica', question: 'En el problema de Monty Hall, si el presentador SIEMPRE abre una puerta con cabra y ofrece cambiar, ¿cuál es la probabilidad de ganar si cambias?', options: ['1/2', '2/3', '3/4', '1/3'], correct: 1, explanation: 'Cambiar da 2/3 de probabilidad. El presentador concentra la probabilidad en la otra puerta.', difficulty: 'hard', points: 50, timeLimit: 40 },
  { id: 5, category: 'Lógica', question: 'El argumento: "Si llueve, la calle está mojada. La calle está mojada. Por lo tanto, llueve." ¿Es válido?', options: ['Sí, es modus ponens', 'No, es falacia de afirmación del consecuente', 'Sí, es silogismo válido', 'No, es falacia de negación del antecedente'], correct: 1, explanation: 'Es la falacia de afirmación del consecuente. La calle puede estar mojada por otras razones (limpieza, riego, etc).', difficulty: 'hard', points: 50, timeLimit: 35 },
  
  // MATEMÁTICAS
  { id: 6, category: 'Matemáticas', question: '¿Cuál es el valor de Σ(1/n²) para n=1 hasta ∞?', options: ['π²/6', 'π/4', 'e/2', 'ln(2)'], correct: 0, explanation: 'El problema de Basilea resuelto por Euler: Σ(1/n²) = π²/6 ≈ 1.6449.', difficulty: 'impossible', points: 200, timeLimit: 60 },
  { id: 7, category: 'Matemáticas', question: 'Si f(x) = x³ - 6x² + 11x - 6, ¿cuántas raíces reales tiene f(x) = 0?', options: ['1', '2', '3', '0'], correct: 2, explanation: 'f(x) = (x-1)(x-2)(x-3). Raíces: x=1, x=2, x=3.', difficulty: 'hard', points: 50, timeLimit: 45 },
  { id: 8, category: 'Matemáticas', question: '¿Cuál es la derivada de f(x) = ln(sen(x²))?', options: ['1/sen(x²)', '2x·cos(x²)/sen(x²)', 'cos(x²)/sen(x²)', '2x/sen(x²)'], correct: 1, explanation: 'Regla de la cadena: f\'(x) = [1/sen(x²)] · cos(x²) · 2x = 2x·cot(x²).', difficulty: 'hard', points: 50, timeLimit: 50 },
  { id: 9, category: 'Matemáticas', question: '¿Cuántos grafos no isomorfos existen con 4 vértices?', options: ['6', '11', '10', '8'], correct: 1, explanation: 'Con 4 vértices no etiquetados existen exactamente 11 grafos no isomorfos.', difficulty: 'impossible', points: 200, timeLimit: 60 },
  { id: 10, category: 'Matemáticas', question: 'La integral ∫₀^∞ e^(-x²) dx es igual a:', options: ['1', '√π/2', 'π/2', '√π'], correct: 1, explanation: 'Es la integral gaussiana. Su valor es √π/2 ≈ 0.8862.', difficulty: 'extreme', points: 100, timeLimit: 55 },
  { id: 11, category: 'Matemáticas', question: '¿Cuál es el último dígito de 7^7^7^7? (torre de potencias)', options: ['3', '7', '9', '1'], correct: 0, explanation: 'Se calcula módulo 10 usando el ciclo de potencias de 7 (7,9,3,1) y la torre de potencias módulo 4.', difficulty: 'impossible', points: 200, timeLimit: 90 },
  
  // CIENCIA
  { id: 12, category: 'Ciencia', question: 'El principio de incertidumbre de Heisenberg establece que:', options: ['La energía siempre se conserva', 'No se puede conocer simultáneamente con precisión arbitraria la posición y el momento', 'Los electrones orbitan en trayectorias definidas', 'La luz solo es onda'], correct: 1, explanation: 'Δx·Δp ≥ ℏ/2. Es un límite fundamental de la naturaleza.', difficulty: 'hard', points: 50, timeLimit: 40 },
  { id: 13, category: 'Ciencia', question: 'La entropía de un agujero negro según Bekenstein-Hawking es proporcional a:', options: ['Su masa al cubo', 'El área de su horizonte de eventos', 'Su radio al cuadrado', 'Su volumen'], correct: 1, explanation: 'S = kA·c³/(4ℏG). Proporcional al ÁREA, no al volumen. Base del principio holográfico.', difficulty: 'extreme', points: 100, timeLimit: 55 },
  { id: 14, category: 'Ciencia', question: 'La paradoja EPR cuestiona la mecánica cuántica porque sugiere:', options: ['Que la energía no se conserva', 'Que el entrelazamiento implica comunicación superlumínica', 'Que los átomos no pueden estar en superposición', 'Que Pauli se equivoca'], correct: 1, explanation: 'Einstein: "acción fantasmal a distancia". Bell demostró que las correlaciones son reales pero NO permiten comunicación FTL.', difficulty: 'extreme', points: 100, timeLimit: 50 },
  { id: 15, category: 'Ciencia', question: '¿Qué establece el teorema de incompletitud de Gödel?', options: ['Las matemáticas son inconsistentes', 'En cualquier sistema consistente suficientemente potente, hay proposiciones verdaderas indemostrables', 'Todo problema tiene solución', 'La lógica es inútil'], correct: 1, explanation: 'Gödel: cualquier sistema formal que incluya aritmética básica tiene enunciados verdaderos pero indemostrables.', difficulty: 'hard', points: 50, timeLimit: 45 },
  { id: 16, category: 'Ciencia', question: 'La conjetura de Riemann, si se demuestra, probaría que:', options: ['Todos los números primos son pares', 'Los ceros no triviales de la función zeta tienen parte real 1/2', 'π es racional', 'Existe un número primo más grande'], correct: 1, explanation: 'La hipótesis de Riemann afirma que todos los ceros no triviales de ζ(s) están en la línea crítica Re(s) = 1/2. Premio: $1,000,000.', difficulty: 'impossible', points: 200, timeLimit: 60 },
  
  // PATRONES
  { id: 17, category: 'Patrones', question: 'En la sucesión de Golomb: 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6... ¿Cuántas veces aparece el 10?', options: ['4 veces', '5 veces', '6 veces', '10 veces'], correct: 2, explanation: 'El número n aparece f(n) veces, donde f es la propia sucesión. f(10) = 6.', difficulty: 'extreme', points: 100, timeLimit: 55 },
  { id: 18, category: 'Patrones', question: 'La constante de Kaprekar para 4 dígitos es 6174. ¿Máximo de iteraciones para llegar desde cualquier número?', options: ['5', '7', '10', '3'], correct: 1, explanation: 'El proceso de Kaprekar siempre llega a 6174 en máximo 7 iteraciones.', difficulty: 'extreme', points: 100, timeLimit: 50 },
  { id: 19, category: 'Patrones', question: 'En "Look and Say" de Conway: 1, 11, 21, 1211, 111221... ¿Siguiente término?', options: ['312211', '123321', '212211', '312221'], correct: 0, explanation: 'Se "lee" el anterior: "tres unos, dos doses, un uno" = 312211.', difficulty: 'hard', points: 50, timeLimit: 40 },
  { id: 20, category: 'Patrones', question: '¿Cuál es el término 100 de la sucesión de Fibonacci módulo 3?', options: ['0', '1', '2', 'No se puede determinar'], correct: 0, explanation: 'La sucesión de Fibonacci módulo 3 tiene periodo 8 (periodo de Pisano). F(100) mod 3 = F(100 mod 8) mod 3 = F(4) mod 3 = 3 mod 3 = 0.', difficulty: 'impossible', points: 200, timeLimit: 90 },
  
  // ACERTIJOS
  { id: 21, category: 'Acertijos', question: 'Cuanto más me quitas, más grande me hago. ¿Qué soy?', options: ['Un agujero', 'El tiempo', 'La deuda', 'El conocimiento'], correct: 0, explanation: 'Un agujero: cuanto más tierra quitas, más grande se hace.', difficulty: 'medium', points: 30, timeLimit: 25 },
  { id: 22, category: 'Acertijos', question: 'Tengo ciudades pero no casas, montañas pero no árboles, agua pero no peces. ¿Qué soy?', options: ['Un sueño', 'Un mapa', 'Una pintura', 'Un videojuego'], correct: 1, explanation: 'Un mapa representa todo eso sin contener los objetos reales.', difficulty: 'medium', points: 30, timeLimit: 25 },
  { id: 23, category: 'Acertijos', question: 'Un hombre empuja su auto hasta un hotel y grita: "¡Estoy en la ruina!" ¿Por qué?', options: ['Se quedó sin gasolina', 'Está jugando Monopoly', 'El auto se averió', 'Tuvo un accidente'], correct: 1, explanation: 'Está jugando Monopoly. Su ficha (auto) cayó en la propiedad de otro jugador con hoteles y no puede pagar.', difficulty: 'hard', points: 50, timeLimit: 35 },
  { id: 24, category: 'Acertijos', question: '5 máquinas hacen 5 piezas en 5 minutos. ¿Cuánto tardan 100 máquinas en hacer 100 piezas?', options: ['100 minutos', '5 minutos', '50 minutos', '20 minutos'], correct: 1, explanation: 'Cada máquina hace 1 pieza en 5 minutos. 100 máquinas en paralelo = 100 piezas en 5 minutos.', difficulty: 'hard', points: 50, timeLimit: 30 },
  { id: 25, category: 'Acertijos', question: 'Si me tienes, quieres compartirme. Si me compartes, ya no me tienes. ¿Qué soy?', options: ['El amor', 'Un secreto', 'El dinero', 'La felicidad'], correct: 1, explanation: 'Un secreto: si lo compartes, deja de ser secreto.', difficulty: 'medium', points: 30, timeLimit: 25 },
  
  // CULTURA GENERAL EXTREMA
  { id: 26, category: 'Cultura', question: '¿En qué año se demostró el Último Teorema de Fermat?', options: ['1993', '1995', '1997', '2000'], correct: 1, explanation: 'Andrew Wiles publicó la demostración final en 1995, tras corregir un error de 1993.', difficulty: 'extreme', points: 100, timeLimit: 45 },
  { id: 27, category: 'Cultura', question: '¿Qué filósofo escribió "Critica de la Razón Pura"?', options: ['Hegel', 'Kant', 'Nietzsche', 'Descartes'], correct: 1, explanation: 'Immanuel Kant publicó la Crítica de la Razón Pura en 1781, obra fundamental de la epistemología.', difficulty: 'medium', points: 30, timeLimit: 30 },
  { id: 28, category: 'Cultura', question: 'El problema P vs NP pregunta si:', options: ['Los números primos son infinitos', 'Todo problema cuya solución puede verificarse en tiempo polinomial también puede resolverse en tiempo polinomial', 'Existe un algoritmo universal', 'La computación cuántica es superior'], correct: 1, explanation: 'P vs NP: si puedes verificar rápido una solución, ¿puedes encontrarla rápido? Premio Clay: $1,000,000.', difficulty: 'hard', points: 50, timeLimit: 40 },
  { id: 29, category: 'Cultura', question: '¿Cuál es la constante de estructura fina (α) aproximadamente?', options: ['1/137', '1/256', '1/π', '1/e'], correct: 0, explanation: 'α ≈ 1/137.036. Es la constante que mide la fuerza de la interacción electromagnética.', difficulty: 'extreme', points: 100, timeLimit: 45 },
  { id: 30, category: 'Cultura', question: '¿Qué conjetura matemática fue resuelta por Grigori Perelmán en 2003?', options: ['Riemann', 'Poincaré', 'Goldbach', 'Collatz'], correct: 1, explanation: 'Perelmán demostró la conjetura de Poincaré. Rechazó la Medalla Fields y el premio del milenio ($1M).', difficulty: 'hard', points: 50, timeLimit: 40 },
];

const tournaments: Tournament[] = [
  { id: 't1', name: '🏆 Copa Mensual de Genios', prize: '$500 USD', entry: 500, players: 847, maxPlayers: 1000, timeLeft: '2d 14h', status: 'open' },
  { id: 't2', name: '⚡ Torneo Relámpago', prize: '$100 USD', entry: 100, players: 234, maxPlayers: 500, timeLeft: '45 min', status: 'live' },
  { id: 't3', name: '👑 Campeonato Élite', prize: '$2,000 USD', entry: 2000, players: 156, maxPlayers: 200, timeLeft: '5d 8h', status: 'open' },
  { id: 't4', name: '🎯 Desafío Diario', prize: '$25 USD', entry: 50, players: 1205, maxPlayers: 2000, timeLeft: '8h', status: 'open' },
  { id: 't5', name: '💎 Liga Diamante', prize: '$1,000 USD', entry: 1000, players: 89, maxPlayers: 100, timeLeft: '3d', status: 'open' },
  { id: 't6', name: '🌟 Torneo Semanal', prize: '$250 USD', entry: 250, players: 567, maxPlayers: 800, timeLeft: '4d 2h', status: 'open' },
];

const missions: Mission[] = [
  { id: 'm1', title: 'Racha Imparable', description: 'Responde 5 correctas seguidas', reward: 200, rewardType: 'points', progress: 3, target: 5, icon: '🔥' },
  { id: 'm2', title: 'Maratonista Mental', description: 'Responde 20 desafíos hoy', reward: 500, rewardType: 'coins', progress: 12, target: 20, icon: '🏃' },
  { id: 'm3', title: 'Genio Extremo', description: 'Completa 3 desafíos imposibles', reward: 1000, rewardType: 'points', progress: 1, target: 3, icon: '💀' },
  { id: 'm4', title: 'Coleccionista', description: 'Gana 5,000 monedas en total', reward: 250, rewardType: 'prize', progress: 3200, target: 5000, icon: '💰' },
  { id: 'm5', title: 'Explorador', description: 'Juega en todas las categorías', reward: 300, rewardType: 'points', progress: 3, target: 5, icon: '🗺️' },
  { id: 'm6', title: 'Perfeccionista', description: 'Obtén 100% de precisión en 10 desafíos', reward: 750, rewardType: 'coins', progress: 6, target: 10, icon: '🎯' },
  { id: 'm7', title: 'Torneo Master', description: 'Participa en 3 torneos', reward: 1500, rewardType: 'coins', progress: 1, target: 3, icon: '🏆' },
  { id: 'm8', title: 'Millonario Virtual', description: 'Acumula 50,000 monedas', reward: 5000, rewardType: 'prize', progress: 28000, target: 50000, icon: '👑' },
];

const realPrizes: RealPrize[] = [
  { id: 'p1', name: 'Tarjeta Amazon $10', description: 'Gift card digital de Amazon', icon: '🛒', cost: 5000, category: 'gift-card', value: '$10' },
  { id: 'p2', name: 'Tarjeta Amazon $25', description: 'Gift card digital de Amazon', icon: '🛒', cost: 12000, category: 'gift-card', value: '$25' },
  { id: 'p3', name: 'Tarjeta Google Play $10', description: 'Crédito para Google Play', icon: '🎮', cost: 5000, category: 'gift-card', value: '$10' },
  { id: 'p4', name: 'Tarjeta Spotify 3 meses', description: 'Premium sin anuncios', icon: '🎵', cost: 8000, category: 'gift-card', value: '$30' },
  { id: 'p5', name: 'Netflix 1 mes', description: 'Suscripción Netflix Standard', icon: '🎬', cost: 7500, category: 'gift-card', value: '$15' },
  { id: 'p6', name: '0.0001 Bitcoin', description: 'Criptomoneda BTC directo a tu wallet', icon: '₿', cost: 15000, category: 'crypto', value: '~$7' },
  { id: 'p7', name: '0.001 Bitcoin', description: 'Criptomoneda BTC directo a tu wallet', icon: '₿', cost: 120000, category: 'crypto', value: '~$70' },
  { id: 'p8', name: '$5 PayPal', description: 'Transferencia directa a PayPal', icon: '💳', cost: 25000, category: 'cash', value: '$5' },
  { id: 'p9', name: '$10 PayPal', description: 'Transferencia directa a PayPal', icon: '💳', cost: 48000, category: 'cash', value: '$10' },
  { id: 'p10', name: '$25 PayPal', description: 'Transferencia directa a PayPal', icon: '💳', cost: 110000, category: 'cash', value: '$25' },
  { id: 'p11', name: '$50 PayPal', description: 'Transferencia directa a PayPal', icon: '💳', cost: 210000, category: 'cash', value: '$50' },
  { id: 'p12', name: '$100 PayPal', description: 'Transferencia directa a PayPal', icon: '💳', cost: 400000, category: 'cash', value: '$100' },
  { id: 'p13', name: 'AirPods Pro', description: 'Apple AirPods Pro 2da gen', icon: '🎧', cost: 500000, category: 'product', value: '$249' },
  { id: 'p14', name: 'iPhone 15', description: 'Apple iPhone 15 128GB', icon: '📱', cost: 2000000, category: 'product', value: '$799' },
  { id: 'p15', name: 'PlayStation 5', description: 'PS5 Digital Edition', icon: '🎮', cost: 1200000, category: 'product', value: '$499' },
  { id: 'p16', name: 'Viaje $500', description: 'Crédito de viaje Expedia', icon: '✈️', cost: 2500000, category: 'product', value: '$500' },
];

const achievements: Achievement[] = [
  { id: 'a1', name: 'Primer Paso', description: 'Completa tu primer desafío', icon: '🎯', requirement: 1, reward: 50, category: 'general' },
  { id: 'a2', name: 'En Racha', description: 'Consigue una racha de 3', icon: '🔥', requirement: 3, reward: 100, category: 'general' },
  { id: 'a3', name: 'Imparable', description: 'Consigue una racha de 10', icon: '💥', requirement: 10, reward: 500, category: 'general' },
  { id: 'a4', name: 'Leyenda', description: 'Consigue una racha de 25', icon: '⚡', requirement: 25, reward: 2000, category: 'general' },
  { id: 'a5', name: 'Estudioso', description: 'Responde 50 desafíos', icon: '📚', requirement: 50, reward: 300, category: 'general' },
  { id: 'a6', name: 'Erudito', description: 'Responde 200 desafíos', icon: '🎓', requirement: 200, reward: 1000, category: 'general' },
  { id: 'a7', name: 'Omnisciente', description: 'Responde 1000 desafíos', icon: '🧠', requirement: 1000, reward: 10000, category: 'general' },
  { id: 'a8', name: 'Precisión Perfecta', description: '100% en 50 desafíos', icon: '🎯', requirement: 50, reward: 500, category: 'precision' },
  { id: 'a9', name: 'Maestro Lógico', description: '50 aciertos en Lógica', icon: '🧩', requirement: 50, reward: 400, category: 'lógica' },
  { id: 'a10', name: 'Matemático', description: '50 aciertos en Matemáticas', icon: '🔢', requirement: 50, reward: 400, category: 'matemáticas' },
  { id: 'a11', name: 'Científico', description: '50 aciertos en Ciencia', icon: '🔬', requirement: 50, reward: 400, category: 'ciencia' },
  { id: 'a12', name: 'Torneo Champion', description: 'Gana 5 torneos', icon: '🏆', requirement: 5, reward: 2000, category: 'torneos' },
  { id: 'a13', name: 'Millonario', description: 'Acumula 100,000 monedas', icon: '💰', requirement: 100000, reward: 5000, category: 'monedas' },
  { id: 'a14', name: 'Primer Retiro', description: 'Retira tu primer premio', icon: '💸', requirement: 1, reward: 1000, category: 'premios' },
  { id: 'a15', name: 'Imposible', description: 'Resuelve 10 desafíos imposibles', icon: '💀', requirement: 10, reward: 3000, category: 'extremo' },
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
  const [showPurchaseAnimation, setShowPurchaseAnimation] = useState(false);
  const [purchasedAmount, setPurchasedAmount] = useState(0);
  const [purchasedItemName, setPurchasedItemName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [rouletteSpinning, setRouletteSpinning] = useState(false);
  const [rouletteResult, setRouletteResult] = useState<number | null>(null);
  const [rouletteAngle, setRouletteAngle] = useState(0);
  const [spinCost] = useState(100);
  const [username, setUsername] = useState('GenioMaster');
  const [notifications, setNotifications] = useState(3);
  const [darkMode, setDarkMode] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [clanName] = useState('Los Intelectuales');
  const [clanMembers] = useState(47);
  const [clanPoints] = useState(125000);
  const [dailyClaimed, setDailyClaimed] = useState(false);
  const [betAmount, setBetAmount] = useState(50);
  const [betResult, setBetResult] = useState<'win' | 'lose' | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Splash screen auto-navigate
  useEffect(() => {
    const t = setTimeout(() => setScreen('home'), 2000);
    return () => clearTimeout(t);
  }, []);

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

  const handleTimeout = () => {
    setSelectedAnswer(-1);
    setShowExplanation(true);
    setIsCorrect(false);
    setStreak(0);
    setTotalAnswered(prev => prev + 1);
    setUsedChallenges(prev => [...prev, currentChallenge!.id]);
  };

  const categories = [
    { name: 'Lógica', icon: Brain, color: 'from-violet-500 to-purple-600', description: 'Silogismos y paradojas', count: challenges.filter(c => c.category === 'Lógica').length },
    { name: 'Matemáticas', icon: Zap, color: 'from-amber-500 to-orange-600', description: 'Cálculo y teoría', count: challenges.filter(c => c.category === 'Matemáticas').length },
    { name: 'Ciencia', icon: Lightbulb, color: 'from-emerald-500 to-teal-600', description: 'Física cuántica y más', count: challenges.filter(c => c.category === 'Ciencia').length },
    { name: 'Patrones', icon: Puzzle, color: 'from-rose-500 to-pink-600', description: 'Secuencias avanzadas', count: challenges.filter(c => c.category === 'Patrones').length },
    { name: 'Acertijos', icon: Target, color: 'from-cyan-500 to-blue-600', description: 'Enigmas y misterios', count: challenges.filter(c => c.category === 'Acertijos').length },
    { name: 'Cultura', icon: Globe, color: 'from-indigo-500 to-violet-600', description: 'Conocimiento general', count: challenges.filter(c => c.category === 'Cultura').length },
  ];

  const getLevelTitle = (lvl: number) => {
    if (lvl >= 30) return '🌌 Entidad Cósmica';
    if (lvl >= 25) return '👑 Emperador del Saber';
    if (lvl >= 20) return '🔮 Oráculo Supremo';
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

    let next;
    if (available.length === 0) {
      setUsedChallenges([]);
      const pool = category ? challenges.filter(c => c.category === category) : challenges;
      next = pool[Math.floor(Math.random() * pool.length)];
    } else {
      next = available[Math.floor(Math.random() * available.length)];
    }
    setCurrentChallenge(next);
    setTimer(next.timeLimit);
    setTimerActive(true);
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
    if (selectedAnswer !== null) return;
    setTimerActive(false);
    setSelectedAnswer(index);
    setShowExplanation(true);
    setTotalAnswered(prev => prev + 1);
    
    const correct = index === currentChallenge?.correct;
    setIsCorrect(correct);
    
    if (correct) {
      const streakMultiplier = streak >= 10 ? 5 : streak >= 5 ? 3 : streak >= 3 ? 2 : 1;
      const timeBonus = Math.floor(timer / 5) * 5;
      const earnedPoints = (currentChallenge!.points + timeBonus) * streakMultiplier;
      setPoints(prev => prev + earnedPoints);
      setLastPointsEarned(earnedPoints);
      setCorrectAnswers(prev => prev + 1);
      setStreak(prev => {
        const newStreak = prev + 1;
        if (newStreak > bestStreak) setBestStreak(newStreak);
        return newStreak;
      });
      const xpGain = currentChallenge?.difficulty === 'impossible' ? 80 : currentChallenge?.difficulty === 'extreme' ? 50 : currentChallenge?.difficulty === 'hard' ? 30 : 15;
      setXp(prev => {
        const newXp = prev + xpGain;
        const newLevel = Math.floor(newXp / 100) + 1;
        if (newLevel > level) {
          setLevel(newLevel);
          confetti({ particleCount: 300, spread: 160, origin: { y: 0.5 } });
        }
        return newXp;
      });
      
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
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

  const purchasePrize = (prize: RealPrize) => {
    if (virtualMoney < prize.cost) return;
    setVirtualMoney(prev => prev - prize.cost);
    setPurchasedAmount(prize.cost);
    setPurchasedItemName(prize.name);
    setShowPurchaseAnimation(true);
    setTimeout(() => setShowPurchaseAnimation(false), 3000);
    confetti({ particleCount: 300, spread: 160, origin: { y: 0.5 }, colors: ['#FFD700', '#FFA500', '#FF6347'] });
  };

  const spinRoulette = () => {
    if (points < spinCost || rouletteSpinning) return;
    setPoints(prev => prev - spinCost);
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
      
      if (prize.type === 'points') setPoints(prev => prev + prize.value);
      else if (prize.type === 'coins') setVirtualMoney(prev => prev + prize.value);
      else if (prize.type === 'multiplier') setPoints(prev => prev + 500);
      else if (prize.type === 'jackpot') {
        setPoints(prev => prev + 5000);
        setVirtualMoney(prev => prev + 1000);
        confetti({ particleCount: 500, spread: 200, origin: { y: 0.5 } });
      }
      
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 } });
    }, 4000);
  };

  const placeBet = (choice: 'higher' | 'lower') => {
    if (points < betAmount) return;
    setPoints(prev => prev - betAmount);
    
    const nextNumber = Math.floor(Math.random() * 100) + 1;
    const currentNumber = Math.floor(Math.random() * 100) + 1;
    const won = (choice === 'higher' && nextNumber > currentNumber) || (choice === 'lower' && nextNumber < currentNumber);
    
    if (won) {
      const winnings = betAmount * 2;
      setPoints(prev => prev + winnings);
      setBetResult('win');
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    } else {
      setBetResult('lose');
    }
    
    setTimeout(() => setBetResult(null), 2000);
  };

  const claimDaily = () => {
    if (dailyClaimed) return;
    setDailyClaimed(true);
    const reward = Math.floor(Math.random() * 500) + 200;
    setPoints(prev => prev + reward);
    setVirtualMoney(prev => prev + Math.floor(reward / 2));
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/3 left-1/4 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Purchase Animation */}
      <AnimatePresence>
        {showPurchaseAnimation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <div className="bg-gradient-to-br from-amber-500 to-yellow-600 rounded-3xl p-8 shadow-2xl shadow-amber-500/50 text-center max-w-xs mx-4">
              <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 0.5 }}>
                <div className="text-6xl mb-3">🎉</div>
              </motion.div>
              <div className="text-xl font-bold mb-1">¡Felicidades!</div>
              <div className="text-amber-100 text-sm mb-2">{purchasedItemName}</div>
              <div className="text-3xl font-bold">-{purchasedAmount.toLocaleString()}</div>
              <div className="text-amber-200 text-xs mt-2">Tu premio llegará en 24-48h</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-lg mx-auto px-4 py-4 min-h-screen flex flex-col">
        {/* Header */}
        {screen !== 'splash' && (
          <header className="flex items-center justify-between mb-4">
            {screen !== 'home' ? (
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => setScreen('home')} className="p-2 rounded-xl bg-white/10 backdrop-blur-sm">
                <ArrowLeft size={18} />
              </motion.button>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Brain size={16} />
                </div>
                <span className="font-bold text-sm">MindGym</span>
              </div>
            )}
            
            <div className="flex items-center gap-1.5">
              <button onClick={() => setScreen('wallet')} className="flex items-center gap-1 bg-amber-500/20 px-2 py-1 rounded-full">
                <Coins size={11} className="text-amber-400" />
                <span className="text-[10px] font-bold text-amber-300">{virtualMoney >= 1000 ? `${(virtualMoney/1000).toFixed(1)}k` : virtualMoney}</span>
              </button>
              <div className="flex items-center gap-1 bg-purple-500/20 px-2 py-1 rounded-full">
                <Sparkles size={11} className="text-purple-400" />
                <span className="text-[10px] font-bold text-purple-300">{points >= 1000 ? `${(points/1000).toFixed(1)}k` : points}</span>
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
                  <div className="mt-6 flex justify-center gap-1">
                    {[0,1,2].map(i => (
                      <motion.div key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} className="w-2 h-2 rounded-full bg-purple-400" />
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* HOME */}
            {screen === 'home' && (
              <motion.div key="home" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-4">
                {/* Daily Reward */}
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

                {/* Quick Stats */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { icon: <Sparkles size={14} className="text-purple-400" />, value: points.toLocaleString(), label: 'Puntos', bg: 'from-purple-500/10' },
                    { icon: <Coins size={14} className="text-amber-400" />, value: virtualMoney.toLocaleString(), label: 'Monedas', bg: 'from-amber-500/10' },
                    { icon: <Flame size={14} className="text-orange-400" />, value: streak.toString(), label: 'Racha', bg: 'from-orange-500/10' },
                    { icon: <Star size={14} className="text-pink-400" />, value: `Nv.${level}`, label: getLevelTitle(level).split(' ')[0], bg: 'from-pink-500/10' },
                  ].map((stat, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`bg-gradient-to-br ${stat.bg} to-transparent rounded-xl p-2 border border-white/5 text-center`}>
                      <div className="flex justify-center mb-1">{stat.icon}</div>
                      <div className="text-sm font-bold">{stat.value}</div>
                      <div className="text-[8px] text-slate-400">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Level Bar */}
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-slate-300">{getLevelTitle(level)}</span>
                    <span className="text-[9px] text-slate-500">{xp % 100}/100 XP</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-1.5">
                    <motion.div className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full" animate={{ width: `${xp % 100}%` }} />
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={startRandom} className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-3 text-center shadow-lg shadow-purple-500/20">
                    <span className="text-lg">🎲</span>
                    <div className="text-[10px] font-bold mt-1">Aleatorio</div>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('daily')} className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-3 text-center shadow-lg shadow-emerald-500/20">
                    <span className="text-lg">📅</span>
                    <div className="text-[10px] font-bold mt-1">Diarios</div>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('roulette')} className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl p-3 text-center shadow-lg shadow-amber-500/20">
                    <span className="text-lg">🎰</span>
                    <div className="text-[10px] font-bold mt-1">Ruleta</div>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('bet')} className="bg-gradient-to-r from-red-600 to-rose-600 rounded-xl p-3 text-center shadow-lg shadow-red-500/20">
                    <span className="text-lg">🎯</span>
                    <div className="text-[10px] font-bold mt-1">Apuestas</div>
                  </motion.button>
                </div>

                {/* Categories */}
                <div className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">Categorías</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((cat, i) => (
                      <motion.button key={cat.name} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} whileTap={{ scale: 0.95 }} onClick={() => startCategory(cat.name)} className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition">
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

                {/* Main Menu */}
                <div className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">Menú Principal</h2>
                  {[
                    { icon: <Trophy size={16} />, label: 'Torneos', sub: 'Gana premios de dinero real', screen: 'tournaments' as Screen, color: 'from-amber-500/20 border-amber-500/20' },
                    { icon: <Target size={16} />, label: 'Misiones', sub: 'Completa objetivos y gana', screen: 'missions' as Screen, color: 'from-emerald-500/20 border-emerald-500/20' },
                    { icon: <ShoppingBag size={16} />, label: 'Tienda de Premios', sub: 'Canjea por dinero y productos reales', screen: 'store' as Screen, color: 'from-pink-500/20 border-pink-500/20' },
                    { icon: <TrendingUp size={16} />, label: 'Ranking Global', sub: 'Compite con jugadores del mundo', screen: 'ranking' as Screen, color: 'from-blue-500/20 border-blue-500/20' },
                    { icon: <Users size={16} />, label: 'Mi Clan', sub: `${clanName} • ${clanMembers} miembros`, screen: 'clan' as Screen, color: 'from-violet-500/20 border-violet-500/20' },
                    { icon: <Award size={16} />, label: 'Logros', sub: `${achievements.length} logros por desbloquear`, screen: 'achievements' as Screen, color: 'from-cyan-500/20 border-cyan-500/20' },
                    { icon: <CreditCard size={16} />, label: 'Retirar Premios', sub: 'Cobra tu dinero ganado', screen: 'withdraw' as Screen, color: 'from-green-500/20 border-green-500/20' },
                  ].map((item, i) => (
                    <motion.button key={item.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} whileTap={{ scale: 0.98 }} onClick={() => setScreen(item.screen)} className={`w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${item.color} border backdrop-blur-sm`}>
                      <div className="text-slate-200">{item.icon}</div>
                      <div className="text-left flex-1">
                        <div className="text-xs font-bold">{item.label}</div>
                        <div className="text-[9px] text-slate-400">{item.sub}</div>
                      </div>
                      <ChevronRight size={14} className="text-slate-500" />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* CHALLENGE */}
            {screen === 'challenge' && currentChallenge && (
              <motion.div key="challenge" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-3">
                {/* Timer & Info */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{currentChallenge.category}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${difficultyColor(currentChallenge.difficulty)}`}>
                      {difficultyLabel(currentChallenge.difficulty)}
                    </span>
                  </div>
                </div>

                {/* Timer Bar */}
                <div className="relative">
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <motion.div className={`h-2 rounded-full ${timer <= 10 ? 'bg-red-500' : timer <= 20 ? 'bg-amber-500' : 'bg-emerald-500'}`} animate={{ width: `${(timer / currentChallenge.timeLimit) * 100}%` }} transition={{ duration: 1 }} />
                  </div>
                  <div className="absolute right-0 -top-5 text-xs font-mono font-bold">
                    <Timer size={10} className="inline mr-1" />
                    <span className={timer <= 10 ? 'text-red-400' : 'text-slate-300'}>{timer}s</span>
                  </div>
                </div>

                {/* Streak */}
                {streak >= 3 && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
                    <span className="text-[10px] bg-gradient-to-r from-orange-500 to-red-500 px-3 py-0.5 rounded-full font-bold">
                      🔥 Racha x{streak >= 10 ? '5' : streak >= 5 ? '3' : '2'}
                    </span>
                  </motion.div>
                )}

                {/* Question */}
                <motion.div key={currentChallenge.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <p className="text-sm font-medium leading-relaxed">{currentChallenge.question}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-purple-400 font-bold">+{currentChallenge.points} pts base</span>
                    <span className="text-[10px] text-slate-500">⏱ +{Math.floor(timer/5)*5} bonus tiempo</span>
                  </div>
                </motion.div>

                {/* Options */}
                <div className="space-y-2">
                  {currentChallenge.options.map((option, i) => {
                    let style = 'bg-white/5 border-white/10 hover:border-white/30';
                    if (selectedAnswer !== null) {
                      if (i === currentChallenge.correct) style = 'bg-emerald-500/20 border-emerald-500/50';
                      else if (i === selectedAnswer && i !== currentChallenge.correct) style = 'bg-red-500/20 border-red-500/50';
                      else style = 'bg-white/5 border-white/5 opacity-40';
                    }
                    return (
                      <motion.button key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} whileTap={selectedAnswer === null ? { scale: 0.97 } : {}} onClick={() => handleAnswer(i)} disabled={selectedAnswer !== null} className={`w-full text-left p-3 rounded-xl border backdrop-blur-sm transition-all flex items-center gap-2 ${style}`}>
                        <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold flex-shrink-0">{String.fromCharCode(65 + i)}</span>
                        <span className="flex-1 text-xs leading-relaxed">{option}</span>
                        {selectedAnswer !== null && i === currentChallenge.correct && <Check size={14} className="text-emerald-400" />}
                        {selectedAnswer === i && i !== currentChallenge.correct && <X size={14} className="text-red-400" />}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Points Earned */}
                <AnimatePresence>
                  {showExplanation && isCorrect && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                      <span className="inline-block bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-1 rounded-full text-xs font-bold">
                        +{lastPointsEarned} puntos
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Explanation */}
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
                  <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.95 }} onClick={nextChallenge} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-sm shadow-lg">
                    Siguiente →
                  </motion.button>
                )}
              </motion.div>
            )}

            {/* TOURNAMENTS */}
            {screen === 'tournaments' && (
              <motion.div key="tournaments" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="text-center py-2">
                  <Trophy size={28} className="text-amber-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Torneos</h2>
                  <p className="text-[10px] text-slate-400">Compite y gana premios de dinero real</p>
                </div>
                {tournaments.map((t, i) => (
                  <motion.div key={t.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="text-sm font-bold">{t.name}</div>
                        <div className="text-[10px] text-slate-400">Premio: <span className="text-emerald-400 font-bold">{t.prize}</span></div>
                      </div>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full ${t.status === 'live' ? 'bg-red-500/20 text-red-300 animate-pulse' : t.status === 'open' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-500/20 text-slate-400'}`}>
                        {t.status === 'live' ? '🔴 EN VIVO' : t.status === 'open' ? '⏳ Abierto' : '✅ Finalizado'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-[10px] text-slate-400">
                        <span><Users size={10} className="inline mr-1" />{t.players}/{t.maxPlayers}</span>
                        <span><Clock size={10} className="inline mr-1" />{t.timeLeft}</span>
                        <span><Coins size={10} className="inline mr-1 text-amber-400" />{t.entry} pts</span>
                      </div>
                      <motion.button whileTap={{ scale: 0.9 }} disabled={points < t.entry || t.status !== 'open'} className={`text-[10px] px-3 py-1 rounded-lg font-bold ${points >= t.entry && t.status === 'open' ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-slate-700 text-slate-500'}`}>
                        {points >= t.entry ? 'Unirse' : 'Sin pts'}
                      </motion.button>
                    </div>
                    <div className="mt-2 w-full bg-slate-700 rounded-full h-1">
                      <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-1 rounded-full" style={{ width: `${(t.players / t.maxPlayers) * 100}%` }} />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* MISSIONS */}
            {screen === 'missions' && (
              <motion.div key="missions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="text-center py-2">
                  <Target size={28} className="text-emerald-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Misiones</h2>
                  <p className="text-[10px] text-slate-400">Completa misiones para ganar recompensas</p>
                </div>
                {missions.map((m, i) => (
                  <motion.div key={m.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{m.icon}</div>
                      <div className="flex-1">
                        <div className="text-xs font-bold">{m.title}</div>
                        <div className="text-[10px] text-slate-400">{m.description}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 bg-slate-700 rounded-full h-1.5">
                            <motion.div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-1.5 rounded-full" animate={{ width: `${(m.progress / m.target) * 100}%` }} />
                          </div>
                          <span className="text-[9px] text-slate-400">{m.progress}/{m.target}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-amber-400">+{m.reward}</div>
                        <div className="text-[8px] text-slate-500">{m.rewardType === 'points' ? 'pts' : m.rewardType === 'coins' ? 'coins' : 'premio'}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* ROULETTE */}
            {screen === 'roulette' && (
              <motion.div key="roulette" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="text-center py-2">
                  <div className="text-3xl mb-1">🎰</div>
                  <h2 className="text-lg font-bold">Ruleta de Premios</h2>
                  <p className="text-[10px] text-slate-400">Gira y gana puntos, monedas o el JACKPOT</p>
                </div>

                {/* Roulette Wheel */}
                <div className="relative flex justify-center items-center py-4">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10">
                    <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-t-[16px] border-l-transparent border-r-transparent border-t-amber-400"></div>
                  </div>
                  <motion.div animate={{ rotate: rouletteAngle }} transition={{ duration: 4, ease: [0.17, 0.67, 0.12, 0.99] }} className="w-56 h-56 rounded-full border-4 border-amber-500/50 relative overflow-hidden shadow-2xl shadow-amber-500/20">
                    {roulettePrizes.map((prize, i) => {
                      const angle = (360 / roulettePrizes.length) * i;
                      return (
                        <div key={i} className="absolute w-full h-full" style={{ transform: `rotate(${angle}deg)` }}>
                          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1/2 origin-bottom-left" style={{ background: prize.color, clipPath: 'polygon(0 100%, 100% 0, 0 0)' }}>
                            <span className="absolute top-4 left-2 text-[7px] font-bold text-white rotate-[-67deg] whitespace-nowrap">{prize.label}</span>
                          </div>
                        </div>
                      );
                    })}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-amber-400 flex items-center justify-center text-xs font-bold">🎰</div>
                    </div>
                  </motion.div>
                </div>

                {/* Result */}
                <AnimatePresence>
                  {rouletteResult !== null && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-center">
                      <div className="inline-block bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2 rounded-full font-bold">
                        🎉 ¡Ganaste {roulettePrizes[rouletteResult].label}!
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Spin Button */}
                <motion.button whileTap={{ scale: 0.95 }} onClick={spinRoulette} disabled={points < spinCost || rouletteSpinning} className={`w-full py-3 rounded-xl font-bold text-sm ${points >= spinCost && !rouletteSpinning ? 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30' : 'bg-slate-700 text-slate-500'}`}>
                  {rouletteSpinning ? '🎰 Girando...' : `🎲 Girar (${spinCost} pts)`}
                </motion.button>

                {/* Prize Table */}
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-[10px] font-bold mb-2 text-slate-300">Premios posibles:</div>
                  <div className="grid grid-cols-2 gap-1">
                    {roulettePrizes.map((p, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-[10px]">
                        <div className="w-3 h-3 rounded-sm" style={{ background: p.color }}></div>
                        <span className="text-slate-300">{p.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* BET */}
            {screen === 'bet' && (
              <motion.div key="bet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="text-center py-2">
                  <div className="text-3xl mb-1">🎯</div>
                  <h2 className="text-lg font-bold">Apuestas</h2>
                  <p className="text-[10px] text-slate-400">Apuesta puntos y duplica tu dinero</p>
                </div>

                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-center">
                  <div className="text-xs text-slate-400 mb-1">Tus puntos</div>
                  <div className="text-2xl font-bold text-purple-300">{points.toLocaleString()}</div>
                </div>

                {/* Bet Amount */}
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-[10px] text-slate-400 mb-2">Cantidad a apostar:</div>
                  <div className="flex gap-2 flex-wrap">
                    {[25, 50, 100, 250, 500, 1000].map(amount => (
                      <motion.button key={amount} whileTap={{ scale: 0.9 }} onClick={() => setBetAmount(amount)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${betAmount === amount ? 'bg-purple-500 text-white' : 'bg-white/10 text-slate-300'}`}>
                        {amount}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Bet Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => placeBet('higher')} disabled={points < betAmount} className={`py-4 rounded-xl font-bold ${points >= betAmount ? 'bg-gradient-to-br from-emerald-500 to-green-600' : 'bg-slate-700 text-slate-500'}`}>
                    <div className="text-2xl">📈</div>
                    <div className="text-xs mt-1">MAYOR</div>
                    <div className="text-[9px] text-emerald-200">Gana x2</div>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => placeBet('lower')} disabled={points < betAmount} className={`py-4 rounded-xl font-bold ${points >= betAmount ? 'bg-gradient-to-br from-red-500 to-rose-600' : 'bg-slate-700 text-slate-500'}`}>
                    <div className="text-2xl">📉</div>
                    <div className="text-xs mt-1">MENOR</div>
                    <div className="text-[9px] text-red-200">Gana x2</div>
                  </motion.button>
                </div>

                {/* Result */}
                <AnimatePresence>
                  {betResult && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-center">
                      <div className={`inline-block px-6 py-2 rounded-full font-bold ${betResult === 'win' ? 'bg-emerald-500' : 'bg-red-500'}`}>
                        {betResult === 'win' ? `✅ ¡Ganaste ${betAmount * 2} pts!` : `❌ Perdiste ${betAmount} pts`}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* STORE (Real Prizes) */}
            {screen === 'store' && (
              <motion.div key="store" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="text-center py-2">
                  <Gift size={28} className="text-pink-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Tienda de Premios Reales</h2>
                  <p className="text-[10px] text-slate-400">Canjea monedas por premios de verdad</p>
                </div>

                <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-xl p-3 border border-amber-500/20 text-center">
                  <div className="text-[10px] text-slate-400">Tus monedas</div>
                  <div className="text-2xl font-bold text-amber-300">{virtualMoney.toLocaleString()}</div>
                </div>

                {/* Categories */}
                {(['gift-card', 'crypto', 'cash', 'product'] as const).map(category => {
                  const items = realPrizes.filter(p => p.category === category);
                  const catLabel = category === 'gift-card' ? '🛒 Tarjetas de Regalo' : category === 'crypto' ? '₿ Criptomonedas' : category === 'cash' ? '💳 Dinero Real' : '🎁 Productos';
                  return (
                    <div key={category}>
                      <h3 className="text-xs font-bold text-slate-300 mb-2">{catLabel}</h3>
                      <div className="space-y-2">
                        {items.map((prize, i) => (
                          <motion.div key={prize.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center gap-3">
                            <div className="text-2xl">{prize.icon}</div>
                            <div className="flex-1">
                              <div className="text-xs font-bold">{prize.name}</div>
                              <div className="text-[9px] text-slate-400">{prize.description}</div>
                              <div className="text-[10px] text-emerald-400 font-bold">Valor: {prize.value}</div>
                            </div>
                            <motion.button whileTap={{ scale: 0.9 }} onClick={() => purchasePrize(prize)} disabled={virtualMoney < prize.cost} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold ${virtualMoney >= prize.cost ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-slate-700 text-slate-500'}`}>
                              {virtualMoney >= prize.cost ? `${prize.cost.toLocaleString()} 🪙` : <><Lock size={8} className="inline" /> {prize.cost.toLocaleString()}</>}
                            </motion.button>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* RANKING */}
            {screen === 'ranking' && (
              <motion.div key="ranking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="text-center py-2">
                  <TrendingUp size={28} className="text-blue-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Ranking Global</h2>
                  <p className="text-[10px] text-slate-400">Top jugadores del mundo</p>
                </div>
                {[
                  { rank: 1, name: 'EinsteinPro', points: 2847560, country: '🇯🇵', badge: '👑' },
                  { rank: 2, name: 'QuantumMind', points: 2156430, country: '🇺🇸', badge: '🥈' },
                  { rank: 3, name: 'NeuralKing', points: 1987210, country: '🇰🇷', badge: '🥉' },
                  { rank: 4, name: 'LogicMaster99', points: 1654320, country: '🇩🇪', badge: '' },
                  { rank: 5, name: 'BrainStorm', points: 1432100, country: '🇧🇷', badge: '' },
                  { rank: 6, name: 'MathWiz', points: 1298700, country: '🇮🇳', badge: '' },
                  { rank: 7, name: 'GeniusX', points: 1156400, country: '🇬🇧', badge: '' },
                  { rank: 42, name: username, points: points, country: '🇲🇽', badge: '⭐', isYou: true },
                ].map((player, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className={`flex items-center gap-3 p-2.5 rounded-xl ${player.isYou ? 'bg-purple-500/20 border border-purple-500/30' : 'bg-white/5 border border-white/5'}`}>
                    <span className="text-sm font-bold w-6 text-center">{player.badge || `#${player.rank}`}</span>
                    <span className="text-sm">{player.country}</span>
                    <div className="flex-1">
                      <div className="text-xs font-bold">{player.name} {player.isYou && <span className="text-purple-400">(Tú)</span>}</div>
                      <div className="text-[9px] text-slate-400">{player.points.toLocaleString()} pts</div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* CLAN */}
            {screen === 'clan' && (
              <motion.div key="clan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="text-center py-2">
                  <Users size={28} className="text-violet-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">{clanName}</h2>
                  <p className="text-[10px] text-slate-400">{clanMembers} miembros • {clanPoints.toLocaleString()} pts del clan</p>
                </div>
                <div className="bg-gradient-to-r from-violet-500/20 to-purple-500/20 rounded-xl p-4 border border-violet-500/20 text-center">
                  <div className="text-3xl mb-2">🛡️</div>
                  <div className="text-lg font-bold">Posición #12 Global</div>
                  <div className="text-xs text-slate-400 mt-1">Sigue contribuyendo para subir</div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-300">Miembros Top</h3>
                  {['Tú', 'Carlos_MX', 'AnaLogic', 'PedroSci', 'LuisaMath'].map((name, i) => (
                    <div key={i} className={`flex items-center gap-2 p-2 rounded-lg ${name === 'Tú' ? 'bg-purple-500/20' : 'bg-white/5'}`}>
                      <span className="text-xs font-bold text-slate-400 w-4">#{i + 1}</span>
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-[8px] font-bold">{name[0]}</div>
                      <span className="text-xs flex-1">{name}</span>
                      <span className="text-[10px] text-purple-400">{(5000 - i * 800).toLocaleString()} pts</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ACHIEVEMENTS */}
            {screen === 'achievements' && (
              <motion.div key="achievements" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="text-center py-2">
                  <Award size={28} className="text-cyan-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Logros</h2>
                  <p className="text-[10px] text-slate-400">Desbloquea todos los logros</p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {achievements.map((a, i) => (
                    <motion.div key={a.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-xl">{a.icon}</span>
                      <div className="flex-1">
                        <div className="text-xs font-bold">{a.name}</div>
                        <div className="text-[9px] text-slate-400">{a.description}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-amber-400 font-bold">+{a.reward}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* WITHDRAW */}
            {screen === 'withdraw' && (
              <motion.div key="withdraw" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="text-center py-2">
                  <CreditCard size={28} className="text-green-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Retirar Premios</h2>
                  <p className="text-[10px] text-slate-400">Cobra tu dinero ganado</p>
                </div>
                <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/20 text-center">
                  <div className="text-[10px] text-slate-400">Balance disponible</div>
                  <div className="text-3xl font-bold text-green-300">${(virtualMoney / 5000).toFixed(2)} USD</div>
                  <div className="text-[9px] text-slate-500 mt-1">Equivalente a {virtualMoney.toLocaleString()} monedas</div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-300">Métodos de retiro</h3>
                  {[
                    { name: 'PayPal', icon: '💳', min: 25000, fee: '2%' },
                    { name: 'Bitcoin', icon: '₿', min: 15000, fee: '1%' },
                    { name: 'Transferencia', icon: '🏦', min: 50000, fee: '3%' },
                    { name: 'Gift Card', icon: '🎁', min: 5000, fee: '0%' },
                  ].map((method, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-xl">{method.icon}</span>
                      <div className="flex-1">
                        <div className="text-xs font-bold">{method.name}</div>
                        <div className="text-[9px] text-slate-400">Mínimo: {method.min.toLocaleString()} monedas • Comisión: {method.fee}</div>
                      </div>
                      <motion.button whileTap={{ scale: 0.9 }} disabled={virtualMoney < method.min} className={`text-[10px] px-3 py-1.5 rounded-lg font-bold ${virtualMoney >= method.min ? 'bg-green-500' : 'bg-slate-700 text-slate-500'}`}>
                        Retirar
                      </motion.button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* DAILY CHALLENGES */}
            {screen === 'daily' && (
              <motion.div key="daily" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="text-center py-2">
                  <Calendar size={28} className="text-emerald-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Desafíos Diarios</h2>
                  <p className="text-[10px] text-slate-400">Nuevos desafíos cada día con premios extra</p>
                </div>
                {[
                  { title: '🌅 Desafío Matutino', desc: 'Responde 5 desafíos antes del mediodía', reward: 300, difficulty: 'medium' },
                  { title: '🔥 Reto del Fuego', desc: 'Consigue una racha de 5 sin errores', reward: 500, difficulty: 'hard' },
                  { title: '💀 Modo Imposible', desc: 'Resuelve 3 desafíos de nivel imposible', reward: 1000, difficulty: 'impossible' },
                  { title: '⚡ Speed Run', desc: 'Completa 10 desafíos en menos de 5 min', reward: 750, difficulty: 'hard' },
                  { title: '🎯 Precisión Perfecta', desc: '100% de precisión en 15 desafíos', reward: 600, difficulty: 'medium' },
                ].map((d, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center gap-3">
                    <div className="flex-1">
                      <div className="text-xs font-bold">{d.title}</div>
                      <div className="text-[10px] text-slate-400">{d.desc}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-amber-400">+{d.reward}</div>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded-full border ${difficultyColor(d.difficulty)}`}>{difficultyLabel(d.difficulty)}</span>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* WALLET */}
            {screen === 'wallet' && (
              <motion.div key="wallet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="text-center py-3">
                  <div className="text-4xl mb-2">💰</div>
                  <h2 className="text-lg font-bold">Billetera</h2>
                </div>
                <div className="bg-gradient-to-br from-amber-500/20 to-yellow-600/10 rounded-2xl p-5 border border-amber-500/20 text-center">
                  <Coins size={24} className="text-amber-400 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-amber-300">{virtualMoney.toLocaleString()}</div>
                  <div className="text-xs text-slate-400">Monedas Virtuales</div>
                  <div className="text-[10px] text-emerald-400 mt-1">≈ ${(virtualMoney / 5000).toFixed(2)} USD</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-center">
                    <div className="text-xs text-slate-400">Puntos</div>
                    <div className="text-lg font-bold text-purple-400">{points.toLocaleString()}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-center">
                    <div className="text-xs text-slate-400">Nivel</div>
                    <div className="text-lg font-bold text-pink-400">{level}</div>
                  </div>
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('store')} className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 font-bold text-sm flex items-center justify-center gap-2">
                  <ShoppingBag size={16} /> Ir a la Tienda
                </motion.button>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => setScreen('withdraw')} className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 font-bold text-sm flex items-center justify-center gap-2">
                  <CreditCard size={16} /> Retirar Dinero
                </motion.button>
              </motion.div>
            )}

            {/* PROFILE */}
            {screen === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="text-center py-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mx-auto flex items-center justify-center text-3xl mb-3">🧠</div>
                  <h2 className="text-lg font-bold">{username}</h2>
                  <p className="text-xs text-slate-400">{getLevelTitle(level)}</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                    <div className="text-lg font-bold">{correctAnswers}</div>
                    <div className="text-[9px] text-slate-400">Aciertos</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                    <div className="text-lg font-bold">{totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0}%</div>
                    <div className="text-[9px] text-slate-400">Precisión</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
                    <div className="text-lg font-bold">{bestStreak}</div>
                    <div className="text-[9px] text-slate-400">Mejor racha</div>
                  </div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-xs font-bold mb-2">Estadísticas por categoría</div>
                  {['Lógica', 'Matemáticas', 'Ciencia', 'Patrones', 'Acertijos', 'Cultura'].map(cat => (
                    <div key={cat} className="flex items-center justify-between py-1">
                      <span className="text-[10px] text-slate-300">{cat}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-700 rounded-full h-1">
                          <div className="bg-purple-500 h-1 rounded-full" style={{ width: `${Math.random() * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SETTINGS */}
            {screen === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="text-center py-2">
                  <Settings size={28} className="text-slate-400 mx-auto mb-1" />
                  <h2 className="text-lg font-bold">Configuración</h2>
                </div>
                {[
                  { label: 'Sonido', value: soundOn, toggle: () => setSoundOn(!soundOn) },
                  { label: 'Modo Oscuro', value: darkMode, toggle: () => setDarkMode(!darkMode) },
                  { label: 'Notificaciones', value: true, toggle: () => {} },
                  { label: 'Vibración', value: true, toggle: () => {} },
                ].map((setting, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-xs">{setting.label}</span>
                    <motion.button whileTap={{ scale: 0.9 }} onClick={setting.toggle} className={`w-10 h-5 rounded-full transition ${setting.value ? 'bg-purple-500' : 'bg-slate-600'}`}>
                      <motion.div className="w-4 h-4 rounded-full bg-white" animate={{ x: setting.value ? 22 : 2 }} />
                    </motion.button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom Navigation */}
        {screen !== 'splash' && (
          <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-white/10 px-4 py-2 z-40">
            <div className="max-w-lg mx-auto flex justify-around">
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
