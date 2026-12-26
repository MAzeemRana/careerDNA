'use client';

import Link from 'next/link';
import { Bookmark, MapPin, Clock3, ArrowUpRight, Info } from 'lucide-react';
import { avatarColor, companyInitials, relativeDate, salaryLabel, workplaceStyles } from './data';
import { useSavedJobs } from './useSavedJobs';

export default function JobCard({ job }) {
  const { has, toggle, busy } = useSavedJobs();
  const saved = has(job.id);

  async function onToggle(event) {
    event.preventDefault();
    const result = await toggle(job.id);
    if (result === 'error') return;
    window.dispatchEvent(new CustomEvent('saved-toast', { detail: result === 'removed' ? 'Removed from saved jobs' : 'Saved to your shortlist' }));
  }

  return <article className={`job-card${job.featured ? ' is-featured' : ''}`}>
    <div className="job-card-top">
      <div className="company-avatar" style={{ background: avatarColor(job.company), color: '#fff' }} aria-hidden="true">{companyInitials(job.company)}</div>
      <div className="job-card-flags">
        {job.featured && <span className="flag-featured">Featured</span>}
        <button
          className={`bookmark-button${saved ? ' is-saved' : ''}`}
          onClick={onToggle}
          disabled={busy}
          aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
          aria-pressed={saved}
        ><Bookmark size={19} fill={saved ? 'currentColor' : 'none'}/></button>
      </div>
    </div>

    <p className="company-name">
      {job.company}
      <span className="workplace-chip" style={workplaceStyles(job.workplace)}>{job.workplace}</span>
    </p>

    <h3><Link href={`/jobs/${job.id}`}>{job.title}</Link></h3>

    <div className="job-meta">
      <span><MapPin size={14} aria-hidden="true"/>{job.location}</span>
      <span><Clock3 size={14} aria-hidden="true"/>{relativeDate(job.posted_at)}</span>
    </div>

    <div className="tag-row">{(job.tags || []).slice(0, 3).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>

    <div className="job-card-bottom">
      <strong>{salaryLabel(job)}<small>{job.salary_min ? ' / year' : ''}</small></strong>
      <Link className="card-arrow" href={`/jobs/${job.id}`} aria-label={`View ${job.title} at ${job.company}`}><ArrowUpRight size={19} aria-hidden="true"/></Link>
    </div>

    {job.is_demo && <span className="demo-badge"><Info size={12}/> Sample</span>}
  </article>;
}
