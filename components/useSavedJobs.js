'use client';

import { useCallback, useEffect, useState } from 'react';
const KEY = 'RAFA Associates-saved';
function read() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }
export function useSavedJobs() {
  const [ids, setIds] = useState([]);
  useEffect(() => { setIds(read()); const update = () => setIds(read()); window.addEventListener('saved-jobs-updated', update); window.addEventListener('storage', update); return () => {window.removeEventListener('saved-jobs-updated', update);window.removeEventListener('storage', update);}; }, []);
  const toggle = useCallback((id) => { const before = read(); const next = before.includes(id) ? before.filter((x) => x !== id) : [...before, id]; localStorage.setItem(KEY, JSON.stringify(next)); setIds(next); window.dispatchEvent(new Event('saved-jobs-updated')); }, []);
  return { ids, has: (id) => ids.includes(id), toggle };
}
