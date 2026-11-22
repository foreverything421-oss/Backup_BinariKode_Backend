import Sidebar from './Sidebar';
import Navbar from './Navbar';
import NotificationPermissionPrompt from '@/shared/components/NotificationPermissionPrompt';

/**
 * Shared dashboard layout with sidebar + top navbar.
 * All admin/teacher/student pages render inside this.
 */
const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 font-ibm-sans transition-colors duration-150">
      <Sidebar />
      <Navbar />
      <NotificationPermissionPrompt />
      {/* Main content — offset by sidebar width and header height */}
      <main className="ml-[260px] pt-16 min-h-screen">
        <div className="p-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
