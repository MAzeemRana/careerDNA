'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import JobCard from '../../components/JobCard';
import { useAuth } from '../../components/AuthProvider';

function JobsBrowser() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState(params.get('q') || '');
  const [location, setLocation] = useState(params.get('location') || '');
  const [workplace, setWorkplace] = useState(params.get('workplace') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setQ(params.get('q') || '');
    setLocation(params.get('location') || '');
    setWorkplace(params.get('workplace') || '');
    setCategory(params.get('category') || '');
  }, [params]);

  useEffect(() => {
    const searchParams = new URLSearchParams();
    if (q) searchParams.set('q', q);
    if (location) searchParams.set('location', location);
    if (workplace) searchParams.set('workplace', workplace);
    if (category) searchParams.set('category', category);
    const next = searchParams.toString();
    router.replace(next ? `/jobs?${next}` : '/jobs', { scroll: false });

    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    fetch(`/api/jobs?${searchParams}`, { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => setJobs(data.jobs || []))
      .catch((error) => { if (error.name !== 'AbortError') setFailed(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [q, location, workplace, category, router]);

  const categories = useMemo(() => ['All categories', ...new Set(['Engineering', 'Design', 'Marketing', 'Data & Analytics', 'People', 'Customer Success', 'Finance'])], []);
  const clear = () => { setQ(''); setLocation(''); setWorkplace(''); setCategory(''); };

  return <div className="page-shell">
    <section className="page-hero compact-hero">
      <p className="eyebrow"><span className="eyebrow-dot"/> YOUR NEXT MOVE</p>
      <h1>Find a role that <em>fits.</em></h1>
      <p>Search openings by title, company, place, or how you want to work.</p>
    </section>

    <div className="jobs-layout">
      <aside className="filter-panel" aria-label="Job filters">
        <div className="filter-heading"><SlidersHorizontal size={18} aria-hidden="true"/><strong>Refine your search</strong></div>
        <label className="filter-label">Keyword<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title or company"/></label>
        <label className="filter-label">Location<input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or remote"/></label>
        <label className="filter-label">Category<select value={category || 'All categories'} onChange={(e) => setCategory(e.target.value === 'All categories' ? '' : e.target.value)}>{categories.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        <label className="filter-label">Work style<select value={workplace} onChange={(e) => setWorkplace(e.target.value)}><option value="">Any work style</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
        <button className="clear-filters" onClick={clear}>Clear all filters</button>
      </aside>

      <section className="results-column" aria-labelledby="results-heading" aria-busy={loading}>
        <div className="results-head">
          <div><h2 id="results-heading">Open positions</h2><p>{loading ? 'Searching…' : `${jobs.length} opportunit${jobs.length === 1 ? 'y' : 'ies'} to explore`}</p></div>
        </div>
        {!user && <p className="signin-hint">Saved jobs stick around on this device. <a href="/login">Log in</a> to keep them on your account.</p>}
        {loading ? <div className="job-grid" aria-hidden="true">{[1, 2, 3, 4].map((n) => <div className="skeleton-card" key={n}/>)}</div>
          : failed ? <div className="empty-state"><Search/><h3>Search didn’t load</h3><p>Check your connection and try again.</p><button className="button-secondary" onClick={() => window.location.reload()}>Reload</button></div>
          : jobs.length ? <div className="job-grid">{jobs.map((job) => <JobCard key={job.id} job={job}/>)}</div>
          : <div className="empty-state"><Search/><h3>No roles found</h3><p>Try broadening your search or clearing a filter.</p><button className="button-secondary" onClick={clear}>Show all jobs</button></div>}
      </section>
    </div>
  </div>;
}

export default function JobsPage() {
  return <Suspense fallback={<div className="page-shell detail-loading">Loading jobs…</div>}><JobsBrowser/></Suspense>;
}
