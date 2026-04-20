import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function InventoryTab({ character, onRefresh, showNotif }) {
  const [items, setItems] = useState([]);

  useEffect(() => { load(); }, []);

  async function load() {
    const { data } = await supabase.from('inventory').select('*').eq('character_id', character.id);
    setItems(data || []);
  }

  async function equip(invItem) {
    const type = invItem.item_data.type;
    if (!['weapon', 'armor', 'fruit'].includes(type)) return;
    const current = items.find(i => i.equipped && i.item_data.type === type);
    if (current) {
      const d = current.item_data;
      const field = d.stat;
      const updates = {};
      if (field === 'atk') updates.atk = character.atk - d.val;
      if (field === 'def_stat') updates.def_stat = character.def_stat - d.val;
      if (field === 'str') updates.str = character.str - d.val;
      await supabase.from('characters').update(updates).eq('id', character.id);
      await supabase.from('inventory').update({ equipped: false }).eq('id', current.id);
    }
    const d = invItem.item_data;
    const field = d.stat;
    const base = {
      atk: character.atk - (current?.item_data?.stat === 'atk' ? current.item_data.val : 0),
      def_stat: character.def_stat - (current?.item_data?.stat === 'def_stat' ? current.item_data.val : 0),
      str: character.str - (current?.item_data?.stat === 'str' ? current.item_data.val : 0),
    };
    const updates = {};
    if (field === 'atk') updates.atk = base.atk + d.val;
    if (field === 'def_stat') updates.def_stat = base.def_stat + d.val;
    if (field === 'str') updates.str = base.str + d.val;
    await supabase.from('characters').update(updates).eq('id', character.id);
    await supabase.from('inventory').update({ equipped: true }).eq('id', invItem.id);
    showNotif(`Equipaste ${d.name}`);
    load(); onRefresh();
  }

  async function usePotion(invItem) {
    const d = invItem.item_data;
    const newHp = Math.min(character.max_hp, character.hp + d.val);
    await supabase.from('characters').update({ hp: newHp }).eq('id', character.id);
    await supabase.from('inventory').delete().eq('id', invItem.id);
    showNotif(`+${d.val} HP restaurados`);
    load(); onRefresh();
  }

  return (
    <div className="card">
      <h2 className="font-semibold mb-3">Inventario ({items.length} ítems)</h2>
      {items.length === 0 && <p className="text-sm text-gray-400">Tu mochila está vacía. Visitá la Tienda.</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {items.map(i => (
          <div key={i.id} className={`p-3 rounded border ${i.equipped ? 'border-pirate-accent' : 'border-pirate-border'} bg-pirate-bg`}>
            <div className="text-2xl mb-1">{i.item_data.icon}</div>
            <div className="text-sm font-medium">{i.item_data.name}</div>
            <div className="text-xs text-gray-400 mb-2">{i.item_data.desc}</div>
            {i.equipped && <div className="badge badge-green mb-2">Equipado</div>}
            {!i.equipped && i.item_data.type !== 'potion' && (
              <button onClick={() => equip(i)} className="btn text-xs w-full">Equipar</button>
            )}
            {i.item_data.type === 'potion' && (
              <button onClick={() => usePotion(i)} className="btn btn-primary text-xs w-full">Usar</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
