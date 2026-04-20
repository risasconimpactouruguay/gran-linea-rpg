import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true); setMsg('');
    const fn = mode === 'login' ? supabase.auth.signInWithPassword : supabase.auth.signUp;
    const { error } = await fn({ email, password });
    if (error) setMsg(error.message);
    else if (mode === 'signup') setMsg('Revisa tu email para confirmar la cuenta.');
    setLoading(false);
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-semibold mb-2">Gran Línea RPG</h1>
        <p className="text-sm text-gray-400 mb-6">
          {mode === 'login' ? 'Inicia sesión para zarpar' : 'Crea tu cuenta pirata'}
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="email" placeholder="Email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Contraseña" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? '...' : mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
          </button>
        </form>
        {msg && <p className="text-sm text-amber-400 mt-3">{msg}</p>}
        <button className="text-sm text-gray-400 mt-4 hover:text-white" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Iniciá sesión'}
        </button>
      </div>
    </div>
  );
}
