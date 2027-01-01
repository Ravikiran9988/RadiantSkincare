import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../components/GlowIcon.jsx';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import {
  changePassword as changePasswordApi,
  clearAuthSession,
  deleteMyAccount,
  deleteHistoryItem,
  clearAnalysisHistory,
  exportAnalysisHistory,
  exportJournalData,
  exportMyData,
  fetchDashboardData,
  getAchievements,
  getCurrentUser,
  getHairProfile,
  getLearningPreferences,
  getLearningProgress,
  getReminderPreferences,
  getSavedIngredients,
  getSavedProducts,
  getSkincarePlan,
  listPersonalGoals,
  listShelfProducts,
  logout as logoutApi,
  requestEmailChange,
  resendOtp,
  saveLearningPreferences,
  saveReminderPreferences,
  updatePrivacy,
  updateProfile as updateProfileApi,
  verifyEmailChange,
  verifyOtp,
} from '../services/api.js';
import { getDisplayName, getInitials } from '../utils/navbarUi.js';
import './Profile.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'user' },
  { id: 'preferences', label: 'Preferences', icon: 'settings' },
  { id: 'security', label: 'Security', icon: 'lock' },
  { id: 'privacy', label: 'Privacy & Data', icon: 'shield' },
];

const FOCUS_OPTIONS = [
  { id: 'skincare', label: 'Skincare' },
  { id: 'haircare', label: 'Haircare' },
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'routines', label: 'Routines' },
];

const SKIN_CONCERN_OPTIONS = [
  { id: 'acne', label: 'Breakouts' },
  { id: 'dryness', label: 'Dryness' },
  { id: 'oiliness', label: 'Oiliness' },
  { id: 'dark_spots', label: 'Dark spots' },
  { id: 'dullness', label: 'Dullness' },
  { id: 'redness', label: 'Redness' },
  { id: 'uneven_tone', label: 'Uneven tone' },
  { id: 'texture', label: 'Uneven texture' },
  { id: 'fine_lines', label: 'Fine lines' },
  { id: 'sensitivity', label: 'Sensitivity' },
];

const HAIR_CONCERN_OPTIONS = [
  { id: 'dryness', label: 'Dryness' },
  { id: 'frizz', label: 'Frizz' },
  { id: 'breakage', label: 'Breakage' },
  { id: 'damage', label: 'Damage' },
  { id: 'tangles', label: 'Tangles' },
  { id: 'oiliness', label: 'Oiliness' },
  { id: 'buildup', label: 'Product buildup' },
  { id: 'scalp_flaking', label: 'Scalp flaking' },
  { id: 'scalp_itchiness', label: 'Scalp discomfort / itchiness' },
  { id: 'shedding_appearance', label: 'Visible shedding' },
];

function buildAnalysisSummary(entry = {}) {
  const date = entry.date ? new Date(entry.date) : null;
  const dateLabel = date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : 'Not recorded';
  const confidence = typeof entry.confidence === 'number' ? `${entry.confidence}%` : 'Not available';
  return [
    'RadiantSkincare — Skin Screening Summary',
    `Date: ${dateLabel}`,
    `Skin type: ${entry.skinType || 'Not recorded'}`,
    `Observed concerns: ${entry.skinIssues || 'Not recorded'}`,
    `Summary: ${entry.result || 'No summary recorded'}`,
    `Model confidence: ${confidence}`,
    `Source: ${entry.source || 'Not recorded'}`,
    '',
    'Educational screening only. This is not a medical diagnosis, and model confidence is not a medical measure.',
  ].join('\n');
}

const LEARNING_INTEREST_OPTIONS = [
  { id: 'skincare', label: 'Skincare' },
  { id: 'haircare', label: 'Haircare' },
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'routines', label: 'Routines' },
  { id: 'products', label: 'Product Knowledge' },
  { id: 'beauty_education', label: 'General Beauty Education' },
];

const REMINDER_CATEGORY_LABELS = {
  morning_skincare: 'Morning skincare',
  evening_skincare: 'Evening skincare',
  hair_wash: 'Hair wash days',
  hair_treatment: 'Hair treatments & masks',
  product_application: 'Product application',
  patch_test: 'Patch-test follow-ups',
  product_expiry: 'Product expiry alerts',
  custom: 'Custom reminders',
};

