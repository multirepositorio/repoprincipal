import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async () => {
    setLoading(true);
    
    if (isSignUp) {
      if (!username.trim()) {
        alert("El nombre de usuario es obligatorio");
        setLoading(false);
        return;
      }

      // Enviamos el username en options.data para que esté disponible en auth.users.raw_user_meta_data
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            username: username
          }
        }
      });
      
      if (error) {
        alert("Error de registro: " + error.message);
      } else if (data.user) {
        // Intentamos el insert manual solo si no tienes un trigger configurado en Supabase.
        // Si tienes un trigger, esta línea podría dar error de "duplicado", lo cual es normal.
        // Usamos upsert para que si el trigger ya lo creó, simplemente lo actualice.
        const { error: profileError } = await supabase.from('profiles')
          .upsert([{ id: data.user.id, username: username }], { onConflict: 'id' });

        if (profileError) {
          console.error("Error al crear perfil:", profileError.message);
        }
        alert("Revisa tu correo para confirmar la cuenta");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert("Error de acceso: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>{isSignUp ? 'Crear Cuenta' : 'Bienvenido'}</h2>
      
      {isSignUp && (
        <input
          placeholder="Nombre de usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={styles.input}
        />
      )}
      
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={styles.input}
        type="email"
      />
      
      <input
        placeholder="Contraseña"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={styles.input}
        type="password"
      />

      <div style={{ marginTop: 10 }}>
        <button 
          onClick={handleAuth} 
          disabled={loading}
          style={styles.button}
        >
          {loading ? "Procesando..." : (isSignUp ? "Registrarse" : "Entrar")}
        </button>
      </div>

      <div onClick={() => setIsSignUp(!isSignUp)} style={styles.switchBtn}>
        <span style={styles.switchText}>
          {isSignUp ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate"}
        </span>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', maxWidth: '400px', margin: '100px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' },
  title: { textAlign: 'center', marginBottom: '20px' },
  input: { padding: '12px', marginBottom: '15px', borderRadius: '4px', border: '1px solid #ccc' },
  button: { padding: '12px', backgroundColor: '#007AFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  switchBtn: { marginTop: 20, textAlign: 'center', cursor: 'pointer' },
  switchText: { color: '#007AFF', fontWeight: '500' }
};
