import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { MISSIONS } from '../lib/gameData';

export default function AdventureTab({ character, onRefresh, showNotif }) {
  const [active, setActive] = useState([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    loadMissions();
    const t = setInterval(() => setTick(x => x + 1), 1000);
    return () => clearInterval(t);
  }, []);

  async function loadMissions() {
    const { data } = await supabase.from('active_missions')
      .select('*').eq('character_id', character.id).eq('claimed', false);
    setActive(data || []);
  }

  async function startMission(m) {
    const { error } = await supabase.from('active_missions').insert({
      character_id: character.id,
      mission_id: m.id,
      duration_seconds: m.duration,
    });
    if (error) showNotif(error.message);
    else { showNotif('Misión iniciada'); loadMissions(); }
  }

  async function claimMission(activeMission) {
    const m = MISSIONS.find(x => x.id === activeMission.mission_id);
    if (!m) return;
    await supabase.from('active_missions').update({ claimed: true }).eq('id', activeMission.id);
    await supabase.from('characters').update({
      xp: character.xp + m.xp,
      gold: character.gold + m.gold,
    }).eq('id', character.id);
    await supabase.rpc('level_up_check');
    showNotif(`+${m.xp} XP, +${m.gold} Berries`);
    loadMissions();
    onRefresh();
  }

  function secondsLeft(am) {
    const elapsed = (Date.now() - new Date(am.start_time).getTime()) / 1000;
    return Math.max(0, Math.ceil(am.duration_seconds - elapsed));
  }

  return (
    <div className="space-y-3">
      <div className="card">
        <h2 className="font-semibold mb-3">Misiones disponibles</h2>
        <div className="space-y-2">
          {MISSIONS.map(m => {
            const am = active.find(a => a.mission_id === m.id);
            const left = am ? secondsLeft(am) : null;
            const done = am && left === 0;
            const locked = character.level < m.minLv;
            return (
              <div key={m.id} className="flex items-center justify-between p-3 border border-pirate-border rounded flex-wrap gap-2">
                <div>
                  <div className="text-sm font-medium">{m.name}</div>
                  <div className="text-xs text-gray-400">{m.desc}</div>
                  <div className="text-xs mt-1 text-gray-500">+{m.xp} XP · +{m.gold} 💰 · {m.duration}s</div>
                  {am && !done && <div className="text-xs mt-1 text-amber-400">En curso... {left}s</div>}
                </div>
                <div>
                  {locked && <span className="badge badge-red">Req. Lv {m.minLv}</span>}
                  {!locked && !am && <button onClick={() => startMission(m)} className="btn btn-primary text-xs">Iniciar</button>}
                  {am && !done && <button disabled className="btn text-xs">En curso</button>}
                  {done && <button onClick={() => claimMission(am)} className="btn btn-primary text-xs">Reclamar</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
