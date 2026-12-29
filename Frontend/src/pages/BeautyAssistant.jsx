import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import ActionDialogModal from '../components/ui/ActionDialogModal.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import {
  clearAssistantConversation,
  confirmAssistantAction,
  createAssistantConversation,
  deleteAssistantConversation,
  getAssistantConversation,
  getAssistantStatus,
  listAssistantConversations,
  renameAssistantConversation,
  sendAssistantMessage,
  sendGuestAssistantMessage,
  submitAssistantFeedback,
} from '../services/api.js';
import './RoutineHub.css';

const STARTERS = [
  'Help me understand my skin type.',
  'Build a simple skincare routine.',
  'What should I know about my hair porosity?',
  'Explain Niacinamide and Salicylic Acid compatibility.',
  'Suggest a beginner-friendly haircare routine.',
  'How should I introduce a new product safely?',
];

function readAuth() {
  return localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));
}

function renderFormattedInline(text, keyPrefix = 'seg') {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyPrefix}-b-${idx}`}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={`${keyPrefix}-i-${idx}`}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

function FormattedAssistantMessage({ content }) {
  const lines = String(content || '').split(/\r?\n/);
  return (
    <div style={{ display: 'grid', gap: '0.35rem', lineHeight: 1.6 }}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={`sp-${i}`} style={{ height: '0.25rem' }} aria-hidden="true" />;
        const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div key={`li-${i}`} style={{ display: 'flex', gap: '0.45rem', paddingLeft: '0.35rem' }}>
              <span aria-hidden="true">•</span>
              <span>{renderFormattedInline(bulletMatch[1], `li-${i}`)}</span>
            </div>
          );
        }
        return <div key={`p-${i}`}>{renderFormattedInline(line, `p-${i}`)}</div>;
      })}
    </div>
  );
}

function BeautyAssistant() {
  const [isAuthenticated, setIsAuthenticated] = useState(readAuth);
  const [statusInfo, setStatusInfo] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [activeConv, setActiveConv] = useState(null);
  const [guestMessages, setGuestMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');
  const [renameOpen, setRenameOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);

  useEffect(() => {
    const sync = () => setIsAuthenticated(readAuth());
    window.addEventListener('storage', sync);
    window.addEventListener('auth:expired', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('auth:expired', sync);
    };
  }, []);

  useEffect(() => {
    getAssistantStatus()
      .then(({ data }) => setStatusInfo(data || null))
      .catch(() => setStatusInfo(null));
  }, []);

  const loadConversations = useCallback(async () => {
    if (!readAuth()) return;
    try {
      const { data } = await listAssistantConversations();
      setConversations(data?.items || []);
    } catch {
      // ignore transient
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) loadConversations();
  }, [isAuthenticated, loadConversations]);

  const openConversation = async (id) => {
    try {
      const { data } = await getAssistantConversation(id);
      setActiveId(id);
      setActiveConv(data?.conversation || null);
      setLastFailedPrompt('');
    } catch {
      toast.error('Could not load conversation.');
    }
  };

  const handleNewChat = async () => {
    if (!isAuthenticated) {
      setGuestMessages([]);
      setLastFailedPrompt('');
      return;
    }
    try {
      const { data } = await createAssistantConversation('New Conversation');
      setActiveId(data.conversation.id);
      setActiveConv(data.conversation);
      loadConversations();
    } catch {
      toast.error('Could not start a new conversation.');
    }
  };

  const handleSend = async (rawPrompt) => {
    const text = (rawPrompt !== undefined ? rawPrompt : input).trim();
    if (!text || sending) return;
    setSending(true);
    setLastFailedPrompt('');
    setInput('');

    try {
      if (!isAuthenticated) {
        const userEntry = {
          messageId: `g-u-${Date.now()}`,
          role: 'user',
          content: text,
          createdAt: new Date().toISOString(),
        };
        setGuestMessages((prev) => [...prev, userEntry]);
        const { data } = await sendGuestAssistantMessage(text);
        setGuestMessages((prev) => [...prev, data.message]);
        return;
      }

      let targetId = activeId;
      if (!targetId) {
        const { data: created } = await createAssistantConversation(text.slice(0, 60));
        targetId = created.conversation.id;
        setActiveId(targetId);
        setActiveConv(created.conversation);
      }

      const { data } = await sendAssistantMessage(targetId, text);
      setActiveConv((prev) => ({
        ...(prev || { id: targetId }),
        title: data.conversationTitle || prev?.title || 'Conversation',
        messages: [...(prev?.messages || []), data.userMessage, data.assistantMessage],
      }));
      loadConversations();
    } catch (err) {
      setLastFailedPrompt(text);
      toast.error(err.response?.data?.message || 'Unable to generate a response right now.');
    } finally {
      setSending(false);
    }
  };

  const handleConfirmAction = async (msg) => {
    if (!activeId || !msg?.messageId) return;
    try {
      const { data } = await confirmAssistantAction(activeId, msg.messageId);
      toast.success(data?.message || 'Action completed.');
      await openConversation(activeId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not complete action.');
    }
  };

  const handleFeedback = async (msg, rating) => {
    if (!activeId || !msg?.messageId) return;
    try {
      await submitAssistantFeedback(activeId, { messageId: msg.messageId, rating });
      toast.success('Feedback recorded—thank you!');
    } catch {
      toast.error('Could not record feedback.');
    }
  };

  const messages = isAuthenticated ? activeConv?.messages || [] : guestMessages;

  return (
    <div className="rh-page">
      <header className="rh-hero">
        <div className="rh-hero-inner">
          <Breadcrumbs
            items={[
              { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
              { label: 'AI Assistant' },
            ]}
          />
          <div className="rh-eyebrow" style={{ marginTop: '0.5rem' }}>
            <BrandSparkle size={14} />
            AI Beauty Assistant
          </div>
          <h1>Your Personal Skincare &amp; Haircare Companion</h1>
          <p>
            Ask about skin and hair profiles, cosmetic ingredients, compatibility rules, routines, or product references—
            grounded in curated RadiantSkincare knowledge. Not a medical or diagnostic service.
          </p>
        </div>
      </header>

      <div className="rh-shell">
        {!isAuthenticated && (
          <div className="rh-notice">
            <Icon name="info" size={18} />
            <div style={{ flex: 1 }}>
              <strong>Public Preview Mode</strong>
              <div className="rh-muted">
                You can try educational questions right away.{' '}
                <Link to="/login">Sign in</Link> or <Link to="/register">Sign up</Link> to save conversation history
                and receive profile-aware suggestions.
              </div>
            </div>
          </div>
        )}

        {statusInfo && (
          <div className="rh-notice">
            <Icon name="shield" size={18} />
            <div>
              <strong>{statusInfo.externalProviderConfigured ? 'External AI + Internal RAG' : 'Local Source-Grounded RAG Mode'}</strong>
              <div className="rh-muted">{statusInfo.privacyNotice}</div>
            </div>
          </div>
        )}

        <div className={`assistant-layout${isAuthenticated ? ' assistant-layout--with-sidebar' : ''}`}>
          {isAuthenticated && (
            <aside className="rh-panel" aria-label="Conversation history">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Chats</h2>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleNewChat}>
                  + New
                </button>
              </div>
              {conversations.length === 0 ? (
                <p className="rh-muted">No saved conversations yet.</p>
              ) : (
                <div className="rh-stack">
                  {conversations.map((c) => (
                    <div key={c.id} className="rh-step-row" style={{ padding: '0.55rem 0.7rem', cursor: 'pointer', borderColor: c.id === activeId ? 'var(--color-primary)' : undefined }}>
                      <button
                        type="button"
                        className="assistant-sidebar-btn"
                        style={{ fontWeight: c.id === activeId ? 600 : 400 }}
                        onClick={() => openConversation(c.id)}
                      >
                        <span className="assistant-sidebar-title">{c.title}</span>
                        <div className="rh-muted">{c.messageCount} msg</div>
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.2rem 0.45rem' }}
                        aria-label={`Delete ${c.title}`}
                        onClick={async () => {
                          await deleteAssistantConversation(c.id);
                          if (activeId === c.id) { setActiveId(null); setActiveConv(null); }
                          loadConversations();
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          )}

          <section className="rh-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {isAuthenticated && activeConv && (
              <div className="rh-card-head" style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '0.6rem' }}>
                <strong>{activeConv.title}</strong>
                <div className="rh-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setRenameOpen(true)}
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      await clearAssistantConversation(activeId);
                      await openConversation(activeId);
                      loadConversations();
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {messages.length === 0 ? (
              <div className="rh-empty">
                <BrandSparkle size={26} />
                <h3>Ask anything about skincare or haircare</h3>
                <p className="rh-muted">Pick a starter below or write your own question.</p>
                <div className="rh-days-row" style={{ justifyContent: 'center', marginTop: '0.85rem' }}>
                  {STARTERS.map((s) => (
                    <button key={s} type="button" className="chip" onClick={() => handleSend(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rh-stack" style={{ maxHeight: '520px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                {messages.map((m) => (
                  <article
                    key={m.messageId}
                    className="rh-card"
                    style={{
                      background: m.role === 'user' ? 'var(--color-primary-soft)' : 'var(--color-surface-subtle)',
                      alignSelf: m.role === 'user' ? 'flex-end' : 'stretch',
                      maxWidth: m.role === 'user' ? '85%' : '100%',
                    }}
                  >
                    <div className="rh-card-head">
                      <span className="rh-badge rh-badge--muted">{m.role === 'user' ? 'You' : 'AI Beauty Assistant'}</span>
                      {m.safetyFlag && <span className="rh-badge rh-badge--warning">Safety guidance</span>}
                      {m.personalized && <span className="rh-badge rh-badge--purple">Profile-aware</span>}
                    </div>
                    <FormattedAssistantMessage content={m.content} />

                    {m.role === 'assistant' && m.sources?.length > 0 && (
                      <div className="rh-days-row" aria-label="Sources">
                        {m.sources.map((src, idx) => (
                          <Link key={`${src.sourceId}-${idx}`} to={src.link || '/discover'} className="rh-badge rh-badge--info" style={{ textDecoration: 'none' }}>
                            Source: {src.title}
                          </Link>
                        ))}
                      </div>
                    )}

                    {m.role === 'assistant' && m.proposedAction && (
                      <div className="rh-notice" style={{ marginBottom: 0 }}>
                        <Icon name="checkCircle" size={16} />
                        <div style={{ flex: 1 }}>
                          <strong>{m.proposedAction.label}</strong>
                          <div className="rh-muted">{m.proposedAction.description}</div>
                        </div>
                        {m.proposedAction.confirmed ? (
                          <span className="rh-badge rh-badge--success">Confirmed</span>
                        ) : (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleConfirmAction(m)}>
                            Confirm
                          </button>
                        )}
                      </div>
                    )}

                    {m.role === 'assistant' && (
                      <div className="rh-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => { navigator.clipboard?.writeText(m.content); toast.info('Copied reply.'); }}
                        >
                          Copy
                        </button>
                        {isAuthenticated && (
                          <>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleFeedback(m, 'helpful')}>Helpful</button>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleFeedback(m, 'not_helpful')}>Not helpful</button>
                          </>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}

            {lastFailedPrompt && (
              <div className="rh-notice rh-notice--error">
                <span>Response failed to generate.</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSend(lastFailedPrompt)}>
                  Retry
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}
            >
              <label htmlFor="assistant-input" className="sr-only">Ask the AI Beauty Assistant</label>
              <input
                id="assistant-input"
                type="text"
                className="form-input"
                style={{ flex: 1, minWidth: '220px' }}
                maxLength={1500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about ingredients, routines, hair porosity, or product references..."
                disabled={sending}
              />
              <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
                {sending ? 'Thinking…' : 'Send'}
              </button>
            </form>
          </section>
        </div>
      </div>

      <ActionDialogModal
        isOpen={renameOpen}
        onClose={() => setRenameOpen(false)}
        mode="prompt"
        title="Rename conversation"
        inputLabel="Conversation title"
        inputPlaceholder="e.g., Hydration routine questions"
        initialValue={activeConv?.title || ''}
        required
        requiredMessage="Please enter a conversation title."
        confirmLabel="Save Title"
        busy={renaming}
        onConfirm={async (nextTitle) => {
          setRenaming(true);
          try {
            await renameAssistantConversation(activeId, nextTitle);
            setRenameOpen(false);
            await openConversation(activeId);
            loadConversations();
          } catch {
            toast.error('Could not rename conversation.');
          } finally {
            setRenaming(false);
          }
        }}
      />
    </div>
  );
}

export default BeautyAssistant;
