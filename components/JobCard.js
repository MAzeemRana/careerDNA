'use client';

import Link from 'next/link';
import { Bookmark, MapPin, Clock3, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';

function salary(job) {
  if (!job.salary_min || !job.salary_max) return 'Salary not listed';
  const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: job.currency || 'USD', maximumFractionDigits: 0, notation: 'compact' });
  return `${fmt.format(job.salary_min)} – ${fmt.format(job.salary_max)}`;
}

export default function JobCard({ job }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem('RAFA Associates-saved') || '[]').includes(job.id)); } catch {}
  }, [job.id]);
  function toggleSaved() {
    const ids = JSON.parse(localStorage.getItem('RAFA Associates-saved') || '[]');
    const next = ids.includes(job.id) ? ids.filter((id) => id !== job.id) : [...ids, job.id];
    localStorage.setItem('RAFA Associates-saved', JSON.stringify(next));
    setSaved(next.includes(job.id));
    window.dispatchEvent(new Event('saved-jobs-updated'));
  }
  return <article className="job-card">
    <div className="job-card-top">
      <div className={`company-avatar avatar-${(job.company_initials || 'C').toLowerCase()}`}>{job.company_initials}</div>
      <button className={`bookmark-button${saved ? ' is-saved' : ''}`} onClick={toggleSaved} aria-label={saved ? 'Remove saved job' : 'Save job'} aria-pressed={saved}><Bookmark size={19} fill={saved ? 'currentColor' : 'none'}/></button>
    </div>
    <p className="company-name">{job.company}</p>
    <h3><Link href={`/jobs/${job.id}`}>{job.title}</Link></h3>
    <div className="job-meta"><span><MapPin size={14}/>{job.location}</span><span><Clock3 size={14}/>{job.workplace}</span></div>
    <div className="tag-row">{job.tags.slice(0, 3).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
    <div className="job-card-bottom"><strong>{salary(job)}<small>/ year</small></strong><Link className="card-arrow" href={`/jobs/${job.id}`} aria-label={`View ${job.title}`}><ArrowUpRight size={19}/></Link></div>
  </article>;
}
