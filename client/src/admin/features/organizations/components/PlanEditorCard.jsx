import { useState, useEffect, useCallback } from 'react';
import { Shield, Pencil, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import platformService from '@/admin/services/platformService';

// Fixed tiers. Enterprise is custom: its limits are typed in by the super admin.
const PRESETS = [
  { code: 'trial', label: 'Trial', maxStudents: 100, maxTeachers: 20, judgeRunsPerMonth: 5000 },
  { code: 'standard', label: 'Standard', maxStudents: 1000, maxTeachers: 50, judgeRunsPerMonth: 100000 },
  { code: 'pro', label: 'Pro', maxStudents: 5000, maxTeachers: 150, judgeRunsPerMonth: 500000 },
  { code: 'enterprise', label: 'Enterprise', maxStudents: 20000, maxTeachers: 500, judgeRunsPerMonth: 2000000 },
];

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

const Row = ({ label, children }) => (
  <div className="flex justify-between items-center py-1.5 border-b border-stone-200 dark:border-stone-800 last:border-0">
    <span className="text-stone-500">{label}</span>
    {children}
  </div>
);

const inputCls =
  'w-36 text-right px-2 py-1 rounded border border-[#cac4b5] dark:border-stone-700 bg-white dark:bg-stone-900 font-ibm-mono text-xs';

export default function PlanEditorCard({ collegeId, plan, onSaved, openSignal = 0 }) {
  const [seats, setSeats] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  const loadSeats = useCallback(async () => {
    try {
      const res = await platformService.getOrganizationSeats(collegeId);
      setSeats(res.data);
    } catch {
      setSeats(null);
    }
  }, [collegeId]);

  useEffect(() => {
    loadSeats();
  }, [loadSeats, plan?.maxStudents]);

  const startEdit = () => {
    const known = PRESETS.some((p) => p.code === plan?.code);
    setForm({
      code: known ? plan.code : 'enterprise',
      maxStudents: plan?.maxStudents ?? 100,
      maxTeachers: plan?.maxTeachers ?? 20,
      judgeRunsPerMonth: plan?.judgeRunsPerMonth ?? 5000,
      expiresAt: toDateInput(plan?.expiresAt),
      price: plan?.price ?? 0,
      currency: plan?.currency || 'INR',
      billingCycle: plan?.billingCycle || 'yearly',
    });
    setEditing(true);
  };

  // "Edit subscription" button on the college page opens edit mode
  useEffect(() => {
    if (openSignal > 0) startEdit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);

  const isEnterprise = form.code === 'enterprise';

  // Choosing a preset plan fixes its limits; Enterprise keeps current numbers editable.
  const choosePlan = (code) => {
    const p = PRESETS.find((x) => x.code === code);
    if (!p) return;
    if (code === 'enterprise') {
      setForm({ ...form, code });
    } else {
      setForm({ ...form, code, maxStudents: p.maxStudents, maxTeachers: p.maxTeachers, judgeRunsPerMonth: p.judgeRunsPerMonth });
    }
  };

  const save = async () => {
    if (isEnterprise) {
      const n = Number(form.maxStudents);
      if (!Number.isInteger(n) || n < 1) {
        toast.error('Enter the number of students for the Enterprise plan.');
        return;
      }
    }
    setSaving(true);
    try {
      const res = await platformService.updateOrganizationPlan(collegeId, {
        code: form.code,
        maxStudents: Number(form.maxStudents),
        maxTeachers: Number(form.maxTeachers),
        judgeRunsPerMonth: Number(form.judgeRunsPerMonth),
        expiresAt: form.expiresAt || undefined,
        price: Number(form.price) || 0,
        currency: form.currency,
        billingCycle: form.billingCycle,
      });
      toast.success('Plan updated.');
      if (res.data?.warning) toast(res.data.warning, { icon: '⚠️', duration: 7000 });
      setEditing(false);
      onSaved?.();
      loadSeats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update plan.');
    } finally {
      setSaving(false);
    }
  };

  const num = (k) => (
    <input
      type="number"
      min="1"
      className={inputCls}
      value={form[k]}
      onChange={(e) => setForm({ ...form, [k]: e.target.value })}
    />
  );

  const pct = seats ? Math.min(100, Math.round((seats.usedSeats / Math.max(1, seats.maxStudents)) * 100)) : 0;

  return (
    <div className="p-5 rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] space-y-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Shield size={16} className="text-amber-600" /> Plan Entitlements
        </h4>
        {!editing ? (
          <button onClick={startEdit} className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline cursor-pointer bg-transparent border-0">
            <Pencil size={13} /> Edit plan
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} disabled={saving} className="inline-flex items-center gap-1 text-xs text-stone-500 cursor-pointer bg-transparent border-0">
              <X size={13} /> Cancel
            </button>
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded bg-amber-700 text-white cursor-pointer border-0 disabled:opacity-60">
              <Save size={13} /> {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {seats && (
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-stone-500">Student seats</span>
            <span className="font-ibm-mono font-bold text-stone-900 dark:text-stone-100">
              {seats.usedSeats.toLocaleString()} / {seats.maxStudents.toLocaleString()}
            </span>
          </div>
          <div className="h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
            <div className={`h-full ${pct >= 100 ? 'bg-red-600' : pct >= 85 ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${pct}%` }} />
          </div>
          <p className="text-[11px] text-stone-500 mt-1.5">
            {seats.activeStudents.toLocaleString()} active + {seats.pendingInvites.toLocaleString()} pending invitations ·{' '}
            {seats.remainingSeats.toLocaleString()} remaining. Admins, HODs and teachers are not counted.
          </p>
        </div>
      )}

      {editing && isEnterprise && (
        <p className="text-[11px] text-amber-700 dark:text-amber-400 -mb-2">
          Enterprise is custom: enter the exact number of students this college has purchased.
        </p>
      )}

      <div className="text-xs">
        <Row label="Subscription Plan">
          {editing ? (
            <select className={inputCls} value={form.code} onChange={(e) => choosePlan(e.target.value)}>
              {PRESETS.map((p) => <option key={p.code} value={p.code}>{p.label}</option>)}
            </select>
          ) : (
            <span className="font-bold uppercase font-ibm-mono text-stone-900 dark:text-stone-100">{plan?.code}</span>
          )}
        </Row>
        <Row label="Price">
          {editing ? (
            <span className="flex gap-1">
              <input type="number" min="0" className="w-24 text-right px-2 py-1 rounded border border-[#cac4b5] dark:border-stone-700 bg-white dark:bg-stone-900 font-ibm-mono text-xs" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <input className="w-14 text-center px-1 py-1 rounded border border-[#cac4b5] dark:border-stone-700 bg-white dark:bg-stone-900 font-ibm-mono text-xs uppercase" maxLength={3} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })} />
              <select className="px-1 py-1 rounded border border-[#cac4b5] dark:border-stone-700 bg-white dark:bg-stone-900 text-xs" value={form.billingCycle} onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}>
                <option value="monthly">/ month</option>
                <option value="yearly">/ year</option>
                <option value="one_time">one-time</option>
                <option value="custom">custom</option>
              </select>
            </span>
          ) : (
            <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">
              {plan?.price ? `${plan.currency || 'INR'} ${Number(plan.price).toLocaleString()}` : 'Not set'}
              {plan?.price ? ` / ${({ monthly: 'month', yearly: 'year', one_time: 'one-time', custom: 'custom' })[plan.billingCycle || 'yearly']}` : ''}
            </span>
          )}
        </Row>
        <Row label="Student Capacity">
          {editing && isEnterprise ? num('maxStudents') : editing ? <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">{Number(form.maxStudents).toLocaleString()} seats</span> : <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">{plan?.maxStudents?.toLocaleString()} seats</span>}
        </Row>
        <Row label="Teacher Capacity">
          {editing && isEnterprise ? num('maxTeachers') : editing ? <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">{Number(form.maxTeachers).toLocaleString()} seats</span> : <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">{plan?.maxTeachers?.toLocaleString()} seats</span>}
        </Row>
        <Row label="Monthly Code Executions">
          {editing && isEnterprise ? num('judgeRunsPerMonth') : editing ? <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">{Number(form.judgeRunsPerMonth).toLocaleString()} runs/mo</span> : <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">{plan?.judgeRunsPerMonth?.toLocaleString()} runs/mo</span>}
        </Row>
        <Row label="Plan Expires">
          {editing ? (
            <input type="date" className={inputCls} value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
          ) : (
            <span className="font-bold font-ibm-mono text-stone-900 dark:text-stone-100">{plan?.expiresAt ? new Date(plan.expiresAt).toLocaleDateString() : '—'}</span>
          )}
        </Row>
      </div>
    </div>
  );
}
