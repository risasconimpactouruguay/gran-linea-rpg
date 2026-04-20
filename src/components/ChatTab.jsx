import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function ChatTab({ character, showNotif }) {
  const [channel, setChannel] = useState('global');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(() => { load(); }, [channel]);

  useEffect(() => {
    const sub = supabase.channel('messages-' + channel)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const m = payload.new;
        if (m.channel !== channel) return;
        if (channel === 'guild' && m.guild_id !== character.guild_id) return;
        setMessages(prev => [...prev, m]);
      })
      .subscribe();
    return () => { supabase.removeChannel(sub); };
  }, [channel, character.guild_id]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function load() {
    let query = supabase.from('messages').select('*').eq('channel', channel).order('created_at', { ascending: true }).limit(100);
    if (channel === 'guild' && character.guild_id) query = query.eq('guild_id', character.guild_id);
    const { data } = await query;
    setMessages(data || []);
  }

  async function send() {
    if (!text.trim()) return;
    if (channel === 'guild' && !character.guild_id) { showNotif('No perteneces a una tripulación'); return; }
    const { error } = await supabase.from('messages').insert({
      character_id: character.id,
      author_name: character.name,
      channel,
      guild_id: channel === 'guild' ? character.guild_id : null,
      content: text.trim().substring(0, 300),
    });
    if (error) showNotif(error.message);
    else setText('');
  }

  return (
    <div className="card flex flex-col" style={{ height: '500px' }}>
      <div className="flex gap-2 mb-3">
        <button onClick={() => setChannel('global')} className={`btn text-xs ${channel === 'global' ? 'btn-primary' : ''}`}>Global</button>
        <button onClick={() => setChannel('guild')} className={`btn text-xs ${channel === 'guild' ? 'btn-primary' : ''}`}>
          Tripulación {!character.guild_id && '🔒'}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 mb-3 bg-pirate-bg p-2 rounded">
        {messages.length === 0 && <p className="text-xs text-gray-500 text-center py-4">No hay mensajes aún. Sé el primero.</p>}
        {messages.map(m => (
          <div key={m.id} className="text-sm">
            <span className={`font-semibold ${m.character_id === character.id ? 'text-pirate-gold' : 'text-blue-400'}`}>
              {m.author_name}:
            </span>{' '}
            <span className="text-gray-200 break-words">{m.content}</span>
            <div className="text-xs text-gray-600">{new Date(m.created_at).toLocaleTimeString()}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex gap-2">
        <input className="input flex-1" maxLength={300} placeholder="Escribe un mensaje..." value={text}
          onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
        <button onClick={send} className="btn btn-primary text-sm">Enviar</button>
      </div>
    </div>
  );
}
