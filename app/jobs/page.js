'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, MapPin, SlidersHorizontal, BriefcaseBusiness } from 'lucide-react';
import JobCard from '../../components/JobCard';

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const params = new URLSearchParams(); if (q) params.set('q', q); if (location) params.set('location', location); if (workplace) params.set('workplace', workplace); if (category) params.set('category', category);
    setLoading(true); fetch(`/api/jobs?${params}`).then((r) => r.json()).then((d) => setJobs(d.jobs || [])).catch(() => setJobs([])).finally(() => setLoading(false));
  }, [q, location, workplace, category]);
  const categories = useMemo(() => ['All categories', ...new Set(jobs.map((j) => j.category))], [jobs]);
  return <div className="page-shell"><section className="page-hero compact-hero"><p className="eyebrow"><span className="eyebrow-dot"/> YOUR NEXT MOVE</p><h1>Find a role that <em>fits.</em></h1><p>Thoughtful opportunities from teams shaping what’s next.</p></section>
    <div className="jobs-layout"><aside className="filter-panel"><div className="filter-heading"><SlidersHorizontal size={18}/><strong>Refine your search</strong></div><label className="filter-label">Keyword<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title or company"/></label><label className="filter-label">Location<input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or remote"/></label><label className="filter-label">Category<select value={category} onChange={(e) => setCategory(e.target.value === 'All categories' ? '' : e.target.value)}>{categories.map((c) => <option key={c} value={c === 'All categories' ? '' : c}>{c}</option>)}</select></label><label className="filter-label">Work style<select value={workplace} onChange={(e) => setWorkplace(e.target.value)}><option value="">Any work style</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label><button className="clear-filters" onClick={() => {setQ('');setLocation('');setWorkplace('');setCategory('');}}>Clear all filters</button></aside>
    <section className="results-column"><div className="results-head"><div><h2>Open positions</h2><p>{jobs.length} opportunities to explore</p></div><span className="results-sort">Most relevant <span>⌄</span></span></div>{loading ? <div className="job-grid">{[1,2,3,4].map((n)=><div className="skeleton-card" key={n}/>)}</div> : jobs.length ? <div className="job-grid">{jobs.map((job)=><JobCard key={job.id} job={job}/>)}</div> : <div className="empty-state"><Search/><h3>No roles found</h3><p>Try broadening your search or clearing a filter.</p><button className="button-secondary" onClick={() => {setQ('');setLocation('');setWorkplace('');setCategory('');}}>Show all jobs</button></div>}</section></div>
  </div>;
}
