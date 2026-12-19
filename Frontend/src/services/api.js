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
export const logout = () => api.post('/logout');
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

// Dashboard, Routines & Screening History
export const fetchDashboardData = () => api.get('/dashboard/data');
export const updateChecklist = (checklist) => api.post('/dashboard/update-checklist', { checklist });
export const addChecklistItem = (item) => api.post('/dashboard/checklist/item', item);
export const addAnalysisHistory = (entry) => api.post('/dashboard/add-history', { entry });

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
export const getPIProductDetail = (productId) =>
  api.get(`/product-intelligence/products/${encodeURIComponent(productId)}`);
export const getPIProductAlternatives = (productId) =>
  api.get(`/product-intelligence/products/${encodeURIComponent(productId)}/alternatives`);
export const listPIIngredients = (params) =>
  api.get('/product-intelligence/ingredients', { params });
export const getPIIngredientDetail = (ingredientId) =>
  api.get(`/product-intelligence/ingredients/${encodeURIComponent(ingredientId)}`);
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

// Legacy unused helpers retained only to avoid breaking external imports during WS 1 transition
export const getDoctors = () => api.get('/consultation/doctors');
export const getMyConsultations = () => api.get('/consultation/my');
export const scheduleConsultation = (data) => api.post('/consultation/book', data);
export const getConsultationById = (id) => api.get(`/consultation/${id}`);
export const fetchConsultationMessages = (id) => api.get(`/consultation/${id}/messages`);

export default api;
