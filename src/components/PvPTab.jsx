import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function PvPTab({ character, onRefresh, showNotif }) {
  const [targets, setTargets] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadTargets(); }, []);

  async function loadTargets() {
    const { data } = await supabase.from('characters')
      .select('id, name, class, level, power, wins, losses')
      .neq('id', character.id)
      .gte('level', Math.max(1, character.level - 3))
      .lte('level', character.level + 3)
      .order('level', { ascending: false })
      .limit(20);
    setTargets(data || []);
  }

  async function attack(targetId) {
    setLoading(true); setResult(null);
    const { data, error } = await supabase.rpc('pvp_attack', { defender_character_id: targetId });
    if (error) showNotif(error.message);
    else {
      await supabase.rpc('level_up_check');
      setResult(data);
      showNotif(data.winner_id === character.id ? '¡Victoria!' : 'Derrota...');
      onRefresh();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-3">
      <div className="card">
        <h2 className="font-semibold mb-1">Arena PvP</h2>
        <p className="text-sm text-gray-400 mb-3">Desafía a otros piratas reales. Tus stats vs los suyos.</p>
        <div className="space-y-2">
          {targets.length === 0 && <p className="text-sm text-gray-400">Todavía no hay otros piratas en tu rango de nivel. Invitá amigos.</p>}
          {targets.map(t => (
            <div key={t.id} className="flex items-center justify-between p-2 border border-pirate-border rounded">
              <div>
                <div className="text-sm font-medium">{t.name}</div>
                <div className="text-xs text-gray-400">Lv {t.level} {t.class} · Poder {t.power} · {t.wins}W/{t.losses}L</div>
              </div>
              <button onClick={() => attack(t.id)} disabled={loading} className="btn btn-primary text-xs">Atacar</button>
            </div>
          ))}
        </div>
      </div>

      {result && (
        <div className="card">
          <h3 className="font-semibold mb-2">Resultado del combate</h3>
          <div className={`badge ${result.winner_id === character.id ? 'badge-green' : 'badge-red'} mb-3`}>
            {result.winner_id === character.id ? `Victoria · +${result.xp_gained} XP +${result.gold_gained} 💰` : 'Derrota'}
          </div>
          <div className="text-xs text-gray-400 space-y-1 max-h-40 overflow-y-auto">
            {result.logs.map((l, i) => (
              <div key={i}>R{l.round}: atacás por {l.attacker_dmg}, recibís {l.defender_dmg}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
