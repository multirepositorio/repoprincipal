import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const UserList = ({ onUserPress, currentUserId }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      // Obtenemos todos los perfiles excepto el nuestro
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', currentUserId || '');

      if (error) {
        console.error("Error al obtener usuarios:", error.message);
      } else {
        setUsers(data || []);
      }
      setLoading(false);
    };

    if (currentUserId) {
      fetchUsers();
    } else {
      setLoading(false);
    }
  }, [currentUserId]);

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Cargando usuarios...</div>;

  return (
    <div style={styles.list}>
      {users.length === 0 && <p style={{ padding: '20px', textAlign: 'center' }}>No hay otros usuarios registrados.</p>}
      {users.map((u) => (
        <div key={u.id} style={styles.item} onClick={() => onUserPress(u)}>
          <div style={styles.avatar}>{u.username?.charAt(0).toUpperCase()}</div>
          <div style={styles.info}>
            <div style={styles.name}>{u.username}</div>
            <div style={styles.status}>Toca para chatear</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const styles = {
  list: { display: 'flex', flexDirection: 'column' },
  item: { display: 'flex', alignItems: 'center', padding: '15px 20px', borderBottom: '1px solid #eee', backgroundColor: '#fff', cursor: 'pointer' },
  avatar: { width: '45px', height: '45px', borderRadius: '22.5px', backgroundColor: '#007AFF', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '18px', fontWeight: 'bold', marginRight: '15px' },
  info: { display: 'flex', flexDirection: 'column' },
  name: { fontSize: '17px', fontWeight: '600' },
  status: { fontSize: '13px', color: '#888' }
};

export default UserList;