import { supabase } from '../lib/supabase';
import { SHOP_ITEMS } from '../lib/gameData';

export default function ShopTab({ character, onRefresh, showNotif }) {
  async function buy(item) {
    if (character.gold < item.price) { showNotif('Berries insuficientes'); return; }
    await supabase.from('characters').update({ gold: character.gold - item.price }).eq('id', character.id);
    await supabase.from('inventory').insert({
      character_id: character.id,
      item_id: item.id,
      item_data: item,
    });
    showNotif(`Compraste ${item.name}`);
    onRefresh();
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Tienda</h2>
        <span className="text-pirate-gold text-sm">{character.gold.toLocaleString()} 💰</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {SHOP_ITEMS.map(item => (
          <div key={item.id} className="p-3 bg-pirate-bg rounded border border-pirate-border">
            <div className="text-2xl mb-1">{item.icon}</div>
            <div className="text-sm font-medium">{item.name}</div>
            <div className="text-xs text-gray-400 mb-2">{item.desc}</div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-pirate-gold">{item.price} 💰</span>
              <button onClick={() => buy(item)} disabled={character.gold < item.price} className="btn btn-primary text-xs">
                Comprar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
