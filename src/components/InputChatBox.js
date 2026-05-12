import React, { useState } from "react";
import { chatService } from "./chatService";


const InputChatBox = ({ chatroom_id, currentUserId }) => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    
    if (!text.trim()) return;

    if (!currentUserId) {
      alert("No se detectó una sesión de usuario activa.");
      return;
    }

    if (!chatroom_id) {
      alert("ID de sala no válido.");
      return;
    }

    // Prevenir el envío a salas con IDs de prueba (no UUIDs válidos para la DB)
    if (chatroom_id && chatroom_id.toString().startsWith('default-')) {
      alert("No puedes enviar mensajes a salas de prueba. Por favor, selecciona una sala creada en la base de datos.");
      return;
    }

    setSending(true);
    const { error } = await chatService.sendMessage(chatroom_id, currentUserId, text);

    if (error) {
      console.error("Error al enviar mensaje:", error); // Log the full error for debugging
      alert("No se pudo enviar el mensaje. Error: " + error.message);
    } else {
      setText(""); // Limpiamos el campo tras el éxito
    }
    setSending(false);
  };

  return (
    <div style={{ display: "flex", padding: '10px', backgroundColor: '#fff', borderTop: '1px solid #ddd' }}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{
          flex: 1,
          border: '1px solid #ccc',
          borderRadius: '20px',
          padding: '0 15px',
          marginRight: '10px',
          height: '40px'
        }}
        placeholder="Escribe un mensaje..."
        disabled={sending}
        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
      />
      {sending ? (
        <div style={{ padding: '10px' }}>...</div>
      ) : (
        <button
          onClick={handleSend}
          disabled={!text.trim()}
          style={{ padding: '0 20px', backgroundColor: '#007AFF', color: '#fff', border: 'none', borderRadius: '20px', cursor: 'pointer' }}
        >
          Enviar
        </button>
      )}
    </div>
  );
};
export default InputChatBox;