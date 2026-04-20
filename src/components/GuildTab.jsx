import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function GuildTab({ character, onRefresh, showNotif }) {
  const [guild, setGuild] = useState(null);
  const [members, setMembers] = useState([]);
  const [allGuilds, setAllGuilds] = useState([]);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => { load(); }, [character.guild_id]);

  async function load() {
    if (character.guild_id) {
      const { data: g } = await supabase.from('guilds').select('*').eq('id', character.guild_id).single();
      const { data: m } = await supabase.from('characters')
        .select('id, name, class, level, last_seen')
        .eq('guild_id', character.guild_id)
        .order('level', { ascending: false });
      setGuild(g); setMembers(m || []);
    } else {
      const { data } = await supabase.from('guilds').select('*').order('members_count', { ascending: false }).limit(20);
      setAllGuilds(data || []);
    }
  }

  async function createGuild() {
    if (!newName.trim()) return;
    const { data, error } = await supabase.from('guilds').insert({
      name: newName.trim(),
      description: newDesc.trim() || null,
      leader_id: character.id,
    }).select().single();
    if (error) { showNotif(error.message); return; }
    await supabase.from('characters').update({ guild_id: data.id }).eq('id', character.id);
    showNotif('Tripulación creada');
    onRefresh();
  }

  async function joinGuild(guildId) {
    const { error } = await supabase.from('characters').update({ guild_id: guildId }).eq('id', character.id);
    if (error) showNotif(error.message);
    else {
      await supabase.rpc('increment_guild_members', { gid: guildId }).then(() => {}).catch(() => {});
      showNotif('Te uniste a la tripulación');
      onRefresh();
    }
  }

  async function leaveGuild() {
    if (!confirm('¿Dejar la tripulación?')) return;
    await supabase.from('characters').update({ guild_id: null }).eq('id', character.id);
    showNotif('Abandonaste la tripulación');
    onRefresh();
  }

  function isOnline(lastSeen) {
    return (Date.now() - new Date(lastSeen).getTime()) < 5 * 60 * 1000;
  }

  if (!character.guild_id) {
    return (
      <div className="space-y-3">
        <div className="card">
          <h2 className="font-semibold mb-3">Crear tripulación</h2>
          <input className="input mb-2" placeholder="Nombre de la tripulación" maxLength={30} value={newName} onChange={e => setNewName(e.target.value)} />
          <input className="input mb-3" placeholder="Descripción (opcional)" maxLength={100} value={newDesc} onChange={e => setNewDesc(e.target.value)} />
          <button onClick={createGuild} className="btn btn-primary text-sm">Fundar tripulación</button>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-3">Tripulaciones activas</h2>
          <div className="space-y-2">
            {allGuilds.length === 0 && <p className="text-sm text-gray-400">Sé el primero en crear una.</p>}
            {allGuilds.map(g => (
              <div key={g.id} className="flex items-center justify-between p-2 border border-pirate-border rounded">
                <div>
                  <div className="text-sm font-medium">{g.name}</div>
                  <div className="text-xs text-gray-400">{g.description || 'Sin descripción'} · {g.members_count} miembros · Lv {g.level}</div>
                </div>
                <button onClick={() => joinGuild(g.id)} className="btn btn-primary text-xs">Unirse</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="card">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="font-semibold">🏴‍☠️ {guild?.name}</h2>
            <p className="text-xs text-gray-400">{guild?.description || 'Sin descripción'}</p>
          </div>
          <button onClick={leaveGuild} className="btn btn-danger text-xs">Abandonar</button>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="p-2 bg-pirate-bg rounded text-center">
            <div className="text-xs text-gray-400">Miembros</div>
            <div className="font-semibold">{members.length}</div>
          </div>
          <div className="p-2 bg-pirate-bg rounded text-center">
            <div className="text-xs text-gray-400">Nivel</div>
            <div className="font-semibold">{guild?.level}</div>
          </div>
          <div className="p-2 bg-pirate-bg rounded text-center">
            <div className="text-xs text-gray-400">Líder</div>
            <div className="text-xs">{guild?.leader_id === character.id ? 'Tú' : '—'}</div>
          </div>
        </div>
      </div>
      <div className="card">
        <h3 className="font-semibold mb-3">Miembros</h3>
        <div className="space-y-1">
          {members.map(m => (
            <div key={m.id} className="flex items-center justify-between p-2 border-b border-pirate-border last:border-0">
              <div>
                <div className="text-sm">{m.name} {m.id === character.id && <span className="text-xs text-gray-400">(tú)</span>}</div>
                <div className="text-xs text-gray-400">Lv {m.level} {m.class}</div>
              </div>
              <span className={`badge ${isOnline(m.last_seen) ? 'badge-green' : 'badge-red'}`}>
                {isOnline(m.last_seen) ? 'Online' : 'Offline'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
