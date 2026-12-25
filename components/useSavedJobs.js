'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';

const KEY = 'careerdna-saved';

function readLocal() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeLocal(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Storage can be full or blocked; the in-memory list still works.
  }
}

export function useSavedJobs() {
  const { user, ready } = useAuth();
  const [ids, setIds] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      if (!ready) return;
      if (!user) {
        if (active) setIds(readLocal());
        return;
      }
      fetch('/api/saved')
        .then((r) => r.json())
        .then((data) => {
          if (!active) return;
          const serverIds = data.savedIds || [];
          // Carry anything saved before signing in over to the account.
          const pending = readLocal().filter((id) => !serverIds.includes(id));
          setIds([...serverIds, ...pending]);
          if (pending.length) {
            for (const id of pending) {
              fetch('/api/saved', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ jobId: id }),
              }).catch(() => {});
            }
            writeLocal([]);
          }
        })
        .catch(() => { if (active) setIds(readLocal()); });
    };
    load();
    const update = () => load();
    window.addEventListener('saved-jobs-updated', update);
    window.addEventListener('storage', update);
    return () => {
      active = false;
      window.removeEventListener('saved-jobs-updated', update);
      window.removeEventListener('storage', update);
    };
  }, [user, ready]);

  const toggle = useCallback(async (id) => {
    if (busy) return null;
    const isSaved = ids.includes(id);
    const next = isSaved ? ids.filter((x) => x !== id) : [...ids, id];
    setIds(next);

    if (!user) {
      writeLocal(next);
      window.dispatchEvent(new Event('saved-jobs-updated'));
      return isSaved ? 'removed' : 'saved-local';
    }

    setBusy(true);
    try {
      const response = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: id, saved: !isSaved }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not update saved jobs.');
      setIds(data.savedIds || next);
      return isSaved ? 'removed' : 'saved';
    } catch {
      setIds(ids);
      return 'error';
    } finally {
      setBusy(false);
    }
  }, [ids, user, busy]);

  return { ids, has: (id) => ids.includes(id), toggle, busy };
}
