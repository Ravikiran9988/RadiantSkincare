import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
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
  submitAssistantFeedback,
} from '../services/api.js';
import './RoutineHub.css';

const ASSISTANT_MODES = {
  beauty: {
    icon: 'sparkle',
    eyebrow: 'AI Beauty Assistant',
    title: 'Your Personal Beauty & Care Companion',
    subtitle: 'Ask about skincare, haircare, body care, grooming, cosmetic labels, ingredients, routines, and product references.',
    emptyTitle: 'Ask anything about beauty and personal care',
    starters: ['What are simple everyday body-care and hygiene habits?', 'How do I read a cosmetic ingredient label?', 'How should I introduce a new beauty product safely?', 'Compare skincare and haircare routine basics.'],
  },
  skin: {
    icon: 'scan',
    eyebrow: 'AI Skin Assistant',
    title: 'Your Personal Skin-Care Guide',
    subtitle: 'Get focused guidance on skin types, skincare routines, ingredients, product compatibility and everyday skin-care habits.',
    emptyTitle: 'Ask anything about skincare',
    starters: ['Help me understand my skin type.', 'Build a simple morning and evening skincare routine.', 'Explain Niacinamide and Salicylic Acid compatibility.', 'How can I introduce a new skincare product safely?'],
  },
  hair: {
    icon: 'leaf',
    eyebrow: 'AI Hair Assistant',
    title: 'Your Personal Hair-Care Guide',
    subtitle: 'Get focused guidance on hair characteristics, scalp care, hair routines, ingredients and product-use habits.',
    emptyTitle: 'Ask anything about haircare',
    starters: ['Help me understand hair porosity.', 'Build a simple haircare routine.', 'How should I care for an oily scalp and dry lengths?', 'How can I reduce breakage from everyday habits?'],
  },
};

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
  const [searchParams] = useSearchParams();
  const requestedMode = searchParams.get('mode');
  const assistantMode = requestedMode === 'skin' || requestedMode === 'hair' ? requestedMode : 'beauty';
  const modeConfig = ASSISTANT_MODES[assistantMode];
  const [isAuthenticated, setIsAuthenticated] = useState(readAuth);
  const [statusInfo, setStatusInfo] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const activeConversationIdRef = useRef(null);
  const conversationLoadRequestRef = useRef(0);
  const activateConversation = (id) => {
    // Invalidate any conversation fetch that was started before this selection.
    conversationLoadRequestRef.current += 1;
    activeConversationIdRef.current = id;
    setActiveId(id);
  };
  const [activeConv, setActiveConv] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');
  const [includePersonalContext, setIncludePersonalContext] = useState(true);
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
    if (isAuthenticated) {
      loadConversations();
    } else {
      setConversations([]);
      activateConversation(null);
      setActiveConv(null);
      setLastFailedPrompt('');
    }
  }, [isAuthenticated, loadConversations]);

  useEffect(() => {
    if (activeConv?.assistantId && activeConv.assistantId !== assistantMode) {
      activateConversation(null);
      setActiveConv(null);
      setLastFailedPrompt('');
    }
  }, [assistantMode, activeConv?.assistantId]);

  const openConversation = async (id) => {
    const requestId = ++conversationLoadRequestRef.current;
    try {
      const { data } = await getAssistantConversation(id);
      if (requestId !== conversationLoadRequestRef.current) return;
      if (data?.conversation?.assistantId && data.conversation.assistantId !== assistantMode) {
        toast.info('That conversation belongs to a different assistant. Start or open a chat in this assistant mode.');
        return;
      }
      activeConversationIdRef.current = id;
      setActiveId(id);
      setActiveConv(data?.conversation || null);
      setLastFailedPrompt('');
    } catch {
      if (requestId === conversationLoadRequestRef.current) {
        toast.error('Could not load conversation.');
      }
    }
  };

  const handleNewChat = async () => {
    if (!isAuthenticated) {
      return;
    }
    try {
      const { data } = await createAssistantConversation('New Conversation', assistantMode);
      activateConversation(data.conversation.id);
      setActiveConv(data.conversation);
      loadConversations();
    } catch {
      toast.error('Could not start a new conversation.');
    }
  };

  const handleSend = async (rawPrompt) => {
    const text = (rawPrompt !== undefined ? rawPrompt : input).trim();
    if (!text || sending || !isAuthenticated) return;
    setSending(true);
    setLastFailedPrompt('');
    setInput('');

    let targetId = activeConversationIdRef.current || activeId;
    const startingConversationId = targetId;
    try {
      if (!targetId) {
        const { data: created } = await createAssistantConversation(text.slice(0, 60), assistantMode);
        targetId = created.conversation.id;
        // Do not steal focus if the user selected another chat while creation was in flight.
        if (activeConversationIdRef.current === startingConversationId) {
          activateConversation(targetId);
          setActiveConv(created.conversation);
        }
      }

      const { data } = await sendAssistantMessage(targetId, text, assistantMode, includePersonalContext);
      // The reply belongs to targetId. Only append it when that conversation is still visible.
      if (activeConversationIdRef.current === targetId) {
        setActiveConv((prev) => ({
          ...(prev?.id === targetId ? prev : { id: targetId, messages: [] }),
          title: data.conversationTitle || (prev?.id === targetId ? prev.title : '') || 'Conversation',
          messages: [...(prev?.id === targetId ? prev.messages || [] : []), data.userMessage, data.assistantMessage],
        }));
      }
      await loadConversations();
    } catch (err) {
      if (!targetId || activeConversationIdRef.current === targetId) {
        setLastFailedPrompt(text);
      }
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

  const handleDeleteConversation = async (conversationId, title) => {
    try {
      await deleteAssistantConversation(conversationId);
      if (activeConversationIdRef.current === conversationId) {
        activateConversation(null);
        setActiveConv(null);
      }
      await loadConversations();
      toast.success('Deleted ' + (title || 'conversation') + '.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete this conversation.');
    }
  };

  const handleClearConversation = async () => {
    const conversationId = activeConversationIdRef.current;
    if (!conversationId) return;
    try {
      await clearAssistantConversation(conversationId);
      if (activeConversationIdRef.current === conversationId) {
        await openConversation(conversationId);
      }
      await loadConversations();
      toast.success('Conversation cleared.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not clear this conversation.');
    }
  };

  const handleCopyReply = async (content) => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable.');
      }
      await navigator.clipboard.writeText(content);
      toast.success('Reply copied.');
    } catch {
      toast.error('Could not copy the reply. Check browser clipboard permissions.');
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

  const messages = activeConv?.messages || [];
  const visibleConversations = conversations.filter((conversation) => (
    (conversation.assistantId || 'beauty') === assistantMode
  ));

  return (
    <div className="dashboard-page rh-page rh-page--compact-cards assistant-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant={assistantMode === 'skin' ? 'skin' : assistantMode === 'hair' ? 'hair' : 'lavender'}
          breadcrumbs={[
            { label: 'Home', to: '/dashboard' },
            { label: 'AI Assistant' },
          ]}
          eyebrow={modeConfig.eyebrow}
          title={modeConfig.title}
          subtitle={`${modeConfig.subtitle} Responses are grounded in RadiantSkincare knowledge.`}
        />

        <nav className="assistant-mode-switcher" aria-label="Choose AI assistant mode">
          <span className="assistant-mode-label">Assistant mode</span>
          <div className="assistant-mode-options">
            {Object.entries(ASSISTANT_MODES).map(([mode, config]) => (
              <Link
                key={mode}
                to={mode === 'beauty' ? '/assistant' : `/assistant?mode=${mode}`}
                className={`assistant-mode-link assistant-mode-link--${mode}${assistantMode === mode ? ' is-active' : ''}`}
                aria-current={assistantMode === mode ? 'page' : undefined}
              >
                <Icon name={config.icon} size={16} />
                <span>{config.eyebrow.replace('AI ', '')}</span>
              </Link>
            ))}
          </div>
          <Link to="/ai-consultation" className="assistant-detection-link">
            <Icon name="scan" size={15} />
            <span>Skin Detection</span>
          </Link>
        </nav>

        {statusInfo && (
          <div className={`rh-notice${statusInfo.enabled === false ? ' rh-notice--warn' : ''}`} role={statusInfo.enabled === false ? 'alert' : undefined}>
            <Icon name="shield" size={18} />
            <div>
              <strong>
                {statusInfo.enabled === false
                  ? 'Assistant Temporarily Paused'
                  : statusInfo.externalProviderConfigured
                    ? 'External AI + Internal RAG'
                    : 'Local Source-Grounded RAG Mode'}
              </strong>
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
              {visibleConversations.length === 0 ? (
                <p className="rh-muted">No {modeConfig.eyebrow.replace('AI ', '')} conversations yet.</p>
              ) : (
                <div className="rh-stack">
                  {visibleConversations.map((c) => (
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
                        title="Delete conversation"
                        onClick={() => handleDeleteConversation(c.id, c.title)}
                      >
                        <Icon name="close" size={14} />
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
                <span className={`rh-badge rh-badge--${assistantMode === 'skin' ? 'pink' : assistantMode === 'hair' ? 'info' : 'purple'}`}>
                  {modeConfig.eyebrow}
                </span>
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
                    onClick={handleClearConversation}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {messages.length === 0 ? (
              <div className="rh-empty">
                <BrandSparkle size={26} />
                <h3>{modeConfig.emptyTitle}</h3>
                <p className="rh-muted">Pick a starter below or write your own question.</p>
                <div className="rh-days-row" style={{ justifyContent: 'center', marginTop: '0.85rem' }}>
                  {modeConfig.starters.map((s) => (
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
                      <span className="rh-badge rh-badge--muted">{m.role === 'user' ? 'You' : modeConfig.eyebrow}</span>
                      {m.safetyFlag && <span className="rh-badge rh-badge--warning">Safety guidance</span>}
                      {m.personalized && <span className="rh-badge rh-badge--purple">Profile-aware</span>}
                    </div>
                    <FormattedAssistantMessage content={m.content} />

                    {m.role === 'assistant' && m.sources?.length > 0 && (
                      <div className="rh-days-row" aria-label="Sources">
                        {m.sources.map((src, idx) => (
                          <Link key={`${src.sourceId}-${idx}`} to={src.link || '/discover'} className="rh-badge rh-badge--info" style={{ textDecoration: 'none' }}>
                            {src.referenceId ? `Source [${src.referenceId}]: ${src.title}` : `Source: ${src.title}`}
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

                    {m.role === 'assistant' && m.suggestedFollowUps?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }} aria-label="Suggested follow-up questions">
                        {m.suggestedFollowUps.map((q) => (
                          <button
                            key={q}
                            type="button"
                            className="chip"
                            onClick={() => handleSend(q)}
                            disabled={sending}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}

                    {m.role === 'assistant' && (
                      <div className="rh-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleCopyReply(m.content)}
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

            <div style={{ display: 'grid', gap: '0.55rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', color: 'var(--color-muted)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={includePersonalContext}
                  onChange={(e) => setIncludePersonalContext(e.target.checked)}
                />
                <span>
                  {assistantMode === 'skin'
                    ? 'Include my saved skin profile, skincare plan, and skincare products/routines'
                    : assistantMode === 'hair'
                      ? 'Include my saved hair profile, haircare plan, and haircare products/routines'
                      : 'Include only saved care profiles and routines relevant to this question'}
                </span>
              </label>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                {statusInfo?.streamingSupported === false
                  ? 'Replies load as complete verified responses with validated citations (token streaming not enabled).'
                  : null}
              </div>
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}
              >
                <label htmlFor="assistant-input" className="sr-only">Ask the {modeConfig.eyebrow}</label>
                <input
                  id="assistant-input"
                  type="text"
                  className="form-input"
                  style={{ flex: 1, minWidth: '220px' }}
                  maxLength={1500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={statusInfo?.enabled === false ? 'Assistant is temporarily paused by administrator' : 'Ask about ingredients, routines, hair porosity, or product references...'}
                  disabled={sending || statusInfo?.enabled === false}
                />
                <button type="submit" className="btn btn-primary" disabled={sending || statusInfo?.enabled === false || !input.trim()}>
                  {sending ? 'Thinking…' : 'Send'}
                </button>
              </form>
            </div>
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
