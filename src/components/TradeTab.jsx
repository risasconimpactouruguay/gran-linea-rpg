import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function TradeTab({ character, onRefresh, showNotif }) {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [friends, setFriends] = useState([]);
  const [form, setForm] = useState({ itemId: '', toId: '', price: 100 });

  useEffect(() => { load(); }, []);

  async function load() {
    const { data: tradesIn } = await supabase.from('trades')
      .select('*, from:from_character(name, level), item:item_inventory_id(item_data)')
      .eq('to_character', character.id).eq('status', 'pending');
    const { data: tradesOut } = await supabase.from('trades')
      .select('*, to:to_character(name, level), item:item_inventory_id(item_data)')
      .eq('from_character', character.id).eq('status', 'pending');
    const { data: items } = await supabase.from('inventory')
      .select('*').eq('character_id', character.id).eq('equipped', false);
    const { data: fr } = await supabase.from('friendships')
      .select('*, requester:requester_id(id, name), addressee:addressee_id(id, name)')
      .or(`requester_id.eq.${character.id},addressee_id.eq.${character.id}`)
      .eq('status', 'accepted');
    const friendsList = (fr || []).map(f => f.requester_id === character.id ? f.addressee : f.requester);
    setIncoming(tradesIn || []); setOutgoing(tradesOut || []);
    setMyItems(items || []); setFriends(friendsList);
  }

  async function createOffer() {
    if (!form.itemId || !form.toId) { showNotif('Completá los campos'); return; }
    const { error } = await supabase.from('trades').insert({
      from_character: character.id,
      to_character: form.toId,
      item_inventory_id: form.itemId,
      price_gold: parseInt(form.price) || 0,
    });
    if (error) showNotif(error.message);
    else { showNotif('Oferta enviada'); load(); setForm({ itemId: '', toId: '', price: 100 }); }
  }

  async function acceptTrade(t) {
    if (character.gold < t.price_gold) { showNotif('No tenés suficientes Berries'); return; }
    await supabase.from('inventory').update({ character_id: character.id, equipped: false }).eq('id', t.item_inventory_id);
    await supabase.from('characters').update({ gold: character.gold - t.price_gold }).eq('id', character.id);
    const { data: seller } = await supabase.from('characters').select('gold').eq('id', t.from_character).single();
    await supabase.from('characters').update({ gold: (seller?.gold || 0) + t.price_gold }).eq('id', t.from_character);
    await supabase.from('trades').update({ status: 'accepted' }).eq('id', t.id);
    showNotif('Intercambio completado');
    load(); onRefresh();
  }

  async function rejectTrade(id) {
    await supabase.from('trades').update({ status: 'rejected' }).eq('id', id);
    load();
  }

  async function cancelTrade(id) {
    await supabase.from('trades').update({ status: 'cancelled' }).eq('id', id);
    load();
  }

  return (
    <div className="space-y-3">
      <div className="card">
        <h2 className="font-semibold mb-3">Ofrecer un ítem</h2>
        <div className="space-y-2">
          <select className="input" value={form.itemId} onChange={e => setForm({ ...form, itemId: e.target.value })}>
            <option value="">— Elegí un ítem —</option>
            {myItems.map(i => <option key={i.id} value={i.id}>{i.item_data.icon} {i.item_data.name}</option>)}
          </select>
          <select className="input" value={form.toId} onChange={e => setForm({ ...form, toId: e.target.value })}>
            <option value="">— Elegí destinatario (amigo) —</option>
            {friends.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <input type="number" className="input" placeholder="Precio en Berries" value={form.price}
            onChange={e => setForm({ ...form, price: e.target.value })} min={0} />
          <button onClick={createOffer} className="btn btn-primary text-sm">Enviar oferta</button>
        </div>
        {friends.length === 0 && <p className="text-xs text-gray-400 mt-2">Solo podés comerciar con amigos. Agregá piratas en la pestaña Amigos.</p>}
      </div>

      {incoming.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-3">Ofertas recibidas</h3>
          {incoming.map(t => (
            <div key={t.id} className="flex items-center justify-between p-2 border border-pirate-border rounded mb-2">
              <div>
                <div className="text-sm">{t.from?.name} te ofrece <strong>{t.item?.item_data?.name}</strong></div>
                <div className="text-xs text-gray-400">Precio: {t.price_gold} 💰</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => acceptTrade(t)} className="btn btn-primary text-xs">Aceptar</button>
                <button onClick={() => rejectTrade(t.id)} className="btn text-xs">Rechazar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {outgoing.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-3">Ofertas enviadas</h3>
          {outgoing.map(t => (
            <div key={t.id} className="flex items-center justify-between p-2 border border-pirate-border rounded mb-2">
              <div>
                <div className="text-sm">A {t.to?.name}: <strong>{t.item?.item_data?.name}</strong></div>
                <div className="text-xs text-gray-400">Precio: {t.price_gold} 💰 · Esperando...</div>
              </div>
              <button onClick={() => cancelTrade(t.id)} className="btn text-xs">Cancelar</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
