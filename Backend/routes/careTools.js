const express = require('express');
const crypto = require('node:crypto');
const multer = require('multer');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const { isValidId } = require('../db/pgModel');
const { getSkincareTips } = require('../services/skin/skincareTipsService');
const educationGuides = require('../services/careTools/educationGuides');
const CareToolPreference = require('../models/CareToolPreference');
const CareShare = require('../models/CareShare');
const ProgressPhoto = require('../models/ProgressPhoto');
const DailyCheckIn = require('../models/DailyCheckIn');
const RoutineLog = require('../models/RoutineLog');
const TrackedRoutine = require('../models/TrackedRoutine');
const ShelfProduct = require('../models/ShelfProduct');
const InAppNotification = require('../models/InAppNotification');
const { storePrivateImage, readStoredImage, deleteStoredImage } = require('../services/skin/imageStorageService');
const { validateUploadedImage } = require('../services/skin/imageValidationService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

function plain(doc) { return doc && typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc; }
function dateKey(date = new Date()) { return date.toISOString().slice(0, 10); }
function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
function addDays(date, days) { const d = new Date(date); d.setDate(d.getDate() + days); return d; }

// Public, deterministic educational tools.
router.get('/tips', (req, res) => {
  const skinType = String(req.query.skinType || 'Normal');
  const concern = String(req.query.concern || '');
  return res.json({ success: true, skinType, concern, tips: getSkincareTips(skinType, concern) });
});
router.get('/education', (_req, res) => res.json({ success: true, guides: educationGuides }));
router.post('/sunscreen-calculator', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const zones = Array.isArray(body.zones) && body.zones.length ? body.zones : ['face', 'neck'];
  const zoneMl = { face: 1.2, neck: 1.2, ears: 0.4, chest: 1.2 };
  const amountMl = zones.reduce((total, zone) => total + (zoneMl[zone] || 0), 0) || 1.2;
  const reapplyHours = clampNumber(body.reapplyHours, 1, 8, 2);
  return res.json({ success: true, zones, amountMl: Number(amountMl.toFixed(1)), twoFingerEquivalent: amountMl <= 2.4 ? 'about two finger lengths for face + neck' : 'use the measured amount shown', reapplyHours, reminderText: `Consider reapplying about every ${reapplyHours} hours when outdoors or after swimming/sweating; follow the product label.` });
});

router.get('/shares/:token', async (req, res) => {
  try {
    const share = await CareShare.findOne({ token: String(req.params.token || '').trim(), revoked: false });
    if (!share || (share.expiresAt && new Date(share.expiresAt) < new Date())) return res.status(404).json({ message: 'Snapshot not found or expired.' });
    return res.json({ success: true, snapshot: { type: share.type, title: share.title, payload: share.payload, createdAt: share.createdAt, expiresAt: share.expiresAt } });
  } catch (err) { logger.error('GET /care-tools/shares/:token failed', { message: err.message }); return res.status(500).json({ message: 'Failed to load snapshot' }); }
});

router.use(auth);

router.get('/preferences', async (req, res) => {
  const pref = await CareToolPreference.findOne({ userId: req.user.id });
  return res.json({ success: true, preferences: pref ? plain(pref) : { userId: req.user.id, emailDigestEnabled: false, digestFrequency: 'monthly', uvReminderEnabled: false, uvReminderThreshold: 3, uvReminderTime: '09:00' } });
});
router.put('/preferences', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const update = {
      userId: req.user.id,
      emailDigestEnabled: body.emailDigestEnabled === true,
      digestFrequency: ['weekly', 'monthly'].includes(body.digestFrequency) ? body.digestFrequency : 'monthly',
      uvReminderEnabled: body.uvReminderEnabled === true,
      uvReminderThreshold: clampNumber(body.uvReminderThreshold, 1, 11, 3),
      uvReminderTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(body.uvReminderTime || '')) ? body.uvReminderTime : '09:00',
    };
    const saved = await CareToolPreference.findOneAndUpdate({ userId: req.user.id }, { $set: update }, { upsert: true, new: true });
    return res.json({ success: true, preferences: plain(saved) });
  } catch (err) { logger.error('PUT /care-tools/preferences failed', { message: err.message }); return res.status(500).json({ message: 'Failed to save care-tool preferences' }); }
});
router.post('/uv-reminder', async (req, res) => {
  const pref = await CareToolPreference.findOne({ userId: req.user.id });
  const uvIndex = clampNumber(req.body?.uvIndex, 0, 20, 0);
  if (!pref?.uvReminderEnabled || uvIndex < Number(pref.uvReminderThreshold || 3)) return res.json({ success: true, created: false, reason: 'threshold_not_met_or_disabled' });
  const date = dateKey(); const dedupeKey = `uv:${date}:${Math.round(uvIndex * 10)}`;
  const existing = await InAppNotification.findOne({ userId: req.user.id, dedupeKey });
  if (existing) return res.json({ success: true, created: false, notification: plain(existing) });
  const notification = await InAppNotification.create({ userId: req.user.id, dedupeKey, category: 'custom', title: `UV reminder: index ${uvIndex}`, message: 'Consider your sunscreen routine and sun-protective habits today. Follow the finished product label and local public guidance.', status: 'unread', deliveryChannel: 'in_app', deliveryStatus: 'delivered', scheduledFor: new Date() });
  return res.json({ success: true, created: true, notification: plain(notification) });
});

