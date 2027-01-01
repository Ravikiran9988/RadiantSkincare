import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import ActionDialogModal from '../ui/ActionDialogModal.jsx';
import {
  addShelfProduct,
  deleteShelfProduct,
  getShelfExpiryOverview,
  listShelfProducts,
  updateShelfProduct,
} from '../../services/api.js';

const EXPIRY_BADGE = {
  past_printed_expiry: { text: 'Past Printed Expiry', cls: 'rh-badge--error' },
  past_estimated_pao: { text: 'Past Estimated PAO', cls: 'rh-badge--error' },
  expiring_soon: { text: 'Expiring Soon', cls: 'rh-badge--warning' },
  within_use_period: { text: 'Within Period', cls: 'rh-badge--success' },
  not_opened: { text: 'Not Opened', cls: 'rh-badge--info' },
  no_expiry_info: { text: 'No Expiry Info', cls: 'rh-badge--muted' },
};

const EMPTY_SHELF_FORM = {
  sourceType: 'custom',
  catalogProductId: '',
  name: '',
  brand: '',
  domain: 'skincare',
  category: 'Cleanser',
  openedDate: '',
  expiryDate: '',
  paoMonths: '',
  notes: '',
  cost: '',
  units: '',
  irritationAlert: false,
};

function ProductShelfTab() {
  const [items, setItems] = useState([]);
  const [overview, setOverview] = useState(null);
  const [form, setForm] = useState(EMPTY_SHELF_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmRemoveItem, setConfirmRemoveItem] = useState(null);
  const [removing, setRemoving] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [listRes, expRes] = await Promise.all([
        listShelfProducts(),
        getShelfExpiryOverview(),
      ]);
      setItems(listRes.data?.items || []);
      setOverview(expRes.data || null);
    } catch {
      toast.error('Unable to load your personal product shelf.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addShelfProduct({
        ...form,
        paoMonths: form.paoMonths === '' ? null : Number(form.paoMonths),
        cost: form.cost === '' ? null : Number(form.cost),
        units: form.units === '' ? null : Number(form.units),
      });
      toast.success('Added product to your private shelf.');
      setForm(EMPTY_SHELF_FORM);
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add product.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateShelfProduct(id, { status });
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update product status.');
    }
  };

  const handleDelete = async () => {
    if (!confirmRemoveItem) return;
    setRemoving(true);
    try {
      await deleteShelfProduct(confirmRemoveItem.id);
      toast.info('Product removed from your shelf.');
      setConfirmRemoveItem(null);
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove product.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div>
      {overview && (
        <section className="rh-panel" aria-labelledby="rh-expiry-heading">
          <h2 id="rh-expiry-heading" style={{ marginTop: 0 }}>Expiry &amp; PAO Overview</h2>
          <p className="rh-muted" style={{ marginTop: 0 }}>
            Printed expiry dates and estimated PAO dates (opening date + months) are shown separately. Being within a date does not guarantee safety if texture, odor, or color changes.
          </p>
          <div className="rh-stats" style={{ marginBottom: 0 }}>
            <div className="rh-stat">
              <div className="rh-stat-val">{overview.counts?.pastPrintedExpiry ?? 0}</div>
              <div className="rh-stat-label">Past Printed Expiry</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{overview.counts?.pastEstimatedPao ?? 0}</div>
              <div className="rh-stat-label">Past Est. PAO</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{overview.counts?.expiringSoon ?? 0}</div>
              <div className="rh-stat-label">Expiring Soon ({overview.leadDays}d)</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{overview.counts?.noExpiryInfo ?? 0}</div>
              <div className="rh-stat-label">No Expiry Info</div>
            </div>
          </div>
        </section>
      )}

      <section className="rh-panel" aria-labelledby="rh-add-shelf-heading">
        <h2 id="rh-add-shelf-heading" style={{ marginTop: 0 }}>Add Product to My Shelf</h2>
        <p className="rh-muted">Private to your account—custom products are never added to the public catalogue.</p>

        <form onSubmit={handleAdd}>
          <div className="rh-form-grid">
            <div className="rh-field">
              <label htmlFor="sh-source">Source</label>
              <select
                id="sh-source"
                className="form-select"
                value={form.sourceType}
                onChange={(e) => setForm((p) => ({ ...p, sourceType: e.target.value }))}
              >
                <option value="custom">Custom Private Product</option>
                <option value="catalog">Link Catalog Reference ID</option>
              </select>
            </div>
            {form.sourceType === 'catalog' && (
              <div className="rh-field">
                <label htmlFor="sh-catid">Catalog Product ID</label>
                <input
                  id="sh-catid"
                  type="text"
                  className="form-input"
                  placeholder="e.g., PROD001"
                  value={form.catalogProductId}
                  onChange={(e) => setForm((p) => ({ ...p, catalogProductId: e.target.value }))}
                />
              </div>
            )}
            <div className="rh-field">
              <label htmlFor="sh-name">Product Name</label>
              <input
                id="sh-name"
                type="text"
                className="form-input"
                placeholder="e.g., Gentle Hydrating Cleanser"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required={form.sourceType === 'custom'}
              />
            </div>
            <div className="rh-field">
              <label htmlFor="sh-brand">Brand (optional)</label>
              <input
                id="sh-brand"
                type="text"
                className="form-input"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
              />
            </div>
            <div className="rh-field">
              <label htmlFor="sh-domain">Domain</label>
              <select
                id="sh-domain"
                className="form-select"
                value={form.domain}
                onChange={(e) => setForm((p) => ({ ...p, domain: e.target.value }))}
              >
                <option value="skincare">Skincare</option>
                <option value="haircare">Haircare</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="rh-field">
              <label htmlFor="sh-opened">Opened Date (opt.)</label>
              <input
                id="sh-opened"
                type="date"
                className="form-input"
                value={form.openedDate}
                onChange={(e) => setForm((p) => ({ ...p, openedDate: e.target.value }))}
              />
            </div>
            <div className="rh-field">
              <label htmlFor="sh-expiry">Printed Expiry (opt.)</label>
              <input
                id="sh-expiry"
                type="date"
                className="form-input"
                value={form.expiryDate}
                onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
              />
            </div>
            <div className="rh-field">
              <label htmlFor="sh-pao">PAO Months (opt., e.g., 6, 12)</label>
              <input
                id="sh-pao"
                type="number"
                min={1}
                max={120}
                className="form-input"
                value={form.paoMonths}
                onChange={(e) => setForm((p) => ({ ...p, paoMonths: e.target.value }))}
              />
            </div>
            <div className="rh-field">
              <label htmlFor="sh-cost">Purchase cost (optional)</label>
              <input id="sh-cost" type="number" min="0" step="0.01" className="form-input" value={form.cost} onChange={(e) => setForm((p) => ({ ...p, cost: e.target.value }))} />
            </div>
            <div className="rh-field">
              <label htmlFor="sh-units">Estimated uses remaining (optional)</label>
              <input id="sh-units" type="number" min="0" step="1" className="form-input" value={form.units} onChange={(e) => setForm((p) => ({ ...p, units: e.target.value }))} />
            </div>
            <label className="rh-field"><span>Irritation alert</span><span><input type="checkbox" checked={form.irritationAlert} onChange={(e) => setForm((p) => ({ ...p, irritationAlert: e.target.checked }))} /> Mark for review</span></label>
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? 'Adding…' : 'Add to Shelf'}
          </button>
        </form>
      </section>

      <section className="rh-panel" aria-labelledby="rh-shelf-list-heading">
        <h2 id="rh-shelf-list-heading" style={{ marginTop: 0 }}>My Shelf ({items.length})</h2>
        {items.length === 0 ? (
          <div className="rh-empty">
            <p className="rh-muted">Your shelf is empty. Add products you own to track usage, expiry, and PAO.</p>
          </div>
        ) : (
          <div className="rh-grid">
            {items.map((item) => {
              const badge = EXPIRY_BADGE[item.expiry?.status] || EXPIRY_BADGE.no_expiry_info;
              return (
                <article key={item.id} className="rh-card">
                  <div className="rh-card-head">
                    <div>
                      <h3 style={{ margin: 0 }}>{item.name}</h3>
                      <p className="rh-muted" style={{ margin: '2px 0 0' }}>
                        {item.brand || 'Unbranded / custom'} · {item.category} · {item.sourceType}
                      </p>
                    </div>
                    <span className={`rh-badge ${badge.cls}`}>{badge.text}</span>
                  </div>
                  <p className="rh-muted" style={{ margin: 0 }}>{item.expiry?.summary}</p>
                  {item.irritationAlert && <p className="rh-badge rh-badge--warning" role="status">Irritation note saved — review before reuse</p>}
                  {Number.isFinite(Number(item.cost)) && Number(item.units) > 0 && <p className="rh-muted" style={{ margin: 0 }}>Approx. cost per use: {(Number(item.cost) / Number(item.units)).toFixed(2)}</p>}
                  {item.expiry?.printedExpiryDate && (
                    <div className="rh-muted">Printed expiry: {item.expiry.printedExpiryDate}</div>
                  )}
                  {item.expiry?.estimatedPaoDate && (
                    <div className="rh-muted">Estimated PAO ({item.expiry.paoMonths}M): {item.expiry.estimatedPaoDate} (estimate)</div>
                  )}
                  <div className="rh-actions" style={{ marginTop: 'auto' }}>
                    <select
                      className="form-select"
                      style={{ width: '130px', padding: '0.28rem 0.45rem', fontSize: '0.78rem' }}
                      aria-label={`Status for ${item.name}`}
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    >
                      <option value="using">Using</option>
                      <option value="not_using">Not using</option>
                      <option value="finished">Finished</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmRemoveItem(item)}>
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ActionDialogModal
        isOpen={Boolean(confirmRemoveItem)}
        onClose={() => setConfirmRemoveItem(null)}
        onConfirm={handleDelete}
        title="Remove product from shelf"
        message={
          confirmRemoveItem
            ? `Remove "${confirmRemoveItem.name}" from your personal shelf?`
            : ''
        }
        confirmLabel="Remove Product"
        variant="danger"
        busy={removing}
      />
    </div>
  );
}

export default ProductShelfTab;
