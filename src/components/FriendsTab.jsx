import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function FriendsTab({ character, showNotif }) {
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data: all } = await supabase.from('friendships')
      .select('*, requester:requester_id(id, name, class, level, last_seen), addressee:addressee_id(id, name, class, level, last_seen)')
      .or(`requester_id.eq.${character.id},addressee_id.eq.${character.id}`);
    const accepted = (all || []).filter(f => f.status === 'accepted').map(f => {
      const other = f.requester_id === character.id ? f.addressee : f.requester;
      return { ...other, friendshipId: f.id };
    });
    const pending = (all || []).filter(f => f.status === 'pending' && f.addressee_id === character.id).map(f => ({
      ...f.requester, friendshipId: f.id,
    }));
    setFriends(accepted); setRequests(pending);
  }

  async function searchPlayers() {
    if (search.trim().length < 2) return;
    const { data } = await supabase.from('characters')
      .select('id, name, class, level')
      .ilike('name', `%${search.trim()}%`)
      .neq('id', character.id)
      .limit(10);
    setSearchResults(data || []);
  }

  async function sendRequest(targetId) {
    const { error } = await supabase.from('friendships').insert({
      requester_id: character.id,
      addressee_id: targetId,
      status: 'pending',
    });
    if (error) showNotif('Ya hay una solicitud o son amigos');
    else showNotif('Solicitud enviada');
  }

  async function accept(fid) {
    await supabase.from('friendships').update({ status: 'accepted' }).eq('id', fid);
    showNotif('Solicitud aceptada');
    load();
  }

  async function reject(fid) {
    await supabase.from('friendships').delete().eq('id', fid);
    load();
  }

  async function removeFriend(fid) {
    if (!confirm('¿Eliminar amigo?')) return;
    await supabase.from('friendships').delete().eq('id', fid);
    load();
  }

  function isOnline(lastSeen) {
    return (Date.now() - new Date(lastSeen).getTime()) < 5 * 60 * 1000;
  }

  return (
    <div className="space-y-3">
      <div className="card">
        <h2 className="font-semibold mb-3">Buscar piratas</h2>
        <div className="flex gap-2 mb-3">
          <input className="input flex-1" placeholder="Nombre del pirata..." value={search}
            onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && searchPlayers()} />
          <button onClick={searchPlayers} className="btn btn-primary text-sm">Buscar</button>
        </div>
        <div className="space-y-1">
          {searchResults.map(p => (
            <div key={p.id} className="flex items-center justify-between p-2 border border-pirate-border rounded">
              <div>
                <div className="text-sm">{p.name}</div>
                <div className="text-xs text-gray-400">Lv {p.level} {p.class}</div>
              </div>
              <button onClick={() => sendRequest(p.id)} className="btn btn-primary text-xs">+ Agregar</button>
            </div>
          ))}
        </div>
      </div>

      {requests.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-3">Solicitudes pendientes ({requests.length})</h3>
          <div className="space-y-2">
            {requests.map(r => (
              <div key={r.friendshipId} className="flex items-center justify-between p-2 border border-pirate-border rounded">
                <div>
                  <div className="text-sm">{r.name}</div>
                  <div className="text-xs text-gray-400">Lv {r.level} {r.class}</div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => accept(r.friendshipId)} className="btn btn-primary text-xs">Aceptar</button>
                  <button onClick={() => reject(r.friendshipId)} className="btn text-xs">Rechazar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="font-semibold mb-3">Tu tripulación personal ({friends.length})</h3>
        {friends.length === 0 && <p className="text-sm text-gray-400">Aún no tenés amigos. Buscá piratas arriba.</p>}
        <div className="space-y-1">
          {friends.map(f => (
            <div key={f.friendshipId} className="flex items-center justify-between p-2 border border-pirate-border rounded">
              <div>
                <div className="text-sm">{f.name}</div>
                <div className="text-xs text-gray-400">Lv {f.level} {f.class}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${isOnline(f.last_seen) ? 'badge-green' : 'badge-red'}`}>
                  {isOnline(f.last_seen) ? 'Online' : 'Offline'}
                </span>
                <button onClick={() => removeFriend(f.friendshipId)} className="btn text-xs">✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
