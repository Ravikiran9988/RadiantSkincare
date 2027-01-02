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

function getMobileAssistantScrollBoundary() {
  const composer = document.querySelector('.assistant-composer');
  const composerRect = composer?.getBoundingClientRect();
  if (!composerRect) return window.innerHeight - 180;

  // When the sticky composer has not entered the viewport yet, reserve its
  // measured height so the latest message does not scroll underneath it.
  const composerIsVisible = composerRect.top < window.innerHeight && composerRect.bottom > 0;
  const boundary = composerIsVisible
    ? composerRect.top - 16
    : window.innerHeight - Math.min(composerRect.height, window.innerHeight * 0.45) - 16;
  return Math.max(64, Math.min(window.innerHeight - 12, boundary));
}

function scrollMobileAssistantToLatest(list) {
  const latestMessage = list?.lastElementChild;
  if (!latestMessage) return;
  const delta = latestMessage.getBoundingClientRect().bottom - getMobileAssistantScrollBoundary();
  if (Math.abs(delta) > 2) {
    window.scrollBy({ top: delta, behavior: 'smooth' });
  }
}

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
    shouldStickToBottomRef.current = true;
    setShowScrollToLatest(false);
    setActiveId(id);
  };
  const [activeConv, setActiveConv] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showScrollToLatest, setShowScrollToLatest] = useState(false);
  const messageListRef = useRef(null);
  const shouldStickToBottomRef = useRef(true);
  const autoScrollInProgressRef = useRef(false);
  const autoScrollTimerRef = useRef(null);
  const pendingMessageSequenceRef = useRef(0);
  const inputRef = useRef(null);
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
      shouldStickToBottomRef.current = true;
      setActiveId(id);
      setActiveConv(data?.conversation || null);
      setLastFailedPrompt('');
      setHistoryOpen(false);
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
      setHistoryOpen(false);
      loadConversations();
    } catch {
      toast.error('Could not start a new conversation.');
    }
  };

  const handleSend = async (rawPrompt) => {
    const text = (rawPrompt !== undefined ? rawPrompt : input).trim();
    if (!text || sending || !isAuthenticated) return;

    const startingConversationId = activeConversationIdRef.current || activeId;
    const pendingKey = `pending-${Date.now()}-${++pendingMessageSequenceRef.current}`;
    const pendingUserId = `${pendingKey}-user`;
    const pendingAssistantId = `${pendingKey}-assistant`;
    const pendingUserMessage = {
      messageId: pendingUserId,
      role: 'user',
      content: text,
      pending: true,
      createdAt: new Date().toISOString(),
    };
    const pendingAssistantMessage = {
      messageId: pendingAssistantId,
      role: 'assistant',
      content: '',
      pending: true,
      createdAt: new Date().toISOString(),
    };

    shouldStickToBottomRef.current = true;
    setShowScrollToLatest(false);
    setActiveConv((prev) => {
      const current = prev?.id === startingConversationId ? prev : null;
      return {
        ...(current || {
          id: startingConversationId || null,
          assistantId: assistantMode,
          title: text.slice(0, 60),
        }),
        assistantId: assistantMode,
        title: current?.title || text.slice(0, 60),
        messages: [
          ...(current?.messages || []),
          pendingUserMessage,
          pendingAssistantMessage,
        ],
      };
    });
    setSending(true);
    setLastFailedPrompt('');
    setInput('');

    let targetId = startingConversationId;
    try {
      if (!targetId) {
        const { data: created } = await createAssistantConversation(text.slice(0, 60), assistantMode);
        targetId = created.conversation.id;

        // Do not steal focus if the user selected another chat while creation was in flight.
        if (activeConversationIdRef.current === startingConversationId) {
          activateConversation(targetId);
          setActiveConv((prev) => ({
            ...(prev || created.conversation),
            ...created.conversation,
            messages: prev?.messages?.some((message) => message.messageId === pendingUserId)
              ? prev.messages
              : [pendingUserMessage, pendingAssistantMessage],
          }));
        }
      }

      const { data } = await sendAssistantMessage(targetId, text, assistantMode, includePersonalContext);
      // The reply belongs to targetId. Only replace its optimistic messages when that chat is visible.
      if (activeConversationIdRef.current === targetId) {
        setActiveConv((prev) => {
          const current = prev?.id === targetId ? prev : { id: targetId, assistantId: assistantMode, messages: [] };
          const keptMessages = (current.messages || []).filter(
            (message) => message.messageId !== pendingUserId && message.messageId !== pendingAssistantId
          );
          return {
            ...current,
            title: data.conversationTitle || current.title || 'Conversation',
            messages: [...keptMessages, data.userMessage, data.assistantMessage],
          };
        });
      }
      await loadConversations();
    } catch (err) {
      const visibleConversationId = targetId || startingConversationId;
      if (!visibleConversationId || activeConversationIdRef.current === visibleConversationId) {
        setActiveConv((prev) => {
          if (visibleConversationId && prev?.id !== visibleConversationId) return prev;
          return {
            ...(prev || {}),
            messages: (prev?.messages || []).filter(
              (message) => message.messageId !== pendingUserId && message.messageId !== pendingAssistantId
            ),
          };
        });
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
  const lastMessageId = messages[messages.length - 1]?.messageId || null;
  const visibleConversations = conversations.filter((conversation) => (
    (conversation.assistantId || 'beauty') === assistantMode
  ));

  const settleProgrammaticScroll = useCallback(() => {
    // Wait until scroll events stop instead of assuming smooth scrolling finishes
    // within a fixed duration. Long desktop transcripts can take over 850ms.
    window.clearTimeout(autoScrollTimerRef.current);
    autoScrollTimerRef.current = window.setTimeout(() => {
      autoScrollInProgressRef.current = false;
      const list = messageListRef.current;
      if (!list) return;
      const isMobile = window.matchMedia('(max-width: 640px)').matches;
      const distance = isMobile
        ? Math.abs((list.lastElementChild?.getBoundingClientRect().bottom || 0) - getMobileAssistantScrollBoundary())
        : list.scrollHeight - list.scrollTop - list.clientHeight;
      const atLatest = distance <= (isMobile ? 128 : 112);
      shouldStickToBottomRef.current = atLatest;
      setShowScrollToLatest(!atLatest);
    }, 180);
  }, []);

  const beginProgrammaticScroll = useCallback(() => {
    autoScrollInProgressRef.current = true;
    window.clearTimeout(autoScrollTimerRef.current);
  }, []);

  const handleTranscriptUserIntent = () => {
    autoScrollInProgressRef.current = false;
    window.clearTimeout(autoScrollTimerRef.current);
  };

  const scrollToLatest = () => {
    const list = messageListRef.current;
    if (!list?.lastElementChild) return;
    shouldStickToBottomRef.current = true;
    setShowScrollToLatest(false);
    beginProgrammaticScroll();

    if (window.matchMedia('(max-width: 640px)').matches) {
      scrollMobileAssistantToLatest(list);
    } else {
      list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const messageList = messageListRef.current;
    if (!messageList || !messages.length || !shouldStickToBottomRef.current) return undefined;

    beginProgrammaticScroll();
    const frame = window.requestAnimationFrame(() => {
      const currentList = messageListRef.current;
      if (!currentList || !shouldStickToBottomRef.current) return;

      if (window.matchMedia('(max-width: 640px)').matches) {
        scrollMobileAssistantToLatest(currentList);
      } else {
        currentList.scrollTo({ top: currentList.scrollHeight, behavior: 'smooth' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messages.length, lastMessageId, sending, activeId, beginProgrammaticScroll]);

  useEffect(() => () => {
    window.clearTimeout(autoScrollTimerRef.current);
  }, []);

  useEffect(() => {
    const updateMobileScrollIntent = () => {
      if (!window.matchMedia('(max-width: 640px)').matches) return;
      if (autoScrollInProgressRef.current) {
        settleProgrammaticScroll();
        return;
      }
      const latestMessage = messageListRef.current?.lastElementChild;
      if (!latestMessage) return;
      const latestMessageBottom = latestMessage.getBoundingClientRect().bottom;
      const composerSafeBottom = getMobileAssistantScrollBoundary();
      const atLatest = Math.abs(composerSafeBottom - latestMessageBottom) <= 128;
      shouldStickToBottomRef.current = atLatest;
      setShowScrollToLatest(!atLatest);
    };

    window.addEventListener('scroll', updateMobileScrollIntent, { passive: true });
    return () => window.removeEventListener('scroll', updateMobileScrollIntent);
  }, [settleProgrammaticScroll]);

  useEffect(() => {
    const textarea = inputRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`;
  }, [input]);

  const handleMessageListScroll = (event) => {
    if (autoScrollInProgressRef.current) {
      settleProgrammaticScroll();
      return;
    }
    const element = event.currentTarget;
    const atLatest = (
      element.scrollHeight - element.scrollTop - element.clientHeight
    ) <= 112;
    shouldStickToBottomRef.current = atLatest;
    setShowScrollToLatest(!atLatest);
  };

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
            <aside className={`rh-panel assistant-history-panel${historyOpen ? ' is-open' : ''}`} aria-label="Conversation history">
              <div className="assistant-history-heading">
                <h2>Chats</h2>
                <div className="assistant-history-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm assistant-history-toggle"
                    aria-expanded={historyOpen}
                    aria-controls="assistant-conversation-list"
                    onClick={() => setHistoryOpen((open) => !open)}
                  >
                    <Icon name="clock" size={14} />
                    {historyOpen ? 'Hide history' : 'History'}
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleNewChat}>
                    + New
                  </button>
                </div>
              </div>
              <div className="assistant-conversation-list" id="assistant-conversation-list">
                {visibleConversations.length === 0 ? (
                  <p className="rh-muted assistant-history-empty">No {modeConfig.eyebrow.replace('AI ', '')} conversations yet.</p>
                ) : (
                  <div className="rh-stack">
                    {visibleConversations.map((c) => (
                      <div key={c.id} className="rh-step-row assistant-history-row" style={{ padding: '0.55rem 0.7rem', cursor: 'pointer', borderColor: c.id === activeId ? 'var(--color-primary)' : undefined }}>
                        <button
                          type="button"
                          className="assistant-sidebar-btn"
                          style={{ fontWeight: c.id === activeId ? 600 : 400 }}
                          onClick={() => openConversation(c.id)}
                        >
                          <span className="assistant-sidebar-title">{c.title}</span>
                          <span className="rh-muted">{c.messageCount} msg</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm assistant-history-delete"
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
              </div>
            </aside>
          )}

          <section className="rh-panel assistant-chat-panel">
            {isAuthenticated && activeConv?.id && (
              <div className="rh-card-head assistant-chat-header">
                <div className="assistant-chat-heading-copy">
                  <strong>{activeConv.title}</strong>
                  <span className={`rh-badge rh-badge--${assistantMode === 'skin' ? 'pink' : assistantMode === 'hair' ? 'info' : 'purple'}`}>
                    {modeConfig.eyebrow}
                  </span>
                </div>
                <div className="rh-actions assistant-chat-header-actions">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRenameOpen(true)}>Rename</button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearConversation}>Clear</button>
                </div>
              </div>
            )}

            {messages.length === 0 ? (
              <div className="rh-empty">
                <BrandSparkle size={26} />
                <h3>{modeConfig.emptyTitle}</h3>
                <p className="rh-muted">Pick a starter below or write your own question.</p>
                <div className="rh-days-row assistant-starter-list" style={{ justifyContent: 'center', marginTop: '0.85rem' }}>
                  {modeConfig.starters.map((s) => (
                    <button key={s} type="button" className="chip" onClick={() => handleSend(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="assistant-message-stage">
                <div
                ref={messageListRef}
                className="rh-stack assistant-message-list"
                role="log"
                aria-label="Conversation messages"
                aria-live="polite"
                aria-relevant="additions text"
                onScroll={handleMessageListScroll}
                onWheel={handleTranscriptUserIntent}
                onTouchStart={handleTranscriptUserIntent}
                onPointerDown={handleTranscriptUserIntent}
              >
                {messages.map((m) => (
                  <article
                    key={m.messageId}
                    className={`rh-card assistant-message assistant-message--${m.role === 'user' ? 'user' : 'assistant'}${m.pending ? ' assistant-message--pending' : ''}`}
                  >
                    <div className="rh-card-head">
                      <span className="rh-badge rh-badge--muted">{m.role === 'user' ? 'You' : modeConfig.eyebrow}</span>
                      {m.pending && m.role === 'user' && <span className="assistant-message-delivery">Sending</span>}
                      {m.safetyFlag && <span className="rh-badge rh-badge--warning">Safety guidance</span>}
                      {m.personalized && <span className="rh-badge rh-badge--purple">Profile-aware</span>}
                    </div>
                    {m.pending && m.role === 'assistant' ? (
                      <div className="assistant-typing-indicator" role="status" aria-label="Generating response">
                        <span>Thinking through your question</span>
                        <span className="assistant-typing-dots" aria-hidden="true"><i /><i /><i /></span>
                      </div>
                    ) : (
                      <FormattedAssistantMessage content={m.content} />
                    )}

                    {m.role === 'assistant' && !m.pending && m.sources?.length > 0 && (
                      <div className="rh-days-row" aria-label="Sources">
                        {m.sources.map((src, idx) => (
                          <Link key={`${src.sourceId}-${idx}`} to={src.link || '/discover'} className="rh-badge rh-badge--info" style={{ textDecoration: 'none' }}>
                            {src.referenceId ? `Source [${src.referenceId}]: ${src.title}` : `Source: ${src.title}`}
                          </Link>
                        ))}
                      </div>
                    )}

                    {m.role === 'assistant' && !m.pending && m.proposedAction && (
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

                    {m.role === 'assistant' && !m.pending && m.suggestedFollowUps?.length > 0 && (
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

                    {m.role === 'assistant' && !m.pending && (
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
              {showScrollToLatest && (
                <button type="button" className="assistant-jump-to-latest" onClick={scrollToLatest}>
                  <Icon name="arrowRight" size={15} />
                  <span>Latest message</span>
                </button>
              )}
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

            <div className="assistant-composer">
              <label className="assistant-context-toggle">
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
              {statusInfo?.streamingSupported === false && (
                <p className="assistant-composer-note">
                  Replies appear as verified responses with citations. Token streaming is not enabled.
                </p>
              )}
              <form
                className="assistant-composer-form"
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              >
                <label htmlFor="assistant-input" className="sr-only">Ask the {modeConfig.eyebrow}</label>
                <textarea
                  ref={inputRef}
                  id="assistant-input"
                  className="form-input assistant-composer-input"
                  rows={1}
                  maxLength={1500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder={statusInfo?.enabled === false ? 'Assistant is temporarily paused by administrator' : 'Message your assistant…'}
                  disabled={sending || statusInfo?.enabled === false}
                />
                <button
                  type="submit"
                  className="btn btn-primary assistant-send-button"
                  disabled={sending || statusInfo?.enabled === false || !input.trim()}
                >
                  <Icon name="arrowRight" size={16} />
                  <span>{sending ? 'Thinking…' : 'Send'}</span>
                </button>
              </form>
              <p className="assistant-composer-hint">Enter to send · Shift + Enter for a new line</p>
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
