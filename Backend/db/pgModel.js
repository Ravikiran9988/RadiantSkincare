const crypto = require('crypto');
const { getPostgresPool } = require('./pool');

const HEX_24_RE = /^[a-f0-9]{24}$/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidId(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return HEX_24_RE.test(trimmed) || UUID_RE.test(trimmed);
}

function generateId() {
  return crypto.randomUUID();
}

function clone(value, seen = new WeakSet()) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (value instanceof Date) return value.toISOString();
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (seen.has(value)) return undefined;
  seen.add(value);
  if (Array.isArray(value)) {
    return value.map((item) => clone(item, seen));
  }
  const out = {};
  for (const key of Object.keys(value)) {
    const val = value[key];
    if (typeof val === 'function') continue;
    out[key] = clone(val, seen);
  }
  return out;
}

function getByPath(obj, path) {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = String(path).split('.');
  let curr = obj;
  for (const part of parts) {
    if (curr === null || curr === undefined) return undefined;
    curr = curr[part];
  }
  return curr;
}

function setByPath(obj, path, value) {
  const parts = String(path).split('.');
  let curr = obj;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    if (!curr[key] || typeof curr[key] !== 'object' || Array.isArray(curr[key])) {
      curr[key] = {};
    }
    curr = curr[key];
  }
  curr[parts[parts.length - 1]] = value;
}

function deleteByPath(obj, path) {
  const parts = String(path).split('.');
  let curr = obj;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i];
    if (!curr || typeof curr[key] !== 'object') return;
    curr = curr[key];
  }
  if (curr && typeof curr === 'object') {
    delete curr[parts[parts.length - 1]];
  }
}

function toComparable(val) {
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
    const ms = Date.parse(val);
    if (!Number.isNaN(ms)) return ms;
  }
  return val;
}

function matchesCondition(actual, cond) {
  if (cond instanceof RegExp) {
    return typeof actual === 'string' && cond.test(actual);
  }
  if (cond && typeof cond === 'object' && !(cond instanceof Date) && !Array.isArray(cond)) {
    const ops = Object.keys(cond);
    const hasOperator = ops.some((k) => k.startsWith('$'));
    if (hasOperator) {
      for (const op of ops) {
        const target = cond[op];
        if (op === '$eq') {
          if (toComparable(actual) !== toComparable(target)) return false;
        } else if (op === '$ne') {
          if (toComparable(actual) === toComparable(target)) return false;
        } else if (op === '$in') {
          if (!Array.isArray(target)) return false;
          if (Array.isArray(actual)) {
            if (!actual.some((a) => target.some((t) => String(a) === String(t)))) return false;
          } else if (!target.some((t) => String(actual) === String(t))) {
            return false;
          }
        } else if (op === '$nin') {
          if (Array.isArray(target) && target.some((t) => String(actual) === String(t))) {
            return false;
          }
        } else if (op === '$gt') {
          if (actual === undefined || actual === null || !(toComparable(actual) > toComparable(target))) return false;
        } else if (op === '$gte') {
          if (actual === undefined || actual === null || !(toComparable(actual) >= toComparable(target))) return false;
        } else if (op === '$lt') {
          if (actual === undefined || actual === null || !(toComparable(actual) < toComparable(target))) return false;
        } else if (op === '$lte') {
          if (actual === undefined || actual === null || !(toComparable(actual) <= toComparable(target))) return false;
        } else if (op === '$exists') {
          const exists = actual !== undefined && actual !== null;
          if (Boolean(target) !== exists) return false;
        } else if (op === '$regex') {
          const flags = cond.$options || '';
          const re = target instanceof RegExp ? target : new RegExp(String(target), flags);
          if (typeof actual !== 'string' || !re.test(actual)) return false;
        } else if (op === '$options') {
          // Handled with $regex
        } else if (op === '$all') {
          if (!Array.isArray(actual) || !Array.isArray(target)) return false;
          if (!target.every((t) => actual.some((a) => String(a) === String(t)))) return false;
        }
      }
      return true;
    }
  }
  if (Array.isArray(actual) && !Array.isArray(cond)) {
    return actual.some((item) => String(item) === String(cond));
  }
  if (actual === cond) return true;
  if (actual === null || actual === undefined || cond === null || cond === undefined) return false;
  return String(toComparable(actual)) === String(toComparable(cond));
}

function matchesFilter(doc, filter) {
  if (!filter || typeof filter !== 'object') return true;
  for (const [key, val] of Object.entries(filter)) {
    if (key === '$and') {
      if (!Array.isArray(val) || !val.every((sub) => matchesFilter(doc, sub))) return false;
    } else if (key === '$or') {
      if (!Array.isArray(val) || !val.some((sub) => matchesFilter(doc, sub))) return false;
    } else if (key === '$nor') {
      if (!Array.isArray(val) || val.some((sub) => matchesFilter(doc, sub))) return false;
    } else if (key === '_id' || key === 'id') {
      const idVal = doc._id ?? doc.id;
      if (!matchesCondition(String(idVal), val)) return false;
    } else {
      const actual = getByPath(doc, key);
      if (!matchesCondition(actual, val)) return false;
    }
  }
  return true;
}

