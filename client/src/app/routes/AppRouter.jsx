import { Component, Suspense } from 'react';
import { lazyWithReload as lazy } from '../lazyWithReload';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/auth/context/AuthContext';
import { ProtectedRoute, PublicRoute, SetPasswordRoute } from './ProtectedRoute';

// Shows a recovery screen instead of a blank page if a route fails to render or its code cannot be loaded.
class RouteErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen grid place-items-center p-6 text-center text-sm text-stone-600 dark:text-stone-300">
        <div className="space-y-3"><p>Something went wrong while loading this page.</p>
          <button type="button" className="btn-primary btn-sm" onClick={() => window.location.reload()}>Reload</button></div>
      </div>);
  }
}

// Auth pages
const LoginPage = lazy(() => import('@/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/auth/pages/RegisterPage'));
const VerifyEmailPage = lazy(() => import('@/auth/pages/VerifyEmailPage'));
const SetPasswordPage = lazy(() => import('@/auth/pages/SetPasswordPage'));
const ForgotPasswordPage = lazy(() => import('@/auth/pages/ForgotPasswordPage'));

// Legal pages
const PrivacyPolicyPage = lazy(() => import('@/legal/pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('@/legal/pages/TermsOfServicePage'));

// Domain-isolated module routes
const AdminRoutes = lazy(() => import('@/admin/routes/adminRoutes'));
const TeacherRoutes = lazy(() => import('@/teacher/routes/teacherRoutes'));
const StudentRoutes = lazy(() => import('@/student/routes/studentRoutes'));

// Dedicated Full-Screen Student Coding Workspace
const CodingWorkspacePage = lazy(() => import('@/student/features/code-workspace/pages/CodingWorkspacePage'));
// Dedicated Full-Screen Proctored Exam Room
const LearningExamRoom = lazy(() => import('@/student/features/learning/pages/LearningExamRoom'));
const StudentExamWorkspacePage = lazy(() => import('@/student/features/assessments/pages/StudentExamWorkspacePage'));

// Home Page (retro boot + landing page)
import HomePage from '@/home-screen/HomePage';

const AppRouter = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgb(var(--color-surface))',
              color: 'rgb(var(--color-text))',
              border: '1px solid rgb(var(--color-border))',
              borderRadius: '8px',
              fontSize: '13px',
              fontFamily: '"IBM Plex Sans", sans-serif',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#ffffff' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#ffffff' },
            },
          }}
        />

        <RouteErrorBoundary><Suspense fallback={<div className="min-h-screen bg-[rgb(var(--color-bg,0_0_0))]" />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          <Route
            path="/set-password"
            element={
              <SetPasswordRoute>
                <SetPasswordPage />
              </SetPasswordRoute>
            }
          />

          {/* Admin Routes Module (Completely Isolated) */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminRoutes />
              </ProtectedRoute>
            }
          />

          {/* Teacher Routes Module (Completely Isolated) */}
          <Route
            path="/teacher/*"
            element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <TeacherRoutes />
              </ProtectedRoute>
            }
          />

          {/* Student Coding Workspace (Full Screen IDE) */}
          <Route
            path="/student/workspace/:id"
            element={
              <ProtectedRoute allowedRoles={['student', 'teacher', 'hod', 'college_admin', 'admin', 'super_admin']}>
                <CodingWorkspacePage />
              </ProtectedRoute>
            }
          />

          {/* Learning assessments use the same dedicated proctored room */}
          <Route path="/student/learning/assessment/take" element={<ProtectedRoute allowedRoles={['student']}><LearningExamRoom /></ProtectedRoute>} />

          {/* Student Dedicated Proctored Exam Room */}
          <Route
            path="/student/tests/:id/take"
            element={
              <ProtectedRoute allowedRoles={['student', 'teacher', 'admin']}>
                <StudentExamWorkspacePage />
              </ProtectedRoute>
            }
          />

          {/* Student Routes Module */}
          <Route
            path="/student/*"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentRoutes />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        </Suspense></RouteErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRouter;