function computePasswordStrength(pw = '') {
  if (!pw) return { score: 0, label: '' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}

function triggerBlobDownload(blobData, filename, mimeType) {
  const blob = new Blob([blobData], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function getFriendlyLoadError(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  if (!err?.response) {
    const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
    return `Cannot reach the RadiantSkincare backend API (${apiBase}). Make sure the backend server is running, then click Retry.`;
  }
  return 'Failed to load profile information.';
}

function Profile() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') || 'overview';
  const activeTab = TABS.some((t) => t.id === rawTab) ? rawTab : 'overview';

  const setActiveTab = (tabId) => {
    setSearchParams(tabId === 'overview' ? {} : { tab: tabId }, { replace: true });
  };

  // Core account state
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    role: 'user',
    isVerified: false,
    accountStatus: 'active',
    onboarding: { completed: false, skipped: false, completedAt: null },
  });
  const [preferences, setPreferences] = useState({
    displayName: '',
    focusAreas: [],
    routineComplexity: 'balanced',
    fragrancePreference: 'no_preference',
    budgetRange: 'any',
    climatePreference: '',
    selfReportedSkinType: '',
    selfReportedSkinConcerns: [],
    selfReportedHairPattern: '',
    selfReportedHairPorosity: '',
    selfReportedScalpType: '',
    selfReportedHairConcerns: [],
  });
  const [privacy, setPrivacy] = useState({
    aiConsentAcknowledged: false,
    marketingEmails: false,
    productUpdates: false,
  });

  // Secondary real module states
  const [learningPrefs, setLearningPrefs] = useState({
    interests: [],
    knowledgeLevel: 'beginner',
    dailyGoalLessons: 2,
    dailyGoalMinutes: 15,
    studyTimezone: 'UTC',
  });
  const [reminderPrefs, setReminderPrefs] = useState({
    timezone: 'UTC',
    globalPaused: false,
    emailEnabled: false,
    expiryLeadDays: 30,
    categorySettings: Object.keys(REMINDER_CATEGORY_LABELS).reduce(
      (acc, k) => ({ ...acc, [k]: true }),
      {}
    ),
  });
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [historyActionId, setHistoryActionId] = useState('');
  const [clearingAnalysisHistory, setClearingAnalysisHistory] = useState(false);
  const [snapshot, setSnapshot] = useState({
    skinHistoryCount: null,
    skincarePlanSteps: null,
    hairType: null,
    hairPorosity: null,
    hairScalp: null,
    lessonsCompleted: null,
    coursesCompleted: null,
    learningStreak: null,
    learningBadges: null,
    shelfCount: null,
    savedProductsCount: null,
    savedIngredientsCount: null,
    activeGoalsCount: null,
    achievementsEarned: null,
  });

  // Security & verification forms
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [emailChangeForm, setEmailChangeForm] = useState({
    newEmail: '',
    currentPassword: '',
    otp: '',
  });
  const [pendingEmail, setPendingEmail] = useState('');
  const [verifyOtpCode, setVerifyOtpCode] = useState('');
  const [verifyOtpSent, setVerifyOtpSent] = useState(false);

  // Loading & UI state
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingSnapshot, setLoadingSnapshot] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [loadErrorIsOffline, setLoadErrorIsOffline] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingLearning, setSavingLearning] = useState(false);
  const [savingReminders, setSavingReminders] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [verifyingAccountEmail, setVerifyingAccountEmail] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [exportingKey, setExportingKey] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const loadSnapshotAndSecondaryPrefs = useCallback(async () => {
    setLoadingSnapshot(true);
    try {
      const results = await Promise.allSettled([
        fetchDashboardData(),
        getSkincarePlan(),
        getHairProfile(),
        getLearningProgress(),
        getLearningPreferences(),
        getReminderPreferences(),
        listShelfProducts(),
        getSavedProducts(),
        getSavedIngredients(),
        listPersonalGoals(),
        getAchievements(),
      ]);

      const pick = (idx) => (results[idx].status === 'fulfilled' ? results[idx].value?.data : null);

      const dash = pick(0);
      setAnalysisHistory(Array.isArray(dash?.analysisHistory) ? dash.analysisHistory : []);
      const skinPlanData = pick(1);
      const hairData = pick(2);
      const learnProg = pick(3);
      const learnPrefData = pick(4);
      const remPrefData = pick(5);
      const shelfData = pick(6);
      const savedProdData = pick(7);
      const savedIngData = pick(8);
      const goalsData = pick(9);
      const achData = pick(10);

      const hairProf = hairData?.profile || null;
      const skinPlan = skinPlanData?.plan || null;
      const amCount = Array.isArray(skinPlan?.amSteps) ? skinPlan.amSteps.length : 0;
      const pmCount = Array.isArray(skinPlan?.pmSteps) ? skinPlan.pmSteps.length : 0;

      const listLen = (d, keys) => {
        if (!d) return null;
        for (const k of keys) {
          if (Array.isArray(d[k])) return d[k].length;
        }
        return null;
      };

      const goalsList = Array.isArray(goalsData?.items)
        ? goalsData.items
        : Array.isArray(goalsData?.goals)
          ? goalsData.goals
          : null;

      const achList = Array.isArray(achData?.achievements)
        ? achData.achievements
        : Array.isArray(achData?.items)
          ? achData.items
          : null;

      setSnapshot({
        skinHistoryCount: Array.isArray(dash?.analysisHistory) ? dash.analysisHistory.length : null,
        skincarePlanSteps: skinPlan ? amCount + pmCount : 0,
        hairType: hairProf?.hairType?.value && hairProf.hairType.value !== 'Unknown' ? hairProf.hairType.value : null,
        hairPorosity: hairProf?.porosity?.value && hairProf.porosity.value !== 'Unknown' ? hairProf.porosity.value : null,
        hairScalp: hairProf?.scalpType?.value && hairProf.scalpType.value !== 'Unknown' ? hairProf.scalpType.value : null,
        lessonsCompleted: learnProg?.summary?.lessonsCompleted ?? null,
        coursesCompleted: learnProg?.summary?.coursesCompleted ?? null,
        learningStreak: learnProg?.summary?.currentStreakDays ?? null,
        learningBadges: learnProg?.summary?.badgesEarned ?? null,
        shelfCount: listLen(shelfData, ['items', 'products', 'shelf']),
        savedProductsCount: listLen(savedProdData, ['items', 'products']),
        savedIngredientsCount: listLen(savedIngData, ['items', 'ingredients']),
        activeGoalsCount: goalsList ? goalsList.filter((g) => g.status === 'active').length : null,
        achievementsEarned: achList ? achList.filter((a) => a.unlocked || a.earned).length : null,
      });

      if (learnPrefData?.profile) {
        const lp = learnPrefData.profile;
        setLearningPrefs({
          interests: Array.isArray(lp.interests) ? lp.interests : [],
          knowledgeLevel: lp.knowledgeLevel || 'beginner',
          dailyGoalLessons: Number(lp.dailyGoalLessons) || 2,
          dailyGoalMinutes: Number(lp.dailyGoalMinutes) || 15,
          studyTimezone: lp.studyTimezone || 'UTC',
        });
      }

      if (remPrefData?.preferences) {
        const rp = remPrefData.preferences;
        setReminderPrefs((prev) => ({
          timezone: rp.timezone || prev.timezone || 'UTC',
          globalPaused: Boolean(rp.globalPaused),
          emailEnabled: Boolean(rp.emailEnabled),
          expiryLeadDays: Number(rp.expiryLeadDays) || 30,
          categorySettings: {
            ...prev.categorySettings,
            ...(rp.categorySettings && typeof rp.categorySettings === 'object' ? rp.categorySettings : {}),
          },
        }));
      }
    } finally {
      setLoadingSnapshot(false);
    }
  }, []);

  const loadUser = useCallback(async () => {
    setLoadingProfile(true);
    setLoadError('');
    setLoadErrorIsOffline(false);
    try {
      const { data } = await getCurrentUser();
      setProfile({
        username: data.username || '',
        email: data.email || '',
        role: data.role || 'user',
        isVerified: Boolean(data.isVerified),
        accountStatus: data.accountStatus || 'active',
        onboarding: {
          completed: Boolean(data.onboarding?.completed),
          skipped: Boolean(data.onboarding?.skipped),
          completedAt: data.onboarding?.completedAt || null,
        },
      });
      if (data.preferences) {
        setPreferences({
          displayName: data.preferences.displayName || '',
          focusAreas: Array.isArray(data.preferences.focusAreas)
            ? data.preferences.focusAreas
            : [],
          routineComplexity: data.preferences.routineComplexity || 'balanced',
          fragrancePreference: data.preferences.fragrancePreference || 'no_preference',
          budgetRange: data.preferences.budgetRange || 'any',
          climatePreference: data.preferences.climatePreference || '',
          selfReportedSkinType: data.preferences.selfReportedSkinType || '',
          selfReportedSkinConcerns: Array.isArray(data.preferences.selfReportedSkinConcerns) ? data.preferences.selfReportedSkinConcerns : [],
          selfReportedHairPattern: data.preferences.selfReportedHairPattern || '',
          selfReportedHairPorosity: data.preferences.selfReportedHairPorosity || '',
          selfReportedScalpType: data.preferences.selfReportedScalpType || '',
          selfReportedHairConcerns: Array.isArray(data.preferences.selfReportedHairConcerns) ? data.preferences.selfReportedHairConcerns : [],
        });
      }
      if (data.privacy) {
        setPrivacy({
          aiConsentAcknowledged: Boolean(data.privacy.aiConsentAcknowledged),
          marketingEmails: Boolean(data.privacy.marketingEmails),
          productUpdates: Boolean(data.privacy.productUpdates),
        });
      }
      loadSnapshotAndSecondaryPrefs();
    } catch (err) {
      setLoadErrorIsOffline(!err?.response);
      setLoadError(getFriendlyLoadError(err));
    } finally {
      setLoadingProfile(false);
    }
  }, [loadSnapshotAndSecondaryPrefs]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const completionChecks = useMemo(() => {
    const items = [
      { label: 'Display name', done: Boolean(preferences.displayName.trim()) },
      { label: 'Focus areas', done: preferences.focusAreas.length > 0 },
      { label: 'Climate preference', done: Boolean(preferences.climatePreference) },
      { label: 'Setup onboarding', done: Boolean(profile.onboarding?.completed) },
      {
        label: 'Skin profile / plan',
        done: (snapshot.skinHistoryCount || 0) > 0 || (snapshot.skincarePlanSteps || 0) > 0,
      },
      { label: 'Hair profile', done: Boolean(snapshot.hairType) },
    ];
    const completed = items.filter((i) => i.done).length;
    return { items, completed, total: items.length, pct: Math.round((completed / items.length) * 100) };
  }, [preferences, profile.onboarding, snapshot]);

  const displayName = getDisplayName({
    username: profile.username,
    preferences,
  });
  const initials = getInitials(displayName || profile.username);
  const passwordStrength = computePasswordStrength(passwords.newPassword);

  const toggleFocusArea = (id) => {
    setPreferences((prev) => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(id)
        ? prev.focusAreas.filter((item) => item !== id)
        : [...prev.focusAreas, id],
    }));
  };

  const togglePreferenceSelection = (field, id) => {
    setPreferences((prev) => ({
      ...prev,
      [field]: (Array.isArray(prev[field]) ? prev[field] : []).includes(id)
        ? prev[field].filter((item) => item !== id)
        : [...(Array.isArray(prev[field]) ? prev[field] : []), id],
    }));
  };

  const handleCopyAnalysisSummary = async (item) => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser context.');
      }
      await navigator.clipboard.writeText(buildAnalysisSummary(item));
      toast.success('Screening summary copied.');
    } catch (err) {
      toast.error(err.message || 'Could not copy the summary. Use Download instead.');
    }
  };

  const handleDownloadAnalysisSummary = (item) => {
    const id = String(item._id || item.id || 'summary').replace(/[^a-zA-Z0-9-_]/g, '').slice(0, 24);
    triggerBlobDownload(
      buildAnalysisSummary(item),
      `radiantskincare-screening-${id || 'summary'}.txt`,
      'text/plain;charset=utf-8'
    );
  };

  const handleDeleteAnalysisHistoryItem = async (item) => {
    const id = String(item._id || item.id || '');
    if (!id) {
      toast.error('This history item has no valid identifier and cannot be deleted.');
      return;
    }
    if (!window.confirm('Delete this skin screening record? This cannot be undone.')) return;
    setHistoryActionId(id);
    try {
      const { data } = await deleteHistoryItem(id);
      const nextHistory = Array.isArray(data?.analysisHistory)
        ? data.analysisHistory
        : analysisHistory.filter((entry) => String(entry._id || entry.id) !== id);
      setAnalysisHistory(nextHistory);
      setSnapshot((prev) => ({ ...prev, skinHistoryCount: nextHistory.length }));
      toast.success('Screening record deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete this screening record.');
    } finally {
      setHistoryActionId('');
    }
  };

  const handleClearAnalysisHistory = async () => {
    if (analysisHistory.length === 0 || clearingAnalysisHistory) return;
    const confirmed = window.confirm('Delete all saved skin screening history? This cannot be undone.');
    if (!confirmed) return;
    setClearingAnalysisHistory(true);
    try {
      await clearAnalysisHistory();
      setAnalysisHistory([]);
      setSnapshot((prev) => ({ ...prev, skinHistoryCount: 0 }));
      toast.success('All skin screening history has been cleared.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not clear screening history.');
    } finally {
      setClearingAnalysisHistory(false);
    }
  };

  const toggleLearningInterest = (id) => {
    setLearningPrefs((prev) => ({
      ...prev,
      interests: prev.interests.includes(id)
        ? prev.interests.filter((item) => item !== id)
        : [...prev.interests, id],
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const cleanUsername = profile.username.trim();
    if (cleanUsername.length < 2 || cleanUsername.length > 80) {
      toast.error('Username must be between 2 and 80 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      const { data } = await updateProfileApi({
        username: cleanUsername,
        preferences,
      });
      toast.success(data.message || 'Profile updated successfully.');
      localStorage.setItem('username', data.username || cleanUsername);
      window.dispatchEvent(new Event('profileUpdated'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Profile update failed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveLearningPrefs = async (e) => {
    e.preventDefault();
    setSavingLearning(true);
    try {
      await saveLearningPreferences({
        ...learningPrefs,
        dailyGoalLessons: Math.min(20, Math.max(1, Number(learningPrefs.dailyGoalLessons) || 2)),
        dailyGoalMinutes: Math.min(180, Math.max(5, Number(learningPrefs.dailyGoalMinutes) || 15)),
        onboardingCompleted: true,
      });
      toast.success('Learning preferences saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save learning preferences.');
    } finally {
      setSavingLearning(false);
    }
  };

  const handleSaveReminderPrefs = async (e) => {
    e.preventDefault();
    const lead = Number(reminderPrefs.expiryLeadDays);
    if (!Number.isInteger(lead) || lead < 1 || lead > 180) {
      toast.error('Expiry alert lead days must be between 1 and 180.');
      return;
    }
    setSavingReminders(true);
    try {
      await saveReminderPreferences({
        timezone: reminderPrefs.timezone.trim() || 'UTC',
        globalPaused: Boolean(reminderPrefs.globalPaused),
        emailEnabled: Boolean(reminderPrefs.emailEnabled),
        expiryLeadDays: lead,
        categorySettings: reminderPrefs.categorySettings,
      });
      toast.success('Reminder preferences saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save reminder preferences.');
    } finally {
      setSavingReminders(false);
    }
  };

  const handleUseBrowserTimezone = () => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) {
        setReminderPrefs((prev) => ({ ...prev, timezone: tz }));
        setLearningPrefs((prev) => ({ ...prev, studyTimezone: tz }));
        toast.info(`Timezone set to ${tz}. Click Save to persist.`);
      }
    } catch {
      toast.error('Could not detect browser timezone.');
    }
  };

  const handleSavePrivacy = async (e) => {
    e.preventDefault();
    setSavingPrivacy(true);
    try {
      const { data } = await updatePrivacy(privacy);
      toast.success(data.message || 'Privacy settings saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update privacy settings.');
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleSendAccountVerifyOtp = async () => {
    if (!profile.email) return;
    setVerifyingAccountEmail(true);
    try {
      const { data } = await resendOtp(profile.email);
      setVerifyOtpSent(true);
      toast.success(data.message || 'If applicable, a verification code has been sent.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send verification code.');
    } finally {
      setVerifyingAccountEmail(false);
    }
  };

  const handleConfirmAccountVerifyOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(verifyOtpCode)) {
      toast.error('Enter the 6-digit verification code.');
      return;
    }
    setVerifyingAccountEmail(true);
    try {
      const { data } = await verifyOtp({ email: profile.email, otp: verifyOtpCode });
      setProfile((prev) => ({ ...prev, isVerified: true }));
      setVerifyOtpSent(false);
      setVerifyOtpCode('');
      toast.success(data.message || 'Email verified successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not verify code.');
    } finally {
      setVerifyingAccountEmail(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error('Please enter your current and new password.');
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const { data } = await changePasswordApi({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      if (data?.token) {
        localStorage.setItem('token', data.token);
      }
      toast.success(data.message || 'Password changed successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRequestEmailChange = async (e) => {
    e.preventDefault();
    const cleanNew = emailChangeForm.newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanNew) || !emailChangeForm.currentPassword) {
      toast.error('Enter a valid new email address and your current password.');
      return;
    }
    setSavingEmail(true);
    try {
      const { data } = await requestEmailChange({
        newEmail: cleanNew,
        currentPassword: emailChangeForm.currentPassword,
      });
      setPendingEmail(data.pendingEmail || cleanNew);
      setEmailChangeForm((prev) => ({ ...prev, currentPassword: '' }));
      toast.success(data.message || 'Verification code sent to your new email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not request email change.');
    } finally {
      setSavingEmail(false);
    }
  };

  const handleVerifyEmailChange = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(emailChangeForm.otp)) {
      toast.error('Enter the 6-digit verification code sent to your new email.');
      return;
    }
    setSavingEmail(true);
    try {
      const { data } = await verifyEmailChange(emailChangeForm.otp);
      if (data?.token) {
        localStorage.setItem('token', data.token);
      }
      setProfile((prev) => ({ ...prev, email: data.email || pendingEmail, isVerified: true }));
      setPendingEmail('');
      setEmailChangeForm({ newEmail: '', currentPassword: '', otp: '' });
      toast.success(data.message || 'Email address updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not verify new email.');
    } finally {
      setSavingEmail(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    try {
      await logoutApi();
    } catch {
      // Clear local session regardless
    }
    clearAuthSession();
    toast.info('Signed out from all active sessions.');
    navigate('/login', { replace: true });
  };

  const handleExport = async (key, fn, filename, mime) => {
    setExportingKey(key);
    try {
      const response = await fn();
      triggerBlobDownload(response.data, filename, mime);
      toast.success(`Downloaded ${filename}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not prepare export.');
    } finally {
      setExportingKey('');
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error('Enter your current password to confirm account deletion.');
      return;
    }
    setDeletingAccount(true);
    try {
      await deleteMyAccount(deletePassword);
      clearAuthSession();
      toast.success('Your account and associated data have been permanently deleted.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete your account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const formatStat = (value) => (value === null || value === undefined ? '—' : String(value));

  return (
    <div className="dashboard-page profile-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'My Profile' },
          ]}
          eyebrow="Account & Preferences"
          title="My Profile"
          subtitle="Manage your personal snapshot, skincare & haircare preferences, reminders, learning goals, security, and data exports."
          actions={
            <>
              <Link to="/notifications" className="btn btn-secondary btn-sm">
                <Icon name="calendar" size={15} /> Notifications
              </Link>
              <Link to="/dashboard" className="btn btn-secondary btn-sm">
                <Icon name="arrowLeft" size={15} /> Back to Dashboard
              </Link>
            </>
          }
        />

        {loadingProfile ? (
          <div className="card profile-card loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading your profile…
          </div>
        ) : loadError ? (
          <div className="alert alert-error profile-error-card" role="alert">
            <span className="alert-icon" aria-hidden="true">
              <Icon name="alert" size={18} />
            </span>
            <div>
              <strong>{loadErrorIsOffline ? 'Backend server unreachable' : 'Unable to load profile'}</strong>
              <p style={{ margin: '0.25rem 0 0.75rem' }}>{loadError}</p>
              <div className="profile-inline-actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={loadUser}>
                  Retry
                </button>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Sign in again
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Account Summary Banner */}
            <section className="card profile-summary-card" aria-label="Account summary">
              <div className="profile-summary-main">
                <div className="profile-avatar-lg" aria-hidden="true">
                  {initials || 'U'}
                </div>
                <div className="profile-summary-info">
                  <div className="profile-summary-name-row">
                    <h2>{displayName || profile.username}</h2>
                    <span className="badge badge-purple">
                      {profile.role === 'admin' ? 'Admin' : 'Member'}
                    </span>
                    <span className={`badge ${profile.isVerified ? 'badge-success' : 'badge-muted'}`}>
                      {profile.isVerified ? 'Email verified' : 'Email unverified (optional)'}
                    </span>
                  </div>
                  <p className="profile-summary-meta">
                    @{profile.username} · {profile.email}
                  </p>
                  <div className="profile-completion">
                    <div className="profile-completion-label">
                      <span>Profile completeness</span>
                      <strong>
                        {completionChecks.completed}/{completionChecks.total} ({completionChecks.pct}%)
                      </strong>
                    </div>
                    <div
                      className="profile-progress-track"
                      role="progressbar"
                      aria-valuenow={completionChecks.pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Profile completeness"
                    >
                      <div
                        className="profile-progress-fill"
                        style={{ width: `${completionChecks.pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="profile-summary-actions">
                {!profile.onboarding?.completed && (
                  <Link to="/onboarding" className="btn btn-soft btn-sm">
                    Complete setup
                  </Link>
                )}
                {!profile.isVerified && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setActiveTab('security')}
                  >
                    Verify email
                  </button>
                )}
                {profile.role === 'admin' && (
                  <Link to="/admin" className="btn btn-primary btn-sm">
                    <Icon name="shield" size={14} /> Admin Console
                  </Link>
                )}
              </div>
            </section>

            {/* Tab Navigation */}
            <nav className="profile-tabs" role="tablist" aria-label="Profile sections">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  id={`profile-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`profile-panel-${tab.id}`}
                  className={`profile-tab${activeTab === tab.id ? ' active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon name={tab.icon} size={16} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>

            {/* Tab 1: Overview */}
            {activeTab === 'overview' && (
              <div
                id="profile-panel-overview"
                role="tabpanel"
                aria-labelledby="profile-tab-overview"
                className="profile-panel"
              >
                <div className="profile-snapshot-grid">
                  <article className="card profile-card profile-snapshot-card">
                    <div className="card-header">
                      <div>
                        <h3 className="card-title">Skin Care Profile</h3>
                        <p className="card-subtitle">Saved assessments &amp; routine plan</p>
                      </div>
                      <span className="card-icon" aria-hidden="true">
                        <Icon name="scan" size={20} />
                      </span>
                    </div>
                    <dl className="profile-stat-list">
                      <div>
                        <dt>Screening records</dt>
                        <dd>{loadingSnapshot ? '…' : formatStat(snapshot.skinHistoryCount)}</dd>
                      </div>
                      <div>
                        <dt>Skincare plan steps</dt>
                        <dd>{loadingSnapshot ? '…' : formatStat(snapshot.skincarePlanSteps)}</dd>
                      </div>
                    </dl>
                    <div className="profile-inline-actions">
                      <Link to="/skin/dashboard" className="btn btn-soft btn-sm">Skin Dashboard</Link>
                      <Link to="/skin/assessment/manual" className="btn btn-secondary btn-sm">Manual Test</Link>
                    </div>
                  </article>

                  <article className="card profile-card profile-snapshot-card">
                    <div className="card-header">
                      <div>
                        <h3 className="card-title">Hair Care Profile</h3>
                        <p className="card-subtitle">Hair pattern, porosity &amp; scalp</p>
                      </div>
                      <span className="card-icon" aria-hidden="true">
                        <Icon name="leaf" size={20} />
                      </span>
                    </div>
                    <dl className="profile-stat-list">
                      <div>
                        <dt>Hair type</dt>
                        <dd>{loadingSnapshot ? '…' : snapshot.hairType || 'Not set'}</dd>
                      </div>
                      <div>
                        <dt>Porosity / Scalp</dt>
                        <dd>
                          {loadingSnapshot
                            ? '…'
                            : [snapshot.hairPorosity, snapshot.hairScalp].filter(Boolean).join(' · ') || 'Not set'}
                        </dd>
                      </div>
                    </dl>
                    <div className="profile-inline-actions">
                      <Link to="/haircare/dashboard" className="btn btn-soft btn-sm">Hair Dashboard</Link>
                      <Link to="/haircare/assessment/manual" className="btn btn-secondary btn-sm">Hair Test</Link>
                    </div>
                  </article>

                  <article className="card profile-card profile-snapshot-card">
                    <div className="card-header">
                      <div>
                        <h3 className="card-title">Learning Progress</h3>
                        <p className="card-subtitle">Courses, streaks &amp; milestones</p>
                      </div>
                      <span className="card-icon" aria-hidden="true">
                        <Icon name="bulb" size={20} />
                      </span>
                    </div>
                    <dl className="profile-stat-list">
                      <div>
                        <dt>Lessons / Courses</dt>
                        <dd>
                          {loadingSnapshot
                            ? '…'
                            : `${formatStat(snapshot.lessonsCompleted)} / ${formatStat(snapshot.coursesCompleted)}`}
                        </dd>
                      </div>
                      <div>
                        <dt>Streak / Badges</dt>
                        <dd>
                          {loadingSnapshot
                            ? '…'
                            : `${formatStat(snapshot.learningStreak)}d · ${formatStat(snapshot.learningBadges)} badges`}
                        </dd>
                      </div>
                    </dl>
                    <div className="profile-inline-actions">
                      <Link to="/learn/dashboard" className="btn btn-soft btn-sm">My Learning</Link>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setActiveTab('preferences')}
                      >
                        Edit Goals
                      </button>
                    </div>
                  </article>

                  <article className="card profile-card profile-snapshot-card">
                    <div className="card-header">
                      <div>
                        <h3 className="card-title">Saved Care &amp; Shelf</h3>
                        <p className="card-subtitle">Products, ingredients &amp; goals</p>
                      </div>
                      <span className="card-icon" aria-hidden="true">
                        <Icon name="bottle" size={20} />
                      </span>
                    </div>
                    <dl className="profile-stat-list">
                      <div>
                        <dt>Shelf / Saved products</dt>
                        <dd>
                          {loadingSnapshot
                            ? '…'
                            : `${formatStat(snapshot.shelfCount)} / ${formatStat(snapshot.savedProductsCount)}`}
                        </dd>
                      </div>
                      <div>
                        <dt>Saved ingredients / Goals</dt>
                        <dd>
                          {loadingSnapshot
                            ? '…'
                            : `${formatStat(snapshot.savedIngredientsCount)} / ${formatStat(snapshot.activeGoalsCount)}`}
                        </dd>
                      </div>
                    </dl>
                    <div className="profile-inline-actions">
                      <Link to="/shelf" className="btn btn-soft btn-sm">My Shelf</Link>
                      <Link to="/journal" className="btn btn-secondary btn-sm">Beauty Journal</Link>
                    </div>
                  </article>
                </div>

                <section className="card profile-card profile-history-section" aria-labelledby="screening-history-title">
                  <div className="card-header">
                    <div>
                      <h3 id="screening-history-title" className="card-title">Skin Screening History</h3>
                      <p className="card-subtitle">Copy or download an individual summary, remove a single record, or clear your saved history.</p>
                    </div>
                    {analysisHistory.length > 0 && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={handleClearAnalysisHistory} disabled={clearingAnalysisHistory || Boolean(historyActionId)}>
                        {clearingAnalysisHistory ? 'Clearing…' : 'Clear All'}
                      </button>
                    )}
                  </div>

                  {loadingSnapshot ? (
                    <p className="profile-history-empty" role="status">Loading screening history…</p>
                  ) : analysisHistory.length === 0 ? (
                    <p className="profile-history-empty">No saved skin screening records yet. Your completed screenings will appear here.</p>
                  ) : (
                    <div className="profile-history-list">
                      {analysisHistory.map((item, index) => {
                        const id = String(item._id || item.id || `history-${index}`);
                        const date = item.date ? new Date(item.date) : null;
                        const dateLabel = date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : 'Date not recorded';
                        const canDelete = Boolean(item._id || item.id);
                        return (
                          <article className="profile-history-item" key={id}>
                            <div className="profile-history-item-heading">
                              <div>
                                <strong>{item.skinType || 'Skin screening'}</strong>
                                <small>{dateLabel}</small>
                              </div>
                              {typeof item.confidence === 'number' && (
                                <span className="rh-badge rh-badge--muted">Confidence: {item.confidence}%</span>
                              )}
                            </div>
                            <p><strong>Observed concerns:</strong> {item.skinIssues || 'Not recorded'}</p>
                            <p className="profile-history-result">{item.result || 'No additional summary was saved for this screening.'}</p>
                            <div className="profile-inline-actions">
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleCopyAnalysisSummary(item)}>
                                Copy Summary
                              </button>
                              <button type="button" className="btn btn-soft btn-sm" onClick={() => handleDownloadAnalysisSummary(item)}>
                                Download .TXT
                              </button>
                              <button type="button" className="btn btn-ghost btn-sm" disabled={!canDelete || Boolean(historyActionId) || clearingAnalysisHistory} onClick={() => handleDeleteAnalysisHistoryItem(item)}>
                                {historyActionId === id ? 'Deleting…' : 'Delete'}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                  <p className="form-hint" style={{ marginBottom: 0 }}>Educational, non-diagnostic screening only. Model confidence is not a medical measure.</p>
                </section>

                <section className="card profile-card" aria-labelledby="profile-checklist-title">
                  <div className="card-header">
                    <div>
                      <h3 id="profile-checklist-title" className="card-title">
                        Profile Setup Checklist
                      </h3>
                      <p className="card-subtitle">
                        Built strictly from your saved account details — no placeholder progress.
                      </p>
                    </div>
                  </div>
                  <div className="profile-checklist-grid">
                    {completionChecks.items.map((item) => (
                      <div key={item.label} className={`profile-check-item${item.done ? ' done' : ''}`}>
                        <Icon name={item.done ? 'checkCircle' : 'clock'} size={16} />
                        <span>{item.label}</span>
                        <small>{item.done ? 'Saved' : 'Pending'}</small>
                      </div>
                    ))}
                  </div>
                  <div className="profile-quick-links">
                    <Link to="/routines" className="profile-quick-link">Routine Studio →</Link>
                    <Link to="/planner" className="profile-quick-link">Personal Care Planner →</Link>
                    <Link to="/products" className="profile-quick-link">Products Catalog →</Link>
                    <Link to="/ingredients" className="profile-quick-link">Ingredients Guide →</Link>
                    <Link to="/assistant" className="profile-quick-link">AI Beauty Assistant →</Link>
                    <Link to="/discover" className="profile-quick-link">Discover Hub →</Link>
                  </div>
                </section>
              </div>
            )}

            {/* Tab 2: Preferences */}
            {activeTab === 'preferences' && (
              <div
                id="profile-panel-preferences"
                role="tabpanel"
                aria-labelledby="profile-tab-preferences"
                className="profile-grid"
              >
                <section className="card profile-card" aria-labelledby="profile-info-title">
                  <div className="card-header">
                    <div>
                      <h2 id="profile-info-title" className="card-title">
                        Profile &amp; Beauty Preferences
                      </h2>
                      <p className="card-subtitle">
                        Used to personalize product discovery, routines, and recommendations.
                      </p>
                    </div>
                    <span className="card-icon" aria-hidden="true">
                      <Icon name="user" size={20} />
                    </span>
                  </div>

                  <form className="profile-form" onSubmit={handleSaveProfile}>
                    <div className="profile-form-row">
                      <div className="form-field">
                        <label className="form-label" htmlFor="profile-username">
                          Username
                        </label>
                        <input
                          id="profile-username"
                          type="text"
                          className="form-input"
                          value={profile.username}
                          minLength={2}
                          maxLength={80}
                          onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label className="form-label" htmlFor="pref-display-name">
                          Preferred display name
                        </label>
                        <input
                          id="pref-display-name"
                          type="text"
                          className="form-input"
                          maxLength={80}
                          value={preferences.displayName}
                          onChange={(e) =>
                            setPreferences({ ...preferences, displayName: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="profile-email-display">
                        Current email
                      </label>
                      <input
                        id="profile-email-display"
                        type="email"
                        className="form-input"
                        value={profile.email}
                        disabled
                        readOnly
                      />
                      <p className="form-hint">
                        Use the <button type="button" className="profile-text-btn" onClick={() => setActiveTab('security')}>Security tab</button> to change or verify your email.
                      </p>
                    </div>

                    <div className="form-field" role="group" aria-labelledby="pref-focus-label">
                      <span id="pref-focus-label" className="form-label">
                        Focus areas
                      </span>
                      <div className="filter-chips">
                        {FOCUS_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className="chip"
                            aria-pressed={preferences.focusAreas.includes(opt.id)}
                            onClick={() => toggleFocusArea(opt.id)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <section className="profile-self-reported-section" aria-labelledby="profile-self-reported-title">
                      <div>
                        <h3 id="profile-self-reported-title" className="card-title" style={{ marginBottom: '0.2rem' }}>Skin &amp; Hair Starting Point</h3>
                        <p className="form-hint" style={{ margin: 0 }}>Optional self-reported preferences for personalization. These are saved as your own starting notes and do not replace the separate skin or hair assessments.</p>
                      </div>

                      <div className="profile-form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="pref-self-skin-type">Skin type (self-described)</label>
                          <select id="pref-self-skin-type" className="form-select" value={preferences.selfReportedSkinType || ''} onChange={(e) => setPreferences({ ...preferences, selfReportedSkinType: e.target.value })}>
                            <option value="">Prefer not to say</option>
                            <option value="not_sure">Not sure yet</option>
                            <option value="normal">Normal / balanced</option>
                            <option value="dry">Dry</option>
                            <option value="oily">Oily</option>
                            <option value="combination">Combination</option>
                            <option value="sensitive">Sensitive</option>
                          </select>
                        </div>
                        <div className="form-field">
                          <label className="form-label" htmlFor="pref-self-hair-pattern">Hair pattern</label>
                          <select id="pref-self-hair-pattern" className="form-select" value={preferences.selfReportedHairPattern || ''} onChange={(e) => setPreferences({ ...preferences, selfReportedHairPattern: e.target.value })}>
                            <option value="">Prefer not to say</option>
                            <option value="not_sure">Not sure yet</option>
                            <option value="straight">Straight</option>
                            <option value="wavy">Wavy</option>
                            <option value="curly">Curly</option>
                            <option value="coily">Coily</option>
                          </select>
                        </div>
                      </div>

                      <div className="profile-form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="pref-self-hair-porosity">Hair porosity</label>
                          <select id="pref-self-hair-porosity" className="form-select" value={preferences.selfReportedHairPorosity || ''} onChange={(e) => setPreferences({ ...preferences, selfReportedHairPorosity: e.target.value })}>
                            <option value="">Prefer not to say</option>
                            <option value="not_sure">Not sure yet</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium / normal</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                        <div className="form-field">
                          <label className="form-label" htmlFor="pref-self-scalp-type">Scalp type (self-described)</label>
                          <select id="pref-self-scalp-type" className="form-select" value={preferences.selfReportedScalpType || ''} onChange={(e) => setPreferences({ ...preferences, selfReportedScalpType: e.target.value })}>
                            <option value="">Prefer not to say</option>
                            <option value="not_sure">Not sure yet</option>
                            <option value="normal">Balanced</option>
                            <option value="dry">Dry</option>
                            <option value="oily">Oily</option>
                            <option value="combination">Combination</option>
                            <option value="sensitive">Sensitive</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-field" role="group" aria-labelledby="pref-self-skin-concerns-label">
                        <span id="pref-self-skin-concerns-label" className="form-label">Skin goals / concerns</span>
                        <div className="filter-chips">
                          {SKIN_CONCERN_OPTIONS.map((option) => (
                            <button key={option.id} type="button" className="chip" aria-pressed={(preferences.selfReportedSkinConcerns || []).includes(option.id)} onClick={() => togglePreferenceSelection('selfReportedSkinConcerns', option.id)}>
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="form-field" role="group" aria-labelledby="pref-self-hair-concerns-label">
                        <span id="pref-self-hair-concerns-label" className="form-label">Hair / scalp goals or concerns</span>
                        <div className="filter-chips">
                          {HAIR_CONCERN_OPTIONS.map((option) => (
                            <button key={option.id} type="button" className="chip" aria-pressed={(preferences.selfReportedHairConcerns || []).includes(option.id)} onClick={() => togglePreferenceSelection('selfReportedHairConcerns', option.id)}>
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </section>

                    <div className="profile-form-row">
                      <div className="form-field">
                        <label className="form-label" htmlFor="pref-complexity">
                          Routine complexity
                        </label>
                        <select
                          id="pref-complexity"
                          className="form-select"
                          value={preferences.routineComplexity}
                          onChange={(e) =>
                            setPreferences({ ...preferences, routineComplexity: e.target.value })
                          }
                        >
                          <option value="minimal">Minimal (2–3 steps)</option>
                          <option value="balanced">Balanced (3–5 steps)</option>
                          <option value="detailed">Detailed (5+ steps)</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label" htmlFor="pref-fragrance">
                          Fragrance preference
                        </label>
                        <select
                          id="pref-fragrance"
                          className="form-select"
                          value={preferences.fragrancePreference}
                          onChange={(e) =>
                            setPreferences({ ...preferences, fragrancePreference: e.target.value })
                          }
                        >
                          <option value="no_preference">No preference</option>
                          <option value="fragrance_free">Prefer fragrance-free</option>
                        </select>
                      </div>
                    </div>

                    <div className="profile-form-row">
                      <div className="form-field">
                        <label className="form-label" htmlFor="pref-budget">
                          Product budget preference
                        </label>
                        <select
                          id="pref-budget"
                          className="form-select"
                          value={preferences.budgetRange}
                          onChange={(e) =>
                            setPreferences({ ...preferences, budgetRange: e.target.value })
                          }
                        >
                          <option value="any">Any budget</option>
                          <option value="budget">Budget-friendly</option>
                          <option value="mid_range">Mid-range</option>
                          <option value="premium">Premium</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label className="form-label" htmlFor="pref-climate">
                          Typical climate
                        </label>
                        <select
                          id="pref-climate"
                          className="form-select"
                          value={preferences.climatePreference}
                          onChange={(e) =>
                            setPreferences({ ...preferences, climatePreference: e.target.value })
                          }
                        >
                          <option value="">Not specified</option>
                          <option value="humid">Humid</option>
                          <option value="dry">Dry</option>
                          <option value="sunny">Sunny / High UV</option>
                          <option value="cold">Cold</option>
                          <option value="mild">Mild / Balanced</option>
                        </select>
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                      {savingProfile ? 'Saving…' : 'Save Profile & Preferences'}
                    </button>
                  </form>
                </section>

                <div className="profile-stack">
                  <section className="card profile-card" aria-labelledby="learning-prefs-title">
                    <div className="card-header">
                      <div>
                        <h2 id="learning-prefs-title" className="card-title">
                          Learning Hub Goals
                        </h2>
                        <p className="card-subtitle">
                          Personalizes course recommendations, daily goals, and study streaks.
                        </p>
                      </div>
                      <span className="card-icon" aria-hidden="true">
                        <Icon name="bulb" size={20} />
                      </span>
                    </div>

                    <form className="profile-form" onSubmit={handleSaveLearningPrefs}>
                      <div className="form-field" role="group" aria-labelledby="learning-interests-label">
                        <span id="learning-interests-label" className="form-label">
                          Learning interests
                        </span>
                        <div className="filter-chips">
                          {LEARNING_INTEREST_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              className="chip"
                              aria-pressed={learningPrefs.interests.includes(opt.id)}
                              onClick={() => toggleLearningInterest(opt.id)}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="profile-form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="learn-level">
                            Knowledge level
                          </label>
                          <select
                            id="learn-level"
                            className="form-select"
                            value={learningPrefs.knowledgeLevel}
                            onChange={(e) =>
                              setLearningPrefs({ ...learningPrefs, knowledgeLevel: e.target.value })
                            }
                          >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                          </select>
                        </div>

                        <div className="form-field">
                          <label className="form-label" htmlFor="learn-goal-lessons">
                            Daily lessons goal
                          </label>
                          <input
                            id="learn-goal-lessons"
                            type="number"
                            min={1}
                            max={20}
                            className="form-input"
                            value={learningPrefs.dailyGoalLessons}
                            onChange={(e) =>
                              setLearningPrefs({ ...learningPrefs, dailyGoalLessons: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <div className="profile-form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="learn-goal-minutes">
                            Daily study minutes goal
                          </label>
                          <input
                            id="learn-goal-minutes"
                            type="number"
                            min={5}
                            max={180}
                            className="form-input"
                            value={learningPrefs.dailyGoalMinutes}
                            onChange={(e) =>
                              setLearningPrefs({ ...learningPrefs, dailyGoalMinutes: e.target.value })
                            }
                          />
                        </div>

                        <div className="form-field">
                          <label className="form-label" htmlFor="learn-timezone">
                            Study timezone
                          </label>
                          <input
                            id="learn-timezone"
                            type="text"
                            className="form-input"
                            placeholder="Asia/Kolkata"
                            value={learningPrefs.studyTimezone}
                            onChange={(e) =>
                              setLearningPrefs({ ...learningPrefs, studyTimezone: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <button type="submit" className="btn btn-secondary" disabled={savingLearning}>
                        {savingLearning ? 'Saving…' : 'Save Learning Goals'}
                      </button>
                    </form>
                  </section>

                  <section className="card profile-card" aria-labelledby="reminder-prefs-title">
                    <div className="card-header">
                      <div>
                        <h2 id="reminder-prefs-title" className="card-title">
                          Reminder Preferences
                        </h2>
                        <p className="card-subtitle">
                          Timezone-safe in-app routine, patch-test, and product expiry alerts.
                        </p>
                      </div>
                      <span className="card-icon" aria-hidden="true">
                        <Icon name="calendar" size={20} />
                      </span>
                    </div>

                    <form className="profile-form" onSubmit={handleSaveReminderPrefs}>
                      <div className="profile-form-row">
                        <div className="form-field">
                          <label className="form-label" htmlFor="rem-timezone">
                            IANA timezone
                          </label>
                          <input
                            id="rem-timezone"
                            type="text"
                            className="form-input"
                            placeholder="Asia/Kolkata"
                            value={reminderPrefs.timezone}
                            onChange={(e) =>
                              setReminderPrefs({ ...reminderPrefs, timezone: e.target.value })
                            }
                          />
                        </div>

                        <div className="form-field">
                          <label className="form-label" htmlFor="rem-expiry-lead">
                            Expiry warning (days before)
                          </label>
                          <input
                            id="rem-expiry-lead"
                            type="number"
                            min={1}
                            max={180}
                            className="form-input"
                            value={reminderPrefs.expiryLeadDays}
                            onChange={(e) =>
                              setReminderPrefs({ ...reminderPrefs, expiryLeadDays: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={handleUseBrowserTimezone}
                      >
                        Use my browser timezone
                      </button>

                      <label className="checkbox-field" htmlFor="rem-global-pause">
                        <input
                          id="rem-global-pause"
                          type="checkbox"
                          checked={reminderPrefs.globalPaused}
                          onChange={(e) =>
                            setReminderPrefs({ ...reminderPrefs, globalPaused: e.target.checked })
                          }
                        />
                        <span>Pause all reminders temporarily</span>
                      </label>

                      <div className="profile-category-grid" role="group" aria-label="Reminder categories">
                        {Object.entries(REMINDER_CATEGORY_LABELS).map(([key, label]) => (
                          <label key={key} className="checkbox-field" htmlFor={`rem-cat-${key}`}>
                            <input
                              id={`rem-cat-${key}`}
                              type="checkbox"
                              checked={reminderPrefs.categorySettings[key] !== false}
                              onChange={(e) =>
                                setReminderPrefs((prev) => ({
                                  ...prev,
                                  categorySettings: {
                                    ...prev.categorySettings,
                                    [key]: e.target.checked,
                                  },
                                }))
                              }
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>

                      <div className="profile-inline-actions">
                        <button type="submit" className="btn btn-secondary" disabled={savingReminders}>
                          {savingReminders ? 'Saving…' : 'Save Reminder Settings'}
                        </button>
                        <Link to="/routines?tab=reminders" className="btn btn-ghost btn-sm">
                          Manage schedules →
                        </Link>
                      </div>
                    </form>
                  </section>
                </div>
              </div>
            )}

            {/* Tab 3: Security */}
            {activeTab === 'security' && (
              <div
                id="profile-panel-security"
                role="tabpanel"
                aria-labelledby="profile-tab-security"
                className="profile-grid"
              >
                <section className="card profile-card" aria-labelledby="password-title">
                  <div className="card-header">
                    <div>
                      <h2 id="password-title" className="card-title">
                        Change Password
                      </h2>
                      <p className="card-subtitle">
                        Updating your password automatically signs out other devices.
                      </p>
                    </div>
                    <span className="card-icon" aria-hidden="true">
                      <Icon name="lock" size={20} />
                    </span>
                  </div>

                  <form className="profile-form" onSubmit={handleChangePassword}>
                    <div className="form-field">
                      <label className="form-label" htmlFor="current-password">
                        Current password
                      </label>
                      <div className="password-field">
                        <input
                          id="current-password"
                          type={showCurrentPassword ? 'text' : 'password'}
                          className="form-input"
                          autoComplete="current-password"
                          value={passwords.currentPassword}
                          onChange={(e) =>
                            setPasswords({ ...passwords, currentPassword: e.target.value })
                          }
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowCurrentPassword((prev) => !prev)}
                          aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                          aria-pressed={showCurrentPassword}
                        >
                          {showCurrentPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="new-password">
                        New password
                      </label>
                      <div className="password-field">
                        <input
                          id="new-password"
                          type={showNewPassword ? 'text' : 'password'}
                          className="form-input"
                          autoComplete="new-password"
                          placeholder="At least 6 characters"
                          minLength={6}
                          value={passwords.newPassword}
                          onChange={(e) =>
                            setPasswords({ ...passwords, newPassword: e.target.value })
                          }
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowNewPassword((prev) => !prev)}
                          aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                          aria-pressed={showNewPassword}
                        >
                          {showNewPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      {passwords.newPassword && (
                        <div className="profile-strength" aria-live="polite">
                          <div className="profile-strength-bars" aria-hidden="true">
                            {[1, 2, 3, 4].map((n) => (
                              <span
                                key={n}
                                className={n <= passwordStrength.score ? `filled lvl-${passwordStrength.score}` : ''}
                              />
                            ))}
                          </div>
                          <small>Strength: {passwordStrength.label}</small>
                        </div>
                      )}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="confirm-new-password">
                        Confirm new password
                      </label>
                      <input
                        id="confirm-new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        className="form-input"
                        autoComplete="new-password"
                        minLength={6}
                        value={passwords.confirmPassword}
                        onChange={(e) =>
                          setPasswords({ ...passwords, confirmPassword: e.target.value })
                        }
                        required
                      />
                      {passwords.confirmPassword && passwords.confirmPassword !== passwords.newPassword && (
                        <p className="form-error">Passwords do not match.</p>
                      )}
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                      {savingPassword ? 'Updating…' : 'Update Password'}
                    </button>
                  </form>
                </section>

                <div className="profile-stack">
                  {!profile.isVerified && (
                    <section className="card profile-card" aria-labelledby="verify-email-title">
                      <div className="card-header">
                        <div>
                          <h2 id="verify-email-title" className="card-title">
                            Verify Email (Optional)
                          </h2>
                          <p className="card-subtitle">
                            Your account works fully without verification. Verify anytime for password-recovery confidence.
                          </p>
                        </div>
                      </div>
                      {!verifyOtpSent ? (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={verifyingAccountEmail}
                          onClick={handleSendAccountVerifyOtp}
                        >
                          {verifyingAccountEmail ? 'Sending code…' : `Send code to ${profile.email}`}
                        </button>
                      ) : (
                        <form className="profile-form" onSubmit={handleConfirmAccountVerifyOtp}>
                          <div className="form-field">
                            <label className="form-label" htmlFor="account-verify-otp">
                              6-digit verification code
                            </label>
                            <input
                              id="account-verify-otp"
                              type="text"
                              inputMode="numeric"
                              pattern="\d{6}"
                              maxLength={6}
                              className="form-input"
                              value={verifyOtpCode}
                              onChange={(e) => setVerifyOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              required
                            />
                          </div>
                          <div className="profile-inline-actions">
                            <button type="submit" className="btn btn-primary btn-sm" disabled={verifyingAccountEmail}>
                              {verifyingAccountEmail ? 'Verifying…' : 'Verify Email'}
                            </button>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={handleSendAccountVerifyOtp} disabled={verifyingAccountEmail}>
                              Resend
                            </button>
                          </div>
                        </form>
                      )}
                    </section>
                  )}

                  <section className="card profile-card" aria-labelledby="email-change-title">
                    <div className="card-header">
                      <div>
                        <h2 id="email-change-title" className="card-title">
                          Change Email Address
                        </h2>
                        <p className="card-subtitle">
                          Requires your current password and a 6-digit code sent to the new address.
                        </p>
                      </div>
                    </div>

                    {!pendingEmail ? (
                      <form className="profile-form" onSubmit={handleRequestEmailChange}>
                        <div className="form-field">
                          <label className="form-label" htmlFor="new-email-input">
                            New email address
                          </label>
                          <input
                            id="new-email-input"
                            type="email"
                            className="form-input"
                            placeholder="new@example.com"
                            value={emailChangeForm.newEmail}
                            onChange={(e) =>
                              setEmailChangeForm({ ...emailChangeForm, newEmail: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="form-field">
                          <label className="form-label" htmlFor="email-change-password">
                            Current password
                          </label>
                          <input
                            id="email-change-password"
                            type="password"
                            className="form-input"
                            autoComplete="current-password"
                            value={emailChangeForm.currentPassword}
                            onChange={(e) =>
                              setEmailChangeForm({
                                ...emailChangeForm,
                                currentPassword: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <button type="submit" className="btn btn-secondary" disabled={savingEmail}>
                          {savingEmail ? 'Sending code…' : 'Send Verification Code'}
                        </button>
                      </form>
                    ) : (
                      <form className="profile-form" onSubmit={handleVerifyEmailChange}>
                        <p className="form-hint">
                          Enter the 6-digit code sent to <strong>{pendingEmail}</strong>.
                        </p>
                        <div className="form-field">
                          <label className="form-label" htmlFor="email-change-otp">
                            6-digit code
                          </label>
                          <input
                            id="email-change-otp"
                            type="text"
                            inputMode="numeric"
                            pattern="\d{6}"
                            maxLength={6}
                            className="form-input"
                            value={emailChangeForm.otp}
                            onChange={(e) =>
                              setEmailChangeForm({
                                ...emailChangeForm,
                                otp: e.target.value.replace(/\D/g, '').slice(0, 6),
                              })
                            }
                            required
                          />
                        </div>
                        <div className="profile-inline-actions">
                          <button type="submit" className="btn btn-primary" disabled={savingEmail}>
                            {savingEmail ? 'Verifying…' : 'Confirm Email Change'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setPendingEmail('')}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </section>

                  <section className="card profile-card" aria-labelledby="sessions-title">
                    <div className="card-header">
                      <div>
                        <h2 id="sessions-title" className="card-title">
                          Active Sessions
                        </h2>
                        <p className="card-subtitle">
                          Revoke all signed-in tokens across phones, tablets, and browsers immediately.
                        </p>
                      </div>
                    </div>
                    <button type="button" className="btn btn-secondary" onClick={handleLogoutAllDevices}>
                      Sign out from all devices
                    </button>
                  </section>
                </div>
              </div>
            )}

            {/* Tab 4: Privacy & Data */}
            {activeTab === 'privacy' && (
              <div
                id="profile-panel-privacy"
                role="tabpanel"
                aria-labelledby="profile-tab-privacy"
                className="profile-grid"
              >
                <section className="card profile-card" aria-labelledby="privacy-title">
                  <div className="card-header">
                    <div>
                      <h2 id="privacy-title" className="card-title">
                        Privacy &amp; Communications
                      </h2>
                      <p className="card-subtitle">
                        Control educational disclosures and optional email updates.
                      </p>
                    </div>
                    <span className="card-icon" aria-hidden="true">
                      <Icon name="shield" size={20} />
                    </span>
                  </div>

                  <form className="profile-form" onSubmit={handleSavePrivacy}>
                    <label className="checkbox-field" htmlFor="priv-ai-consent">
                      <input
                        id="priv-ai-consent"
                        type="checkbox"
                        checked={privacy.aiConsentAcknowledged}
                        onChange={(e) =>
                          setPrivacy({ ...privacy, aiConsentAcknowledged: e.target.checked })
                        }
                      />
                      <span>I acknowledge AI insights are non-diagnostic skincare guidance.</span>
                    </label>

                    <label className="checkbox-field" htmlFor="priv-product-updates">
                      <input
                        id="priv-product-updates"
                        type="checkbox"
                        checked={privacy.productUpdates}
                        onChange={(e) =>
                          setPrivacy({ ...privacy, productUpdates: e.target.checked })
                        }
                      />
                      <span>Receive optional Radiant Skincare feature updates.</span>
                    </label>

                    <label className="checkbox-field" htmlFor="priv-marketing">
                      <input
                        id="priv-marketing"
                        type="checkbox"
                        checked={privacy.marketingEmails}
                        onChange={(e) =>
                          setPrivacy({ ...privacy, marketingEmails: e.target.checked })
                        }
                      />
                      <span>Receive optional skincare &amp; haircare educational digests.</span>
                    </label>

                    <div className="profile-inline-actions">
                      <button type="submit" className="btn btn-primary" disabled={savingPrivacy}>
                        {savingPrivacy ? 'Saving…' : 'Save Privacy Settings'}
                      </button>
                      <Link to="/privacy" className="btn btn-ghost btn-sm">Privacy Policy</Link>
                      <Link to="/terms" className="btn btn-ghost btn-sm">Terms of Use</Link>
                    </div>
                  </form>
                </section>

                <div className="profile-stack">
                  <section className="card profile-card" aria-labelledby="exports-title">
                    <div className="card-header">
                      <div>
                        <h2 id="exports-title" className="card-title">
                          Download Your Data
                        </h2>
                        <p className="card-subtitle">
                          Export portable copies of your saved records directly from PostgreSQL.
                        </p>
                      </div>
                    </div>
                    <div className="profile-export-list">
                      <div className="profile-export-row">
                        <div>
                          <strong>Full Account Export</strong>
                          <small>Profile, routines, shelf, goals &amp; assistant history (JSON)</small>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={Boolean(exportingKey)}
                          onClick={() =>
                            handleExport(
                              'account',
                              exportMyData,
                              'radiant-skincare-data-export.json',
                              'application/json'
                            )
                          }
                        >
                          {exportingKey === 'account' ? 'Preparing…' : 'JSON'}
                        </button>
                      </div>
                      <div className="profile-export-row">
                        <div>
                          <strong>Skin Analysis History</strong>
                          <small>Saved screening records &amp; dates</small>
                        </div>
                        <div className="profile-inline-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={Boolean(exportingKey)}
                            onClick={() =>
                              handleExport(
                                'history-csv',
                                () => exportAnalysisHistory('csv'),
                                'radiant-skincare-history.csv',
                                'text/csv'
                              )
                            }
                          >
                            {exportingKey === 'history-csv' ? '…' : 'CSV'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={Boolean(exportingKey)}
                            onClick={() =>
                              handleExport(
                                'history-json',
                                () => exportAnalysisHistory('json'),
                                'radiant-skincare-history.json',
                                'application/json'
                              )
                            }
                          >
                            {exportingKey === 'history-json' ? '…' : 'JSON'}
                          </button>
                        </div>
                      </div>
                      <div className="profile-export-row">
                        <div>
                          <strong>Beauty Journal</strong>
                          <small>Private daily check-ins, entries &amp; experiences</small>
                        </div>
                        <div className="profile-inline-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={Boolean(exportingKey)}
                            onClick={() =>
                              handleExport(
                                'journal-csv',
                                () => exportJournalData('csv'),
                                'radiant-skincare-journal.csv',
                                'text/csv'
                              )
                            }
                          >
                            {exportingKey === 'journal-csv' ? '…' : 'CSV'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={Boolean(exportingKey)}
                            onClick={() =>
                              handleExport(
                                'journal-json',
                                () => exportJournalData('json'),
                                'radiant-skincare-journal.json',
                                'application/json'
                              )
                            }
                          >
                            {exportingKey === 'journal-json' ? '…' : 'JSON'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="card profile-card profile-danger-card" aria-labelledby="danger-zone-title">
                    <div className="card-header">
                      <div>
                        <h2 id="danger-zone-title" className="card-title">
                          Danger Zone
                        </h2>
                        <p className="card-subtitle">
                          Permanently delete your account and all associated personal records.
                        </p>
                      </div>
                    </div>

                    {!showDeleteConfirm ? (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setShowDeleteConfirm(true)}
                      >
                        Delete My Account
                      </button>
                    ) : (
                      <form onSubmit={handleDeleteAccount} className="profile-delete-box">
                        <p>
                          <strong>Permanent action:</strong> Deleting your account removes your
                          profile, screening history, plans, routines, shelf items, journal entries,
                          and assistant conversations. Export your data first if you want a copy.
                        </p>
                        <div className="form-field">
                          <label htmlFor="delete-account-password" className="form-label">
                            Confirm with your current password
                          </label>
                          <input
                            id="delete-account-password"
                            type="password"
                            className="form-input"
                            value={deletePassword}
                            onChange={(e) => setDeletePassword(e.target.value)}
                            placeholder="Enter current password"
                            autoComplete="current-password"
                            required
                          />
                        </div>
                        <div className="profile-inline-actions" style={{ marginTop: '0.75rem' }}>
                          <button
                            type="submit"
                            className="btn btn-danger btn-sm"
                            disabled={deletingAccount}
                          >
                            {deletingAccount ? 'Deleting…' : 'Permanently Delete Account'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setShowDeleteConfirm(false);
                              setDeletePassword('');
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </section>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;
