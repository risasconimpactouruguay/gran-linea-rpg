import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import Header from '../components/Header';
import AdventureTab from '../components/AdventureTab';
import PvPTab from '../components/PvPTab';
import RankingTab from '../components/RankingTab';
import GuildTab from '../components/GuildTab';
import ChatTab from '../components/ChatTab';
import FriendsTab from '../components/FriendsTab';
import TradeTab from '../components/TradeTab';
import TournamentTab from '../components/TournamentTab';
import ShopTab from '../components/ShopTab';
import InventoryTab from '../components/InventoryTab';

const TABS = [
  { id: 'adventure', label: 'Aventura' },
  { id: 'pvp', label: 'PvP' },
  { id: 'ranking', label: 'Ranking' },
  { id: 'guild', label: 'Tripulación' },
  { id: 'chat', label: 'Chat' },
  { id: 'friends', label: 'Amigos' },
  { id: 'trade', label: 'Comercio' },
  { id: 'tournament', label: 'Torneos' },
  { id: 'shop', label: 'Tienda' },
  { id: 'inventory', label: 'Inventario' },
];

export default function Game({ character, onRefresh }) {
  const [tab, setTab] = useState('adventure');
  const [notif, setNotif] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      supabase.from('characters').update({ last_seen: new Date().toISOString() }).eq('id', character.id);
    }, 60000);
    return () => clearInterval(interval);
  }, [character.id]);

  function showNotif(msg) {
    setNotif(msg);
    setTimeout(() => setNotif(''), 3000);
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.reload();
  }

  const common = { character, onRefresh, showNotif };

  return (
    <div className="min-h-screen">
      <Header character={character} onLogout={logout} />
      <div className="max-w-5xl mx-auto p-4">
        <div className="flex gap-2 overflow-x-auto mb-4 pb-2 border-b border-pirate-border">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-3 py-2 text-sm whitespace-nowrap rounded ${tab === t.id ? 'bg-pirate-accent text-white' : 'text-gray-400 hover:text-white'}`}>
              {t.label}
            </button>
          ))}
        </div>
        {tab === 'adventure' && <AdventureTab {...common} />}
        {tab === 'pvp' && <PvPTab {...common} />}
        {tab === 'ranking' && <RankingTab {...common} />}
        {tab === 'guild' && <GuildTab {...common} />}
        {tab === 'chat' && <ChatTab {...common} />}
        {tab === 'friends' && <FriendsTab {...common} />}
        {tab === 'trade' && <TradeTab {...common} />}
        {tab === 'tournament' && <TournamentTab {...common} />}
        {tab === 'shop' && <ShopTab {...common} />}
        {tab === 'inventory' && <InventoryTab {...common} />}
      </div>
      {notif && (
        <div className="fixed bottom-4 right-4 bg-pirate-accent text-white px-4 py-2 rounded shadow-lg">
          {notif}
        </div>
      )}
    </div>
  );
}