router.post('/active-planner', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const startingStrength = clampNumber(body.startingStrength, 0, 100, 0);
  const targetStrength = clampNumber(body.targetStrength, startingStrength, 100, startingStrength);
  const intervalWeeks = clampNumber(body.intervalWeeks, 1, 12, 2);
  if (!name) return res.status(400).json({ message: 'Planner name is required.' });
  const steps = [];
  for (let strength = startingStrength, week = 1; strength <= targetStrength; strength += Math.max(1, Math.round((targetStrength - startingStrength) / 4 || 1)), week += intervalWeeks) {
    steps.push({ week, strength: Math.min(strength, targetStrength), label: strength === startingStrength ? 'Start here' : 'Consider the next step only if comfortable', status: strength === startingStrength ? 'current' : 'planned' });
    if (strength >= targetStrength) break;
  }
  const planner = { userId: req.user.id, name, startingStrength, targetStrength, intervalWeeks, steps, note: 'Strength escalation is optional cosmetic planning. Follow the finished product label and pause when your skin is uncomfortable.' };
  const saved = await CareToolPreference.findOneAndUpdate({ userId: req.user.id }, { $set: { activePlanner: planner } }, { upsert: true, new: true });
  return res.json({ success: true, planner: plain(saved).activePlanner });
});
router.get('/active-planner', async (req, res) => { const pref = await CareToolPreference.findOne({ userId: req.user.id }); return res.json({ success: true, planner: pref?.activePlanner || null }); });

router.get('/hair-insights', async (req, res) => {
  const days = clampNumber(req.query.days, 7, 365, 90); const since = addDays(new Date(), -days);
  const items = await DailyCheckIn.find({ userId: req.user.id, type: 'haircare' }).sort({ dateKey: -1 });
  const recent = items.filter((item) => new Date(item.dateKey || item.createdAt) >= since);
  const average = (key) => { const vals = recent.map((x) => Number(x[key])).filter(Number.isFinite); return vals.length ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)) : null; };
  return res.json({ success: true, days, samples: recent.length, averages: { frizz: average('frizz'), scalpComfort: average('scalpComfort'), washDayExperience: average('washDayExperience') }, latest: recent.slice(0, 5).map(plain), note: 'Descriptive trends from your own logs; they do not measure treatment effectiveness.' });
});

router.get('/monthly-report', async (req, res) => {
  const month = /^\d{4}-\d{2}$/.test(String(req.query.month || '')) ? String(req.query.month) : new Date().toISOString().slice(0, 7);
  const [logs, checks, shelf] = await Promise.all([RoutineLog.find({ userId: req.user.id }), DailyCheckIn.find({ userId: req.user.id }), ShelfProduct.find({ userId: req.user.id })]);
  const inMonth = (x) => String(x.dateKey || x.createdAt || '').slice(0, 7) === month;
  const monthLogs = logs.filter(inMonth); const monthChecks = checks.filter(inMonth);
  const cost = shelf.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  return res.json({ success: true, month, summary: { routineCompleted: monthLogs.filter((x) => x.status === 'completed').length, routineSkipped: monthLogs.filter((x) => x.status === 'skipped').length, checkIns: monthChecks.length, shelfItems: shelf.length, finishedProducts: shelf.filter((x) => x.status === 'finished').length, trackedShelfCost: Number(cost.toFixed(2)) }, note: 'A private descriptive report based only on records you saved. It does not claim skin or hair outcomes.' });
});

