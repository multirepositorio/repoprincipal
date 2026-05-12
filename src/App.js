import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthScreen from './components/AuthScreen';
import ChatScreen from './components/ChatScreen';
import ChatRoomScreen from './components/ChatRoomScreen';
import { supabase } from '././lib/supabase';
import './App.css';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div className="spinner">Cargando...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={session ? <ChatScreen /> : <Navigate to="/auth" />} 
        />
        <Route 
          path="/room/:chatroom_id" 
          element={session ? <ChatRoomScreen /> : <Navigate to="/auth" />} 
        />
        <Route 
          path="/auth" 
          element={!session ? <AuthScreen /> : <Navigate to="/" />} 
        />
      </Routes>
    </Router>
  );
}

const styles = {
  loadingContainer: {
    display: 'flex',
    height: '100vh',
    justifyContent: 'center',
    alignItems: 'center',
  },
};
export default App;
