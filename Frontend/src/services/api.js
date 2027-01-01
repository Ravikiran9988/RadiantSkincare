import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

export function clearAuthSession({ expired = false } = {}) {
  localStorage.removeItem('token');
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('username');
  window.dispatchEvent(new Event('storage'));
  if (expired) {
    window.dispatchEvent(new CustomEvent('auth:expired'));
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthRoute =
      url.includes('/login') ||
      url.includes('/register') ||
      url.includes('/verify-otp') ||
      url.includes('/resend-otp') ||
      url.includes('/forgot-password') ||
      url.includes('/reset-password') ||
      url.includes('/change-password');

    if (status === 401 && !isAuthRoute && localStorage.getItem('token')) {
      clearAuthSession({ expired: true });
    }
    return Promise.reject(error);
  }
);

// Auth & Account Lifecycle
export const register = (data) => api.post('/register', data);
export const verifyOtp = (data) => api.post('/verify-otp', data);
export const resendOtp = (email) => api.post('/resend-otp', { email });
export const login = (credentials) => api.post('/login', credentials);
export const logout = (token) =>
  api.post('/logout', null, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined);
export const forgotPassword = (email) => api.post('/forgot-password', { email });
export const resetPassword = (data) => api.post('/reset-password', data);
export const getCurrentUser = () => api.get('/user/me');

// Profile, Preferences, Privacy & Onboarding
export const updateProfile = (data) => api.put('/user/update-profile', data);
export const updatePrivacy = (data) => api.put('/user/privacy', data);
export const saveOnboarding = (data) => api.put('/user/onboarding', data);
export const requestEmailChange = (data) => api.post('/user/request-email-change', data);
export const verifyEmailChange = (otp) => api.post('/user/verify-email-change', { otp });
export const changePassword = (data) => api.put('/user/change-password', data);
export const exportMyData = () => api.get('/user/export', { responseType: 'blob' });
export const deleteMyAccount = (currentPassword) =>
  api.delete('/user/account', { data: { currentPassword } });

// Dashboard, Routines & Screening History
export const fetchDashboardData = () => api.get('/dashboard/data');
export const getDashboardActivity = (params) => api.get('/dashboard/activity', { params });
export const getDashboardTodayOverview = () => api.get('/dashboard/today-overview');
export const updateChecklist = (checklist) => api.post('/dashboard/update-checklist', { checklist });
export const addChecklistItem = (item) => api.post('/dashboard/checklist/item', item);
export const addAnalysisHistory = (entry) => api.post('/dashboard/add-history', { entry });
export const exportAnalysisHistory = (format = 'json') =>
  api.get('/dashboard/history/export', { params: { format }, responseType: 'blob' });
export const deleteHistoryItem = (id) => api.delete(`/dashboard/history/${encodeURIComponent(id)}`);
export const clearAnalysisHistory = () => api.delete('/dashboard/history');
export const exportJournalData = (format = 'json') =>
  api.get('/journal-hub/export', { params: { format }, responseType: 'blob' });

// AI Skin Analysis
export const analyzeSkin = (formData) =>
  api.post('/ai/analyze-skin', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  });

export const explainResults = (payload) => api.post('/ai/explain-results', payload);

