import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export const useChatMessages = (chatroom_id) => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!chatroom_id) return;

    // 1. Cargar mensajes iniciales
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*, id_texto:id, profiles(username)')
        .eq('chatroom_id', chatroom_id)
        .order('created_at', { ascending: false });

      if (!error) setMessages(data);
    };

    fetchMessages();

    // 2. Suscribirse a cambios en tiempo real
    const subscription = supabase
      .channel(`room-${chatroom_id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `chatroom_id=eq.${chatroom_id}`,
      }, (payload) => {
        setMessages((current) => [payload.new, ...current]);
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [chatroom_id]);

  return { messages };
};