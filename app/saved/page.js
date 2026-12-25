'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ArrowRight } from 'lucide-react';
import JobCard from '../../components/JobCard';
import { useSavedJobs } from '../../components/useSavedJobs';
import { useAuth } from '../../components/AuthProvider';

export default function SavedPage() {
  const { ids } = useSavedJobs();
  const { user, ready } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/jobs')
      .then((r) => r.json())
      .then((data) => { if (active) setJobs((data.jobs || []).filter((job) => ids.includes(job.id))); })
      .catch(() => { if (active) setJobs([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ids]);

  return <div className="page-shell">
    <section className="page-hero compact-hero">
      <p className="eyebrow"><Bookmark size={14} aria-hidden="true"/> YOUR SHORTLIST</p>
      <h1>Saved <em>for later.</em></h1>
      <p>Every role you bookmark, in one place — on this device or your account.</p>
    </section>

    <section className="saved-content">
      <div className="results-head">
        <div><h2>Your saved jobs</h2><p>{loading ? 'Loading…' : `${jobs.length} role${jobs.length === 1 ? '' : 's'} saved ${user ? 'to your account' : 'on this device'}`}</p></div>
        <Link className="text-link" href="/jobs">Explore jobs <ArrowRight size={17} aria-hidden="true"/></Link>
      </div>
      {ready && !user && jobs.length > 0 && <p className="signin-hint">These are stored in this browser. <a href="/login">Log in</a> and they move to your account.</p>}
      {loading ? <div className="job-grid" aria-hidden="true">{[1, 2, 3].map((n) => <div className="skeleton-card" key={n}/>)}</div>
        : jobs.length ? <div className="job-grid">{jobs.map((job) => <JobCard key={job.id} job={job}/>)}</div>
        : <div className="empty-state"><Bookmark/><h3>Your shortlist is empty</h3><p>Save a role that catches your eye and it’ll be waiting here.</p><Link className="button-dark" href="/jobs">Explore open roles <ArrowRight size={16} aria-hidden="true"/></Link></div>}
    </section>
  </div>;
}
