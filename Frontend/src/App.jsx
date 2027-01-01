import React from "react";
import { BrowserRouter as Router, Navigate, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import HeroSection from "./components/Herosection.jsx";
import Login from "./pages/Login.jsx";
import RegisterWithOTP from "./pages/RegisterWithOTP.jsx";
import VerifyOTP from "./pages/VerifyOTP.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import SkincarePlan from "./pages/SkincarePlan.jsx";
import About from "./pages/About.jsx";
import DataHandlingNotice from "./pages/DataHandlingNotice.jsx";
import TermsOfService from "./pages/TermsOfService.jsx";
import Products from "./pages/Products.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import IngredientDetail from "./pages/IngredientDetail.jsx";
import IngredientsDashboard from "./pages/IngredientsDashboard.jsx";
import ProductIntelligence from "./pages/ProductIntelligence.jsx";
import PersonalCarePlanner from "./pages/PersonalCarePlanner.jsx";
import Haircare from "./pages/Haircare.jsx";
import HaircarePlan from "./pages/HaircarePlan.jsx";
import SkinDashboard from "./pages/SkinDashboard.jsx";
import SkinTypeAssessment from "./pages/SkinTypeAssessment.jsx";
import ManualSkinAssessment from "./pages/ManualSkinAssessment.jsx";
import HairDashboard from "./pages/HairDashboard.jsx";
import HairTypeAssessment from "./pages/HairTypeAssessment.jsx";
import ManualHairAssessment from "./pages/ManualHairAssessment.jsx";
import RoutineHub from "./pages/RoutineHub.jsx";
import JournalHub from "./pages/JournalHub.jsx";
import DiscoverHub from "./pages/DiscoverHub.jsx";
import LearningHub from "./pages/LearningHub.jsx";
import LearningCourseDetail from "./pages/LearningCourseDetail.jsx";
import AdminConsole from "./pages/AdminConsole.jsx";
import BeautyAssistant from "./pages/BeautyAssistant.jsx";
import AIConsultation from "./components/AIConsultation.jsx";
import Profile from "./pages/Profile.jsx";
import Notifications from "./pages/Notifications.jsx";
import PrivateRoute from "./Routes/PrivateRoute.jsx";
import Footer from "./components/Footer.jsx";
import ScrollManager from "./components/ScrollManager.jsx";
import RouteErrorBoundary from "./components/RouteErrorBoundary.jsx";
import NotFound from "./pages/NotFound.jsx";
import CareTools from "./pages/CareTools.jsx";
import CareSnapshot from "./pages/CareSnapshot.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <Router>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <ScrollManager />
      <Navbar />

      <main id="main-content">
        <RouteErrorBoundary>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HeroSection />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterWithOTP />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<DataHandlingNotice />} />
          <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/terms-of-service" element={<Navigate to="/terms" replace />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:productId" element={<ProductDetail />} />
          <Route path="/share/:token" element={<CareSnapshot />} />
          <Route path="/ingredients" element={<IngredientsDashboard />} />
          <Route path="/ingredients/:ingredientId" element={<IngredientDetail />} />
          <Route path="/discover" element={<DiscoverHub />} />
          <Route path="/learn" element={<LearningHub />} />
          <Route path="/learn/dashboard" element={<PrivateRoute><LearningHub /></PrivateRoute>} />
          <Route path="/learning/courses" element={<LearningHub />} />
          <Route path="/learning/courses/:courseCode" element={<LearningCourseDetail />} />
          <Route
            path="/assistant"
            element={
              <PrivateRoute>
                <BeautyAssistant />
              </PrivateRoute>
            }
          />
          <Route path="/intelligence" element={<ProductIntelligence />} />
          <Route path="/haircare" element={<Haircare />} />
          <Route path="/haircare/overview" element={<Navigate to="/haircare/dashboard" replace />} />
          <Route
            path="/haircare/assessment"
            element={
              <PrivateRoute>
                <HairTypeAssessment />
              </PrivateRoute>
            }
          />
          <Route
            path="/haircare/assessment/manual"
            element={
              <PrivateRoute>
                <ManualHairAssessment />
              </PrivateRoute>
            }
          />
          <Route path="/skin" element={<Navigate to="/skin/dashboard" replace />} />
          <Route
            path="/skin/assessment"
            element={
              <PrivateRoute>
                <SkinTypeAssessment />
              </PrivateRoute>
            }
          />
          <Route
            path="/skin/assessment/manual"
            element={
              <PrivateRoute>
                <ManualSkinAssessment />
              </PrivateRoute>
            }
          />
          <Route
            path="/skin/dashboard"
            element={
              <PrivateRoute>
                <SkinDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/haircare/dashboard"
            element={
              <PrivateRoute>
                <HairDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <PrivateRoute>
                <Onboarding />
              </PrivateRoute>
            }
          />
          <Route
            path="/ai-consultation"
            element={
              <PrivateRoute>
                <AIConsultation />
              </PrivateRoute>
            }
          />
          <Route
            path="/skin/assessment/ai"
            element={
              <PrivateRoute>
                <AIConsultation />
              </PrivateRoute>
            }
          />

          {/* User Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/skincare-plan"
            element={
              <PrivateRoute>
                <SkincarePlan />
              </PrivateRoute>
            }
          />
          <Route
            path="/haircare-plan"
            element={
              <PrivateRoute>
                <HaircarePlan />
              </PrivateRoute>
            }
          />
          <Route
            path="/routines"
            element={
              <PrivateRoute>
                <RoutineHub />
              </PrivateRoute>
            }
          />
          <Route
            path="/shelf"
            element={
              <PrivateRoute>
                <RoutineHub defaultTab="shelf" />
              </PrivateRoute>
            }
          />
          <Route
            path="/planner"
            element={
              <PrivateRoute>
                <PersonalCarePlanner />
              </PrivateRoute>
            }
          />
          <Route
            path="/care-tools"
            element={<PrivateRoute><CareTools /></PrivateRoute>}
          />
          <Route
            path="/journal"
            element={
              <PrivateRoute>
                <JournalHub />
              </PrivateRoute>
            }
          />
          <Route
            path="/progress"
            element={
              <PrivateRoute>
                <JournalHub defaultTab="insights" />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute>
                <AdminConsole />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <PrivateRoute>
                <Notifications />
              </PrivateRoute>
            }
          />

          {/* Genuinely unknown URLs render a friendly 404 page */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </RouteErrorBoundary>
      </main>

      <Footer />
      <ToastContainer position="top-right" autoClose={3000} />
    </Router>
  );
}

export default App;
