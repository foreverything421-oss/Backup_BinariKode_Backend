import { Navigate } from 'react-router-dom';
import { useAuth } from '@/auth/hooks/useAuth';
import StudentProfileCompletionModal from '@/student/components/StudentProfileCompletionModal';
import LearningPathAnnouncement from '@/student/components/LearningPathAnnouncement';
import CompanyQuestionsAnnouncement from '@/student/components/CompanyQuestionsAnnouncement';

// Loading spinner component
export const LoadingScreen = () => (
  <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 flex items-center justify-center font-ibm-sans transition-colors duration-150">
    <div className="flex flex-col items-center gap-3">
      <div className="spinner w-8 h-8 border-stone-300 dark:border-stone-800 border-t-amber-600 dark:border-t-amber-500"></div>
      <p className="text-stone-500 dark:text-stone-400 font-mono text-xs">Loading platform...</p>
    </div>
  </div>
);

const getRoleHome = (role) => {
  switch (role) {
    case 'super_admin':
    case 'college_admin':
    case 'admin':
      return '/admin';
    case 'hod':
    case 'teacher':
      return '/teacher';
    case 'student':
      return '/student';
    default:
      return '/login';
  }
};

/**
 * Redirects unauthenticated users to /login.
 * Redirects users without the required role to their home page.
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, setUser } = useAuth();

  if (loading) return <LoadingScreen />;

  if (!user) return <Navigate to="/login" replace />;

  if (user.mustChangePassword) {
    return <Navigate to="/set-password" replace />;
  }

  // Intercept students whose academic profile (rollNumber, passingYear, section) is incomplete
  if (
    user.role === 'student' && user.tenantKind !== 'micro_hub' &&
    (!user.rollNumber || !user.passingYear || !user.section)
  ) {
    return (
      <StudentProfileCompletionModal
        user={user}
        onComplete={(updatedUser) => {
          if (setUser && updatedUser) {
            setUser(updatedUser);
          } else {
            window.location.reload();
          }
        }}
      />
    );
  }

  if (allowedRoles) {
    const effectiveRoles = [...allowedRoles];
    if (effectiveRoles.includes('admin')) {
      if (!effectiveRoles.includes('college_admin')) effectiveRoles.push('college_admin');
      if (!effectiveRoles.includes('super_admin')) effectiveRoles.push('super_admin');
    }
    if (effectiveRoles.includes('teacher') && !effectiveRoles.includes('hod')) {
      effectiveRoles.push('hod');
    }

    if (!effectiveRoles.includes(user.role)) {
      return <Navigate to={getRoleHome(user.role)} replace />;
    }
  }

  if (user.role === 'student') return <>{children}<CompanyQuestionsAnnouncement user={user} /><LearningPathAnnouncement user={user} /></>;

  return children;
};

/**
 * Route specifically for setting permanent password on first login.
 * Unauthenticated -> /login
 * User without mustChangePassword -> Role home
 */
export const SetPasswordRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (!user) return <Navigate to="/login" replace />;

  if (!user.mustChangePassword) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children;
};

/**
 * Redirects authenticated users away from auth pages (login/register).
 */
export const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (user) {
    if (user.mustChangePassword) {
      return <Navigate to="/set-password" replace />;
    }
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
