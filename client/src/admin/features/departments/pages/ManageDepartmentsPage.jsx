import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Building2,
  Plus,
  Upload,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  Send,
  Users,
  GraduationCap,
  X,
  FileText,
  Download,
  ShieldAlert,
  KeyRound,
} from 'lucide-react';
import { adminService } from '@/admin/services/adminService';
import toast from 'react-hot-toast';

const ManageDepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Single provision modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    code: '',
    hodFullName: '',
    hodEmail: '',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');

  // Bulk import modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [csvPreview, setCsvPreview] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkError, setBulkError] = useState('');
  const fileInputRef = useRef(null);

  // Resend state
  const [resendingId, setResendingId] = useState(null);

  // Fetch departments
  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getDepartments();
      setDepartments(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to load departments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await adminService.getDepartments();
        if (!cancelled) setDepartments(res.data?.data || []);
      } catch (err) {
        if (!cancelled) toast.error(err.response?.data?.message || err.message || 'Failed to load departments.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  // Compute status for a department HOD
  const getHodStatus = useCallback((dept) => {
    const hod = dept.hodId;
    if (!hod) return { key: 'unassigned', label: 'No HOD', color: 'stone' };
    if (!hod.mustChangePassword) {
      return { key: 'active', label: 'Active', color: 'emerald' };
    }
    const isExpired = hod.tempPasswordExpiresAt && new Date(hod.tempPasswordExpiresAt).getTime() <= nowMs;
    if (isExpired) {
      return { key: 'expired', label: 'Expired', color: 'red' };
    }
    return { key: 'pending', label: 'Pending Setup', color: 'amber' };
  }, [nowMs]);

  // Metrics
  const stats = useMemo(() => {
    let total = departments.length;
    let active = 0;
    let pending = 0;
    let expired = 0;

    departments.forEach((d) => {
      const s = getHodStatus(d);
      if (s.key === 'active') active++;
      if (s.key === 'pending') pending++;
      if (s.key === 'expired') expired++;
    });

    return { total, active, pending, expired };
  }, [departments, getHodStatus]);

  // Filtered departments
  const filteredDepartments = useMemo(() => {
    return departments.filter((dept) => {
      const status = getHodStatus(dept);
      if (statusFilter !== 'all' && status.key !== statusFilter) {
        return false;
      }
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const codeMatch = dept.code?.toLowerCase().includes(term);
      const nameMatch = dept.name?.toLowerCase().includes(term);
      const hodNameMatch = dept.hodId?.fullName?.toLowerCase().includes(term);
      const hodEmailMatch = dept.hodId?.email?.toLowerCase().includes(term);
      return codeMatch || nameMatch || hodNameMatch || hodEmailMatch;
    });
  }, [departments, statusFilter, searchTerm, getHodStatus]);

  // Handle single provisioning
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError('');

    if (!addForm.name || !addForm.code || !addForm.hodFullName || !addForm.hodEmail) {
      setAddError('All fields are required.');
      return;
    }

    setAddLoading(true);
    try {
      await adminService.createDepartmentWithHod(addForm);
      toast.success(
        `Department "${addForm.name}" created! Temporary credentials dispatched to ${addForm.hodEmail}.`
      );
      setShowAddModal(false);
      setAddForm({ name: '', code: '', hodFullName: '', hodEmail: '' });
      await fetchDepartments();
    } catch (err) {
      setAddError(err.response?.data?.message || err.message || 'Failed to create department.');
    } finally {
      setAddLoading(false);
    }
  };

  // Handle Resend Credentials
  const handleResendCredentials = async (dept) => {
    if (!dept.hodId?.email) return;
    const confirm = window.confirm(
      `Issue new temporary credentials to ${dept.hodId.fullName} (${dept.hodId.email})?\n\nThis will generate a new 14-character temporary password with a 72-hour expiry and invalidate any older sessions.`
    );
    if (!confirm) return;

    setResendingId(dept._id);
    try {
      const res = await adminService.resendHodCredentials(dept._id);
      toast.success(res.data?.message || `New credentials dispatched to ${dept.hodId.email}`);
      await fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to resend credentials.');
    } finally {
      setResendingId(null);
    }
  };

  // Parse CSV File for Bulk Import
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setBulkError('');
    setCsvFile(null);
    setCsvPreview([]);

    if (!file) return;
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      setBulkError('Please upload a valid .csv file.');
      return;
    }

    setCsvFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          setBulkError('CSV file must include a header line and at least one data row.');
          return;
        }

        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        const codeIdx = headers.findIndex((h) => h === 'code' || h === 'deptcode');
        const nameIdx = headers.findIndex((h) => h === 'name' || h === 'deptname');
        const hodNameIdx = headers.findIndex((h) => h === 'hodfullname' || h === 'hodname');
        const hodEmailIdx = headers.findIndex((h) => h === 'hodemail' || h === 'email');

        if (codeIdx === -1 || nameIdx === -1 || hodNameIdx === -1 || hodEmailIdx === -1) {
          setBulkError(
            'Missing required columns in CSV header. Must contain: code, name, hodFullName, hodEmail.'
          );
          return;
        }

        const rows = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim());
          if (cols.length >= 4) {
            rows.push({
              code: cols[codeIdx],
              name: cols[nameIdx],
              hodFullName: cols[hodNameIdx],
              hodEmail: cols[hodEmailIdx],
            });
          }
        }

        if (rows.length === 0) {
          setBulkError('No valid data rows found in the CSV.');
          return;
        }

        setCsvPreview(rows);
      } catch {
        setBulkError('Failed to parse CSV file. Ensure standard comma-separated format.');
      }
    };
    reader.readAsText(file);
  };

  // Submit Bulk Import
  const handleBulkSubmit = async () => {
    if (!csvPreview || csvPreview.length === 0) {
      setBulkError('Please upload a CSV file with valid rows.');
      return;
    }

    setBulkLoading(true);
    setBulkError('');
    try {
      await adminService.importDepartmentsBatch(csvPreview);
      toast.success(
        `Atomic import successful! ${csvPreview.length} departments provisioned with HOD credentials.`
      );
      setShowBulkModal(false);
      setCsvFile(null);
      setCsvPreview([]);
      await fetchDepartments();
    } catch (err) {
      setBulkError(
        err.response?.data?.message || err.message || 'Batch import failed. All operations rolled back.'
      );
    } finally {
      setBulkLoading(false);
    }
  };

  // Download sample template
  const downloadTemplate = () => {
    const csvContent =
      'code,name,hodFullName,hodEmail\n' +
      'CSE,Computer Science & Engineering,Dr. Alan Turing,alan.turing@example.edu\n' +
      'ECE,Electronics & Communication Engineering,Dr. Claude Shannon,claude.shannon@example.edu\n' +
      'MECH,Mechanical Engineering,Dr. Nikola Tesla,nikola.tesla@example.edu\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'departments_hods_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-2.5">
            <Building2 className="text-amber-700 dark:text-amber-500" size={26} />
            Academic Departments &amp; HODs
          </h1>
          <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
            Provision academic departments and onboard designated Heads of Department with one-time temporary access credentials.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowBulkModal(true)}
            className="btn-secondary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <Upload size={15} />
            <span>Bulk CSV Import</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={16} />
            <span>Add Department &amp; HOD</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4 flex items-center gap-3 border border-stone-200 dark:border-stone-800">
          <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300">
            <Building2 size={20} />
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Departments
            </p>
            <p className="text-xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">{stats.total}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 border border-stone-200 dark:border-stone-800">
          <div className="w-10 h-10 rounded-xl bg-emerald-100/70 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Active HODs
            </p>
            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">{stats.active}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 border border-stone-200 dark:border-stone-800">
          <div className="w-10 h-10 rounded-xl bg-amber-100/70 dark:bg-amber-950/40 flex items-center justify-center text-amber-700 dark:text-amber-400">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Pending Setup
            </p>
            <p className="text-xl font-bold text-amber-700 dark:text-amber-400 mt-0.5">{stats.pending}</p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3 border border-stone-200 dark:border-stone-800">
          <div className="w-10 h-10 rounded-xl bg-red-100/70 dark:bg-red-950/40 flex items-center justify-center text-red-700 dark:text-red-400">
            <AlertCircle size={20} />
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wider">
              Expired Temp Pass
            </p>
            <p className="text-xl font-bold text-red-700 dark:text-red-400 mt-0.5">{stats.expired}</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row items-center justify-between gap-4 border border-stone-200 dark:border-stone-800">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search code, name, or HOD..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-9 w-full text-sm py-1.5"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider flex items-center gap-1 mr-1">
            <Filter size={13} /> Status:
          </span>
          {[
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'pending', label: 'Pending Setup' },
            { key: 'expired', label: 'Expired' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === tab.key
                  ? 'bg-amber-700 text-white dark:bg-amber-600'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            onClick={fetchDepartments}
            disabled={loading}
            className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors ml-2"
            title="Refresh list"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Departments Table */}
      <div className="card overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-stone-50/70 dark:bg-stone-900/60 border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400 font-semibold text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department Name</th>
                <th className="py-3 px-4">Designated HOD</th>
                <th className="py-3 px-4">Onboarding Status</th>
                <th className="py-3 px-4 text-center">Faculty / Students</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/60">
              {loading && departments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    <div className="spinner w-6 h-6 mx-auto mb-2" />
                    Loading academic departments...
                  </td>
                </tr>
              ) : filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    <Building2 size={32} className="mx-auto mb-2 opacity-40" />
                    <p className="font-medium text-stone-600 dark:text-stone-300">No departments match your filter</p>
                    <p className="text-xs mt-1">Add a new department or reset your search filters.</p>
                  </td>
                </tr>
              ) : (
                filteredDepartments.map((dept) => {
                  const status = getHodStatus(dept);
                  const isResending = resendingId === dept._id;
                  const canResend = status.key === 'pending' || status.key === 'expired';

                  return (
                    <tr
                      key={dept._id}
                      className="hover:bg-stone-50/50 dark:hover:bg-stone-900/40 transition-colors"
                    >
                      {/* Code */}
                      <td className="py-3.5 px-4 font-ibm-mono font-bold text-amber-700 dark:text-amber-500">
                        {dept.code}
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-4 font-semibold text-stone-900 dark:text-stone-100">
                        {dept.name}
                      </td>

                      {/* HOD Details */}
                      <td className="py-3.5 px-4">
                        {dept.hodId ? (
                          <div>
                            <p className="font-medium text-stone-800 dark:text-stone-200">
                              {dept.hodId.fullName}
                            </p>
                            <p className="text-xs text-stone-500 dark:text-stone-400 font-mono">
                              {dept.hodId.email}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400 italic">No HOD assigned</span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4">
                        {status.key === 'active' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                            <CheckCircle2 size={13} />
                            Active (Password Set)
                          </span>
                        )}
                        {status.key === 'pending' && (
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 w-fit">
                              <Clock size={13} />
                              Pending First Login
                            </span>
                            {dept.hodId?.tempPasswordExpiresAt && (
                              <span className="text-[11px] text-stone-400 dark:text-stone-500">
                                Expires {new Date(dept.hodId.tempPasswordExpiresAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        )}
                        {status.key === 'expired' && (
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/40 w-fit">
                              <AlertCircle size={13} />
                              Password Expired
                            </span>
                            <span className="text-[11px] text-red-600 dark:text-red-400">
                              Resend required
                            </span>
                          </div>
                        )}
                        {status.key === 'unassigned' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 dark:bg-stone-800 text-stone-500">
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* Counts */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-3 text-xs text-stone-600 dark:text-stone-300">
                          <span className="flex items-center gap-1" title="Faculty Members">
                            <Users size={13} className="text-amber-600 dark:text-amber-400" />
                            {dept.teacherCount || 0}
                          </span>
                          <span className="text-stone-300 dark:text-stone-700">|</span>
                          <span className="flex items-center gap-1" title="Enrolled Students">
                            <GraduationCap size={13} className="text-emerald-600 dark:text-emerald-400" />
                            {dept.studentCount || 0}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        {canResend && (
                          <button
                            onClick={() => handleResendCredentials(dept)}
                            disabled={isResending}
                            className="btn-outline btn-sm text-xs py-1 px-2.5 inline-flex items-center gap-1.5 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400"
                            title="Generate and email a fresh 14-character temporary password with 72-hour expiry"
                          >
                            {isResending ? (
                              <>
                                <div className="spinner w-3 h-3" />
                                <span>Sending...</span>
                              </>
                            ) : (
                              <>
                                <Send size={12} />
                                <span>Resend Pass</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Department & HOD */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-lg p-6 rounded-2xl shadow-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] animate-slide-up">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-700 dark:text-amber-400">
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-stone-900 dark:text-stone-100">
                    Add Department &amp; Designated HOD
                  </h3>
                  <p className="text-xs text-stone-500">Atomic provisioning with 72-hour temporary password</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X size={20} />
              </button>
            </div>

            {addError && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg flex items-start gap-2.5 text-xs text-red-700 dark:text-red-400">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="label text-xs">Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="CSE"
                    value={addForm.code}
                    onChange={(e) => setAddForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    className="input font-mono text-sm uppercase py-2"
                    maxLength={15}
                  />
                </div>
                <div className="col-span-2">
                  <label className="label text-xs">Department Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Computer Science & Engineering"
                    value={addForm.name}
                    onChange={(e) => setAddForm((p) => ({ ...p, name: e.target.value }))}
                    className="input text-sm py-2"
                  />
                </div>
              </div>

              <div>
                <label className="label text-xs">HOD Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Prof. Alan Turing"
                  value={addForm.hodFullName}
                  onChange={(e) => setAddForm((p) => ({ ...p, hodFullName: e.target.value }))}
                  className="input text-sm py-2"
                />
              </div>

              <div>
                <label className="label text-xs">HOD Official Email *</label>
                <input
                  type="email"
                  required
                  placeholder="alan.turing@college.edu"
                  value={addForm.hodEmail}
                  onChange={(e) => setAddForm((p) => ({ ...p, hodEmail: e.target.value.toLowerCase() }))}
                  className="input text-sm py-2"
                />
              </div>

              {/* Security Advisory Callout */}
              <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 rounded-xl flex items-start gap-2.5">
                <KeyRound size={17} className="text-amber-700 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
                  <p className="font-semibold mb-0.5">Automated Cryptographic Provisioning</p>
                  A 14-character secure temporary password will be generated and emailed directly to the HOD.
                  The temporary password expires in <strong>72 hours</strong> and forces a permanent password change on first login.
                  If the email cannot be delivered, creation is safely cancelled.
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary btn-sm"
                  disabled={addLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addLoading}
                  className="btn-primary btn-sm flex items-center gap-2"
                >
                  {addLoading ? (
                    <>
                      <div className="spinner w-4 h-4" />
                      <span>Provisioning...</span>
                    </>
                  ) : (
                    <>
                      <Building2 size={15} />
                      <span>Create Department &amp; HOD</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Bulk CSV Import */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-xl p-6 rounded-2xl shadow-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] animate-slide-up">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 flex items-center justify-center text-purple-700 dark:text-purple-400">
                  <Upload size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-stone-900 dark:text-stone-100">
                    Bulk CSV Department Provisioning
                  </h3>
                  <p className="text-xs text-stone-500">Atomic all-or-nothing batch onboarding</p>
                </div>
              </div>
              <button
                onClick={() => setShowBulkModal(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X size={20} />
              </button>
            </div>

            {bulkError && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg flex items-start gap-2.5 text-xs text-red-700 dark:text-red-400">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>{bulkError}</span>
              </div>
            )}

            <div className="mt-4 space-y-4">
              {/* Instructions and Template Download */}
              <div className="flex items-center justify-between p-3 bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 rounded-xl text-xs">
                <div>
                  <p className="font-semibold text-stone-800 dark:text-stone-200">Required CSV Columns:</p>
                  <p className="text-stone-500 font-mono mt-0.5">code, name, hodFullName, hodEmail</p>
                </div>
                <button
                  type="button"
                  onClick={downloadTemplate}
                  className="btn-outline btn-sm text-xs flex items-center gap-1.5"
                >
                  <Download size={13} />
                  <span>Download Template</span>
                </button>
              </div>

              {/* Upload Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-xl p-6 text-center cursor-pointer hover:border-amber-500 transition-colors bg-stone-50/50 dark:bg-stone-900/30"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <FileText size={32} className="mx-auto text-amber-600 mb-2" />
                <p className="font-medium text-sm text-stone-800 dark:text-stone-200">
                  {csvFile ? csvFile.name : 'Click to select or drop CSV file'}
                </p>
                <p className="text-xs text-stone-400 mt-1">Maximum 50 departments per batch</p>
              </div>

              {/* Preview */}
              {csvPreview.length > 0 && (
                <div className="border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-100 dark:bg-stone-800 text-stone-500 sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Code</th>
                        <th className="py-2 px-3">Name</th>
                        <th className="py-2 px-3">HOD Name</th>
                        <th className="py-2 px-3">HOD Email</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                      {csvPreview.map((row, idx) => (
                        <tr key={idx} className="font-mono">
                          <td className="py-1.5 px-3 font-bold text-amber-600">{row.code}</td>
                          <td className="py-1.5 px-3 font-sans">{row.name}</td>
                          <td className="py-1.5 px-3 font-sans">{row.hodFullName}</td>
                          <td className="py-1.5 px-3">{row.hodEmail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Atomic Guarantee Note */}
              <div className="p-3 bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/40 rounded-xl flex items-start gap-2 text-xs text-purple-900 dark:text-purple-300">
                <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
                <span>
                  <strong>All-or-Nothing Guarantee:</strong> Every department, user record, batch, and credentials email in this batch will be executed inside an atomic transaction. If any email or constraint fails, the entire batch rolls back with 0 orphaned records.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="btn-secondary btn-sm"
                  disabled={bulkLoading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleBulkSubmit}
                  disabled={bulkLoading || csvPreview.length === 0}
                  className="btn-primary btn-sm flex items-center gap-2"
                >
                  {bulkLoading ? (
                    <>
                      <div className="spinner w-4 h-4" />
                      <span>Importing {csvPreview.length} items...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      <span>Import All ({csvPreview.length})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageDepartmentsPage;
