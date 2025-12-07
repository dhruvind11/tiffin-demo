import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Login } from "./pages/Login";
import { ProtectedRoute } from "./components/ProtectedRoute";

import { CustomerDashboard } from "./pages/customer/CustomerDashboard";
import { BrowseStores } from "./pages/customer/BrowseStores";
import { StoreDetail } from "./pages/customer/StoreDetail";
import { Subscribe } from "./pages/customer/Subscribe";
import { Subscriptions } from "./pages/customer/Subscriptions";
import { Notifications } from "./pages/customer/Notifications";

import { StoreAdminDashboard } from "./pages/store-admin/StoreAdminDashboard";
import { StoreSubscriptions } from "./pages/store-admin/StoreSubscriptions";
import { PrepSheet } from "./pages/store-admin/PrepSheet";
import { PlansManagement } from "./pages/store-admin/PlansManagement";
import { StoreSettings } from "./pages/store-admin/StoreSettings";

import { SuperAdminDashboard } from "./pages/super-admin/SuperAdminDashboard";
import { StoresManagement } from "./pages/super-admin/StoresManagement";
import { UsersManagement } from "./pages/super-admin/UsersManagement";
import { Configuration } from "./pages/super-admin/Configuration";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/stores"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <BrowseStores />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/stores/:storeId"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <StoreDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/subscribe/:storeId/:planId"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <Subscribe />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/subscriptions"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <Subscriptions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/notifications"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <Notifications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/store-admin"
            element={
              <ProtectedRoute allowedRoles={["STORE_ADMIN"]}>
                <StoreAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/store-admin/subscriptions"
            element={
              <ProtectedRoute allowedRoles={["STORE_ADMIN"]}>
                <StoreSubscriptions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/store-admin/prep-sheet"
            element={
              <ProtectedRoute allowedRoles={["STORE_ADMIN"]}>
                <PrepSheet />
              </ProtectedRoute>
            }
          />
          <Route
            path="/store-admin/plans"
            element={
              <ProtectedRoute allowedRoles={["STORE_ADMIN"]}>
                <PlansManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/store-admin/settings"
            element={
              <ProtectedRoute allowedRoles={["STORE_ADMIN"]}>
                <StoreSettings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/super-admin"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/stores"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                <StoresManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/users"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                <UsersManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/config"
            element={
              <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                <Configuration />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
