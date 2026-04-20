import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { CLASSES } from '../lib/gameData';

export default function CreateCharacter({ onCreated }) {
  const [name, setName] = useState('');
  const [cls, setCls] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function handleCreate() {
    if (!name.trim() || !cls) { setErr('Completá nombre y clase'); return; }
    setLoading(true); setErr('');
    const { data: { user } } = await supabase.auth.getUser();
    const maxHp = 80 + cls.stats.con * 4;
    const { error } = await supabase.from('characters').insert({
      user_id: user.id,
      name: name.trim(),
      class: cls.id,
      str: cls.stats.str,
      dex: cls.stats.dex,
      int_stat: cls.stats.int,
      con: cls.stats.con,
      max_hp: maxHp,
      hp: maxHp,
      atk: cls.stats.str + cls.stats.dex,
      def_stat: Math.floor(cls.stats.con / 2),
    });
    if (error) { setErr(error.message); setLoading(false); }
    else onCreated();
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-semibold mb-2">Crea tu pirata</h1>
        <p className="text-sm text-gray-400 mb-6">Tu nombre será visible para todos los jugadores.</p>
        <div className="card mb-4">
          <label className="text-sm text-gray-400 mb-2 block">Nombre pirata</label>
          <input className="input" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Monkey D. Gonzalo" />
        </div>
        <div className="card mb-4">
          <label className="text-sm text-gray-400 mb-3 block">Elige tu clase</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CLASSES.map((c) => (
              <button key={c.id} onClick={() => setCls(c)}
                className={`card text-left transition ${cls?.id === c.id ? 'border-pirate-accent' : ''}`}
                style={{ borderColor: cls?.id === c.id ? '#E8620A' : undefined, borderWidth: cls?.id === c.id ? '2px' : '1px' }}>
                <div className="text-2xl mb-1">{c.icon}</div>
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-xs text-gray-400 mt-1">{c.desc}</div>
              </button>
            ))}
          </div>
        </div>
        {err && <p className="text-red-400 text-sm mb-3">{err}</p>}
        <button onClick={handleCreate} disabled={loading} className="btn btn-primary w-full">
          {loading ? 'Creando...' : 'Zarpar a la aventura'}
        </button>
      </div>
    </div>
  );
}
