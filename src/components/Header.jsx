export default function Header({ character, onLogout }) {
  const xpPct = Math.round((character.xp / character.xp_next) * 100);
  return (
    <div className="bg-pirate-card border-b border-pirate-border p-3 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="font-semibold">{character.name}</div>
          <div className="text-xs text-gray-400">Lv {character.level} {character.class}</div>
        </div>
        <div className="flex gap-3 items-center flex-wrap text-sm">
          <div className="flex items-center gap-1"><span className="text-gray-400">HP</span> <span>{character.hp}/{character.max_hp}</span></div>
          <div className="flex items-center gap-1"><span className="text-gray-400">XP</span> <span>{character.xp}/{character.xp_next}</span></div>
          <div className="flex items-center gap-1"><span className="text-gray-400">💰</span> <span className="text-pirate-gold">{character.gold.toLocaleString()}</span></div>
          <button onClick={onLogout} className="btn text-xs">Salir</button>
        </div>
      </div>
      <div className="max-w-5xl mx-auto mt-2 bg-pirate-border h-1 rounded overflow-hidden">
        <div className="h-full bg-blue-500" style={{ width: xpPct + '%' }} />
      </div>
    </div>
  );
}
