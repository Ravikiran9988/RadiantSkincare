import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import { createTrackedRoutine, getRoutineTemplates } from '../../services/api.js';

function RoutineTemplatesTab({ onTemplateCopied }) {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [copyingCode, setCopyingCode] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getRoutineTemplates(domain || undefined)
      .then(({ data }) => {
        if (!active) return;
        setItems(Array.isArray(data?.items) ? data.items : []);
        setDisclaimer(data?.disclaimer || '');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || 'Unable to load routine templates.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [domain]);

  const handleCopy = async (tpl) => {
    setCopyingCode(tpl.templateCode);
    try {
      const timeSlotMap = {
        morning: 'AM',
        evening: 'PM',
        wash_day: 'wash_day',
        weekly: 'weekly',
      };
      const timeOfDay = timeSlotMap[tpl.timeOfDay] || 'custom';
      const steps = Array.isArray(tpl.steps)
        ? tpl.steps.map((s, idx) => ({
            title: s.title || `Step ${idx + 1}`,
            category: s.category || 'Care',
            timeOfDay,
            instructions: s.notes || '',
            order: typeof s.order === 'number' ? s.order : idx + 1,
          }))
        : [];
      await createTrackedRoutine({
        name: tpl.title,
        description: tpl.description || '',
        type: tpl.domain === 'haircare' ? 'haircare' : 'skincare',
        timeOfDay,
        scheduledDays:
          timeOfDay === 'weekly' || timeOfDay === 'wash_day'
            ? ['Sun']
            : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        steps,
        status: 'active',
      });
      toast.success(`Copied "${tpl.title}" into your personal routines.`);
      if (onTemplateCopied) onTemplateCopied();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not copy template into your routines.');
    } finally {
      setCopyingCode('');
    }
  };

  return (
    <section className="rh-card">
      <div className="rh-card-header" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2>Routine Templates</h2>
          <p className="rh-muted">
            {disclaimer ||
              'Educational starting-point templates only — not medical advice or clinically validated protocols.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {[
            { value: '', label: 'All' },
            { value: 'skincare', label: 'Skin Care' },
            { value: 'haircare', label: 'Hair Care' },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              className={`btn btn-sm ${domain === opt.value ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setDomain(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="rh-muted" style={{ marginTop: '1rem' }}>Loading templates…</p>}
      {error && <p role="alert" style={{ marginTop: '1rem' }}>{error}</p>}

      {!loading && !error && items.length === 0 && (
        <p className="rh-muted" style={{ marginTop: '1rem' }}>No published templates available for this filter.</p>
      )}

      {!loading && !error && items.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1rem',
            marginTop: '1rem',
          }}
        >
          {items.map((tpl) => (
            <article key={tpl.id} className="rh-card" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                <span className="rh-badge">{tpl.domain}</span>
                {tpl.timeOfDay && <span className="rh-badge">{tpl.timeOfDay.replace('_', ' ')}</span>}
              </div>
              <h3 style={{ margin: '0 0 0.4rem' }}>{tpl.title}</h3>
              <p className="rh-muted" style={{ fontSize: '0.9rem' }}>{tpl.description}</p>
              {Array.isArray(tpl.steps) && tpl.steps.length > 0 && (
                <ol style={{ paddingLeft: '1.2rem', margin: '0.75rem 0', fontSize: '0.9rem' }}>
                  {tpl.steps.map((s, idx) => (
                    <li key={idx}>
                      <strong>{s.title}</strong>
                      {s.category ? ` (${s.category})` : ''}
                    </li>
                  ))}
                </ol>
              )}
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                disabled={copyingCode === tpl.templateCode}
                onClick={() => handleCopy(tpl)}
              >
                <Icon name="copy" size={14} />{' '}
                {copyingCode === tpl.templateCode ? 'Copying…' : 'Use Template'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default RoutineTemplatesTab;
