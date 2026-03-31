import { BrowserRouter, Routes, Route } from "react-router-dom";

import { queryClient } from "./lib/queryClient";

import { QueryClientProvider } from "@tanstack/react-query";

import { Toaster } from "@/components/ui/toaster";

import { TooltipProvider } from "@/components/ui/tooltip";

import { Card } from "@/components/ui/card";

import { Sidebar } from "@/components/layout/sidebar";

import { Footer } from "@/components/layout/footer";

import { TopBar } from "@/components/layout/TopBar";

import { ThemeConfigurator } from "@/components/theme-configurator";

import { useState } from "react";

import Dashboard from "@/pages/dashboard";

import Profile from "@/pages/profile/profile";

import Settings from "@/pages/settings/settings";

import Tables from "@/pages/tables";

import Users from "@/pages/users/usersList";

import UserDetails from "@/pages/users/userDetails";

import AddUser from "@/pages/users/addUser";

import ArchivedUsers from "@/pages/archive/users/archivedUsersList";

import ArchivedUserDetails from "@/pages/archive/users/archivedUserDetails";

import AdminRequests from "@/pages/requests/organisationRequestsList";

import AdminRequestDetails from "@/pages/requests/organisationRequestDetails";

import Notifications from "@/pages/notifications";

import Subscriptions from "@/pages/subscriptions";

import SignIn from "@/pages/auth/sign-in";

import ForgotPassword from "@/pages/auth/forgot-password";

import ResetPassword from "@/pages/auth/reset-password";

import EmailVerification from "@/pages/auth/email-verification";

import NotFound from "@/pages/not-found";

import Unauthorized from "@/pages/auth/unauthorized";

import RequireAuth from "@/auth/RequireAuth";

import { AuthProvider } from "@/auth/AuthContext";

import { NotificationProvider } from "@/contexts/NotificationContext";

import RoleGuard from "@/auth/RoleGuard";

import { LoadingProvider } from "@/contexts/LoadingContext";

import GlobalLoader from "@/components/ui/loading-spinner";

