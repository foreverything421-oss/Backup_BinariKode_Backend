import { useState, useEffect, useCallback } from 'react';
import {
  Users, Mail, UserPlus, RefreshCw, Trash2, CheckCircle2,
  Clock, AlertCircle, Search, Shield, Send, X, Loader2, Upload
} from 'lucide-react';
import teacherService from '@/teacher/services/teacherService';
import { useAuth } from '@/auth/hooks/useAuth';
import BulkImportModal from '@/shared/components/BulkImportModal';
import toast from 'react-hot-toast';

function CollegeDepartmentFacultyPage() {
  const { user } = useAuth();
  const isMicroHub = Boolean(user?.hubManagement);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'pending'
  const [loading, setLoading] = useState(true);
  const [departmentData, setDepartmentData] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState('');

  // Resend / Revoke Loading state map
  const [actionLoading, setActionLoading] = useState({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (isMicroHub) {
        const [overviewRes, teachersRes, invitationsRes] = await Promise.all([
          teacherService.getMicroHubOverview().catch(() => ({ data: { data: {} } })),
          teacherService.getMicroHubTeachers().catch(() => ({ data: { data: [] } })),
          teacherService.getMicroHubInvitations('teacher').catch(() => ({ data: { data: { items: [] } } })),
        ]);
        const hub = overviewRes.data?.data;
        setDepartmentData(hub?._id ? hub : null);
        setTeachers(teachersRes.data?.data || []);
        setInvitations(invitationsRes.data?.data?.items || []);
      } else {
        const [overviewRes, teachersRes, invitationsRes] = await Promise.all([
          teacherService.getDepartmentOverview().catch(() => ({ data: { data: {} } })),
          teacherService.getDepartmentTeachers().catch(() => ({ data: { data: [] } })),
          teacherService.getDepartmentInvitations().catch(() => ({ data: { data: [] } })),
        ]);

        setDepartmentData(overviewRes.data?.data?.department || null);
        setTeachers(teachersRes.data?.data || []);
        setInvitations(invitationsRes.data?.data || []);
      }
    } catch {
      toast.error('Failed to load department faculty data.');
    } finally {
      setLoading(false);
    }
  }, [isMicroHub]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (isMicroHub) {
          const [overviewRes, teachersRes, invitationsRes] = await Promise.all([
            teacherService.getMicroHubOverview().catch(() => ({ data: { data: {} } })),
            teacherService.getMicroHubTeachers().catch(() => ({ data: { data: [] } })),
            teacherService.getMicroHubInvitations('teacher').catch(() => ({ data: { data: { items: [] } } })),
          ]);
          if (cancelled) return;
          const hub = overviewRes.data?.data;
          setDepartmentData(hub?._id ? hub : null);
          setTeachers(teachersRes.data?.data || []);
          setInvitations(invitationsRes.data?.data?.items || []);
        } else {
          const [overviewRes, teachersRes, invitationsRes] = await Promise.all([
            teacherService.getDepartmentOverview().catch(() => ({ data: { data: {} } })),
            teacherService.getDepartmentTeachers().catch(() => ({ data: { data: [] } })),
            teacherService.getDepartmentInvitations().catch(() => ({ data: { data: [] } })),
          ]);
          if (cancelled) return;
          setDepartmentData(overviewRes.data?.data?.department || null);
          setTeachers(teachersRes.data?.data || []);
          setInvitations(invitationsRes.data?.data || []);
        }
      } catch {
        if (!cancelled) toast.error('Failed to load department faculty data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isMicroHub]);

  const handleSendInvite = async (e) => {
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
        ? await teacherService.inviteMicroHubMember(cleanEmail, 'teacher')
        : await teacherService.inviteTeacher(cleanEmail);
      toast.success(res.data?.message || `Invitation dispatched to ${cleanEmail}`);
      setInviteEmail('');
      setIsInviteModalOpen(false);
      fetchData();
    } catch (err) {
      setInviteError(err.response?.data?.message || err.message || 'Failed to dispatch invitation.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleResend = async (id, email) => {
    setActionLoading((prev) => ({ ...prev, [id]: 'resending' }));
    try {
      const res = isMicroHub
        ? await teacherService.resendMicroHubInvitation(id)
        : await teacherService.resendInvitation(id);
      toast.success(res.data?.message || `Invitation re-dispatched to ${email}`);
      fetchData();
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
        await teacherService.revokeInvitation(id);
      }
      toast.success(`Invitation for ${email} revoked.`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke invitation.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: null }));
    }
  };

  const filteredTeachers = teachers.filter((t) =>
    (t.fullName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredInvitations = invitations.filter((inv) =>
    (inv.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="badge bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-ibm-mono text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded">
              Academic Department
            </span>
            {departmentData?.code && (
              <span className="font-ibm-mono text-xs text-stone-500 dark:text-stone-400 font-bold bg-stone-100 dark:bg-stone-800/80 px-2 py-0.5 rounded">
                CODE: {departmentData.code}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
            {departmentData?.name || 'Department Faculty Management'}
          </h1>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Oversee departmental teaching staff, dispatch invitations, and track onboarding status.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2 text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 transition"
            title="Refresh Roster"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="btn-secondary text-xs flex items-center gap-1.5"
          >
            <Upload size={14} />
            <span>Bulk Import Teachers</span>
          </button>
          <button
            onClick={() => {
              setInviteEmail('');
              setInviteError('');
              setIsInviteModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <UserPlus size={16} />
            <span>Invite Teacher</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 border border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Users size={22} />
          </div>
          <div>
            <p className="text-[11px] font-ibm-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Total Faculty
            </p>
            <p className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              {teachers.length + invitations.length}
            </p>
          </div>
        </div>

        <div className="card p-4 border border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p className="text-[11px] font-ibm-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Active Faculty
            </p>
            <p className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              {teachers.length}
            </p>
          </div>
        </div>

        <div className="card p-4 border border-stone-200 dark:border-stone-800 flex items-center gap-4">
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

      {/* Main Roster Panel */}
      <div className="card border border-stone-200 dark:border-stone-800 overflow-hidden shadow-sm">
        {/* Navigation Tabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200 dark:border-stone-800 px-5 py-3.5 gap-3 bg-stone-50/50 dark:bg-stone-900/40">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'active'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              Active Faculty ({teachers.length})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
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
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search faculty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-9 py-1.5 text-xs w-full"
            />
          </div>
        </div>

        {/* Tab 1: Active Faculty List */}
        {activeTab === 'active' && (
          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-stone-400">
                <Loader2 size={28} className="animate-spin mb-2" />
                <p className="text-xs">Loading faculty roster...</p>
              </div>
            ) : filteredTeachers.length === 0 ? (
              <div className="py-14 text-center px-4">
                <Users size={36} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">No active teachers found</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto mt-1">
                  {searchQuery ? 'No faculty members matched your search.' : 'Invite your first teacher to start building your departmental faculty.'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => setIsInviteModalOpen(true)}
                    className="btn-primary text-xs mt-4 inline-flex items-center gap-1.5"
                  >
                    <UserPlus size={14} />
                    <span>Invite Faculty Member</span>
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 dark:bg-stone-900/80 text-stone-500 dark:text-stone-400 font-ibm-mono uppercase text-[10px] tracking-wider border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className="py-3 px-5">Faculty Member</th>
                    <th className="py-3 px-5">Role</th>
                    <th className="py-3 px-5">Joined Date</th>
                    <th className="py-3 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/60 font-ibm-sans">
                  {filteredTeachers.map((t) => {
                    const isHod = t.role === 'hod';
                    return (
                      <tr key={t._id} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30 transition">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-xs border border-amber-500/20">
                              {(t.fullName || t.email || 'T')[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-stone-900 dark:text-stone-100">
                                {t.fullName || 'Faculty Member'}
                              </p>
                              <p className="text-[11px] text-stone-500 dark:text-stone-400 font-ibm-mono">
                                {t.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          {isHod ? (
                            <span className="badge bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-semibold px-2 py-0.5 rounded">
                              HOD
                            </span>
                          ) : (
                            <span className="badge bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                              Teacher
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-stone-600 dark:text-stone-400">
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' }) : '—'}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Active
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Pending Invitations List */}
        {activeTab === 'pending' && (
          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-stone-400">
                <Loader2 size={28} className="animate-spin mb-2" />
                <p className="text-xs">Loading pending invitations...</p>
              </div>
            ) : filteredInvitations.length === 0 ? (
              <div className="py-14 text-center px-4">
                <Mail size={36} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">No pending invitations</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto mt-1">
                  All invited teachers have completed registration, or no invitations are currently active.
                </p>
                <button
                  onClick={() => setIsInviteModalOpen(true)}
                  className="btn-primary text-xs mt-4 inline-flex items-center gap-1.5"
                >
                  <UserPlus size={14} />
                  <span>Invite New Teacher</span>
                </button>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 dark:bg-stone-900/80 text-stone-500 dark:text-stone-400 font-ibm-mono uppercase text-[10px] tracking-wider border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className="py-3 px-5">Invited Official Email</th>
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
      </div>

      {/* Invite Teacher Modal (Email-Only Input) */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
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
                  Invite Department Faculty
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {departmentData?.name || 'Department'} Roster
                </p>
              </div>
            </div>

            {inviteError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{inviteError}</span>
              </div>
            )}

            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5 font-ibm-sans">
                  Teacher Official Email Address <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. prof.sharma@college.edu"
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
                  Enter only the teacher's email. They will receive an invitation link to complete registration and verify via a 6-digit code.
                </p>
              </div>

              {/* Informational Security Callout */}
              <div className="p-3 bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 rounded-lg text-[11px] text-stone-600 dark:text-stone-400 space-y-1">
                <p className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <Shield size={13} className="text-amber-600 dark:text-amber-400" />
                  Cryptographic Verification Protocol
                </p>
                <p className="leading-relaxed">
                  The teacher will be authorized for role <code className="text-amber-600 dark:text-amber-400 font-bold">Teacher</code> under your department. They will set their own password and verify via a 6-digit OTP code sent to their inbox.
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
                      <span>Dispatching Invite...</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>Send Faculty Invitation</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Teachers Modal */}
      <BulkImportModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title={isMicroHub ? 'Bulk Import Organisation Teachers' : 'Bulk Import Department Teachers'}
        type="teachers"
        onUpload={(formData) =>
          isMicroHub
            ? teacherService.importMicroHubTeachersCsv(formData)
            : teacherService.importTeachersCsv(formData)
        }
        onSuccess={() => fetchData()}
      />
    </div>
  );
}

export default function DepartmentFacultyPage() {
  return <CollegeDepartmentFacultyPage />;
}
