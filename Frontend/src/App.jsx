import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import HeroSection from "./components/Herosection.jsx";
import Login from "./pages/Login.jsx";
import RegisterWithOTP from "./pages/RegisterWithOTP.jsx";
import VerifyOTP from "./pages/VerifyOTP.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import GuestEntry from "./pages/GuestEntry.jsx";
import GuestDashboard from "./pages/GuestDashboard.jsx";
import GuestTrialWorkspace from "./pages/GuestTrialWorkspace.jsx";
import GetStarted from "./pages/GetStarted.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import SkincarePlan from "./pages/SkincarePlan.jsx";
import About from "./pages/About.jsx";
import Products from "./pages/Products.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import IngredientDetail from "./pages/IngredientDetail.jsx";
import ProductIntelligence from "./pages/ProductIntelligence.jsx";
import PersonalCarePlanner from "./pages/PersonalCarePlanner.jsx";
import Haircare from "./pages/Haircare.jsx";
import HaircarePlan from "./pages/HaircarePlan.jsx";
import SkinOverview from "./pages/SkinOverview.jsx";
import SkinDashboard from "./pages/SkinDashboard.jsx";
import SkinTypeAssessment from "./pages/SkinTypeAssessment.jsx";
import HairOverview from "./pages/HairOverview.jsx";
import HairDashboard from "./pages/HairDashboard.jsx";
import HairTypeAssessment from "./pages/HairTypeAssessment.jsx";
import RoutineHub from "./pages/RoutineHub.jsx";
import JournalHub from "./pages/JournalHub.jsx";
import DiscoverHub from "./pages/DiscoverHub.jsx";
import LearningHub from "./pages/LearningHub.jsx";
import LearningCourseDetail from "./pages/LearningCourseDetail.jsx";
import AdminConsole from "./pages/AdminConsole.jsx";
import SuperAdminConsole from "./pages/SuperAdminConsole.jsx";
import BeautyAssistant from "./pages/BeautyAssistant.jsx";
import AIConsultation from "./components/AIConsultation.jsx";
import Profile from "./pages/Profile.jsx";
import PrivateRoute from "./Routes/PrivateRoute.jsx";
import Footer from "./components/Footer.jsx";
import ScrollManager from "./components/ScrollManager.jsx";
import RouteErrorBoundary from "./components/RouteErrorBoundary.jsx";
import NotFound from "./pages/NotFound.jsx";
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
          <Route path="/guest" element={<GuestEntry />} />
          <Route path="/guest/dashboard" element={<GuestDashboard />} />
          <Route path="/guest/trial/skin" element={<GuestTrialWorkspace section="skin" />} />
          <Route path="/guest/trial/hair" element={<GuestTrialWorkspace section="hair" />} />
          <Route path="/guest/trial/routines" element={<GuestTrialWorkspace section="routines" />} />
          <Route path="/guest/trial/shelf" element={<GuestTrialWorkspace section="shelf" />} />
          <Route path="/guest/trial/journal" element={<GuestTrialWorkspace section="journal" />} />
          <Route path="/get-started" element={<GetStarted />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:productId" element={<ProductDetail />} />
          <Route path="/ingredients" element={<ProductIntelligence defaultTab="analyzer" />} />
          <Route path="/ingredients/:ingredientId" element={<IngredientDetail />} />
          <Route path="/discover" element={<DiscoverHub />} />
          <Route path="/learn" element={<LearningHub />} />
          <Route path="/learning/courses" element={<LearningHub />} />
          <Route path="/learning/courses/:courseCode" element={<LearningCourseDetail />} />
          <Route path="/assistant" element={<BeautyAssistant />} />
          <Route path="/intelligence" element={<ProductIntelligence />} />
          <Route path="/haircare" element={<Haircare />} />
          <Route path="/haircare/overview" element={<HairOverview />} />
          <Route path="/haircare/assessment" element={<HairTypeAssessment />} />
          <Route path="/skin" element={<SkinOverview />} />
          <Route path="/skin/assessment" element={<SkinTypeAssessment />} />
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
            path="/super-admin"
            element={
              <PrivateRoute>
                <SuperAdminConsole />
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
