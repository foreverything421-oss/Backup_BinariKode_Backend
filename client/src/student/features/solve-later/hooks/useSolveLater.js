import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/auth/hooks/useAuth';
import { studentService } from '@/student/services/studentService';
import toast from 'react-hot-toast';

export function useSolveLater(questionIds) {
  const { user } = useAuth();
  const identity = `${user?.collegeId || ''}:${user?._id || ''}`;
  const key = [...new Set(questionIds.filter(Boolean))].sort().join(',');
  const [snapshot, setSnapshot] = useState(null);
  const [pending, setPending] = useState({});
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  const locks = useRef(new Set());
  const activeIdentity = useRef(identity);
  useEffect(() => { activeIdentity.current = identity; return () => { activeIdentity.current = null; }; }, [identity]);
  const refresh = useCallback(() => setRevision(n => n + 1), []);

  const requestKey = `${identity}:${key}:${revision}`;
  const states = snapshot?.key === requestKey ? snapshot.states : {};
  const error = snapshot?.key === requestKey && snapshot.error;

  useEffect(() => {
    const version = ++generation.current;
    let cancelled = false;
    const load = async () => {
      const ids = key ? key.split(',') : [];
      const next = {};
      try {
        for (let i = 0; i < ids.length; i += 100) {
          const batch = ids.slice(i, i + 100);
          const { data } = await studentService.getSavedQuestionStatus(batch);
          if (cancelled || generation.current !== version) return;
          const visible = new Set(data.data.visibleQuestionIds);
          const saved = new Set(data.data.savedQuestionIds);
          batch.forEach(id => { next[id] = { visible: visible.has(id), saved: saved.has(id) }; });
        }
        if (!cancelled && generation.current === version) setSnapshot({ key: requestKey, states: next, error: false });
      } catch {
        if (!cancelled && generation.current === version) setSnapshot({ key: requestKey, states: {}, error: true });
      }
    };
    load();
    return () => { cancelled = true; };
  }, [key, requestKey]);

  const toggle = async (id, currentSaved = states[id]?.saved) => {
    const lock = `${identity}:${id}`;
    if (!id || locks.current.has(lock) || typeof currentSaved !== 'boolean') return false;
    locks.current.add(lock);
    setPending(prev => ({ ...prev, [id]: true }));
    ++generation.current;
    setSnapshot(null);
    try {
      if (currentSaved) await studentService.removeSavedQuestion(id);
      else await studentService.saveQuestion(id);
      if (activeIdentity.current !== identity) return false;
      toast.success(currentSaved ? 'Removed from Solve later' : 'Saved for later');
      return true;
    } catch {
      if (activeIdentity.current === identity) toast.error('Could not update Solve later. Please retry.');
      return false;
    } finally {
      locks.current.delete(lock);
      if (activeIdentity.current === identity) {
        setPending(prev => ({ ...prev, [id]: false }));
        refresh();
      }
    }
  };
  return { states, pending, error, refresh, toggle };
}
