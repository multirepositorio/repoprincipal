import { supabase } from '../lib/supabase';

export const chatService = {
  
  async sendMessage(chatroom_id, sender_id, content) {
    const { data, error } = await supabase
      .from('messages')
      .insert([
        { 
          chatroom_id, 
          sender_id, 
          text: content 
        }
      ])
      .select();
    return { data, error };
  }
};