function applyUpdate(doc, update) {
  const next = clone(doc);
  if (!update || typeof update !== 'object') return next;
  const keys = Object.keys(update);
  const hasOps = keys.some((k) => k.startsWith('$'));

  if (!hasOps) {
    for (const [k, v] of Object.entries(update)) {
      if (k === '_id' || k === 'id') continue;
      setByPath(next, k, clone(v));
    }
    return next;
  }

  if (update.$set && typeof update.$set === 'object') {
    for (const [k, v] of Object.entries(update.$set)) {
      if (k === '_id' || k === 'id') continue;
      setByPath(next, k, clone(v));
    }
  }
  if (update.$unset && typeof update.$unset === 'object') {
    for (const k of Object.keys(update.$unset)) {
      deleteByPath(next, k);
    }
  }
  if (update.$inc && typeof update.$inc === 'object') {
    for (const [k, delta] of Object.entries(update.$inc)) {
      const curr = Number(getByPath(next, k)) || 0;
      setByPath(next, k, curr + Number(delta));
    }
  }
  if (update.$push && typeof update.$push === 'object') {
    for (const [k, spec] of Object.entries(update.$push)) {
      let arr = getByPath(next, k);
      if (!Array.isArray(arr)) arr = [];
      if (spec && typeof spec === 'object' && Array.isArray(spec.$each)) {
        const items = clone(spec.$each);
        if (typeof spec.$position === 'number') {
          arr.splice(spec.$position, 0, ...items);
        } else {
          arr.push(...items);
        }
        if (typeof spec.$slice === 'number') {
          arr = spec.$slice >= 0 ? arr.slice(0, spec.$slice) : arr.slice(spec.$slice);
        }
      } else {
        arr.push(clone(spec));
      }
      setByPath(next, k, arr);
    }
  }
  if (update.$pull && typeof update.$pull === 'object') {
    for (const [k, cond] of Object.entries(update.$pull)) {
      const arr = getByPath(next, k);
      if (Array.isArray(arr)) {
        setByPath(
          next,
          k,
          arr.filter((item) => !matchesCondition(item, cond) && !(item && typeof item === 'object' && matchesFilter(item, cond)))
        );
      }
    }
  }
  if (update.$addToSet && typeof update.$addToSet === 'object') {
    for (const [k, val] of Object.entries(update.$addToSet)) {
      let arr = getByPath(next, k);
      if (!Array.isArray(arr)) arr = [];
      const additions = val && typeof val === 'object' && Array.isArray(val.$each) ? val.$each : [val];
      for (const item of additions) {
        if (!arr.some((e) => String(e) === String(item))) {
          arr.push(clone(item));
        }
      }
      setByPath(next, k, arr);
    }
  }
  next.updatedAt = new Date().toISOString();
  return next;
}

function applySelect(doc, selectSpec) {
  if (!selectSpec || !doc) return doc;
  const tokens = typeof selectSpec === 'string'
    ? selectSpec.trim().split(/\s+/).filter(Boolean)
    : Object.entries(selectSpec)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => (v ? k : `-${k}`));
  if (!tokens.length) return doc;

  const isAdditiveOrExclusion = tokens.every((t) => t.startsWith('-') || t.startsWith('+'));
  if (isAdditiveOrExclusion) {
    const copy = clone(doc);
    for (const t of tokens) {
      if (t.startsWith('-')) {
        deleteByPath(copy, t.slice(1));
      } else if (t.startsWith('+')) {
        const path = t.slice(1);
        const val = getByPath(doc, path);
        if (val !== undefined) setByPath(copy, path, clone(val));
      }
    }
    return copy;
  }

  const out = { _id: doc._id, id: doc.id };
  for (const t of tokens) {
    if (t.startsWith('+')) {
      const path = t.slice(1);
      const val = getByPath(doc, path);
      if (val !== undefined) setByPath(out, path, clone(val));
    } else if (!t.startsWith('-')) {
      const val = getByPath(doc, t);
      if (val !== undefined) setByPath(out, t, clone(val));
    }
  }
  return out;
}

function sortDocs(docs, sortSpec) {
  if (!sortSpec) return docs;
  const entries = typeof sortSpec === 'string'
    ? sortSpec
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((f) => (f.startsWith('-') ? [f.slice(1), -1] : [f, 1]))
    : Object.entries(sortSpec);
  if (!entries.length) return docs;

  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const va = toComparable(getByPath(a, field));
      const vb = toComparable(getByPath(b, field));
      if (va === vb) continue;
      if (va === undefined || va === null) return 1;
      if (vb === undefined || vb === null) return -1;
      const mult = dir === -1 || dir === 'desc' ? -1 : 1;
      if (va < vb) return -1 * mult;
      if (va > vb) return 1 * mult;
    }
    return 0;
  });
}

