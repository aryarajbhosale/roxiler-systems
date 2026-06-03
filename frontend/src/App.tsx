import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { AdminDashboard } from "@/pages/admin/AdminDashboard";
import { AdminUsers } from "@/pages/admin/AdminUsers";
import { AdminStores } from "@/pages/admin/AdminStores";
import { UserStores } from "@/pages/user/UserStores";
import { OwnerDashboard } from "@/pages/owner/OwnerDashboard";
import { SettingsPage } from "@/pages/SettingsPage";
import { useAuth } from "@/context/AuthContext";

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "ADMIN") return <Navigate to="/admin" replace />;
  if (user.role === "STORE_OWNER") return <Navigate to="/owner" replace />;
  return <Navigate to="/stores" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route
              element={
                <AppLayout
                  title="Admin"
                  nav={[
                    { label: "Dashboard", to: "/admin" },
                    { label: "Users", to: "/admin/users" },
                    { label: "Stores", to: "/admin/stores" },
                    { label: "Settings", to: "/admin/settings" },
                  ]}
                />
              }
            >
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/stores" element={<AdminStores />} />
              <Route path="/admin/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={["USER"]} />}>
            <Route
              element={
                <AppLayout
                  title="Browse Stores"
                  nav={[
                    { label: "Stores", to: "/stores" },
                    { label: "Settings", to: "/stores/settings" },
                  ]}
                />
              }
            >
              <Route path="/stores" element={<UserStores />} />
              <Route path="/stores/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={["STORE_OWNER"]} />}>
            <Route
              element={
                <AppLayout
                  title="Store Owner"
                  nav={[
                    { label: "Dashboard", to: "/owner" },
                    { label: "Settings", to: "/owner/settings" },
                  ]}
                />
              }
            >
              <Route path="/owner" element={<OwnerDashboard />} />
              <Route path="/owner/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
