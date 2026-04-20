import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function RankingTab({ character }) {
  const [sort, setSort] = useState('power');
  const [list, setList] = useState([]);

  useEffect(() => { load(); }, [sort]);

  async function load() {
    const { data } = await supabase.from('characters')
      .select('id, name, class, level, xp, wins, losses, power, guild_id')
      .order(sort, { ascending: false })
      .limit(50);
    setList(data || []);
  }

  const myRank = list.findIndex(c => c.id === character.id) + 1;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h2 className="font-semibold">Ranking global</h2>
        <div className="flex gap-2">
          {['power', 'level', 'wins'].map(s => (
            <button key={s} onClick={() => setSort(s)}
              className={`btn text-xs ${sort === s ? 'btn-primary' : ''}`}>
              {s === 'power' ? 'Poder' : s === 'level' ? 'Nivel' : 'Victorias'}
            </button>
          ))}
        </div>
      </div>
      {myRank > 0 && <p className="text-xs text-gray-400 mb-2">Tu posición: #{myRank}</p>}
      <div className="space-y-1">
        {list.map((c, i) => (
          <div key={c.id} className={`flex items-center justify-between p-2 rounded ${c.id === character.id ? 'bg-pirate-border' : ''}`}>
            <div className="flex items-center gap-3">
              <span className={`text-sm font-mono w-8 ${i < 3 ? 'text-pirate-gold' : 'text-gray-500'}`}>#{i + 1}</span>
              <div>
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-xs text-gray-400">Lv {c.level} {c.class}</div>
              </div>
            </div>
            <div className="text-sm">
              {sort === 'power' && <span className="text-pirate-gold">{c.power}</span>}
              {sort === 'level' && <span>{c.level}</span>}
              {sort === 'wins' && <span className="text-green-400">{c.wins}W</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
