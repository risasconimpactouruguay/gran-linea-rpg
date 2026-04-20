import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function TournamentTab({ character, onRefresh, showNotif }) {
  const [tournaments, setTournaments] = useState([]);
  const [entries, setEntries] = useState({});

  useEffect(() => { load(); }, []);

  async function load() {
    const { data: ts } = await supabase.from('tournaments')
      .select('*').order('start_time', { ascending: false });
    setTournaments(ts || []);
    const { data: myEntries } = await supabase.from('tournament_entries')
      .select('*').eq('character_id', character.id);
    const map = {};
    (myEntries || []).forEach(e => { map[e.tournament_id] = e; });
    setEntries(map);
  }

  async function enter(t) {
    if (character.gold < t.entry_fee) { showNotif('No tenés Berries suficientes'); return; }
    await supabase.from('characters').update({ gold: character.gold - t.entry_fee }).eq('id', character.id);
    await supabase.from('tournaments').update({ prize_pool: (t.prize_pool || 0) + t.entry_fee }).eq('id', t.id);
    const { error } = await supabase.from('tournament_entries').insert({
      tournament_id: t.id,
      character_id: character.id,
      score: character.wins,
    });
    if (error) showNotif(error.message);
    else { showNotif('Inscripción confirmada. Ganá combates para subir.'); load(); onRefresh(); }
  }

  async function viewBracket(tournamentId) {
    const { data } = await supabase.from('tournament_entries')
      .select('*, character:character_id(name, class, level, wins)')
      .eq('tournament_id', tournamentId)
      .order('score', { ascending: false });
    return data || [];
  }

  function timeLeft(endTime) {
    const ms = new Date(endTime).getTime() - Date.now();
    if (ms <= 0) return 'Finalizado';
    const days = Math.floor(ms / 86400000);
    const hrs = Math.floor((ms % 86400000) / 3600000);
    return `${days}d ${hrs}h restantes`;
  }

  return (
    <div className="space-y-3">
      <div className="card">
        <h2 className="font-semibold mb-1">🏆 Torneos</h2>
        <p className="text-sm text-gray-400 mb-3">Las victorias PvP cuentan como puntaje. El pirata con más victorias gana el pozo completo.</p>
      </div>
      {tournaments.map(t => (
        <TournamentCard key={t.id} t={t} entry={entries[t.id]} onEnter={enter} onView={viewBracket} timeLeft={timeLeft} />
      ))}
      {tournaments.length === 0 && (
        <div className="card text-sm text-gray-400">No hay torneos activos ahora mismo.</div>
      )}
    </div>
  );
}

function TournamentCard({ t, entry, onEnter, onView, timeLeft }) {
  const [bracket, setBracket] = useState(null);

  async function show() {
    const b = await onView(t.id);
    setBracket(b);
  }

  return (
    <div className="card">
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-semibold">{t.name}</h3>
          <p className="text-sm text-gray-400">{t.description}</p>
          <div className="flex gap-3 text-xs text-gray-400 mt-2 flex-wrap">
            <span>Inscripción: {t.entry_fee} 💰</span>
            <span>Pozo: <span className="text-pirate-gold">{t.prize_pool} 💰</span></span>
            <span>{timeLeft(t.end_time)}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {!entry && t.status === 'open' && <button onClick={() => onEnter(t)} className="btn btn-primary text-xs">Inscribirse</button>}
          {entry && <span className="badge badge-green">Inscripto</span>}
          <button onClick={show} className="btn text-xs">Ver ranking</button>
        </div>
      </div>
      {bracket && (
        <div className="mt-3 space-y-1 max-h-48 overflow-y-auto">
          {bracket.map((e, i) => (
            <div key={e.id} className="flex justify-between p-2 bg-pirate-bg rounded text-sm">
              <span><span className="text-gray-500 font-mono">#{i + 1}</span> {e.character?.name}</span>
              <span className="text-green-400">{e.character?.wins} victorias</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