function makeQuery(execFn) {
  const state = {
    selectSpec: null,
    sortSpec: null,
    limitVal: null,
    skipVal: null,
    leanVal: false,
  };
  const q = {
    select(spec) {
      state.selectSpec = spec;
      return q;
    },
    sort(spec) {
      state.sortSpec = spec;
      return q;
    },
    limit(n) {
      state.limitVal = n;
      return q;
    },
    skip(n) {
      state.skipVal = n;
      return q;
    },
    lean() {
      state.leanVal = true;
      return q;
    },
    populate() {
      return q;
    },
    exec() {
      return execFn(state);
    },
    then(onFulfilled, onRejected) {
      return execFn(state).then(onFulfilled, onRejected);
    },
    catch(onRejected) {
      return execFn(state).catch(onRejected);
    },
  };
  return q;
}

function wrapDoc(Model, raw, { lean = false } = {}) {
  if (!raw) return null;
  if (lean) {
    return { ...clone(raw), _id: raw._id, id: raw._id };
  }
  const doc = clone(raw);
  doc._id = raw._id;
  doc.id = raw._id;
  Object.defineProperty(doc, 'toObject', {
    enumerable: false,
    value() {
      return { ...clone(doc), _id: doc._id, id: doc.id };
    },
  });
  Object.defineProperty(doc, 'toJSON', {
    enumerable: false,
    value() {
      return { ...clone(doc), _id: doc._id, id: doc.id };
    },
  });
  Object.defineProperty(doc, 'save', {
    enumerable: false,
    async value() {
      if (Model.prototype && typeof Model.prototype.save === 'function' && Model.prototype.save !== Object.prototype.save) {
        return Model.prototype.save.call(doc);
      }
      if (typeof Model.persistDocument === 'function') {
        doc.updatedAt = new Date().toISOString();
        return Model.persistDocument(doc);
      }
      const pool = getPostgresPool();
      doc.updatedAt = new Date().toISOString();
      const userId = doc.userId ? String(doc.userId) : null;
      const expiresAt = doc.expiresAt ? new Date(doc.expiresAt) : null;
      const payload = clone(doc);
      payload._id = doc._id;
      payload.id = doc._id;
      await pool.query(
        `INSERT INTO app_records (model_name, record_id, user_id, data, expires_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4::jsonb, $5, COALESCE($6::timestamptz, now()), now())
         ON CONFLICT (model_name, record_id)
         DO UPDATE SET user_id = EXCLUDED.user_id, data = app_records.data || EXCLUDED.data, expires_at = EXCLUDED.expires_at, updated_at = now()`,
        [Model.modelName, String(doc._id), userId, JSON.stringify(payload), expiresAt, doc.createdAt || null]
      );
      return doc;
    },
  });
  Object.defineProperty(doc, 'deleteOne', {
    enumerable: false,
    async value() {
      return Model.deleteOne({ _id: doc._id });
    },
  });
  Object.defineProperty(doc, 'isModified', {
    enumerable: false,
    value() {
      return true;
    },
  });
  Object.defineProperty(doc, 'markModified', {
    enumerable: false,
    value() {},
  });
  return doc;
}

