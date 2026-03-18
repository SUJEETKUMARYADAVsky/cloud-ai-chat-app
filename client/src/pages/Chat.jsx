import { useEffect, useState } from 'react';
import ChatBox from '../components/ChatBox';
import api from '../services/api';

const Chat = () => {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const loadChats = async () => {
    const response = await api.get('/chats');
    const nextChats = response.data.chats || [];
    setChats(nextChats);
    if (!activeChatId && nextChats.length > 0) {
      setActiveChatId(nextChats[0]._id);
    }
  };

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      setError('');
      try {
        await loadChats();
      } catch (requestError) {
        setError(requestError?.response?.data?.message || 'Failed to load chats');
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  useEffect(() => {
    const loadMessages = async () => {
      if (!activeChatId) {
        setMessages([]);
        return;
      }

      try {
        const response = await api.get(`/chats/${activeChatId}/messages`);
        setMessages(response.data.messages || []);
      } catch (requestError) {
        setError(requestError?.response?.data?.message || 'Failed to load messages');
      }
    };

    loadMessages();
  }, [activeChatId]);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!content.trim()) {
      return;
    }

    setError('');
    setIsSending(true);

    try {
      const response = await api.post('/chats/message', {
        content,
        chatId: activeChatId
      });

      const nextChatId = response.data.chatId;
      const nextMessage = response.data.message;

      if (!activeChatId) {
        setActiveChatId(nextChatId);
      }

      setMessages((previousMessages) => [...previousMessages, nextMessage]);
      setContent('');
      await loadChats();
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return <main style={{ padding: '12px' }}>Loading chats...</main>;
  }

  return (
    <main style={{ padding: '12px', display: 'grid', gap: '12px' }}>
      <h1>Chat</h1>
      <label htmlFor="chat-select">Select chat</label>
      <select
        id="chat-select"
        value={activeChatId || ''}
        onChange={(event) => setActiveChatId(event.target.value)}
      >
        <option value="">Default chat</option>
        {chats.map((chat) => (
          <option key={chat._id} value={chat._id}>
            {chat._id}
          </option>
        ))}
      </select>

      <ChatBox messages={messages} />

      <form onSubmit={handleSend} style={{ display: 'grid', gap: '8px', maxWidth: '700px' }}>
        <textarea
          rows={3}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Type your message"
          required
        />
        <button type="submit" disabled={isSending}>
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </form>

      {error ? <p style={{ color: 'crimson' }}>{error}</p> : null}
    </main>
  );
};

export default Chat;
