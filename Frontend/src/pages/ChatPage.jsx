import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import io from 'socket.io-client';
import { Icon } from '../components/GlowIcon.jsx';
import './ChatPage.css';

// Socket connection
const socket = io('http://localhost:5000');

const ChatPage = () => {
  const { consultationId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [patientName, setPatientName] = useState('Patient');
  const [reloadKey, setReloadKey] = useState(0);
  const messagesContainerRef = useRef(null);
  const doctorToken = localStorage.getItem('doctorToken');

  useEffect(() => {
    let active = true;

    const fetchMessages = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(
          `http://localhost:5000/api/consultation/${consultationId}/messages`,
          {
            headers: { Authorization: `Bearer ${doctorToken}` },
          }
        );
        if (!res.ok) throw new Error('Failed to load messages');
        const data = await res.json();
        if (!active) return;
        setMessages(Array.isArray(data.messages) ? data.messages : []);
        setPatientName(data.patientName || 'Patient');
      } catch (err) {
        console.error('Error fetching messages:', err);
        if (active) {
          setError('We could not load this conversation. You can still send a message below.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMessages();

    socket.emit('join-room', consultationId);

    socket.on('new-message', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    return () => {
      active = false;
      socket.off('new-message');
      socket.emit('leave-room', consultationId);
    };
  }, [consultationId, doctorToken, reloadKey]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, loading]);

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!newMessage.trim()) return;

    const message = {
      sender: 'doctor',
      content: newMessage.trim(),
      time: new Date().toLocaleString(),
    };

    socket.emit('send-message', { consultationId, message });
    setMessages((prevMessages) => [...prevMessages, message]);
    setNewMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSendMessage(e);
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-container">
        <header className="chat-header">
          <div className="chat-peer">
            <span className="chat-peer-avatar" aria-hidden="true">
              {patientName.charAt(0).toUpperCase()}
            </span>
            <div>
              <h1>Chat with {patientName}</h1>
              <p className="chat-header-sub">Private consultation chat</p>
            </div>
          </div>
          <Link
            to={doctorToken ? '/doctor/dashboard' : '/consultation'}
            className="btn btn-secondary btn-sm"
          >
            <Icon name="arrowLeft" size={15} /> {doctorToken ? 'Dashboard' : 'Consultations'}
          </Link>
        </header>

        {loading ? (
          <div className="chat-state" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading chat…
          </div>
        ) : (
          <>
            {error && (
              <div className="alert alert-warning chat-alert" role="alert">
                <span className="alert-icon" aria-hidden="true">
                  <Icon name="alert" size={17} />
                </span>
                <span>{error}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setReloadKey((key) => key + 1)}
                >
                  Retry
                </button>
              </div>
            )}

            <div
              ref={messagesContainerRef}
              className="chat-messages"
              aria-live="polite"
              aria-label="Chat messages"
            >
              {messages.length === 0 ? (
                <div className="empty-state chat-empty">
                  <span className="empty-state-icon" aria-hidden="true">
                    <Icon name="chat" size={20} />
                  </span>
                  <span>
                    <strong>No messages yet.</strong> Send a message below to start the
                    conversation.
                  </span>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isDoctor = msg.sender === 'doctor';
                  return (
                    <div
                      key={index}
                      className={`chat-message ${isDoctor ? 'chat-message--doctor' : 'chat-message--patient'}`}
                    >
                      <p>{msg.content}</p>
                      {msg.time && <span className="chat-message-time">{msg.time}</span>}
                    </div>
                  );
                })
              )}
            </div>

            <form className="chat-input" onSubmit={handleSendMessage}>
              <label className="sr-only" htmlFor="chat-message-input">
                Type your message
              </label>
              <input
                id="chat-message-input"
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                autoComplete="off"
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!newMessage.trim()}
                aria-label="Send message"
              >
                <Icon name="send" size={16} /> Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
