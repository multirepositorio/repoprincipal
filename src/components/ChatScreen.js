import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ChatRoomList from './ChatRoomList';
import UserList from './UserList';

const ChatScreen = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('rooms'); // 'rooms' o 'users'

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setCurrentUser(session?.user);
    };
    getSession();
  }, []);

  const handleRoomPress = (room) => {
    if (room && room.id) {
      navigate(`/room/${room.id}`);
    } else {
      console.warn("Se intentó navegar con un objeto de sala inválido:", room);
    }
  };

  const handleUserPress = async (otherUser) => {
    // Creamos un nombre de sala único para la pareja de usuarios
    // En un sistema real, usarías una tabla de 'members' para chats privados
    const roomName = `Chat: ${otherUser.username}`;
    
    // Buscamos si ya existe esta sala "privada"
    const { data: existingRoom } = await supabase
      .from('chatrooms')
      .select('*')
      .eq('name', roomName)
      .maybeSingle();

    if (existingRoom) {
      navigate(`/room/${existingRoom.id}`);
    } else {
      // Si no existe, la creamos al vuelo
      const { data: newRoom, error } = await supabase
        .from('chatrooms')
        .insert([{ 
          name: roomName, 
          description: `Conversación privada entre tú y ${otherUser.username}` 
        }])
        .select()
        .single();

      if (!error && newRoom) {
        navigate(`/room/${newRoom.id}`);
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>Mis Mensajes</h2>
        <button onClick={() => supabase.auth.signOut()} style={styles.logoutBtn}>Cerrar Sesión</button>
      </div>

      <div style={styles.tabs}>
        <button 
          onClick={() => setActiveTab('rooms')} 
          style={{...styles.tab, borderBottom: activeTab === 'rooms' ? '3px solid #007AFF' : 'none'}}
        >
          Salas
        </button>
        <button 
          onClick={() => setActiveTab('users')} 
          style={{...styles.tab, borderBottom: activeTab === 'users' ? '3px solid #007AFF' : 'none'}}
        >
          Usuarios
        </button>
      </div>

      {activeTab === 'rooms' ? (
        <ChatRoomList onRoomPress={handleRoomPress} />
      ) : (
        <UserList onUserPress={handleUserPress} currentUserId={currentUser?.id} />
      )}
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 20px',
    backgroundColor: '#fff',
    borderBottom: '1px solid #ddd'
  },
  logoutBtn: {
    padding: '6px 12px',
    backgroundColor: '#ff4d4d',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  tabs: {
    display: 'flex',
    backgroundColor: '#fff',
    borderBottom: '1px solid #eee'
  },
  tab: {
    flex: 1,
    padding: '12px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px'
  }
};

export default ChatScreen;