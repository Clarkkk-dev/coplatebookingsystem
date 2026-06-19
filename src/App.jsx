import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Pages
import SearchPage from "./pages/SearchPage";
import BookingPage from "./pages/BookingFormPage";
import TrackingPage from "./pages/TrackingPage";
import LoginPage from "./pages/LoginPage";

// Admin Pages
import AdminBookingsPage from "./pages/Dashboard Pages/AdminBookingsPage";
import AdminReportsPage from "./pages/Dashboard Pages/AdminReportsPage";

// Dashboards
import PropertyDashboard from "./pages/Dashboard Pages/PropertyDashboard";
import OfficeDashboard from "./pages/Dashboard Pages/OfficeDashboard";

// Components
import LoadingScreen from "./components/LoadingScreen";
import DataPrivacyPopup from "./components/DataPrivacyPopup";
import ProtectedRoute from "./components/ProtectedRoutes";

function App() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <Toaster
        position="bottom-right"
        toastOptions={{ duration: 4000 }}
      />

      <DataPrivacyPopup />

      <div className="relative z-10">
        <Routes>

          {/* ========================= */}
          {/* PUBLIC ROUTES */}
          {/* ========================= */}
          <Route path="/" element={<SearchPage />} />
          <Route path="/booking/:mvFileNumber" element={<BookingPage />} />
          <Route path="/track/:referenceNumber?" element={<TrackingPage />} />
          <Route path="/loading" element={<LoadingScreen />} />
          <Route path="/admin/login" element={<LoginPage />} />

          {/* ========================= */}
          {/* PROPERTY ADMIN */}
          {/* ========================= */}
          <Route
            path="/admin/property"
            element={
              <ProtectedRoute role="PROPERTY_ADMIN">
                <PropertyDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/property/bookings"
            element={
              <ProtectedRoute role="PROPERTY_ADMIN">
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/property/reports"
            element={
              <ProtectedRoute role="PROPERTY_ADMIN">
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />

          {/* ========================= */}
          {/* OFFICE ADMIN */}
          {/* ========================= */}
          <Route
            path="/admin/office"
            element={
              <ProtectedRoute role="OFFICE_ADMIN">
                <OfficeDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/office/bookings"
            element={
              <ProtectedRoute role="OFFICE_ADMIN">
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/office/reports"
            element={
              <ProtectedRoute role="OFFICE_ADMIN">
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />

        </Routes>
      </div>
    </div>
  );
}

export default App;