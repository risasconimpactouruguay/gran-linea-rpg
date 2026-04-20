export const CLASSES = [
  { id: 'espadachin', name: 'Espadachín', icon: '⚔️', desc: 'Maestro del sable', stats: { str: 12, dex: 8, int: 4, con: 10 } },
  { id: 'tirador', name: 'Tirador', icon: '🔫', desc: 'Experto en armas', stats: { str: 6, dex: 14, int: 6, con: 8 } },
  { id: 'medico', name: 'Médico', icon: '🩺', desc: 'Sanador de combate', stats: { str: 5, dex: 8, int: 14, con: 9 } },
  { id: 'navegante', name: 'Navegante', icon: '🧭', desc: 'Controla el clima', stats: { str: 7, dex: 10, int: 12, con: 7 } },
  { id: 'cocinero', name: 'Cocinero', icon: '🦵', desc: 'Patadas devastadoras', stats: { str: 10, dex: 11, int: 5, con: 12 } },
];

export const MISSIONS = [
  { id: 'm1', name: 'Patrulla en East Blue', desc: 'Derrota 3 piratas rivales', duration: 30, xp: 40, gold: 80, minLv: 1 },
  { id: 'm2', name: 'Rescate en Arabasta', desc: 'Infiltra el palacio', duration: 60, xp: 80, gold: 150, minLv: 2 },
  { id: 'm3', name: 'La Gran Línea', desc: 'Navega aguas peligrosas', duration: 120, xp: 180, gold: 300, minLv: 5 },
  { id: 'm4', name: 'Enies Lobby', desc: 'Enfrenta a la CP9', duration: 180, xp: 300, gold: 500, minLv: 8 },
];

export const SHOP_ITEMS = [
  { id: 's1', name: 'Espada de Acero', icon: '⚔️', desc: '+8 Ataque', stat: 'atk', val: 8, price: 200, type: 'weapon' },
  { id: 's2', name: 'Armadura Marina', icon: '🛡️', desc: '+10 Defensa', stat: 'def_stat', val: 10, price: 250, type: 'armor' },
  { id: 's3', name: 'Fruta Gomu Gomu', icon: '🍎', desc: '+15 Fuerza', stat: 'str', val: 15, price: 500, type: 'fruit' },
  { id: 's4', name: 'Fruta Mera Mera', icon: '🔥', desc: '+20 Ataque', stat: 'atk', val: 20, price: 800, type: 'fruit' },
  { id: 's5', name: 'Poción de Vida', icon: '💊', desc: 'Restaura 50 HP', stat: 'hp', val: 50, price: 100, type: 'potion' },
  { id: 's6', name: 'Pistola Mejorada', icon: '🔫', desc: '+12 Ataque', stat: 'atk', val: 12, price: 350, type: 'weapon' },
];