router.post('/shares/routine', async (req, res) => {
  const routineId = String(req.body?.routineId || '');
  if (!isValidId(routineId)) return res.status(400).json({ message: 'A valid routine id is required.' });
  const routine = await TrackedRoutine.findOne({ _id: routineId, userId: req.user.id });
  if (!routine) return res.status(404).json({ message: 'Routine not found.' });
  const token = crypto.randomBytes(18).toString('hex'); const expiresAt = addDays(new Date(), 30);
  const share = await CareShare.create({ userId: req.user.id, token, type: 'routine', title: routine.name || 'Routine snapshot', payload: { type: routine.type, steps: routine.steps || [], schedule: routine.schedule || null }, revoked: false, expiresAt });
  return res.status(201).json({ success: true, token: share.token, expiresAt });
});
router.post('/shares/comparison', async (req, res) => {
  const productIds = Array.isArray(req.body?.productIds) ? req.body.productIds.map((x) => String(x).trim()).filter(Boolean).slice(0, 4) : [];
  if (productIds.length < 2) return res.status(400).json({ message: 'Choose at least two products.' });
  const token = crypto.randomBytes(18).toString('hex'); const expiresAt = addDays(new Date(), 30);
  const share = await CareShare.create({ userId: req.user.id, token, type: 'comparison', title: 'Product comparison snapshot', payload: { productIds }, revoked: false, expiresAt });
  return res.status(201).json({ success: true, token: share.token, expiresAt });
});

router.get('/photos', async (req, res) => { const photos = await ProgressPhoto.find({ userId: req.user.id }).sort({ capturedAt: -1 }); return res.json({ success: true, items: photos.map((p) => ({ ...plain(p), id: String(p._id || '') })) }); });
router.post('/photos', upload.single('photo'), async (req, res) => {
  try {
    if (String(req.body?.consent) !== 'true') return res.status(400).json({ message: 'Explicit private-photo consent is required.' });
    if (!req.file) return res.status(400).json({ message: 'A photo is required.' });
    const validation = validateUploadedImage(req.file);
    if (!validation.valid) return res.status(400).json({ message: validation.message, code: validation.code });
    const stored = await storePrivateImage({ userId: req.user.id, buffer: req.file.buffer, format: validation.metadata.format });
    if (!stored.retained) return res.status(409).json({ message: 'Private photo retention is disabled. Set SKIN_IMAGE_RETENTION_DAYS to an explicit positive value before uploading progress photos.' });
    const photo = await ProgressPhoto.create({ userId: req.user.id, storageKey: stored.storageKey, capturedAt: req.body?.capturedAt || new Date(), caption: String(req.body?.caption || '').trim().slice(0, 240), consentVersion: 'progress-photo-v1', retentionUntil: stored.retentionUntil, private: true });
    return res.status(201).json({ success: true, photo: { ...plain(photo), id: String(photo._id || '') } });
  } catch (err) { logger.error('POST /care-tools/photos failed', { message: err.message }); return res.status(500).json({ message: 'Failed to save private progress photo' }); }
});
router.get('/photos/:id/image', async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).end();
  const photo = await ProgressPhoto.findOne({ _id: req.params.id, userId: req.user.id }); if (!photo) return res.status(404).end();
  const buffer = await readStoredImage({ userId: req.user.id, storageKey: photo.storageKey }); if (!buffer) return res.status(404).end();
  res.setHeader('Cache-Control', 'private, no-store'); res.type('image'); return res.send(buffer);
});
router.delete('/photos/:id', async (req, res) => { const photo = await ProgressPhoto.findOne({ _id: req.params.id, userId: req.user.id }); if (!photo) return res.status(404).json({ message: 'Photo not found.' }); await deleteStoredImage({ userId: req.user.id, storageKey: photo.storageKey }); await ProgressPhoto.deleteOne({ _id: req.params.id, userId: req.user.id }); return res.json({ success: true }); });

module.exports = router;