export const submitSkinAnalysis = (formData) =>
  api.post('/submit', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Weather Proxy
export const fetchWeatherByCoords = (lat, lon) => api.get('/weather', { params: { lat, lon } });
export const fetchWeatherByCity = (city) => api.get('/weather', { params: { city } });

// Skincare Intelligence & Deterministic Recommendations (Task 03A)
export const getRecommendationMetadata = () => api.get('/recommendations/metadata');
export const getPersonalizedRecommendations = (params) => api.get('/recommendations', { params });
export const generateRecommendations = (payload) => api.post('/recommendations/generate', payload);
export const getRecommendationsByConcern = (concern, params) =>
  api.get(`/recommendations/concern/${encodeURIComponent(concern)}`, { params });
export const getRecommendationsBySkinType = (skinType, params) =>
  api.get(`/recommendations/skin-type/${encodeURIComponent(skinType)}`, { params });
export const explainProductRecommendation = (productId, params) =>
  api.get(`/recommendations/explain/${encodeURIComponent(productId)}`, { params });

// Personalized Skincare Plans & Guidance (Task 03B)
export const getSkincarePlan = () => api.get('/skincare-plan');
export const generateSkincarePlan = (payload) => api.post('/skincare-plan/generate', payload);
export const saveSkincarePlan = (payload) => api.put('/skincare-plan', payload);
export const updateSkincarePlanPreferences = (preferences) =>
  api.patch('/skincare-plan/preferences', preferences);
export const addSkincarePlanStep = (step) => api.post('/skincare-plan/steps', step);
export const removeSkincarePlanStep = (stepId) =>
  api.delete(`/skincare-plan/steps/${encodeURIComponent(stepId)}`);
export const getSkincareEducation = () => api.get('/skincare-plan/education');
export const getSkincareRoutineDraft = () => api.get('/skincare-plan/routine-draft');

// Hair Intelligence, Hair Profiles & Recommendations (Task 04A)
export const getHaircareEducation = () => api.get('/haircare/education');
export const getHaircareQuestionnaire = () => api.get('/haircare/questionnaire');
export const getHaircareCatalogStatus = () => api.get('/haircare/catalog-status');
export const previewHairAssessment = (answers) => api.post('/haircare/assessment/preview', { answers });
export const getHairProfile = () => api.get('/haircare/profile');
export const createHairProfile = (payload) => api.post('/haircare/profile', payload);
export const saveHairProfile = (payload) => api.put('/haircare/profile', payload);
export const updateHairPreferences = (prefs) => api.patch('/haircare/preferences', prefs);
export const submitHairAssessment = (answers, saveToProfile = true) =>
  api.post('/haircare/assessment', { answers, saveToProfile });
export const getHairRecommendations = (params) => api.get('/haircare/recommendations', { params });
export const generateHairRecommendations = (payload) =>
  api.post('/haircare/recommendations/generate', payload);
export const explainHairRecommendation = (category) =>
  api.get(`/haircare/recommendations/explain/${encodeURIComponent(category)}`);

// Personalized Haircare Plans & Weekly Care (Task 04B)
export const getHaircarePlan = () => api.get('/haircare-plan');
export const generateHaircarePlan = (payload) => api.post('/haircare-plan/generate', payload);
export const saveHaircarePlan = (payload) => api.put('/haircare-plan', payload);
export const updateHaircarePlanPreferences = (prefs) =>
  api.patch('/haircare-plan/preferences', prefs);
export const addHaircarePlanStep = (payload) => api.post('/haircare-plan/steps', payload);
export const removeHaircarePlanStep = (stepId) =>
  api.delete(`/haircare-plan/steps/${encodeURIComponent(stepId)}`);
export const getHaircarePlanEducation = () => api.get('/haircare-plan/education');
export const getHaircareRoutineDraft = () => api.get('/haircare-plan/routine-draft');

// Product Intelligence: Catalogue, Ingredient Analyzer, Compatibility, Comparison & Saved Items (Task 05)
export const getPIMetadata = () => api.get('/product-intelligence/metadata');
export const searchPIProducts = (params) => api.get('/product-intelligence/products', { params });
export const getPIRecommendations = (params) =>
  api.get('/product-intelligence/recommendations', { params });
export const getPIProductDetail = (productId) =>
  api.get(`/product-intelligence/products/${encodeURIComponent(productId)}`);
export const getPIProductAlternatives = (productId) =>
  api.get(`/product-intelligence/products/${encodeURIComponent(productId)}/alternatives`);
export const getRecentlyViewedProducts = () =>
  api.get('/product-intelligence/recently-viewed');
export const recordRecentlyViewedProduct = (productId) =>
  api.post('/product-intelligence/recently-viewed', { productId });
export const getPIIngredientMetadata = () =>
  api.get('/product-intelligence/ingredients/metadata');
export const getIngredientSuggestions = (q) =>
  api.get('/product-intelligence/ingredients/suggest', { params: { q } });
export const getIngredientPreferences = () =>
  api.get('/product-intelligence/ingredient-preferences');
export const saveIngredientPreferences = (payload) =>
  api.put('/product-intelligence/ingredient-preferences', payload);
export const listPIIngredients = (params) =>
  api.get('/product-intelligence/ingredients', { params });
export const getPIIngredientDetail = (ingredientId, params) =>
  api.get(`/product-intelligence/ingredients/${encodeURIComponent(ingredientId)}`, { params });
export const comparePIIngredients = (ingredientIds) =>
  api.post('/product-intelligence/ingredients/compare', { ingredientIds });
export const getSavedIngredients = () => api.get('/product-intelligence/saved-ingredients');
export const saveIngredient = (ingredientId, note = '') =>
  api.post('/product-intelligence/saved-ingredients', { ingredientId, note });
export const removeSavedIngredient = (ingredientId) =>
  api.delete(`/product-intelligence/saved-ingredients/${encodeURIComponent(ingredientId)}`);
export const getRecentlyViewedIngredients = () =>
  api.get('/product-intelligence/recently-viewed-ingredients');
export const recordRecentlyViewedIngredient = (ingredientId) =>
  api.post('/product-intelligence/recently-viewed-ingredients', { ingredientId });
export const getSavedIngredientComparisons = () =>
  api.get('/product-intelligence/saved-ingredient-comparisons');
export const saveIngredientComparison = (payload) =>
  api.post('/product-intelligence/saved-ingredient-comparisons', payload);
export const deleteSavedIngredientComparison = (id) =>
  api.delete(`/product-intelligence/saved-ingredient-comparisons/${encodeURIComponent(id)}`);
export const analyzePIIngredients = (payload) =>
  api.post('/product-intelligence/ingredients/analyze', payload);
export const getPICompatibilityRules = () =>
  api.get('/product-intelligence/compatibility-rules');
export const checkPICompatibility = (payload) =>
  api.post('/product-intelligence/ingredients/compatibility', payload);
export const comparePIProducts = (productIds) =>
  api.post('/product-intelligence/compare', { productIds });
export const getSavedProducts = () => api.get('/product-intelligence/saved-products');
export const saveProduct = (productId, note = '') =>
  api.post('/product-intelligence/saved-products', { productId, note });
export const removeSavedProduct = (productId) =>
  api.delete(`/product-intelligence/saved-products/${encodeURIComponent(productId)}`);
export const getSavedAnalyses = () => api.get('/product-intelligence/saved-analyses');
export const saveIngredientAnalysis = (payload) =>
  api.post('/product-intelligence/saved-analyses', payload);
export const deleteSavedAnalysis = (id) =>
  api.delete(`/product-intelligence/saved-analyses/${encodeURIComponent(id)}`);
export const getSavedComparisons = () => api.get('/product-intelligence/saved-comparisons');
export const saveProductComparison = (payload) =>
  api.post('/product-intelligence/saved-comparisons', payload);
export const deleteSavedComparison = (id) =>
  api.delete(`/product-intelligence/saved-comparisons/${encodeURIComponent(id)}`);

// Routine & Product Management Hub (Task 06)
export const getSkincareRoutineHubDraft = (timeFilter = 'all') =>
  api.get('/routine-hub/drafts/skincare', { params: { timeFilter } });
export const getHaircareRoutineHubDraft = (groupFilter = 'all') =>
  api.get('/routine-hub/drafts/haircare', { params: { groupFilter } });
export const listTrackedRoutines = (status) =>
  api.get('/routine-hub/routines', { params: status ? { status } : undefined });
export const getTrackedRoutine = (id) =>
  api.get(`/routine-hub/routines/${encodeURIComponent(id)}`);
export const createTrackedRoutine = (payload) =>
  api.post('/routine-hub/routines', payload);
export const updateTrackedRoutine = (id, payload) =>
  api.put(`/routine-hub/routines/${encodeURIComponent(id)}`, payload);
export const updateTrackedRoutineStatus = (id, status) =>
  api.patch(`/routine-hub/routines/${encodeURIComponent(id)}/status`, { status });
export const duplicateTrackedRoutine = (id) =>
  api.post(`/routine-hub/routines/${encodeURIComponent(id)}/duplicate`);
export const deleteTrackedRoutine = (id) =>
  api.delete(`/routine-hub/routines/${encodeURIComponent(id)}`);
export const getRoutineToday = (params) => api.get('/routine-hub/today', { params });
export const getRoutineAudit = () => api.get('/routine-hub/audit');
export const getCompleteRoutineIntelligence = () => api.get('/routine-hub/intelligence/complete');
export const getRoutineCalendar = (params) => api.get('/routine-hub/calendar', { params });
export const logRoutineStep = (payload) => api.post('/routine-hub/logs', payload);
export const undoRoutineStepLog = (params) => api.delete('/routine-hub/logs', { params });
export const getRoutineHistory = () => api.get('/routine-hub/history');
export const getRoutineTemplates = (domain) =>
  api.get('/routine-templates', { params: domain ? { domain } : undefined });

// Learning Hub API helpers (Prompt 8 + Learning Hub Expansion)
export const getLearningOverview = () => api.get('/learning/overview');
export const getLearningAcademies = () => api.get('/learning/academies');
export const getLearningPaths = () => api.get('/learning/paths');
export const getLearningCourses = (arg) => {
  const params =
    typeof arg === 'string'
      ? arg
        ? { academy: arg }
        : undefined
      : arg && typeof arg === 'object'
        ? arg
        : undefined;
  return api.get('/learning/courses', { params });
};
export const getLearningCourseDetail = (courseCode) =>
  api.get(`/learning/courses/${encodeURIComponent(courseCode)}`);
export const getLearningQuizzes = (params) => api.get('/learning/quizzes', { params });
export const getLearningQuizById = (quizId, params) =>
  api.get(`/learning/quizzes/${encodeURIComponent(quizId)}`, { params });
export const searchLearningHub = (params) => api.get('/learning/search', { params });
export const getLearningFlashcardDecks = (params) => api.get('/learning/flashcards', { params });
export const getLearningFlashcardsProgress = () => api.get('/learning/flashcards/progress');
export const getLearningFlashcardDeck = (deckCode) =>
  api.get(`/learning/flashcards/decks/${encodeURIComponent(deckCode)}`);
export const getLearningFlashcardDeckForStudy = (deckCode) =>
  api.get(`/learning/flashcards/decks/${encodeURIComponent(deckCode)}/study`);
export const reviewLearningFlashcard = (flashcardId, status) =>
  api.post(`/learning/flashcards/${encodeURIComponent(flashcardId)}/review`, { status });
export const getLearningRevision = () => api.get('/learning/revision');
export const logLearningRevisionSession = (payload) =>
  api.post('/learning/revision/session', payload);
export const getLearningPreferences = () => api.get('/learning/preferences');
export const saveLearningPreferences = (payload) => api.put('/learning/preferences', payload);
export const getLearningRecommendations = () => api.get('/learning/recommendations');
export const getLearningBadgesCatalog = () => api.get('/learning/badges');
export const getMyLearningBadges = () => api.get('/learning/badges/mine');
export const markLearningBadgesSeen = (badgeCodes = null) =>
  api.post('/learning/badges/mark-seen', badgeCodes ? { badgeCodes } : {});
export const getLearningRecentlyViewed = (limit = 8) =>
  api.get('/learning/recently-viewed', { params: { limit } });
export const getLearningProgress = () => api.get('/learning/progress');
export const recordCourseVisit = (courseCode, lessonId = null) =>
  api.post(`/learning/courses/${encodeURIComponent(courseCode)}/visit`, { lessonId });
export const completeLearningLesson = (lessonId) =>
  api.post(`/learning/lessons/${encodeURIComponent(lessonId)}/complete`);
export const submitLearningQuiz = (quizId, answers) =>
  api.post(`/learning/quizzes/${encodeURIComponent(quizId)}/attempt`, { answers });
export const listLearningBookmarks = () => api.get('/learning/bookmarks');
export const addLearningBookmark = (payload) => api.post('/learning/bookmarks', payload);
export const removeLearningBookmark = (bookmarkId) =>
  api.delete(`/learning/bookmarks/${encodeURIComponent(bookmarkId)}`);
export const listLearningNotes = (params) => api.get('/learning/notes', { params });
export const saveLearningLessonNote = (lessonId, content) =>
  api.put(`/learning/lessons/${encodeURIComponent(lessonId)}/note`, { content });
export const deleteLearningNote = (noteId) =>
  api.delete(`/learning/notes/${encodeURIComponent(noteId)}`);
export const listShelfProducts = (status) =>
  api.get('/routine-hub/shelf', { params: status ? { status } : undefined });
export const getShelfExpiryOverview = () => api.get('/routine-hub/shelf/expiry-overview');
export const addShelfProduct = (payload) => api.post('/routine-hub/shelf', payload);
export const updateShelfProduct = (id, payload) =>
  api.put(`/routine-hub/shelf/${encodeURIComponent(id)}`, payload);
export const deleteShelfProduct = (id) =>
  api.delete(`/routine-hub/shelf/${encodeURIComponent(id)}`);
export const logShelfUsage = (id, payload) =>
  api.post(`/routine-hub/shelf/${encodeURIComponent(id)}/usage`, payload);
export const getCareToolTips = (params) => api.get('/care-tools/tips', { params });
export const getCareEducationGuides = () => api.get('/care-tools/education');
export const calculateSunscreenAmount = (payload) => api.post('/care-tools/sunscreen-calculator', payload);
export const getCareToolPreferences = () => api.get('/care-tools/preferences');
export const saveCareToolPreferences = (payload) => api.put('/care-tools/preferences', payload);
export const triggerUvReminder = (uvIndex) => api.post('/care-tools/uv-reminder', { uvIndex });
export const getActiveStrengthPlanner = () => api.get('/care-tools/active-planner');
export const saveActiveStrengthPlanner = (payload) => api.post('/care-tools/active-planner', payload);
export const getHairProgressInsights = (days = 90) => api.get('/care-tools/hair-insights', { params: { days } });
export const getMonthlyCareReport = (month) => api.get('/care-tools/monthly-report', { params: month ? { month } : undefined });
export const createRoutineSnapshot = (routineId) => api.post('/care-tools/shares/routine', { routineId });
export const createComparisonSnapshot = (productIds) => api.post('/care-tools/shares/comparison', { productIds });
export const getPublicCareSnapshot = (token) => api.get(`/care-tools/shares/${encodeURIComponent(token)}`);
export const listProgressPhotos = () => api.get('/care-tools/photos');
export const uploadProgressPhoto = (formData) => api.post('/care-tools/photos', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const fetchProgressPhotoImage = (id) => api.get(`/care-tools/photos/${encodeURIComponent(id)}/image`, { responseType: 'blob' });
export const deleteProgressPhoto = (id) => api.delete(`/care-tools/photos/${encodeURIComponent(id)}`);
export const listPatchTests = () => api.get('/routine-hub/patch-tests');
export const createPatchTest = (payload) => api.post('/routine-hub/patch-tests', payload);
export const updatePatchTest = (id, payload) =>
  api.put(`/routine-hub/patch-tests/${encodeURIComponent(id)}`, payload);
export const deletePatchTest = (id) =>
  api.delete(`/routine-hub/patch-tests/${encodeURIComponent(id)}`);
export const getReminderPreferences = () => api.get('/routine-hub/reminders/preferences');
export const saveReminderPreferences = (payload) =>
  api.put('/routine-hub/reminders/preferences', payload);
export const syncRemindersNow = () => api.post('/routine-hub/notifications/sync');
export const listNotifications = (status) =>
  api.get('/routine-hub/notifications', { params: status ? { status } : undefined });
export const updateNotificationStatus = (id, status, snoozeMinutes) =>
  api.patch(`/routine-hub/notifications/${encodeURIComponent(id)}`, { status, snoozeMinutes });

// Beauty Journal, Daily Check-ins, Goals, Product Experiences & Progress Insights (Task 07A)
export const listJournalEntries = (params) => api.get('/journal-hub/entries', { params });
export const createJournalEntry = (payload) => api.post('/journal-hub/entries', payload);
export const updateJournalEntry = (id, payload) =>
  api.put(`/journal-hub/entries/${encodeURIComponent(id)}`, payload);
export const deleteJournalEntry = (id) =>
  api.delete(`/journal-hub/entries/${encodeURIComponent(id)}`);
export const listDailyCheckIns = (params) => api.get('/journal-hub/check-ins', { params });
export const saveDailyCheckIn = (payload) => api.post('/journal-hub/check-ins', payload);
export const deleteDailyCheckIn = (id) =>
  api.delete(`/journal-hub/check-ins/${encodeURIComponent(id)}`);
export const listPersonalGoals = () => api.get('/journal-hub/goals');
export const createPersonalGoal = (payload) => api.post('/journal-hub/goals', payload);
export const updatePersonalGoal = (id, payload) =>
  api.put(`/journal-hub/goals/${encodeURIComponent(id)}`, payload);
export const deletePersonalGoal = (id) =>
  api.delete(`/journal-hub/goals/${encodeURIComponent(id)}`);
export const listProductExperiences = () => api.get('/journal-hub/product-experiences');
export const createProductExperience = (payload) =>
  api.post('/journal-hub/product-experiences', payload);
export const deleteProductExperience = (id) =>
  api.delete(`/journal-hub/product-experiences/${encodeURIComponent(id)}`);
export const getProgressInsights = (days = 30) =>
  api.get('/journal-hub/insights', { params: { days } });

// Daily Tips, Personalized Feed, Challenges, Saved Content & Achievements (Task 07B)
export const getEngagementContent = (params) => api.get('/engagement/content', { params });
export const getEngagementContentDetail = (contentId) =>
  api.get(`/engagement/content/${encodeURIComponent(contentId)}`);
export const getDiscoverCollections = () =>
  api.get('/engagement/collections');
export const getIngredientSpotlights = (params) =>
  api.get('/engagement/ingredient-spotlights', { params });
export const getDailyTip = () => api.get('/engagement/daily-tip');
export const getPersonalizedFeed = (params) => api.get('/engagement/feed', { params });
export const getEngagementPreferences = () => api.get('/engagement/preferences');
export const saveEngagementPreferences = (payload) => api.put('/engagement/preferences', payload);
export const recordEngagementInteraction = (contentId, action) =>
  api.post('/engagement/interactions', { contentId, action });
export const getSavedContent = (domain) =>
  api.get('/engagement/saved', { params: domain ? { domain } : undefined });
export const saveEngagementItem = (payload) => api.post('/engagement/saved', payload);
export const removeSavedEngagementItem = (itemType, itemId) =>
  api.delete(`/engagement/saved/${encodeURIComponent(itemType)}/${encodeURIComponent(itemId)}`);
export const listChallenges = () => api.get('/engagement/challenges');
export const joinChallenge = (challengeId) =>
  api.post(`/engagement/challenges/${encodeURIComponent(challengeId)}/join`);
export const logChallengeActivity = (challengeId, payload) =>
  api.post(`/engagement/challenges/${encodeURIComponent(challengeId)}/activity`, payload);
export const updateChallengeStatus = (challengeId, status) =>
  api.patch(`/engagement/challenges/${encodeURIComponent(challengeId)}/status`, { status });
export const getAchievements = () => api.get('/engagement/achievements');

// Admin Workspace & Governance (Two-role model: user | admin)
export const getMyAdminPermissions = () => api.get('/admin/me/permissions');
export const getAdminDashboard = () => api.get('/admin/dashboard');
export const getAdminGovernanceDashboard = () => api.get('/admin/governance/dashboard');
export const listAdminUsers = (params) => api.get('/admin/users', { params });
export const getAdminUserSummary = (id) => api.get(`/admin/users/${encodeURIComponent(id)}`);
export const suspendOrdinaryUser = (id, reason) =>
  api.patch(`/admin/users/${encodeURIComponent(id)}/suspend`, { reason });
export const reactivateOrdinaryUser = (id, reason) =>
  api.patch(`/admin/users/${encodeURIComponent(id)}/reactivate`, { reason });
export const listAdmins = (q) =>
  api.get('/admin/admins', { params: q ? { q } : undefined });
export const provisionAdminAccount = (payload) => api.post('/admin/admins', payload);
export const updateAdminPermissions = (id, permissions) =>
  api.patch(`/admin/admins/${encodeURIComponent(id)}/permissions`, { permissions });
export const suspendAdminAccount = (id, reason) =>
  api.patch(`/admin/admins/${encodeURIComponent(id)}/suspend`, { reason });
export const reactivateAdminAccount = (id) =>
  api.patch(`/admin/admins/${encodeURIComponent(id)}/reactivate`);
export const getRolesAndPermissions = () => api.get('/admin/roles');
export const listAuditLogs = (params) => api.get('/admin/audit', { params });

// Admin CMS, Products, Ingredients, Analytics, Audit Explorer & Platform Settings (Task 08B)
export const listCmsContent = (params) => api.get('/admin/cms/content', { params });
export const createCmsContent = (payload) => api.post('/admin/cms/content', payload);
export const updateCmsContent = (contentId, payload) =>
  api.put(`/admin/cms/content/${encodeURIComponent(contentId)}`, payload);
export const updateCmsContentStatus = (contentId, publicationStatus, reason = '') =>
  api.post(`/admin/cms/content/${encodeURIComponent(contentId)}/status`, { publicationStatus, reason });
export const getCmsVersions = (resourceType, resourceId) =>
  api.get(`/admin/cms/versions/${encodeURIComponent(resourceType)}/${encodeURIComponent(resourceId)}`);
export const restoreCmsVersion = (resourceType, resourceId, versionNumber) =>
  api.post(
    `/admin/cms/versions/${encodeURIComponent(resourceType)}/${encodeURIComponent(resourceId)}/${encodeURIComponent(versionNumber)}/restore`
  );
export const listCmsProducts = (params) => api.get('/admin/cms/products', { params });
export const createCmsProduct = (payload) => api.post('/admin/cms/products', payload);
export const updateCmsProduct = (productId, payload) =>
  api.put(`/admin/cms/products/${encodeURIComponent(productId)}`, payload);
export const archiveCmsProduct = (productId, archived = true, reason = '') =>
  api.post(`/admin/cms/products/${encodeURIComponent(productId)}/archive`, { archived, reason });
export const verifyCmsProduct = (productId, payload) =>
  api.post(`/admin/cms/products/${encodeURIComponent(productId)}/verify`, payload);
export const listCmsIngredients = (params) =>
  api.get('/admin/cms/ingredients', { params });
export const createCmsIngredient = (payload) => api.post('/admin/cms/ingredients', payload);
export const updateCmsIngredient = (id, payload) =>
  api.put(`/admin/cms/ingredients/${encodeURIComponent(id)}`, payload);
export const archiveCmsIngredient = (id, archived = true, reason = '') =>
  api.post(`/admin/cms/ingredients/${encodeURIComponent(id)}/archive`, { archived, reason });
export const listCmsChallenges = () => api.get('/admin/cms/challenges');
export const createCmsChallenge = (payload) => api.post('/admin/cms/challenges', payload);
export const updateCmsChallenge = (challengeId, payload) =>
  api.put(`/admin/cms/challenges/${encodeURIComponent(challengeId)}`, payload);
export const updateCmsChallengeStatus = (challengeId, publicationStatus, reason = '') =>
  api.post(`/admin/cms/challenges/${encodeURIComponent(challengeId)}/status`, {
    publicationStatus,
    reason,
  });
export const listCmsAchievements = () => api.get('/admin/cms/achievements');
export const getPlatformAnalytics = (params) => api.get('/admin/cms/analytics', { params });
export const exportPlatformAnalyticsCsv = () =>
  api.get('/admin/cms/analytics/export', { responseType: 'blob' });
export const queryAuditExplorer = (params) => api.get('/admin/cms/audit', { params });
export const exportAuditCsv = () => api.get('/admin/cms/audit/export', { responseType: 'blob' });
export const getPlatformSettings = () => api.get('/admin/cms/settings');
export const savePlatformSettings = (payload) => api.put('/admin/cms/settings', payload);

// Admin Learning Hub CMS (Neon PostgreSQL + ContentVersion)
export const listCmsLearningCourses = (params) =>
  api.get('/admin/cms/learning/courses', { params });
export const getCmsLearningCourseFull = (courseIdOrCode) =>
  api.get(`/admin/cms/learning/courses/${encodeURIComponent(courseIdOrCode)}`);
export const createCmsLearningCourse = (payload) =>
  api.post('/admin/cms/learning/courses', payload);
export const updateCmsLearningCourse = (courseIdOrCode, payload) =>
  api.put(`/admin/cms/learning/courses/${encodeURIComponent(courseIdOrCode)}`, payload);
export const updateCmsLearningCourseStatus = (courseIdOrCode, status) =>
  api.post(`/admin/cms/learning/courses/${encodeURIComponent(courseIdOrCode)}/status`, { status });
export const saveCmsLearningChapter = (courseIdOrCode, payload) =>
  api.post(`/admin/cms/learning/courses/${encodeURIComponent(courseIdOrCode)}/chapters`, payload);
export const reorderCmsLearningChapters = (courseIdOrCode, chapterIds) =>
  api.put(`/admin/cms/learning/courses/${encodeURIComponent(courseIdOrCode)}/chapters/reorder`, { chapterIds });
export const createCmsLearningLesson = (payload) =>
  api.post('/admin/cms/learning/lessons', payload);
export const updateCmsLearningLesson = (lessonIdOrCode, payload) =>
  api.put(`/admin/cms/learning/lessons/${encodeURIComponent(lessonIdOrCode)}`, payload);
export const saveCmsLearningQuiz = (courseIdOrCode, payload) =>
  api.put(`/admin/cms/learning/courses/${encodeURIComponent(courseIdOrCode)}/quiz`, payload);
export const flagCmsLearningCourseReview = (courseIdOrCode, payload) =>
  api.post(`/admin/cms/learning/courses/${encodeURIComponent(courseIdOrCode)}/review-flag`, payload);
export const listCmsLearningAcademies = () => api.get('/admin/cms/learning/academies');
export const saveCmsLearningAcademy = (payload, slug = null) =>
  slug
    ? api.put(`/admin/cms/learning/academies/${encodeURIComponent(slug)}`, payload)
    : api.post('/admin/cms/learning/academies', payload);
export const listCmsLearningPaths = () => api.get('/admin/cms/learning/paths');
export const saveCmsLearningPath = (payload, pathCode = null) =>
  pathCode
    ? api.put(`/admin/cms/learning/paths/${encodeURIComponent(pathCode)}`, payload)
    : api.post('/admin/cms/learning/paths', payload);
export const listCmsLearningFlashcards = () => api.get('/admin/cms/learning/flashcards');
export const saveCmsLearningFlashcardDeck = (payload, deckCode = null) =>
  deckCode
    ? api.put(`/admin/cms/learning/flashcards/decks/${encodeURIComponent(deckCode)}`, payload)
    : api.post('/admin/cms/learning/flashcards/decks', payload);
export const saveCmsLearningFlashcard = (deckCode, payload, cardCode = null) =>
  cardCode
    ? api.put(
        `/admin/cms/learning/flashcards/decks/${encodeURIComponent(deckCode)}/cards/${encodeURIComponent(cardCode)}`,
        payload
      )
    : api.post(`/admin/cms/learning/flashcards/decks/${encodeURIComponent(deckCode)}/cards`, payload);
export const reorderCmsLearningFlashcards = (deckCode, cardCodes) =>
  api.put(`/admin/cms/learning/flashcards/decks/${encodeURIComponent(deckCode)}/reorder`, { cardCodes });
export const listCmsLearningBadges = () => api.get('/admin/cms/learning/badges');
export const saveCmsLearningBadge = (payload, badgeCode = null) =>
  badgeCode
    ? api.put(`/admin/cms/learning/badges/${encodeURIComponent(badgeCode)}`, payload)
    : api.post('/admin/cms/learning/badges', payload);
export const getCmsLearningAnalytics = () => api.get('/admin/cms/learning/analytics');
export const exportCmsLearningAnalyticsCsv = () =>
  api.get('/admin/cms/learning/analytics/export', { responseType: 'blob' });
export const listCmsCollections = () => api.get('/admin/cms/collections');
export const saveCmsCollection = (payload, collectionId = null) =>
  collectionId
    ? api.put(`/admin/cms/collections/${encodeURIComponent(collectionId)}`, payload)
    : api.post('/admin/cms/collections', payload);
export const archiveCmsCollection = (collectionId) =>
  api.post(`/admin/cms/collections/${encodeURIComponent(collectionId)}/archive`);
export const bulkUpdateCmsContentStatus = (payload) =>
  api.post('/admin/cms/content/bulk-status', payload);
export const getCmsOperationsOverview = () => api.get('/admin/cms/operations/overview');

// AI Beauty Assistant (Task 09 - Authenticated)
export const getAssistantStatus = () => api.get('/assistant/status');
export const listAssistantConversations = () => api.get('/assistant/conversations');
export const createAssistantConversation = (title, assistantId = 'beauty') =>
  api.post('/assistant/conversations', { title, assistantId });
export const getAssistantConversation = (id) =>
  api.get(`/assistant/conversations/${encodeURIComponent(id)}`);
export const renameAssistantConversation = (id, title) =>
  api.patch(`/assistant/conversations/${encodeURIComponent(id)}`, { title });
export const deleteAssistantConversation = (id) =>
  api.delete(`/assistant/conversations/${encodeURIComponent(id)}`);
export const clearAssistantConversation = (id) =>
  api.post(`/assistant/conversations/${encodeURIComponent(id)}/clear`);
export const sendAssistantMessage = (id, message, assistantMode = 'beauty', includePersonalContext = true) =>
  api.post(`/assistant/conversations/${encodeURIComponent(id)}/messages`, {
    message,
    assistantMode,
    includePersonalContext,
  });
export const confirmAssistantAction = (id, messageId) =>
  api.post(`/assistant/conversations/${encodeURIComponent(id)}/actions/confirm`, {
    messageId,
    confirm: true,
  });
export const submitAssistantFeedback = (id, payload) =>
  api.post(`/assistant/conversations/${encodeURIComponent(id)}/feedback`, payload);

export default api;