function Layout({
  children,

  title,

  description,
}: {
  children: React.ReactNode;

  title?: string;

  description?: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [themeConfigOpen, setThemeConfigOpen] = useState(false);

  return (
    <div className="flex h-screen bg-stone-50 grain-texture">
      {/* Mobile overlay */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}

      <div
        className={`



        fixed lg:static inset-y-0 left-0 z-50 lg:z-10



        transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0



        transition-transform duration-300 ease-in-out



      `}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <main className="flex-1 overflow-y-auto relative z-10 flex flex-col">
        {/* TopBar with mobile burger menu */}

        <TopBar onMenuClick={() => setSidebarOpen(true)} />

        <Card className="flex-1 border-border bg-card relative z-20 m-3 lg:m-6 mt-0 shadow-guestclic">
          {title && (
            <div className="pt-6 px-3 lg:px-6 pb-4">
              <h1 className="text-xl font-semibold text-foreground font-display mb-1">
                {title}
              </h1>

              {description && (
                <p className="text-sm text-muted-foreground font-body">
                  {description}
                </p>
              )}

              <div className="border-b border-border mt-4"></div>
            </div>
          )}

          {children}
        </Card>

        <Footer />
      </main>

      {/* Theme Configurator Modal - Outside sidebar for proper z-index */}

      <ThemeConfigurator
        isOpen={themeConfigOpen}
        onClose={() => setThemeConfigOpen(false)}
      />
    </div>
  );
}

function Router() {
  return (
    <LoadingProvider>
      <AuthProvider>
        <GlobalLoader />

        <Routes>
          {/* Protected Routes */}

          <Route element={<RequireAuth />}>
            {/* Super Admin Routes - Full Access */}

            <Route element={<RoleGuard roles={["super_admin"]} />}>
              <Route
                path="/"
                element={
                  <Layout>
                    <Dashboard />
                  </Layout>
                }
              />

              <Route
                path="/tables"
                element={
                  <Layout
                    title="Tables"
                    description="Browse and manage data across different views"
                  >
                    <Tables />
                  </Layout>
                }
              />

              <Route
                path="/subscriptions"
                element={
                  <Layout
                    title="Subscriptions"
                    description="Manage your billing, plans, and subscription settings"
                  >
                    <Subscriptions />
                  </Layout>
                }
              />
            </Route>

            {/* Super Admin Only Routes */}

            <Route element={<RoleGuard roles={["super_admin"]} />}>
              <Route
                path="/organisation-requests"
                element={
                  <Layout
                    title="Organisation Requests"
                    description="Manage and review organisation access requests"
                  >
                    <AdminRequests />
                  </Layout>
                }
              />

              <Route
                path="/organisation-requests/:requestId"
                element={
                  <Layout
                    title="Request Details"
                    description="View and manage organisation request details"
                  >
                    <AdminRequestDetails />
                  </Layout>
                }
              />

              <Route
                path="/users"
                element={
                  <Layout
                    title="Users"
                    description="Manage and view all system users"
                  >
                    <Users />
                  </Layout>
                }
              />

              <Route
                path="/users/:userId"
                element={
                  <Layout
                    title="User Details"
                    description="View and manage user information"
                  >
                    <UserDetails />
                  </Layout>
                }
              />

              <Route
                path="/users/add"
                element={
                  <Layout
                    title="Add User"
                    description="Create a new user account"
                  >
                    <AddUser />
                  </Layout>
                }
              />

              <Route
                path="/archive/users"
                element={
                  <Layout
                    title="Archived Users"
                    description="View and manage archived users"
                  >
                    <ArchivedUsers />
                  </Layout>
                }
              />

              <Route
                path="/archive/users/:userId"
                element={
                  <Layout
                    title="Archived User Details"
                    description="View and manage archived user information"
                  >
                    <ArchivedUserDetails />
                  </Layout>
                }
              />
            </Route>

            {/* Hosting Admin & Super Admin Routes */}

            <Route
              element={<RoleGuard roles={["hosting_admin", "super_admin"]} />}
            >
              <Route
                path="/notifications"
                element={
                  <Layout
                    title="Notifications"
                    description="Stay updated with your latest alerts and messages"
                  >
                    <Notifications />
                  </Layout>
                }
              />
            </Route>

            {/* All Authenticated Users Routes */}

            <Route
              element={
                <RoleGuard
                  roles={[
                    "guest",

                    "hostel_staff",

                    "service_provider",

                    "hosting_admin",

                    "super_admin",
                  ]}
                />
              }
            >
              <Route
                path="/profile"
                element={
                  <Layout
                    title="Profile"
                    description="Manage your account settings and personal information"
                  >
                    <Profile />
                  </Layout>
                }
              />
              <Route
                path="/settings"
                element={
                  <Layout
                    title="Settings"
                    description="Manage your notification preferences and security settings"
                  >
                    <Settings />
                  </Layout>
                }
              />
            </Route>
          </Route>

          {/* Guest Access - Should show "user doesn't exist" error */}

          <Route path="/auth/sign-in" element={<SignIn />} />

          <Route path="/auth/forgot-password" element={<ForgotPassword />} />

          <Route
            path="/auth/reset-password/:token"
            element={<ResetPassword />}
          />

          <Route
            path="/auth/email-verification"
            element={<EmailVerification />}
          />

          {/* 403 Unauthorized Page */}

          <Route
            path="/403"
            element={
              <Unauthorized
                message="You don't have permission to access this resource. Contact your administrator if you believe this is an error."
                showBackButton={true}
              />
            }
          />

          {/* 404 Not Found */}

          <Route path="/*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </LoadingProvider>
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.VITE_BASE_PATH || "/"}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <NotificationProvider>
            <Router />
          </NotificationProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
}

export default App;
