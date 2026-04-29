import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Send, Store, User, MessageSquare } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function Messages() {
  const { user, business } = useAuthStore();
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (business) fetchThreads();
  }, [business]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchThreads = async () => {
    setLoading(true);
    // Fetch all collaborations for this business
    const { data: collabs } = await supabase
      .from('collaborations')
      .select(`
        id, status, updated_at,
        initiator:initiator_business_id(id, name, logo_url),
        partner:partner_business_id(id, name, logo_url)
      `)
      .or(`initiator_business_id.eq.${business.id},partner_business_id.eq.${business.id}`)
      .in('status', ['accepted', 'active', 'pending'])
      .order('updated_at', { ascending: false });

    if (collabs) {
      setThreads(collabs);
      if (collabs.length > 0) {
        setActiveThreadId(collabs[0].id);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!activeThreadId) return;

    // Fetch existing messages
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('collaboration_id', activeThreadId)
        .order('created_at', { ascending: true });
      
      if (data) setMessages(data);
    };

    fetchMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel(`messages:${activeThreadId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `collaboration_id=eq.${activeThreadId}`
      }, (payload) => {
        setMessages(prev => {
          // Prevent duplicates if we sent it and optimistic UI added it
          if (prev.find(m => m.id === payload.new.id)) return prev;
          return [...prev, payload.new];
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeThreadId]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeThreadId) return;

    const content = newMessage.trim();
    setNewMessage('');

    // Optimistic UI update
    const tempId = `temp-${Date.now()}`;
    const newMsgObj = {
      id: tempId,
      collaboration_id: activeThreadId,
      sender_id: user.id,
      content,
      created_at: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, newMsgObj]);

    const { data, error } = await supabase
      .from('messages')
      .insert({
        collaboration_id: activeThreadId,
        sender_id: user.id,
        content
      })
      .select()
      .single();

    if (!error && data) {
      // Replace temp with real
      setMessages(prev => prev.map(m => m.id === tempId ? data : m));
    }
  };

  const activeThread = threads.find(t => t.id === activeThreadId);
  const activePartner = activeThread 
    ? (activeThread.initiator.id === business.id ? activeThread.partner : activeThread.initiator)
    : null;

  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-10rem)] bg-surface border border-border rounded-2xl shadow-soft flex overflow-hidden">
      
      {/* Threads List */}
      <div className="w-1/3 border-r border-border bg-bg flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="font-heading font-bold text-lg">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="p-4 text-text-muted text-sm text-center">Loading...</p>
          ) : threads.length === 0 ? (
            <p className="p-4 text-text-muted text-sm text-center">No active threads.</p>
          ) : (
            threads.map(t => {
              const other = t.initiator.id === business.id ? t.partner : t.initiator;
              const isActive = t.id === activeThreadId;
              return (
                <div 
                  key={t.id} 
                  className={`p-4 border-b border-border cursor-pointer transition-colors flex items-center gap-3 ${isActive ? 'bg-surface border-l-4 border-l-primary' : 'hover:bg-surface/50 border-l-4 border-l-transparent'}`}
                  onClick={() => setActiveThreadId(t.id)}
                >
                  <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                    {other.logo_url ? <img src={other.logo_url} alt="" className="w-full h-full object-cover" /> : <Store size={20} className="text-text-muted" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-bold truncate ${isActive ? 'text-primary' : 'text-text'}`}>{other.name}</h3>
                    <p className="text-xs text-text-muted truncate capitalize">{t.status} collaboration</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-surface">
        {activeThread ? (
          <>
            <div className="p-4 border-b border-border flex items-center gap-3 bg-bg">
              <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center overflow-hidden">
                {activePartner.logo_url ? <img src={activePartner.logo_url} alt="" className="w-full h-full object-cover" /> : <Store size={20} className="text-text-muted" />}
              </div>
              <div>
                <h3 className="font-bold">{activePartner.name}</h3>
                <p className="text-xs text-text-muted capitalize">Collaboration: {activeThread.status}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-text-muted">
                  <MessageSquare size={48} className="opacity-20 mb-4" />
                  <p>Send a message to start the conversation.</p>
                </div>
              ) : (
                messages.map(msg => {
                  const isMine = msg.sender_id === user.id;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${isMine ? 'bg-primary text-white rounded-br-sm' : 'bg-bg text-text border border-border rounded-bl-sm'}`}>
                        <p className="text-sm">{msg.content}</p>
                        <span className={`text-[10px] mt-1 block ${isMine ? 'text-white/70 text-right' : 'text-text-muted'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-border bg-bg">
              <form onSubmit={sendMessage} className="flex gap-2">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..." 
                  className="flex-1 px-4 py-2 rounded-full border border-border bg-surface focus:outline-none focus:border-primary"
                />
                <Button type="submit" size="sm" className="w-10 h-10 p-0 rounded-full flex items-center justify-center" disabled={!newMessage.trim()}>
                  <Send size={18} />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-text-muted bg-bg/50">
            <MessageSquare size={48} className="opacity-20 mb-4" />
            <p>Select a thread to view messages.</p>
          </div>
        )}
      </div>
    </div>
  );
}
