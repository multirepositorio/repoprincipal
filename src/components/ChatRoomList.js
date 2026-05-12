import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const ChatRoomList = ({ onRoomPress }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('chatrooms')
        .select('*, id_texto:id')
        .order('name', { ascending: true });

      console.log("Respuesta de Supabase:", { data, error });

      if (error) {
        console.error("Error al obtener las salas:", error.message);
      } else {
        setRooms(data || []);
      }
      setLoading(false);
    };
    fetchRooms();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Cargando salas...</div>;

  if (!rooms || rooms.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
        <p>No se encontraron salas de chat disponibles.</p>
        <p style={{ fontSize: '13px' }}>Asegúrate de haber creado filas en la tabla 'chatrooms' y de haber configurado las políticas RLS en Supabase.</p>
      </div>
    );
  }

  return (
    <div style={styles.list}>
      {rooms.map((item) => (
        <div key={item.id} style={styles.roomItem} onClick={() => onRoomPress(item)}>
          <div style={styles.roomName}># {item.name}</div>
          <div style={styles.roomDescription}>{item.description || "Sala de chat abierta"}</div>
        </div>
      ))}
    </div>
  );
};

const styles = {
  list: { display: 'flex', flexDirection: 'column' },
  roomItem: {
    padding: '20px',
    borderBottom: '1px solid #eee',
    backgroundColor: '#fff',
    cursor: 'pointer'
  },
  roomName: {
    fontSize: '18px',
    fontWeight: 'bold',
  },
  roomDescription: {
    color: '#666',
    marginTop: '4px',
  },
};

export default ChatRoomList;
