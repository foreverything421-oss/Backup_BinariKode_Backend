import RoleBadge from '@/shared/components/RoleBadge';
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Shield, UserPlus, Upload, Search, Filter, CheckCircle2,
  AlertCircle, Trash2, X, FileText, Download, RefreshCw, Terminal, Building2
} from 'lucide-react';
import { adminService } from '@/admin/services/adminService';
import { platformService } from '@/admin/services/platformService';
import { useAuth } from '@/auth/hooks/useAuth';
import { TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import toast from 'react-hot-toast';

const PAGE_SIZE = 25;

const ManageEmailsPage = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

  const [emails, setEmails] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', role: '', isActive: '', collegeId: '' });
  const isFetchingRef = useRef(false);

  // Fetch organizations if super admin
  useEffect(() => {
    if (isSuperAdmin) {
      const fetchOrgs = async () => {
        try {
          const res = await platformService.getOrganizations();
          setOrganizations(res.data?.colleges || res.colleges || res.data || []);
        } catch (err) {
          console.error('Failed to load organizations', err);
        }
      };
      fetchOrgs();
    }
  }, [isSuperAdmin]);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [addForm, setAddForm] = useState({ email: '', fullName: '', role: 'student', rollNumber: '' });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');

  // CSV Import states
  const [csvFile, setCsvFile] = useState(null);
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);

  // Fetch authorized emails
  const fetchEmails = useCallback(async (page = 1, append = false) => {
    if (append && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        search: filters.search || undefined,
        role: filters.role || undefined,
        isActive: filters.isActive !== '' ? filters.isActive : undefined,
        collegeId: filters.collegeId || undefined,
      };
      const res = await adminService.getAuthorizedEmails(params);
      const incoming = res.data.data.authorizedEmails || [];
      const nextPagination = res.data.data.pagination || { page, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };

      setEmails((prev) => {
        if (!append) return incoming;
        const seen = new Set(prev.map((e) => e._id));
        return [...prev, ...incoming.filter((e) => !seen.has(e._id))];
      });
      setPagination(nextPagination);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to load authorized emails.');
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmails(1, false);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchEmails]);

  const hasMore = pagination.page < pagination.totalPages;
  const loadMoreRef = useInfiniteScroll({
    hasMore,
    loading,
    loadingMore,
    onLoadMore: () => fetchEmails(pagination.page + 1, true),
  });

  // Handle single email creation
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.email || !addForm.fullName || !addForm.role) {
      setAddError('Please complete all required fields.');
      return;
    }
    setAddLoading(true);
    setAddError('');
    try {
      await adminService.addAuthorizedEmail(addForm);
      toast.success('Authorized email added successfully!');
      setShowAddModal(false);
      setAddForm({ email: '', fullName: '', role: 'student', rollNumber: '' });
      fetchEmails(1);
    } catch (err) {
      setAddError(err.response?.data?.message || err.message || 'Failed to add authorized email.');
    } finally {
      setAddLoading(false);
    }
  };

  // Handle status toggle
  const handleToggleActive = async (emailRecord) => {
    const newStatus = !emailRecord.isActive;
    // Optimistic update
    setEmails((prev) =>
      prev.map((item) => (item._id === emailRecord._id ? { ...item, isActive: newStatus } : item))
    );
    try {
      await adminService.updateAuthorizedEmail(emailRecord._id, { isActive: newStatus });
      toast.success(`${emailRecord.email} is now ${newStatus ? 'active' : 'deactivated'}.`);
    } catch (err) {
      // Revert on error
      setEmails((prev) =>
        prev.map((item) => (item._id === emailRecord._id ? { ...item, isActive: emailRecord.isActive } : item))
      );
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  // Handle delete
  const handleDelete = async (id, email) => {
    if (!window.confirm(`Are you sure you want to remove "${email}" from the authorized list?`)) return;
    try {
      await adminService.deleteAuthorizedEmail(id);
      toast.success('Email removed from allowlist.');
      setEmails((prev) => prev.filter((item) => item._id !== id));
      setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete record.');
    }
  };

  // Handle CSV import
  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!csvFile) {
      toast.error('Please choose a CSV file to upload.');
      return;
    }
    const formData = new FormData();
    formData.append('file', csvFile);
    setImportLoading(true);
    setImportResult(null);

    try {
      const res = await adminService.importEmails(formData);
      setImportResult(res.data.data);
      toast.success(res.data.message || 'CSV imported successfully!');
      fetchEmails(1);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to import CSV.');
    } finally {
      setImportLoading(false);
    }
  };

  // Download sample CSV
  const handleDownloadSample = () => {
    const sample = `email,role,fullName,rollNumber\narav.sharma@college.edu,student,Aarav Sharma,CS001\npriya.verma@college.edu,teacher,Dr. Priya Verma,\nrahul.patel@college.edu,student,Rahul Patel,CS002`;
    const blob = new Blob([sample], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_authorized_emails.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            Authorized Emails Allowlist
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
            Govern which campus email addresses are authorized to register and access platform modules.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setCsvFile(null);
              setImportResult(null);
              setShowImportModal(true);
            }}
            className="btn-secondary"
          >
            <Upload size={16} />
            Bulk Import CSV
          </button>
          <button
            onClick={() => {
              setAddError('');
              setShowAddModal(true);
            }}
            className="btn-primary"
          >
            <UserPlus size={16} />
            Add Single Email
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card p-3.5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
          <input
            type="text"
            placeholder="Search by email, name, or roll number..."
            value={filters.search}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
            className="input pl-10"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap font-ibm-mono">
          <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400 text-xs font-medium pl-1">
            <Filter size={14} /> Filter:
          </div>

          {/* Super Admin Organization Filter */}
          {isSuperAdmin && (
            <select
              value={filters.collegeId}
              onChange={(e) => setFilters((p) => ({ ...p, collegeId: e.target.value }))}
              className="input py-1.5 px-3 text-xs w-auto cursor-pointer border-purple-300 dark:border-purple-800/60 bg-purple-500/5 font-ibm-mono"
            >
              <option value="">All Organizations</option>
              {organizations.map((org) => (
                <option key={org._id} value={org._id}>
                  {org.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={filters.role}
            onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value }))}
            className="input py-1.5 px-3 text-xs w-auto cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="admin">Admins</option>
          </select>

          <select
            value={filters.isActive}
            onChange={(e) => setFilters((p) => ({ ...p, isActive: e.target.value }))}
            className="input py-1.5 px-3 text-xs w-auto cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>

          <button
            onClick={() => fetchEmails(1, false)}
            className="btn-ghost p-2 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-ibm-sans">
            <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email Address</th>
                <th className="px-5 py-3.5">Assigned Role</th>
                {isSuperAdmin && <th className="px-5 py-3.5">Organization</th>}
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Added Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
              {loading ? (
                <tr>
                  <td colSpan={isSuperAdmin ? 7 : 6} className="p-0">
                    <TableRowsSkeleton rows={8} cols={isSuperAdmin ? 7 : 6} />
                  </td>
                </tr>
              ) : emails.length === 0 ? (
                <tr>
                  <td colSpan={isSuperAdmin ? 7 : 6} className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
                    <Shield size={36} className="mx-auto mb-2 opacity-40 text-stone-400" />
                    No authorized emails found matching your filters.
                  </td>
                </tr>
              ) : (
                emails.map((item) => (
                  <tr key={item._id} className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-stone-900 dark:text-stone-100">{item.fullName}</div>
                      {item.role === 'student' && item.rollNumber ? (
                        <div className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono mt-0.5">{item.rollNumber}</div>
                      ) : (
                        <div className="text-xs text-stone-400 dark:text-stone-500 font-ibm-mono">—</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-ibm-mono text-stone-700 dark:text-stone-300 text-xs">
                      {item.email}
                    </td>
                    <td className="px-5 py-3.5">
                      {<RoleBadge role={item.role} withIcon={false} />}
                    </td>
                    {isSuperAdmin && (
                      <td className="px-5 py-3.5">
                        {item.collegeId ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
                            <Building2 size={12} className="text-purple-600 dark:text-purple-400" />
                            <span>{item.collegeId.name}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-stone-400 font-ibm-mono">—</span>
                        )}
                      </td>
                    )}
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleToggleActive(item)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-ibm-mono font-medium cursor-pointer transition-colors ${
                          item.isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-700'
                        }`}
                        title="Click to toggle status"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${item.isActive ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-stone-400'}`} />
                        {item.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(item._id, item.email)}
                        className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors cursor-pointer"
                        title="Remove from allowlist"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {loadingMore && (
          <div className="border-t border-[#e0dbce]/60 dark:border-[#292524]/60">
            <TableRowsSkeleton rows={4} cols={isSuperAdmin ? 7 : 6} />
          </div>
        )}

        <div ref={loadMoreRef} className="h-1" />

        {/* Status Footer */}
        {!loading && pagination.total > 0 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
            <div>
              Loaded {emails.length} of {pagination.total} records
            </div>
            <div className="text-stone-500 dark:text-stone-400">
              {loadingMore ? 'Loading more records...' : hasMore ? 'Scroll down to load more' : 'All records loaded'}
            </div>
          </div>
        )}
      </div>

      {/* Add Single Email Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="card max-w-md w-full shadow-2xl relative animate-slide-up p-6">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer p-1"
            >
              <X size={18} />
            </button>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 mb-1 flex items-center gap-2">
              <UserPlus size={18} className="text-amber-700 dark:text-amber-400" />
              Authorize New Email
            </h3>
            <p className="text-stone-500 dark:text-stone-400 text-xs mb-4">
              Allows this campus member to register with their pre-assigned role.
            </p>

            {addError && (
              <div className="flex items-start gap-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-400 text-xs p-3 rounded-lg mb-4">
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="form-group">
                <label className="label">Full Name <span className="text-red-600">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={addForm.fullName}
                  onChange={(e) => setAddForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="input"
                />
              </div>

              <div className="form-group">
                <label className="label">Email Address <span className="text-red-600">*</span></label>
                <input
                  type="email"
                  required
                  placeholder="student@college.edu"
                  value={addForm.email}
                  onChange={(e) => setAddForm((p) => ({ ...p, email: e.target.value }))}
                  className="input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="label">Role <span className="text-red-600">*</span></label>
                  <select
                    value={addForm.role}
                    onChange={(e) => setAddForm((p) => ({ ...p, role: e.target.value }))}
                    className="input cursor-pointer font-ibm-mono text-xs"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="label">Roll Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. CS2024-001"
                    value={addForm.rollNumber}
                    onChange={(e) => setAddForm((p) => ({ ...p, rollNumber: e.target.value }))}
                    className="input font-ibm-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                  disabled={addLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={addLoading}
                >
                  {addLoading ? 'Saving...' : 'Authorize Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Bulk Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="card max-w-lg w-full shadow-2xl relative animate-slide-up max-h-[90vh] overflow-y-auto p-6">
            <button
              onClick={() => setShowImportModal(false)}
              className="absolute right-4 top-4 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer p-1"
            >
              <X size={18} />
            </button>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 mb-1 flex items-center gap-2">
              <Upload size={18} className="text-amber-700 dark:text-amber-400" />
              Bulk Import Authorized Emails
            </h3>
            <p className="text-stone-500 dark:text-stone-400 text-xs mb-4">
              Upload a CSV containing email addresses, assigned roles, and student names.
            </p>

            {/* Sample guide */}
            <div className="bg-[#f6f4ee] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] rounded-lg p-3 mb-4 text-xs font-ibm-mono">
              <div className="flex items-center justify-between mb-1.5 font-ibm-sans">
                <span className="font-semibold text-stone-800 dark:text-stone-200">Required CSV Columns:</span>
                <button
                  type="button"
                  onClick={handleDownloadSample}
                  className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold inline-flex items-center gap-1 font-ibm-mono cursor-pointer"
                >
                  <Download size={13} /> Download Sample
                </button>
              </div>
              <code className="text-stone-700 dark:text-stone-300 font-mono block bg-white dark:bg-[#0c0a09] px-2 py-1 rounded border border-[#e0dbce] dark:border-[#292524]">
                email,role,fullName,rollNumber
              </code>
            </div>

            {/* Dropzone */}
            <form onSubmit={handleImportSubmit} className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0]) setCsvFile(e.dataTransfer.files[0]);
                }}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                  csvFile
                    ? 'border-amber-600 bg-amber-500/5 dark:bg-amber-500/10'
                    : 'border-[#cac4b5] dark:border-[#292524] hover:border-amber-600 dark:hover:border-amber-500 bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => {
                    if (e.target.files?.[0]) setCsvFile(e.target.files[0]);
                  }}
                  className="hidden"
                />
                {csvFile ? (
                  <div className="flex flex-col items-center">
                    <FileText className="text-amber-700 dark:text-amber-400 mb-2" size={32} />
                    <p className="text-stone-900 dark:text-stone-100 text-sm font-semibold">{csvFile.name}</p>
                    <p className="text-stone-500 dark:text-stone-400 text-xs font-ibm-mono mt-0.5">
                      {(csvFile.size / 1024).toFixed(1)} KB — Click to change file
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="text-stone-400 dark:text-stone-500 mb-2" size={32} />
                    <p className="text-stone-700 dark:text-stone-300 text-sm font-medium">
                      Drag and drop your .csv file here
                    </p>
                    <p className="text-stone-500 dark:text-stone-400 text-xs mt-1">or click to browse from your device</p>
                  </div>
                )}
              </div>

              {/* Import Results Banner */}
              {importResult && (
                <div className="space-y-2 animate-fade-in text-xs font-ibm-mono">
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 rounded-lg">
                    <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
                    <span>{importResult.inserted} new authorized email(s) successfully added.</span>
                  </div>

                  {importResult.duplicates?.length > 0 && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-300 rounded-lg">
                      <span className="font-semibold">{importResult.duplicates.length} duplicate email(s) skipped:</span>
                      <div className="mt-1 text-[11px] text-amber-800 dark:text-amber-400 truncate">
                        {importResult.duplicates.join(', ')}
                      </div>
                    </div>
                  )}

                  {importResult.errors?.length > 0 && (
                    <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300 rounded-lg max-h-36 overflow-y-auto">
                      <span className="font-semibold">{importResult.errors.length} row error(s):</span>
                      <ul className="mt-1 space-y-1 list-disc list-inside">
                        {importResult.errors.map((err, idx) => (
                          <li key={idx}>
                            Row {err.row}: {err.reason} {err.email && `(${err.email})`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="btn-secondary"
                  disabled={importLoading}
                >
                  {importResult ? 'Close' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={!csvFile || importLoading}
                >
                  {importLoading ? 'Processing...' : 'Upload & Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEmailsPage;
