import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/auth/context/AuthContext';
import { ProtectedRoute, PublicRoute } from './ProtectedRoute';

// Auth pages
import LoginPage from '@/auth/pages/LoginPage';
import RegisterPage from '@/auth/pages/RegisterPage';
import VerifyEmailPage from '@/auth/pages/VerifyEmailPage';

// Domain-isolated module routes
import AdminRoutes from '@/admin/routes/adminRoutes';
import TeacherRoutes from '@/teacher/routes/teacherRoutes';
import StudentRoutes from '@/student/routes/studentRoutes';

// Dedicated Full-Screen Student Coding Workspace
import CodingWorkspacePage from '@/student/features/code-workspace/pages/CodingWorkspacePage';

const AppRouter = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#18181b',
              color: '#fafafa',
              border: '1px solid #27272a',
              borderRadius: '10px',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#22c55e', secondary: '#18181b' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#18181b' },
            },
          }}
        />

        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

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
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherRoutes />
              </ProtectedRoute>
            }
          />

          {/* Student Coding Workspace (Full Screen IDE) */}
          <Route
            path="/student/workspace/:id"
            element={
              <ProtectedRoute allowedRoles={['student', 'teacher', 'admin']}>
                <CodingWorkspacePage />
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
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRouter;
