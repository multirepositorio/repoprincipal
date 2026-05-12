import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import MessageSimple from './MessageSimple';

const ChatRoomScreen = () => {
  const { chatroom_id } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomName, setRoomName] = useState('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const scrollRef = useRef();

  useEffect(() => {
    // 1. Obtener la sesión del usuario
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user);
    };

    const fetchRoomDetails = async () => {
      const { data, error } = await supabase
        .from('chatrooms')
        .select('name')
        .eq('id', chatroom_id)
        .single();

      if (!error && data) setRoomName(data.name);
    };

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*, profiles(username)')
        .eq('chatroom_id', chatroom_id) // Filtra por el ID de la sala
        .order('created_at', { ascending: true });

      if (!error) setMessages(data);
    };

    // 2. Cargar todo
    const loadAll = async () => {
      await Promise.all([getUser(), fetchMessages(), fetchRoomDetails()]);
      setLoading(false);
    };
    loadAll();

    // 3. Suscribirse a cambios en tiempo real
    const subscription = supabase
      .channel(`room-${chatroom_id}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `chatroom_id=eq.${chatroom_id}` 
      }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [chatroom_id]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    // EL ERROR ESTÁ AQUÍ: Asegúrate de que chatroom_id se envíe
    // y que en Postgres la columna sea tipo UUID
    const { error } = await supabase
      .from('messages')
      .insert([
        {
          text: newMessage,
          chatroom_id: chatroom_id,
          sender_id: user.id, // Cambiado de user_id a sender_id para consistencia
        },
      ]);

    if (error) {
      console.error("Error al enviar mensaje:", error.message);
      alert("Error: " + error.message);
    } else {
      setNewMessage('');
    }
  };

  // Autoscroll al final
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages]);

  if (loading) return <div style={styles.loading}>Cargando conversación...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton} title="Volver">
          ←
        </button>
        <h2 style={styles.roomTitle}># {roomName || 'Cargando sala...'}</h2>
      </div>

      <div style={styles.messagesList}>
        {messages.map((msg) => (
          <MessageSimple 
            key={msg.id} 
            message={msg} 
            isMine={msg.sender_id === user?.id} 
          />
        ))}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={sendMessage} style={styles.inputContainer}>
        <input
          style={styles.input}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Escribe un mensaje..."
        />
        <button type="submit" style={styles.button}>Enviar</button>
      </form>
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', height: '100vh', padding: '20px' },
  header: { 
    display: 'flex', 
    alignItems: 'center', 
    borderBottom: '1px solid #ddd', 
    marginBottom: '15px', 
    paddingBottom: '10px' 
  },
  backButton: {
    background: 'none',
    border: 'none',
    fontSize: '28px',
    cursor: 'pointer',
    color: '#007AFF',
    marginRight: '12px',
    padding: '0 5px',
    lineHeight: 1
  },
  roomTitle: { margin: 0, color: '#333', fontSize: '24px' },
  messagesList: { flex: 1, overflowY: 'auto', marginBottom: '20px' },
  inputContainer: { display: 'flex', gap: '10px' },
  input: { flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc' },
  button: { padding: '10px 20px', backgroundColor: '#007AFF', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  loading: { display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', color: '#666' }
};

export default ChatRoomScreen;