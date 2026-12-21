import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Users, Search, RefreshCw, Terminal,
  UserPlus, Upload, Mail, Clock, CheckCircle2, AlertCircle, X,
  Trash2, Shield, Send, Loader2, Edit2, Save, Trophy
} from 'lucide-react';
import { teacherService } from '@/teacher/services/teacherService';
import { useAuth } from '@/auth/hooks/useAuth';
import BulkImportModal from '@/shared/components/BulkImportModal';
import { TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import StudentRankingsPanel from '@/shared/components/StudentRankingsPanel';
import toast from 'react-hot-toast';

const PAGE_SIZE = 25;

const formatOnlineAgo = (iso) => {
  if (!iso) return 'just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 15) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  return `${Math.floor(diffSec / 60)}m ago`;
};

function CollegeTeacherStudentsPage() {
  const { user } = useAuth();
  const isMicroHub = Boolean(user?.hubManagement);
  const isHod = user?.role === 'hod' || (isMicroHub && user?.role === 'college_admin');

  const [activeTab, setActiveTab] = useState('enrolled'); // 'enrolled' | 'pending'
  const [students, setStudents] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [departmentData, setDepartmentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [invitesLoading, setInvitesLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [onlineFilter, setOnlineFilter] = useState(''); // '' | 'online' | 'offline'
  const isFetchingRef = useRef(false);

  // Modals
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState('');

  // Resend / Revoke loading state
  const [actionLoading, setActionLoading] = useState({});

  // Edit Student Modal state (HOD)
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    rollNumber: '',
    passingYear: '',
    section: '',
    isActive: true,
  });
  const [savingStudent, setSavingStudent] = useState(false);

  const openEditStudentModal = (student) => {
    setEditingStudent(student);
    setEditForm({
      fullName: student.fullName || '',
      rollNumber: student.rollNumber || '',
      passingYear: student.passingYear || '',
      section: student.section || '',
      isActive: student.isActive !== false,
    });
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    if (!editForm.fullName.trim() || editForm.fullName.trim().length < 2) {
      toast.error('Full name must be at least 2 characters.');
      return;
    }

    setSavingStudent(true);
    try {
      const payload = {
        fullName: editForm.fullName.trim(),
        rollNumber: editForm.rollNumber.trim() || null,
        passingYear: editForm.passingYear ? Number(editForm.passingYear) : null,
        section: editForm.section.trim().toUpperCase() || null,
        isActive: editForm.isActive,
      };
      const res = isMicroHub
        ? await teacherService.updateMicroHubStudent(editingStudent._id, payload)
        : await teacherService.updateDepartmentStudent(editingStudent._id, payload);
      const updated = res.data?.data;
      setStudents((prev) =>
        prev.map((s) => (s._id === editingStudent._id ? { ...s, ...payload, ...updated } : s))
      );
      toast.success('Student details updated.');
      setEditingStudent(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update student details.');
    } finally {
      setSavingStudent(false);
    }
  };

  const fetchEnrolledStudents = useCallback(async (page = 1, append = false) => {
    if (append && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const res = await teacherService.getStudents({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        onlineStatus: onlineFilter || undefined,
      });
      const incoming = res.data.data.students || [];
      const nextPagination = res.data.data.pagination || { page, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };

      setStudents((prev) => {
        if (!append) return incoming;
        const seen = new Set(prev.map((s) => s._id));
        return [...prev, ...incoming.filter((s) => !seen.has(s._id))];
      });
      setPagination(nextPagination);
    } catch {
      toast.error('Failed to load student roster.');
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [search, onlineFilter]);

  const fetchInvitations = useCallback(async () => {
    if (!isHod) return;
    setInvitesLoading(true);
    try {
      if (isMicroHub) {
        const [invRes, hubRes] = await Promise.all([
          teacherService.getMicroHubInvitations('student').catch(() => ({ data: { data: { items: [] } } })),
          teacherService.getMicroHubOverview().catch(() => ({ data: { data: {} } })),
        ]);
        setInvitations(invRes.data?.data?.items || []);
        const hub = hubRes.data?.data;
        setDepartmentData(hub?._id ? hub : null);
      } else {
        const [invRes, deptRes] = await Promise.all([
          teacherService.getDepartmentStudentInvitations().catch(() => ({ data: { data: [] } })),
          teacherService.getDepartmentOverview().catch(() => ({ data: { data: {} } })),
        ]);
        setInvitations(invRes.data?.data || []);
        setDepartmentData(deptRes.data?.data?.department || null);
      }
    } catch {
      // Non-fatal
    } finally {
      setInvitesLoading(false);
    }
  }, [isHod, isMicroHub]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEnrolledStudents(1, false);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchEnrolledStudents]);

  // Keep live online/offline status fresh without manual page refresh
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden && activeTab === 'enrolled' && pagination.page === 1) {
        teacherService
          .getStudents({
            page: 1,
            limit: PAGE_SIZE,
            search: search || undefined,
            onlineStatus: onlineFilter || undefined,
          })
          .then((res) => {
            const incoming = res.data?.data?.students;
            if (Array.isArray(incoming)) setStudents(incoming);
          })
          .catch(() => {});
      }
    }, 10000);
    return () => clearInterval(id);
  }, [activeTab, pagination.page, search, onlineFilter]);

  const hasMore = pagination.page < pagination.totalPages;
  const loadMoreRef = useInfiniteScroll({
    hasMore: activeTab === 'enrolled' && hasMore,
    loading,
    loadingMore,
    onLoadMore: () => fetchEnrolledStudents(pagination.page + 1, true),
  });

  useEffect(() => {
    if (!isHod) return undefined;
    let cancelled = false;
    (async () => {
      try {
        if (isMicroHub) {
          const [invRes, hubRes] = await Promise.all([
            teacherService.getMicroHubInvitations('student').catch(() => ({ data: { data: { items: [] } } })),
            teacherService.getMicroHubOverview().catch(() => ({ data: { data: {} } })),
          ]);
          if (cancelled) return;
          setInvitations(invRes.data?.data?.items || []);
          const hub = hubRes.data?.data;
          setDepartmentData(hub?._id ? hub : null);
        } else {
          const [invRes, deptRes] = await Promise.all([
            teacherService.getDepartmentStudentInvitations().catch(() => ({ data: { data: [] } })),
            teacherService.getDepartmentOverview().catch(() => ({ data: { data: {} } })),
          ]);
          if (cancelled) return;
          setInvitations(invRes.data?.data || []);
          setDepartmentData(deptRes.data?.data?.department || null);
        }
      } catch {
        // Non-fatal
      } finally {
        if (!cancelled) setInvitesLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isHod, isMicroHub]);

  const handleSendSingleInvite = async (e) => {
    e.preventDefault();
    const cleanEmail = inviteEmail.toLowerCase().trim();
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setInviteError('Please enter a valid email address.');
      return;
    }

    setIsInviting(true);
    setInviteError('');
    try {
      const res = isMicroHub
        ? await teacherService.inviteMicroHubMember(cleanEmail, 'student')
        : await teacherService.inviteStudent({ email: cleanEmail });

      toast.success(res.data?.message || `Student ${cleanEmail} authorized for registration.`);
      setInviteEmail('');
      setIsInviteModalOpen(false);
      fetchInvitations();
    } catch (err) {
      setInviteError(err.response?.data?.message || err.message || 'Failed to dispatch student invitation.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleResend = async (id, email) => {
    setActionLoading((prev) => ({ ...prev, [id]: 'resending' }));
    try {
      const res = isMicroHub
        ? await teacherService.resendMicroHubInvitation(id)
        : await teacherService.resendStudentInvitation(id);
      toast.success(res.data?.message || `Invitation re-sent to ${email}`);
      fetchInvitations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend invitation.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: null }));
    }
  };

  const handleRevoke = async (id, email) => {
    if (!window.confirm(`Are you sure you want to revoke the invitation for ${email}?`)) {
      return;
    }

    setActionLoading((prev) => ({ ...prev, [id]: 'revoking' }));
    try {
      if (isMicroHub) {
        await teacherService.revokeMicroHubInvitation(id);
      } else {
        await teacherService.revokeStudentInvitation(id);
      }
      toast.success(`Invitation for ${email} revoked.`);
      fetchInvitations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke invitation.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: null }));
    }
  };

  const filteredInvitations = invitations.filter((inv) =>
    (inv.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (inv.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
    (inv.rollNumber || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
              <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
              {isHod ? 'Department Student Cohort' : 'Class Student Roster'}
            </h2>
            {isHod && (
              <span className="badge bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-semibold px-2 py-0.5 rounded font-ibm-mono">
                {departmentData?.code ? `DEPT: ${departmentData.code}` : 'HOD'}
              </span>
            )}
          </div>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-0.5">
            {isHod
              ? 'Authorize, invite, and oversee department student enrollments, batches, and active profiles.'
              : 'Registered students currently enrolled and participating across course challenges.'}
          </p>
        </div>

        {/* Action Controls for HOD */}
        {isHod && (
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsBulkModalOpen(true)}
              className="btn-secondary text-xs flex items-center gap-1.5"
            >
              <Upload size={14} />
              <span>Bulk Import Students</span>
            </button>
            <button
              onClick={() => {
                setInviteEmail('');
                setInviteError('');
                setIsInviteModalOpen(true);
              }}
              className="btn-primary text-xs flex items-center gap-2"
            >
              <UserPlus size={15} />
              <span>Invite Student</span>
            </button>
          </div>
        )}
      </div>

      {/* KPI Cards for HOD */}
      {isHod && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-4 border border-stone-200 dark:border-stone-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Users size={22} />
            </div>
            <div>
              <p className="text-[11px] font-ibm-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Total Cohort
              </p>
              <p className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                {pagination.total + invitations.length}
              </p>
            </div>
          </div>

          <div
            onClick={() => setActiveTab('enrolled')}
            className={`card p-4 border border-stone-200 dark:border-stone-800 flex items-center gap-4 cursor-pointer transition-all hover:border-emerald-400 dark:hover:border-emerald-600/50 ${
              activeTab === 'enrolled' ? 'ring-1 ring-emerald-500/40' : ''
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-[11px] font-ibm-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Enrolled Active
              </p>
              <p className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                {pagination.total}
              </p>
            </div>
          </div>

          <div
            onClick={() => {
              setActiveTab('pending');
              fetchInvitations();
            }}
            className={`card p-4 border border-stone-200 dark:border-stone-800 flex items-center gap-4 cursor-pointer transition-all hover:border-purple-400 dark:hover:border-purple-600/50 ${
              activeTab === 'pending' ? 'ring-1 ring-purple-500/40' : ''
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-[11px] font-ibm-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Pending Invites
              </p>
              <p className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                {invitations.length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs & Search Card */}
      <div className="card p-0 overflow-hidden shadow-sm border border-stone-200 dark:border-stone-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200 dark:border-stone-800 px-5 py-3.5 gap-3 bg-stone-50/50 dark:bg-stone-900/40">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('enrolled')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'enrolled'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {isHod ? `Enrolled Students (${pagination.total})` : `Student Directory (${pagination.total})`}
            </button>
            {isHod && (
              <button
                onClick={() => {
                  setActiveTab('pending');
                  fetchInvitations();
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'pending'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                Pending Invitations
                {invitations.length > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    activeTab === 'pending' ? 'bg-amber-700 text-white' : 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}>
                    {invitations.length}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setActiveTab('rankings')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'rankings'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              <Trophy size={13} /> Rankings
            </button>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {activeTab === 'enrolled' && (
              <div className="flex items-center gap-1 bg-white dark:bg-[#141210] p-0.5 rounded-lg border border-stone-200 dark:border-stone-800 text-[11px] font-ibm-mono">
                {[
                  { key: '', label: 'All' },
                  { key: 'online', label: 'Online', dot: 'bg-emerald-500 animate-pulse' },
                  { key: 'offline', label: 'Offline', dot: 'bg-stone-400' },
                ].map((opt) => (
                  <button
                    key={opt.key || 'all'}
                    type="button"
                    onClick={() => setOnlineFilter(opt.key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      onlineFilter === opt.key
                        ? opt.key === 'online'
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 font-bold'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    {opt.dot && (
                      <span className={`w-1.5 h-1.5 rounded-full ${onlineFilter === opt.key && opt.key === 'online' ? 'bg-white' : opt.dot}`} />
                    )}
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
            <div className="relative w-full sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 py-1.5 text-xs w-full"
              />
            </div>
            <button
              onClick={() => {
                fetchEnrolledStudents(1, false);
                if (isHod) fetchInvitations();
              }}
              className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
              title="Refresh"
            >
              <RefreshCw size={15} className={loading || invitesLoading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Tab 1: Enrolled Active Students */}
        {activeTab === 'enrolled' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-stone-900/80 text-stone-500 dark:text-stone-400 font-ibm-mono uppercase text-[10px] tracking-wider border-b border-stone-200 dark:border-stone-800">
                <tr>
                  <th className="py-3 px-5">Student Name</th>
                  <th className="py-3 px-5">Roll Number</th>
                  <th className="py-3 px-5">Email Address</th>
                  <th className="py-3 px-5">Cohort / Batch</th>
                  <th className="py-3 px-5 text-right">Status</th>
                  {isHod && <th className="py-3 px-5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800/60 font-ibm-sans">
                {loading ? (
                  <tr>
                    <td colSpan={isHod ? 6 : 5} className="p-0">
                      <TableRowsSkeleton rows={8} cols={isHod ? 6 : 5} />
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={isHod ? 6 : 5} className="py-14 text-center text-stone-400">
                      <Users size={32} className="mx-auto mb-2 opacity-40" />
                      No students found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s._id} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30 transition">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="relative w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-xs border border-emerald-500/20 flex-shrink-0">
                            {(s.fullName || s.email || 'S')[0].toUpperCase()}
                            {s.isOnline && (
                              <span
                                className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#141210]"
                                title={`Online now (${formatOnlineAgo(s.onlineLastSeenAt)})`}
                              />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-stone-900 dark:text-stone-100">
                              {s.fullName || 'Student'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-ibm-mono text-stone-700 dark:text-stone-300">
                        {s.rollNumber || '—'}
                      </td>
                      <td className="py-3.5 px-5 font-ibm-mono text-stone-600 dark:text-stone-400">
                        {s.email}
                      </td>
                      <td className="py-3.5 px-5">
                        {s.passingYear ? (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-stone-800 dark:text-stone-200">
                              Batch {s.passingYear}
                            </span>
                            {s.section && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-ibm-mono font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                                Sec {s.section}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {s.isOnline ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-ibm-mono font-bold px-2.5 py-0.5 rounded-full border text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Online ({formatOnlineAgo(s.onlineLastSeenAt)})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-ibm-mono px-2.5 py-0.5 rounded-full border text-stone-500 bg-stone-500/10 border-stone-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                            Offline
                          </span>
                        )}
                      </td>
                      {isHod && (
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => openEditStudentModal(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-ibm-mono font-medium border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-500 hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer"
                            title="Edit Student Details"
                          >
                            <Edit2 size={12} />
                            Edit
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {loadingMore && (
              <div className="border-t border-stone-100 dark:border-stone-800/60">
                <TableRowsSkeleton rows={4} cols={5} />
              </div>
            )}

            <div ref={loadMoreRef} className="h-1" />

            {/* Status Footer */}
            {!loading && pagination.total > 0 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-500 font-ibm-mono">
                <span>
                  Loaded {students.length} of {pagination.total} students
                </span>
                <span>
                  {loadingMore ? 'Loading more students...' : hasMore ? 'Scroll down to load more' : 'All students loaded'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Pending Student Invitations (HOD Only) */}
        {isHod && activeTab === 'pending' && (
          <div className="overflow-x-auto">
            {invitesLoading ? (
              <div className="py-12 flex flex-col items-center justify-center text-stone-400">
                <Loader2 size={26} className="animate-spin mb-2" />
                <p className="text-xs">Loading pending student invitations...</p>
              </div>
            ) : filteredInvitations.length === 0 ? (
              <div className="py-14 text-center px-4">
                <Mail size={36} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">No pending student invitations</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto mt-1">
                  All invited students have completed registration, or no invitations are currently active.
                </p>
                <button
                  onClick={() => {
                    setInviteEmail('');
                    setInviteError('');
                    setIsInviteModalOpen(true);
                  }}
                  className="btn-primary text-xs mt-4 inline-flex items-center gap-1.5"
                >
                  <UserPlus size={14} />
                  <span>Invite New Student</span>
                </button>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 dark:bg-stone-900/80 text-stone-500 dark:text-stone-400 font-ibm-mono uppercase text-[10px] tracking-wider border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className="py-3 px-5">Invited Student Email</th>
                    <th className="py-3 px-5">Name / Roll No</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5">Sent Date</th>
                    <th className="py-3 px-5">Expires</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/60 font-ibm-sans">
                  {filteredInvitations.map((inv) => {
                    const isResending = actionLoading[inv._id] === 'resending';
                    const isRevoking = actionLoading[inv._id] === 'revoking';
                    return (
                      <tr key={inv._id} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30 transition">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-2.5">
                            <Mail size={16} className="text-amber-600 dark:text-amber-400 shrink-0" />
                            <span className="font-semibold text-stone-900 dark:text-stone-100 font-ibm-mono text-xs">
                              {inv.email}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <p className="font-medium text-stone-900 dark:text-stone-100">
                            {inv.fullName || '—'}
                          </p>
                          {inv.rollNumber && (
                            <p className="text-[11px] font-ibm-mono text-stone-500 dark:text-stone-400">
                              Roll No: {inv.rollNumber}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-[10px] font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                            Awaiting Registration
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-stone-600 dark:text-stone-400">
                          {inv.invitationSentAt
                            ? new Date(inv.invitationSentAt).toLocaleString('en-US', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : '—'}
                        </td>
                        <td className="py-3.5 px-5 text-stone-500 dark:text-stone-400">
                          {inv.invitationExpiresAt
                            ? new Date(inv.invitationExpiresAt).toLocaleDateString('en-US', { dateStyle: 'medium' })
                            : '7 days'}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleResend(inv._id, inv.email)}
                              disabled={isResending || isRevoking}
                              className="px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded border border-stone-200 dark:border-stone-700 transition flex items-center gap-1"
                              title="Resend invitation email"
                            >
                              <RefreshCw size={13} className={isResending ? 'animate-spin' : ''} />
                              <span>{isResending ? 'Resending...' : 'Resend'}</span>
                            </button>
                            <button
                              onClick={() => handleRevoke(inv._id, inv.email)}
                              disabled={isResending || isRevoking}
                              className="p-1 text-stone-400 hover:text-red-600 dark:hover:text-red-400 rounded hover:bg-stone-100 dark:hover:bg-stone-800 transition"
                              title="Revoke invitation"
                            >
                              <Trash2 size={15} className={isRevoking ? 'opacity-40' : ''} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'rankings' && (
          <div className="p-5">
            <StudentRankingsPanel
              fetchRankings={(params) => teacherService.getStudentRankings(params)}
              showDepartmentSummary={false}
              title="Department Student Rankings"
              fetchStudentActivity={isHod ? teacherService.getStudentQuestionActivity : undefined}
              subtitle={isHod ? 'Click a student name to view attempted questions and solved counts.' : 'Students in your department ranked by Department Rank and overall College Rank.'}
            />
          </div>
        )}
      </div>

      {/* Single Student Invite Modal (HOD Only) */}
      {isHod && isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in font-ibm-sans">
          <div className="card w-full max-w-md border border-stone-200 dark:border-stone-800 shadow-2xl p-6 relative animate-slide-up">
            <button
              onClick={() => setIsInviteModalOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20 shrink-0">
                <UserPlus size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  Invite Department Student
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {departmentData?.name || 'Department'} Cohort Enrollment
                </p>
              </div>
            </div>

            {inviteError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{inviteError}</span>
              </div>
            )}

            <form onSubmit={handleSendSingleInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5 font-ibm-sans">
                  Student Official Email Address <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. student@college.edu"
                    value={inviteEmail}
                    onChange={(e) => {
                      setInviteEmail(e.target.value);
                      setInviteError('');
                    }}
                    className="input-field pl-9 w-full text-xs"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1.5">
                  Enter only the student's email. The student will be authorized under your department and can register directly on BinariKode without waiting for an email.
                </p>
              </div>

              {/* Informational Security Callout */}
              <div className="p-3 bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 rounded-lg text-[11px] text-stone-600 dark:text-stone-400 space-y-1">
                <p className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <Shield size={13} className="text-amber-600 dark:text-amber-400" />
                  Automated Academic Onboarding Protocol
                </p>
                <p className="leading-relaxed">
                  The student will be authorized under your department. Upon self-registering, they will configure their <strong className="text-amber-600 dark:text-amber-400">Roll Number, Batch Year, and Section</strong> before entering the platform.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  disabled={isInviting}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isInviting || !inviteEmail.trim()}
                  className="btn-primary text-xs flex items-center gap-2"
                >
                  {isInviting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Authorizing Student...</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>Authorize Student</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Students Modal (HOD Only) */}
      {isHod && (
        <BulkImportModal
          isOpen={isBulkModalOpen}
          onClose={() => setIsBulkModalOpen(false)}
          title={isMicroHub ? 'Bulk Import Organisation Students' : 'Bulk Import Department Students'}
          type="students"
          onUpload={(formData) =>
            isMicroHub
              ? teacherService.importMicroHubStudentsCsv(formData)
              : teacherService.importStudentsCsv(formData)
          }
          onSuccess={() => {
            fetchEnrolledStudents(1, false);
            fetchInvitations();
          }}
        />
      )}

      {/* Edit Student Details Modal (HOD Only) */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-md bg-white dark:bg-[#141210] border border-stone-200 dark:border-stone-800 shadow-2xl p-6 relative animate-slide-up">
            <button
              onClick={() => setEditingStudent(null)}
              className="absolute right-4 top-4 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="mb-4">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                Edit Student Details
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono mt-0.5">
                {editingStudent.email}
              </p>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="input-field w-full text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Roll No
                </label>
                <input
                  type="text"
                  placeholder="e.g. 0105CS241432"
                  value={editForm.rollNumber}
                  onChange={(e) => setEditForm((p) => ({ ...p, rollNumber: e.target.value }))}
                  className="input-field w-full text-xs font-ibm-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Batch / Passing Year
                  </label>
                  <input
                    type="number"
                    min={2020}
                    max={2040}
                    placeholder="e.g. 2028"
                    value={editForm.passingYear}
                    onChange={(e) => setEditForm((p) => ({ ...p, passingYear: e.target.value }))}
                    className="input-field w-full text-xs font-ibm-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Section
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. F"
                    value={editForm.section}
                    onChange={(e) => setEditForm((p) => ({ ...p, section: e.target.value.toUpperCase() }))}
                    className="input-field w-full text-xs font-ibm-mono uppercase"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-stone-700 dark:text-stone-300 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="h-4 w-4 accent-amber-600 rounded cursor-pointer"
                />
                <span>Account Active (can log in &amp; take assessments)</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  disabled={savingStudent}
                  className="btn-secondary text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  className="btn-primary text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  {savingStudent ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save size={14} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TeacherStudentsPage() {
  return <CollegeTeacherStudentsPage />;
}