function createPgModel(modelName, options = {}) {
  const {
    uniqueFields = [],
    defaults = {},
    hiddenFields = [],
  } = options;

  function mapCanonicalUserRow(row) {
    const profile = row.legacy_profile && typeof row.legacy_profile === 'object'
      ? row.legacy_profile
      : {};
    return {
      ...profile,
      _id: row.id,
      id: row.id,
      username: row.username,
      email: row.email,
      password: row.password_hash,
      role: row.role,
      adminPermissions: Array.isArray(row.admin_permissions) ? row.admin_permissions : [],
      isVerified: Boolean(row.is_verified),
      tokenVersion: Number(row.token_version) || 0,
      pendingEmail: row.pending_email || null,
      isSuspended: Boolean(row.suspended_at),
      suspendedAt: row.suspended_at ? new Date(row.suspended_at).toISOString() : null,
      suspensionReason: row.suspension_reason || '',
      lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null,
      onboarding: row.onboarding || {},
      preferences: row.preferences || {},
      privacy: row.privacy || {},
      createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
    };
  }

  async function persistCanonicalUser(doc, { insertOnly = false, unsetFields = [] } = {}) {
    const pool = getPostgresPool();
    const id = String(doc._id || doc.id || '');
    if (!UUID_RE.test(id)) {
      const err = new Error('User account ID must be a PostgreSQL UUID.');
      err.code = 'INVALID_USER_ID';
      throw err;
    }

    const existingResult = insertOnly
      ? { rows: [] }
      : await pool.query('SELECT * FROM users WHERE id = $1::uuid LIMIT 1', [id]);
    const existing = existingResult.rows[0] ? mapCanonicalUserRow(existingResult.rows[0]) : {};
    const incoming = Object.fromEntries(Object.entries(clone(doc) || {}).filter(([, value]) => value !== undefined));
    const merged = { ...existing, ...incoming };
    for (const field of unsetFields) deleteByPath(merged, field);
    const email = String(merged.email || '').trim().toLowerCase();
    const username = String(merged.username || '').trim().slice(0, 80);
    const passwordHash = merged.password || merged.passwordHash || existing.password;
    if (!email || !username || !passwordHash) {
      const err = new Error('User account requires username, email, and password hash.');
      err.code = 'INVALID_USER_RECORD';
      throw err;
    }
    const role = merged.role === 'admin' ? 'admin' : merged.role === 'user' || !merged.role ? 'user' : null;
    if (!role) {
      const err = new Error('Unsupported account role. Only user and admin are allowed.');
      err.code = 'INVALID_USER_ROLE';
      throw err;
    }
    const suspendedAt = Object.prototype.hasOwnProperty.call(incoming, 'isSuspended')
      ? (incoming.isSuspended ? (merged.suspendedAt || new Date().toISOString()) : null)
      : (merged.suspendedAt || null);
    const known = new Set([
      '_id','id','username','email','password','passwordHash','role','adminPermissions',
      'isVerified','tokenVersion','pendingEmail','isSuspended','suspendedAt',
      'suspensionReason','lastLoginAt','onboarding','preferences','privacy',
      'createdAt','updatedAt','legacyProfile','otp',
    ]);
    const legacyProfile = {};
    for (const [key, value] of Object.entries(merged)) {
      if (!known.has(key) && value !== undefined) legacyProfile[key] = value;
    }
    if (insertOnly) {
      await pool.query(
        `INSERT INTO users (
          id, username, email, password_hash, role, admin_permissions, is_verified,
          token_version, pending_email, suspended_at, suspension_reason, last_login_at,
          onboarding, preferences, privacy, legacy_profile, created_at, updated_at
        ) VALUES (
          $1::uuid, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10::timestamptz,
          $11, $12::timestamptz, $13::jsonb, $14::jsonb, $15::jsonb, $16::jsonb,
          $17::timestamptz, now()
        )`,
        [
          id, username, email, passwordHash, role,
          JSON.stringify(Array.isArray(merged.adminPermissions) ? merged.adminPermissions : []),
          Boolean(merged.isVerified), Math.max(0, Number(merged.tokenVersion) || 0),
          merged.pendingEmail || null, suspendedAt, merged.suspensionReason || null,
          merged.lastLoginAt || null,
          JSON.stringify(merged.onboarding || { completed: false, skipped: false, completedAt: null }),
          JSON.stringify(merged.preferences || {}),
          JSON.stringify(merged.privacy || {}),
          JSON.stringify(legacyProfile),
          merged.createdAt || new Date().toISOString(),
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO users (
          id, username, email, password_hash, role, admin_permissions, is_verified,
          token_version, pending_email, suspended_at, suspension_reason, last_login_at,
          onboarding, preferences, privacy, legacy_profile, created_at, updated_at
        ) VALUES (
          $1::uuid, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10::timestamptz,
          $11, $12::timestamptz, $13::jsonb, $14::jsonb, $15::jsonb, $16::jsonb,
          $17::timestamptz, now()
        )
        ON CONFLICT (id) DO UPDATE SET
          username = EXCLUDED.username, email = EXCLUDED.email,
          password_hash = EXCLUDED.password_hash, role = EXCLUDED.role,
          admin_permissions = EXCLUDED.admin_permissions, is_verified = EXCLUDED.is_verified,
          token_version = EXCLUDED.token_version, pending_email = EXCLUDED.pending_email,
          suspended_at = EXCLUDED.suspended_at, suspension_reason = EXCLUDED.suspension_reason,
          last_login_at = EXCLUDED.last_login_at, onboarding = EXCLUDED.onboarding,
          preferences = EXCLUDED.preferences, privacy = EXCLUDED.privacy,
          legacy_profile = EXCLUDED.legacy_profile, updated_at = now()`,
        [
          id, username, email, passwordHash, role,
          JSON.stringify(Array.isArray(merged.adminPermissions) ? merged.adminPermissions : []),
          Boolean(merged.isVerified), Math.max(0, Number(merged.tokenVersion) || 0),
          merged.pendingEmail || null, suspendedAt, merged.suspensionReason || null,
          merged.lastLoginAt || null,
          JSON.stringify(merged.onboarding || { completed: false, skipped: false, completedAt: null }),
          JSON.stringify(merged.preferences || {}),
          JSON.stringify(merged.privacy || {}),
          JSON.stringify(legacyProfile),
          merged.createdAt || new Date().toISOString(),
        ]
      );
    }
    const saved = await pool.query('SELECT * FROM users WHERE id = $1::uuid LIMIT 1', [id]);
    return wrapDoc(Model, applyDefaultRedaction(mapCanonicalUserRow(saved.rows[0]), null));
  }

  function mapOtpRow(row) {
    return {
      _id: row.id,
      id: row.id,
      email: row.email,
      purpose: row.purpose,
      // Legacy routes read doc.otp; normalized repositories read otpHash.
      otp: row.otp_hash,
      otpHash: row.otp_hash,
      attempts: Number(row.attempts) || 0,
      expiresAt: new Date(row.expires_at).toISOString(),
      lastSentAt: row.last_sent_at ? new Date(row.last_sent_at).toISOString() : null,
      createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
      updatedAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    };
  }

  async function persistOtpDocument(doc, { insertOnly = false } = {}) {
    const pool = getPostgresPool();
    const id = String(doc._id || doc.id || '');
    if (!UUID_RE.test(id)) throw new Error('OTP record ID must be a PostgreSQL UUID.');
    const email = String(doc.email || '').trim().toLowerCase();
    const purpose = String(doc.purpose || 'register').trim();
    const otpHash = String(doc.otpHash || doc.otp || '');
    const expiresAt = new Date(doc.expiresAt);
    if (!email || !purpose || !otpHash || Number.isNaN(expiresAt.getTime())) {
      throw new Error('OTP record requires email, purpose, hash, and valid expiry.');
    }
    if (insertOnly) {
      await pool.query(
        `INSERT INTO otp_verifications (id, email, purpose, otp_hash, attempts, expires_at, last_sent_at, created_at)
         VALUES ($1::uuid, $2, $3, $4, $5, $6::timestamptz, $7::timestamptz, $8::timestamptz)`,
        [id, email, purpose, otpHash, Math.max(0, Number(doc.attempts) || 0), expiresAt, doc.lastSentAt || new Date(), doc.createdAt || new Date()]
      );
    } else {
      await pool.query(
        `UPDATE otp_verifications
         SET email = $2, purpose = $3, otp_hash = $4, attempts = $5,
             expires_at = $6::timestamptz, last_sent_at = $7::timestamptz
         WHERE id = $1::uuid`,
        [id, email, purpose, otpHash, Math.max(0, Number(doc.attempts) || 0), expiresAt, doc.lastSentAt || new Date()]
      );
    }
    const saved = await pool.query('SELECT * FROM otp_verifications WHERE id = $1::uuid LIMIT 1', [id]);
    return saved.rows[0] ? wrapDoc(Model, mapOtpRow(saved.rows[0])) : null;
  }

  async function fetchAllRows(filter) {
    const pool = getPostgresPool();
    if (modelName === 'Otp') {
      const params = [];
      const clauses = [];
      const id = filter && (filter._id || filter.id);
      if (typeof id === 'string') {
        if (!UUID_RE.test(id)) return [];
        params.push(id);
        clauses.push(`id = $${params.length}::uuid`);
      }
      if (typeof filter?.email === 'string') {
        params.push(filter.email.trim().toLowerCase());
        clauses.push(`email = $${params.length}`);
      }
      if (typeof filter?.purpose === 'string') {
        params.push(filter.purpose);
        clauses.push(`purpose = $${params.length}`);
      }
      const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
      const result = await pool.query(`SELECT * FROM otp_verifications${where} ORDER BY created_at DESC`, params);
      return result.rows.map(mapOtpRow);
    }
    if (modelName === 'User1') {
      const params = [];
      const clauses = [];
      const id = filter && (filter._id || filter.id);
      if (typeof id === 'string') {
        if (!UUID_RE.test(id)) return [];
        params.push(id);
        clauses.push(`id = $${params.length}::uuid`);
      }
      if (typeof filter?.email === 'string') {
        params.push(filter.email.trim().toLowerCase());
        clauses.push(`email = $${params.length}`);
      }
      if (typeof filter?.role === 'string') {
        params.push(filter.role);
        clauses.push(`role = $${params.length}`);
      }
      if (typeof filter?.isSuspended === 'boolean') {
        clauses.push(filter.isSuspended ? 'suspended_at IS NOT NULL' : 'suspended_at IS NULL');
      }
      const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
      const result = await pool.query(`SELECT * FROM users${where} ORDER BY created_at DESC`, params);
      return result.rows.map(mapCanonicalUserRow);
    }
    const params = [modelName];
    let whereSql = `model_name = $1 AND (expires_at IS NULL OR expires_at > now())`;
    if (filter && typeof filter === 'object') {
      if (typeof filter.userId === 'string') {
        params.push(String(filter.userId));
        whereSql += ` AND user_id = $${params.length}`;
      }
      if (typeof (filter._id || filter.id) === 'string') {
        params.push(String(filter._id || filter.id));
        whereSql += ` AND record_id = $${params.length}`;
      }
      // Push common scalar filters into PostgreSQL instead of loading every
      // record for a model and filtering in application memory.
      for (const [field, value] of Object.entries(filter)) {
        if (['userId', '_id', 'id'].includes(field) || !/^[A-Za-z][A-Za-z0-9_]*$/.test(field)) continue;
        if (value !== null && ['string', 'number', 'boolean'].includes(typeof value)) {
          params.push(String(value));
          whereSql += ` AND data->>'${field}' = $${params.length}`;
        } else if (value && typeof value === 'object' && !Array.isArray(value)) {
          if (Object.keys(value).length === 1 && Object.prototype.hasOwnProperty.call(value, '$ne')) {
            params.push(String(value.$ne));
            whereSql += ` AND data->>'${field}' IS DISTINCT FROM $${params.length}`;
          }
        }
      }
    }
    const res = await pool.query(
      `SELECT record_id, data, created_at, updated_at FROM app_records WHERE ${whereSql} ORDER BY created_at DESC`,
      params
    );
    return res.rows.map((r) => ({
      ...(r.data || {}),
      _id: r.record_id,
      id: r.record_id,
      createdAt: r.data?.createdAt || r.created_at?.toISOString?.() || new Date().toISOString(),
      updatedAt: r.data?.updatedAt || r.updated_at?.toISOString?.() || new Date().toISOString(),
    }));
  }

  function applyDefaultRedaction(doc, selectSpec) {
    if (!doc || !hiddenFields.length) return applySelect(doc, selectSpec);
    const hasExplicitInclude =
      typeof selectSpec === 'string' &&
      hiddenFields.some((f) => selectSpec.includes(`+${f}`));
    const result = applySelect(doc, selectSpec);
    if (!hasExplicitInclude && !(typeof selectSpec === 'string' && selectSpec.trim().split(/\s+/).every((t) => !t.startsWith('-') && hiddenFields.includes(t)))) {
      for (const f of hiddenFields) {
        if (typeof selectSpec === 'string' && selectSpec.includes(`+${f}`)) continue;
        deleteByPath(result, f);
      }
    }
    return result;
  }

  async function checkUnique(candidate, excludeId = null) {
    if (!uniqueFields.length) return;
    for (const fieldSpec of uniqueFields) {
      const fields = Array.isArray(fieldSpec) ? fieldSpec : [fieldSpec];
      const values = fields.map((field) => {
        const value = getByPath(candidate, field);
        return ['User1', 'Otp'].includes(modelName) && field === 'email' ? String(value || '').trim().toLowerCase() : value;
      });
      if (values.some((v) => v === undefined || v === null || v === '')) continue;
      const lookup = Object.fromEntries(fields.map((field, idx) => [field, values[idx]]));
      const rows = await fetchAllRows(lookup);
      const conflict = rows.find((r) => {
        if (excludeId && String(r._id) === String(excludeId)) return false;
        return fields.every((field, idx) => {
          const actual = getByPath(r, field);
          const comparable = ['User1', 'Otp'].includes(modelName) && field === 'email' ? String(actual || '').trim().toLowerCase() : actual;
          return String(comparable) === String(values[idx]);
        });
      });
      if (conflict) {
        const err = new Error(`Duplicate key on ${modelName}(${fields.join(',')})`);
        err.code = 11000;
        throw err;
      }
    }
  }

  function Model(initial = {}) {
    const nowIso = new Date().toISOString();
    const base = {
      ...clone(typeof defaults === 'function' ? defaults() : defaults),
      ...clone(initial || {}),
    };
    base._id = base._id || base.id || generateId();
    base.id = base._id;
    base.createdAt = base.createdAt || nowIso;
    base.updatedAt = base.updatedAt || nowIso;
    return wrapDoc(Model, base);
  }

  Model.modelName = modelName;
  if (modelName === 'User1') Model.persistDocument = (doc) => persistCanonicalUser(doc);
  if (modelName === 'Otp') Model.persistDocument = (doc) => persistOtpDocument(doc);

  // Atomically consume a single OTP attempt in PostgreSQL. The row lock and
  // predicate are evaluated by the database, so concurrent requests cannot
  // all pass the attempt cap.
  Model.consumeAttempt = async ({ email, purpose, maxAttempts }) => {
    const pool = getPostgresPool();
    if (modelName === 'Otp') {
      const result = await pool.query(
        `UPDATE otp_verifications SET attempts = attempts + 1
         WHERE email = $1 AND purpose = $2 AND expires_at > now() AND attempts < $3
         RETURNING *`,
        [String(email || '').trim().toLowerCase(), purpose, maxAttempts]
      );
      return result.rows[0] ? wrapDoc(Model, mapOtpRow(result.rows[0])) : null;
    }
    const result = await pool.query(
      `UPDATE app_records
       SET data = jsonb_set(
         data,
         '{attempts}',
         to_jsonb(COALESCE(NULLIF(data->>'attempts', '')::integer, 0) + 1),
         true
       ),
       updated_at = now()
       WHERE model_name = $1
         AND record_id = (
           SELECT record_id
           FROM app_records
           WHERE model_name = $1
             AND data->>'email' = $2
             AND data->>'purpose' = $3
             AND COALESCE(expires_at, NULLIF(data->>'expiresAt', '')::timestamptz, created_at + interval '5 minutes') > now()
           ORDER BY created_at DESC
           LIMIT 1
           FOR UPDATE
         )
         AND COALESCE(NULLIF(data->>'attempts', '')::integer, 0) < $4
       RETURNING record_id, data, created_at, updated_at`,
      [modelName, email, purpose, maxAttempts]
    );
    const row = result.rows[0];
    if (!row) return null;
    return wrapDoc(Model, {
      ...(row.data || {}),
      _id: row.record_id,
      id: row.record_id,
      createdAt: row.data?.createdAt || row.created_at?.toISOString?.() || new Date().toISOString(),
      updatedAt: row.data?.updatedAt || row.updated_at?.toISOString?.() || new Date().toISOString(),
    });
  };

  Model.find = (filter = {}) =>
    makeQuery(async (state) => {
      let rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
      if (state.sortSpec) rows = sortDocs(rows, state.sortSpec);
      if (typeof state.skipVal === 'number' && state.skipVal > 0) rows = rows.slice(state.skipVal);
      if (typeof state.limitVal === 'number' && state.limitVal >= 0) rows = rows.slice(0, state.limitVal);
      return rows.map((r) => wrapDoc(Model, applyDefaultRedaction(r, state.selectSpec), { lean: state.leanVal }));
    });

  Model.findOne = (filter = {}) =>
    makeQuery(async (state) => {
      let rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
      if (state.sortSpec) rows = sortDocs(rows, state.sortSpec);
      const hit = rows[0] || null;
      return hit ? wrapDoc(Model, applyDefaultRedaction(hit, state.selectSpec), { lean: state.leanVal }) : null;
    });

  Model.findById = (id) =>
    makeQuery(async (state) => {
      if (!id) return null;
      const rows = await fetchAllRows({ _id: String(id) });
      const hit = rows.find((r) => String(r._id) === String(id)) || null;
      return hit ? wrapDoc(Model, applyDefaultRedaction(hit, state.selectSpec), { lean: state.leanVal }) : null;
    });

  Model.create = async (input) => {
    const isArray = Array.isArray(input);
    const items = isArray ? input : [input];
    const pool = getPostgresPool();
    const created = [];
    for (const item of items) {
      const nowIso = new Date().toISOString();
      const doc = {
        ...clone(typeof defaults === 'function' ? defaults() : defaults),
        ...clone(item || {}),
      };
      doc._id = String(doc._id || doc.id || generateId());
      doc.id = doc._id;
      doc.createdAt = doc.createdAt || nowIso;
      doc.updatedAt = nowIso;
      await checkUnique(doc);
      const userId = doc.userId ? String(doc.userId) : null;
      const expiresAt = doc.expiresAt ? new Date(doc.expiresAt) : null;
      if (modelName === 'User1') {
        await persistCanonicalUser(doc, { insertOnly: true });
      } else if (modelName === 'Otp') {
        await persistOtpDocument(doc, { insertOnly: true });
      } else {
        await pool.query(
          `INSERT INTO app_records (model_name, record_id, user_id, data, expires_at, created_at, updated_at)
           VALUES ($1, $2, $3, $4::jsonb, $5, $6::timestamptz, now())`,
          [modelName, doc._id, userId, JSON.stringify(doc), expiresAt, doc.createdAt]
        );
      }
      created.push(wrapDoc(Model, applyDefaultRedaction(doc, null)));
    }
    return isArray ? created : created[0];
  };

  Model.insertMany = async (docs = []) => Model.create(docs);

  Model.findOneAndUpdate = (filter = {}, update = {}, opts = {}) =>
    makeQuery(async (state) => {
      const rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
      let target = rows[0] || null;
      if (!target) {
        if (!opts.upsert) return null;
        const seed = {};
        for (const [k, v] of Object.entries(filter || {})) {
          if (!k.startsWith('$') && (typeof v !== 'object' || v === null)) {
            setByPath(seed, k, v);
          }
        }
        const created = applyUpdate(
          {
            ...clone(typeof defaults === 'function' ? defaults() : defaults),
            ...seed,
            _id: generateId(),
            createdAt: new Date().toISOString(),
          },
          update
        );
        return Model.create(created);
      }
      const next = applyUpdate(target, update);
      next._id = target._id;
      next.id = target._id;
      await checkUnique(next, target._id);
      const pool = getPostgresPool();
      const userId = next.userId ? String(next.userId) : null;
      const expiresAt = next.expiresAt ? new Date(next.expiresAt) : null;
      if (modelName === 'User1') {
        await persistCanonicalUser(next, { unsetFields: Object.keys(update?.$unset || {}) });
      } else if (modelName === 'Otp') {
        await persistOtpDocument(next);
      } else {
        await pool.query(
          `UPDATE app_records SET user_id = $3, data = $4::jsonb, expires_at = $5, updated_at = now()
           WHERE model_name = $1 AND record_id = $2`,
          [modelName, String(target._id), userId, JSON.stringify(next), expiresAt]
        );
      }
      const out = opts.new ? next : target;
      return wrapDoc(Model, applyDefaultRedaction(out, state.selectSpec), { lean: state.leanVal });
    });

  Model.findByIdAndUpdate = (id, update = {}, opts = {}) =>
    Model.findOneAndUpdate({ _id: String(id) }, update, opts);

  Model.updateOne = async (filter = {}, update = {}, opts = {}) => {
    const updated = await Model.findOneAndUpdate(filter, update, { ...opts, new: true });
    return { acknowledged: true, matchedCount: updated ? 1 : 0, modifiedCount: updated ? 1 : 0 };
  };

  Model.updateMany = async (filter = {}, update = {}) => {
    const rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
    const pool = getPostgresPool();
    for (const row of rows) {
      const next = applyUpdate(row, update);
      next._id = row._id;
      next.id = row._id;
      const userId = next.userId ? String(next.userId) : null;
      const expiresAt = next.expiresAt ? new Date(next.expiresAt) : null;
      if (modelName === 'User1') {
        await persistCanonicalUser(next, { unsetFields: Object.keys(update?.$unset || {}) });
      } else if (modelName === 'Otp') {
        await persistOtpDocument(next);
      } else {
        await pool.query(
          `UPDATE app_records SET user_id = $3, data = $4::jsonb, expires_at = $5, updated_at = now()
           WHERE model_name = $1 AND record_id = $2`,
          [modelName, String(row._id), userId, JSON.stringify(next), expiresAt]
        );
      }
    }
    return { acknowledged: true, matchedCount: rows.length, modifiedCount: rows.length };
  };

  Model.findOneAndDelete = (filter = {}) =>
    makeQuery(async (state) => {
      const rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
      const target = rows[0] || null;
      if (!target) return null;
      const pool = getPostgresPool();
      if (modelName === 'User1') {
        await pool.query('DELETE FROM users WHERE id = $1::uuid', [String(target._id)]);
      } else if (modelName === 'Otp') {
        await pool.query('DELETE FROM otp_verifications WHERE id = $1::uuid', [String(target._id)]);
      } else {
        await pool.query(`DELETE FROM app_records WHERE model_name = $1 AND record_id = $2`, [
          modelName,
          String(target._id),
        ]);
      }
      return wrapDoc(Model, applyDefaultRedaction(target, state.selectSpec), { lean: state.leanVal });
    });

  Model.findByIdAndDelete = (id) => Model.findOneAndDelete({ _id: String(id) });

  Model.deleteOne = async (filter = {}) => {
    // OTP success must be claimed with one database DELETE. A read-then-delete
    // sequence can report success to two concurrent callers even though only
    // one row ultimately exists.
    if (modelName === 'Otp' && filter?._id) {
      const pool = getPostgresPool();
      const result = await pool.query(
        'DELETE FROM otp_verifications WHERE id = $1::uuid RETURNING id',
        [String(filter._id)]
      );
      return { acknowledged: true, deletedCount: result.rowCount ?? result.rows.length };
    }
    const deleted = await Model.findOneAndDelete(filter);
    return { acknowledged: true, deletedCount: deleted ? 1 : 0 };
  };

  Model.deleteMany = async (filter = {}) => {
    const rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
    if (!rows.length) return { acknowledged: true, deletedCount: 0 };
    const pool = getPostgresPool();
    const ids = rows.map((r) => String(r._id));
    if (modelName === 'User1') {
      await pool.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [ids]);
    } else if (modelName === 'Otp') {
      await pool.query('DELETE FROM otp_verifications WHERE id = ANY($1::uuid[])', [ids]);
    } else {
      await pool.query(`DELETE FROM app_records WHERE model_name = $1 AND record_id = ANY($2::text[])`, [
        modelName,
        ids,
      ]);
    }
    return { acknowledged: true, deletedCount: ids.length };
  };

  Model.countDocuments = async (filter = {}) => {
    const rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
    return rows.length;
  };

  Model.exists = async (filter = {}) => {
    const rows = (await fetchAllRows(filter)).filter((r) => matchesFilter(r, filter));
    return rows[0] ? { _id: rows[0]._id } : null;
  };

  return Model;
}

module.exports = {
  createPgModel,
  isValidId,
  generateId,
};
