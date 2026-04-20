import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import Auth from './pages/Auth';
import CreateCharacter from './pages/CreateCharacter';
import Game from './pages/Game';

export default function App() {
  const [session, setSession] = useState(null);
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadCharacter(session.user.id);
      else setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) loadCharacter(session.user.id);
      else { setCharacter(null); setLoading(false); }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadCharacter(userId) {
    const { data } = await supabase.from('characters').select('*').eq('user_id', userId).single();
    setCharacter(data);
    setLoading(false);
  }

  if (loading) return <div className="flex items-center justify-center h-screen">Cargando...</div>;

  return (
    <Routes>
      <Route path="/" element={
        !session ? <Auth /> :
        !character ? <CreateCharacter onCreated={() => loadCharacter(session.user.id)} /> :
        <Game character={character} onRefresh={() => loadCharacter(session.user.id)} />
      } />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
