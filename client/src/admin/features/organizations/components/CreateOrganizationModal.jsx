import { useState } from 'react';
import {
  X, Building2, User, Mail, Key, Shield,
  Check, Copy, Send, Eye, EyeOff, AlertCircle
} from 'lucide-react';
import platformService from '@/admin/services/platformService';
import toast from 'react-hot-toast';

const PLAN_OPTIONS = [
  { code: 'trial', label: 'Trial (100 students, 5k runs/mo)', maxStudents: 100, judgeRuns: 5000 },
  { code: 'standard', label: 'Standard (1,000 students, 100k runs/mo)', maxStudents: 1000, judgeRuns: 100000 },
  { code: 'pro', label: 'Pro (5,000 students, 500k runs/mo)', maxStudents: 5000, judgeRuns: 500000 },
  { code: 'enterprise', label: 'Enterprise (Custom Capacity)', maxStudents: 20000, judgeRuns: 2000000 },
];

export const CreateOrganizationModal = ({ isOpen, onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    organizationType: 'college',
    name: '',
    code: '',
    slug: '',
    domain: '',
    timezone: 'Asia/Kolkata',
    planCode: 'trial',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    sendBrevoEmail: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleNameChange = (e) => {
    const val = e.target.value;
    const autoCode = val
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 10);
    const autoSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

    setFormData((prev) => ({
      ...prev,
      name: val,
      code: prev.code ? prev.code : autoCode,
      slug: prev.slug ? prev.slug : autoSlug,
    }));
  };

  const handleGeneratePassword = () => {
    const random = crypto.getRandomValues(new Uint8Array(12));
    const tempPass = `A9!${Array.from(random, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
    setFormData((prev) => ({ ...prev, adminPassword: tempPass }));
    toast.success('Generated temporary password!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim() || !formData.adminEmail.trim()) {
      toast.error('Please fill in organization name, code, and admin email.');
      return;
    }

    setLoading(true);
    try {
      const selectedPlan = PLAN_OPTIONS.find((p) => p.code === formData.planCode) || PLAN_OPTIONS[0];

      const payload = {
        organizationType: formData.organizationType,
        name: formData.name.trim(),
        code: formData.code.toLowerCase().trim(),
        slug: (formData.slug || formData.code).toLowerCase().trim(),
        domain: formData.domain ? formData.domain.toLowerCase().trim() : null,
        timezone: formData.timezone,
        adminName: formData.adminName.trim() || 'Organization Admin',
        adminEmail: formData.adminEmail.toLowerCase().trim(),
        adminPassword: formData.adminPassword.trim() || undefined,
        plan: {
          code: selectedPlan.code,
          maxStudents: selectedPlan.maxStudents,
          judgeRunsPerMonth: selectedPlan.judgeRuns,
        },
        sendBrevoEmail: formData.sendBrevoEmail,
      };

      const res = await platformService.createOrganization(payload);
      setCreatedResult(res.data);
      toast.success(`Organization ${formData.name} created successfully!`);
      if (onCreated) onCreated();
    } catch (err) {
      toast.error(err.message || 'Failed to create organization.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!createdResult) return;
    const text = `BinariKode Organization Credentials:\nOrganization: ${createdResult.college.name}\nCode: ${createdResult.college.code}\nAdmin Email: ${createdResult.admin?.email}\nPassword: ${createdResult.tempPassword || createdResult.mockPassword}\nLogin: ${window.location.origin}/login?college=${createdResult.college.code}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Credentials copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleClose = () => {
    setCreatedResult(null);
    setFormData({
      organizationType: 'college',
      name: '',
      code: '',
      slug: '',
      domain: '',
      timezone: 'Asia/Kolkata',
      planCode: 'trial',
      adminName: '',
      adminEmail: '',
      adminPassword: '',
      sendBrevoEmail: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in font-ibm-sans">
      <div className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden max-h-[92vh] flex flex-col transition-colors">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e0dbce] dark:border-[#292524] flex items-center justify-between bg-[#fbfaf7] dark:bg-[#1a1816]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-600/10 dark:bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
              <Building2 size={19} />
            </div>
            <div>
              <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base leading-tight">
                {createdResult ? 'Organization Provisioned' : 'Onboard New Organization'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {createdResult ? 'Share credentials with the organisation administrator' : 'Configure tenant, initial admin, and Brevo dispatch'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto">
          {createdResult ? (
            /* Success Screen with Copyable Credentials */
            <div className="space-y-5 animate-fade-in">
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-900 dark:text-emerald-300 text-sm">
                    {createdResult.college.name} is now Live
                  </h4>
                  <p className="text-xs text-emerald-800 dark:text-emerald-400 mt-0.5 leading-relaxed">
                    Tenant isolation boundaries and administrative privileges have been provisioned in the database.
                  </p>
                </div>
              </div>

              {/* Credential Card */}
              <div className="p-5 rounded-xl bg-[#f6f4ee] dark:bg-[#1a1816] border border-[#e0dbce] dark:border-[#292524] space-y-3 font-ibm-mono">
                <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2.5">
                  <span className="text-xs text-stone-500 uppercase tracking-wider">Access Credentials</span>
                  <button
                    onClick={handleCopyCredentials}
                    className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 hover:underline font-ibm-sans font-medium cursor-pointer"
                  >
                    {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                    {copied ? 'Copied!' : 'Copy All Details'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <span className="text-stone-500 font-ibm-sans">Org Code:</span>
                  <span className="col-span-2 font-bold text-amber-700 dark:text-amber-400 select-all">
                    {createdResult.college.code}
                  </span>

                  <span className="text-stone-500 font-ibm-sans">Admin Email:</span>
                  <span className="col-span-2 text-stone-900 dark:text-stone-100 select-all">
                    {createdResult.admin?.email}
                  </span>

                  <span className="text-stone-500 font-ibm-sans">Password:</span>
                  <span className="col-span-2 font-bold text-stone-900 dark:text-stone-100 select-all bg-stone-200/60 dark:bg-stone-800/80 px-2 py-0.5 rounded w-fit">
                    {createdResult.tempPassword || createdResult.mockPassword}
                  </span>

                  <span className="text-stone-500 font-ibm-sans">Login URL:</span>
                  <span className="col-span-2 text-stone-600 dark:text-stone-400 truncate select-all">
                    {window.location.origin}/login?college={createdResult.college.code}
                  </span>
                </div>
              </div>

              {/* Brevo Delivery Status */}
              <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-[#1a1816] border border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Send size={15} className="text-amber-600 dark:text-amber-400" />
                  <span className="font-medium text-stone-700 dark:text-stone-300">Brevo Mode Delivery:</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full font-ibm-mono text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  {createdResult.brevoDelivery?.mode === 'brevo_live' ? 'Delivered via SMTP' : 'Credentials Provisioned'}
                </span>
              </div>

              <div className="pt-2 flex justify-end">
                <button onClick={handleClose} className="btn-primary w-full py-2.5 cursor-pointer">
                  Done & Return to Organizations
                </button>
              </div>
            </div>
          ) : (
            /* Creation Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm font-semibold">Organisation type
                <select aria-label="Organisation type" className="input mt-2" value={formData.organizationType} onChange={(event) => setFormData({ ...formData, organizationType: event.target.value })}>
                  <option value="college">College or large institute</option>
                  <option value="individual">Individual educator or small organisation</option>
                </select>
              </label>
              {formData.organizationType === 'individual' && <p className="text-sm text-stone-500">The purchaser gets a teaching workspace to invite teachers and students, create assessments, and review submissions. Departments and HOD accounts are not required.</p>}

              {/* Organization Info */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5 font-ibm-mono">
                  <Building2 size={13} /> Organization Profile
                </h4>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Organization Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Delhi Technological University"
                    value={formData.name}
                    onChange={handleNameChange}
                    className="input text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Organization Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. dtu"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })}
                      className="input text-xs font-ibm-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Slug / Subdomain
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. dtu-delhi"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                      className="input text-xs font-ibm-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Subscription Plan Tier
                  </label>
                  <select
                    value={formData.planCode}
                    onChange={(e) => setFormData({ ...formData, planCode: e.target.value })}
                    className="input text-xs"
                  >
                    {PLAN_OPTIONS.map((plan) => (
                      <option key={plan.code} value={plan.code}>
                        {plan.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Organization Administrator Info */}
              <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800">
                <h4 className="text-[11px] font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5 font-ibm-mono">
                  <User size={13} /> Organization Administrator
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Admin Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Rajesh Sharma"
                      value={formData.adminName}
                      onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                      className="input text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                      Admin Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. admin@dtu.ac.in"
                      value={formData.adminEmail}
                      onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                      className="input text-xs"
                    />
                  </div>
                </div>

                {/* Password & Generator */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      Temporary Admin Password
                    </label>
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Auto-Generate
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter temporary password or click auto-generate"
                      value={formData.adminPassword}
                      onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                      className="input pr-10 font-ibm-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Brevo Mode Toggle */}
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Send size={16} className="text-amber-600 dark:text-amber-400" />
                    <div>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
                        Brevo Mode Transmission
                      </span>
                      <span className="text-[11px] text-stone-500 dark:text-stone-400">
                        Dispatch email with login credentials to admin email
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.sendBrevoEmail}
                    onChange={(e) => setFormData({ ...formData, sendBrevoEmail: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={loading}
                  className="btn-secondary btn-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary btn-sm cursor-pointer font-semibold"
                >
                  {loading ? 'Provisioning...' : 'Provision Organization'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateOrganizationModal;
