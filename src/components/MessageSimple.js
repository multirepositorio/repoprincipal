import React from "react";

const MessageSimple = ({ message, isMine }) => {
  if (!message.content && !message.text) return null;
  const content = message.content || message.text;

  return (
    <div style={{
      ...styles.container,
      alignSelf: isMine ? 'flex-end' : 'flex-start',
      backgroundColor: isMine ? '#007AFF' : '#E5E5EA',
      color: isMine ? '#fff' : '#000'
    }}>
      {!isMine && <div style={styles.username}>{message.profiles?.username || "Usuario"}</div>}
      <div style={styles.text}>{content}</div>
      <div style={{ ...styles.timestamp, color: isMine ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.4)' }}>
        {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  );
};

const styles = {
  container: {
    margin: '5px 0',
    padding: '10px',
    borderRadius: '15px',
    maxWidth: '80%',
    display: 'flex',
    flexDirection: 'column'
  },
  text: { fontSize: '16px' },
  username: { fontSize: '12px', fontWeight: 'bold', marginBottom: '2px' },
  timestamp: { fontSize: '10px', marginTop: '4px', textAlign: 'right' }
};

export default MessageSimple;
