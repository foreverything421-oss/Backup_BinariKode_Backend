import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/auth/hooks/useAuth';
import api from '@/shared/services/api';
import toast from 'react-hot-toast';

export default function MicroHubPage({ initialRole = 'student' }) {
  const { user } = useAuth();
  const isSuper = user?.role === 'super_admin';
  const manageOwn = !isSuper && user?.hubManagement;
  const canManage = isSuper || manageOwn;
  const canChooseOtp = isSuper || user?.hubOwner;
  const canInviteStaff = isSuper || user?.role === 'college_admin';
  const invitationBase = useCallback((id) => isSuper ? `/platform/micro-hubs/${id}/invitations` : '/micro-hub/invitations', [isSuper]);
  const [hubs, setHubs] = useState([]);
  const [hubId, setHubId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(initialRole);
  const [requireOtp, setRequireOtp] = useState(true);
  const [members, setMembers] = useState({ items: [], page: 1, totalPages: 1 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const selected = hubs.find((hub) => hub._id === hubId);

  useEffect(() => {
    let cancelled = false;
    api.get(isSuper ? '/platform/micro-hubs' : '/micro-hub').then(({ data }) => {
      if (cancelled) return;
      const items = isSuper ? data.data : [data.data];
      setHubs(items); setHubId(items[0]?._id || '');
    }).catch((err) => { if (!cancelled) setError(err.message || 'Could not load Micro Hub.'); });
    return () => { cancelled = true; };
  }, [isSuper]);

  useEffect(() => {
    if (!canManage || !hubId) return;
    let cancelled = false;
    setMembers({ items: [], page: 1, totalPages: 1 });
    api.get(invitationBase(hubId)).then(({ data }) => {
      if (!cancelled) setMembers(data.data);
    }).catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [hubId, invitationBase, canManage]);

  const run = async (action) => {
    setBusy(true); setError('');
    try { await action(); } catch (err) { setError(err.message || 'Could not save the change.'); }
    finally { setBusy(false); }
  };
  const loadMembers = async (page = 1) => {
    const { data } = await api.get(invitationBase(hubId), { params: { page } });
    setMembers(data.data);
  };
  const openWorkspace = (path) => {
    localStorage.setItem('collegeCode', selected.code);
    window.location.assign(`${path}${path.includes('?') ? '&' : '?'}college=${encodeURIComponent(selected.code)}`);
  };
  return <div className="space-y-6">
    <div><h1 className="text-2xl font-bold">{manageOwn ? 'Team & Students' : 'Micro Hub'}</h1><p className="text-sm text-stone-500 mt-2">An isolated workspace for your students, co-admins, and assessments.</p></div>
    {error && <p role="alert" className="text-red-600 border border-red-400 rounded-lg p-3">{error}</p>}
    {isSuper && <form className="card flex gap-3 items-end flex-wrap" onSubmit={(event) => {
      event.preventDefault(); run(async () => {
        const { data } = await api.post('/platform/micro-hubs', { name });
        setHubs((previous) => [data.data, ...previous]); setHubId(data.data._id); setName(''); toast.success('Micro Hub created.');
      });
    }}><label className="flex-1 min-w-0">New hub name<input required minLength={3} maxLength={150} className="input mt-1" value={name} onChange={(event) => setName(event.target.value)} /></label><button disabled={busy} className="btn-primary">Create Micro Hub</button></form>}
    {hubs.length > 0 && <div className="card space-y-4">
      <label className="block">Selected hub<select aria-label="Selected hub" className="input mt-1" value={hubId} disabled={busy || !isSuper} onChange={(event) => setHubId(event.target.value)}>{hubs.map((hub) => <option value={hub._id} key={hub._id}>{hub.name}</option>)}</select></label>
      <p className="text-sm text-stone-500">Questions, assessments, students, and results stay inside this hub.</p>
      <div className="flex gap-3 flex-wrap"><button disabled={!selected} className="btn-primary" onClick={() => openWorkspace('/teacher/tests')}>Manage assessments</button><button disabled={!selected} className="btn-secondary" onClick={() => openWorkspace(isSuper ? `/admin/questions?collegeId=${selected._id}&hub=1` : '/teacher/questions')}>Manage questions</button></div>
    </div>}
    {canManage && hubId && <>
      <form className="card space-y-4" onSubmit={(event) => {
        event.preventDefault(); run(async () => {
          const emails = manageOwn ? [...new Set(email.split(/[\s,;]+/).filter(Boolean))] : [email];
          if (emails.length > 100) throw new Error('Add at most 100 emails at a time.');
          if (manageOwn && emails.length > 1) {
            const { data } = await api.post(`${invitationBase(hubId)}/batch`, { emails, role, requireOtp });
            setEmail(data.data.errors.map((item) => item.email).join('\n'));
            if (data.data.errors.length) setError(data.data.errors.map((item) => `${item.email}: ${item.message}`).join(' '));
            toast.success(`${data.data.inserted.length} emails added.`);
          } else {
            await api.post(invitationBase(hubId), { email: emails[0], role, requireOtp }); setEmail('');
            toast.success('Email onboarded. Share its registration link.');
          }
          await loadMembers();
        });
      }}>
        <h2 className="font-bold">Onboard by email</h2>
        <label className="block">{manageOwn ? 'Emails (one per line, up to 100)' : 'Email'}{manageOwn
          ? <textarea required maxLength={25400} rows={4} className="input mt-1" value={email} onChange={(event) => setEmail(event.target.value)} />
          : <input type="email" required maxLength={254} className="input mt-1" value={email} onChange={(event) => setEmail(event.target.value)} />}</label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label>Access<select aria-label="Access" className="input mt-1" value={role} onChange={(event) => setRole(event.target.value)}><option value="student">Student</option>{canInviteStaff && (manageOwn || selected?.ownerId) && <option value="teacher">Teacher</option>}{(isSuper || user?.hubOwner) && <option value="college_admin">Co-admin</option>}</select></label>
          <label>Email verification<select aria-label="Email verification" className="input mt-1" value={String(requireOtp)} disabled={!canChooseOtp} onChange={(event) => setRequireOtp(event.target.value === 'true')}><option value="true">Require email OTP</option><option value="false">Register without OTP</option></select></label>
        </div>
        {!requireOtp && <p className="text-sm text-amber-700">This email can register with a password without proving access to its inbox.</p>}
        <button disabled={busy} className="btn-primary">Add email</button>
      </form>
      <div className="card space-y-4">
        <h2 className="font-bold">Onboarded emails ({members.total || 0})</h2>
        {members.items.map((member) => <div className="border border-stone-400/30 rounded-lg p-3 space-y-2" key={member._id}>
          <div className="flex justify-between gap-2 flex-wrap"><strong className="break-all">{member.email}</strong><span>{member.isOwner ? 'Owner' : member.role === 'college_admin' ? 'Co-admin' : member.role === 'teacher' ? 'Teacher' : 'Student'} · {member.isActive ? member.status : 'revoked'}</span></div>
          <div className="flex gap-3 flex-wrap items-center">
            <label className="flex gap-2 items-center"><input type="checkbox" checked={member.requireOtp !== false} disabled={busy || !canChooseOtp || (member.isOwner && !isSuper)} onChange={(event) => run(async () => { await api.patch(`${invitationBase(hubId)}/${member._id}`, { requireOtp: event.target.checked }); await loadMembers(members.page); })} />Require OTP at registration</label>
            <button disabled={busy || (!isSuper && (member.isOwner || (member.role === 'college_admin' && !user?.hubOwner)))} className="btn-secondary btn-sm" onClick={() => run(async () => { await api.patch(`${invitationBase(hubId)}/${member._id}`, { isActive: !member.isActive }); await loadMembers(members.page); })}>{member.isActive ? 'Revoke access' : 'Reactivate access'}</button>
            {member.isActive && !member.provisioned && <button className="btn-secondary btn-sm" onClick={() => run(async () => { await navigator.clipboard.writeText(`${window.location.origin}/register?college=${encodeURIComponent(selected.code)}&email=${encodeURIComponent(member.email)}`); toast.success('Registration link copied.'); })}>Copy registration link</button>}
          </div>
        </div>)}
        {!members.items.length && <p className="text-sm text-stone-500">Add an email to get started.</p>}
        <div className="flex gap-3 items-center"><button disabled={busy || members.page <= 1} className="btn-secondary btn-sm" onClick={() => run(() => loadMembers(members.page - 1))}>Previous</button><span>{members.page} / {members.totalPages}</span><button disabled={busy || members.page >= members.totalPages} className="btn-secondary btn-sm" onClick={() => run(() => loadMembers(members.page + 1))}>Next</button></div>
      </div>
    </>}
  </div>;
}
