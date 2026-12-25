'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, MapPin, Clock3, Bookmark, CheckCircle2, Send, BriefcaseBusiness, Info } from 'lucide-react';
import { useSavedJobs } from '../../../components/useSavedJobs';
import { useAuth } from '../../../components/AuthProvider';
import { avatarColor, companyInitials, salaryLabel } from '../../../components/data';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [failed, setFailed] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const { has, toggle } = useSavedJobs();

  useEffect(() => {
    let active = true;
    setJob(null); setNotFound(false); setFailed(false);
    fetch(`/api/jobs/${id}`)
      .then(async (r) => {
        if (r.status === 404) { if (active) setNotFound(true); return null; }
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => { if (active && data) setJob(data.job); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id]);

  async function apply(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true); setStatus(''); setOk(false);
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, jobId: id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to submit application.');
      setOk(true);
      setStatus('Your application is in. This is a sample listing, so nothing was sent to a real employer.');
      form.reset();
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (notFound) return <div className="page-shell empty-state full-empty"><BriefcaseBusiness aria-hidden="true"/><h1>We couldn’t find that job.</h1><p>It may have been filled or removed.</p><Link className="button-dark" href="/jobs">Browse open roles</Link></div>;
  if (failed) return <div className="page-shell empty-state full-empty"><BriefcaseBusiness aria-hidden="true"/><h1>That job didn’t load.</h1><p>Something went wrong on our side.</p><button className="button-secondary" onClick={() => window.location.reload()}>Reload</button></div>;
  if (!job) return <div className="page-shell detail-loading" role="status"><h1 className="sr-only">Job details</h1>Loading job details…</div>;

  const saved = has(job.id);

  return <div className="page-shell detail-shell">
    <Link className="back-link" href="/jobs"><ArrowLeft size={17} aria-hidden="true"/> Back to jobs</Link>
    <div className="detail-layout">
      <article className="detail-main">
        <div className="detail-company">
          <div className="company-avatar" style={{ background: avatarColor(job.company), color: '#fff' }} aria-hidden="true">{companyInitials(job.company)}</div>
          <div><strong>{job.company}</strong><span>{job.is_demo ? 'Sample company' : 'Verified company'}</span></div>
        </div>
        {job.is_demo && <div className="demo-note"><Info size={16} aria-hidden="true"/><p>This is a sample listing. The company and salary are invented so the job board can be demoed end to end.</p></div>}
        <p className="eyebrow">{job.category.toUpperCase()} · POSTED {job.posted_at}</p>
        <h1>{job.title}</h1>
        <div className="detail-meta">
          <span><MapPin aria-hidden="true"/>{job.location}</span>
          <span><Clock3 aria-hidden="true"/>{job.workplace}</span>
          <span><BriefcaseBusiness aria-hidden="true"/>{job.employment_type}</span>
        </div>
        <div className="detail-divider"/>
        <h2>About the role</h2>
        <p className="detail-copy">{job.description}</p>
        <h2>What you’ll bring</h2>
        <ul className="requirement-list">{job.requirements.map((requirement) => <li key={requirement}><CheckCircle2 aria-hidden="true"/>{requirement}</li>)}</ul>
        <h2>What you’ll work with</h2>
        <div className="tag-row">{job.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
      </article>

      <aside className="apply-panel">
        <p className="eyebrow">THE OPPORTUNITY</p>
        <h3>{salaryLabel(job, { compact: false })}<small>{job.salary_min ? ' / year' : ''}</small></h3>
        <p>Compensation may vary based on experience, location, and role scope.</p>
        <button className="button-dark apply-cta" onClick={() => { setFormOpen(true); requestAnimationFrame(() => document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }}>Apply for this job <Send size={16} aria-hidden="true"/></button>
        <button className={`save-large${saved ? ' is-saved' : ''}`} onClick={async () => { const result = await toggle(job.id); if (result !== 'error') window.dispatchEvent(new CustomEvent('saved-toast', { detail: result === 'removed' ? 'Removed from saved jobs' : 'Saved to your shortlist' })); }} aria-pressed={saved}>
          <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true"/>{saved ? 'Saved' : 'Save this job'}
        </button>
        <div className="apply-trust">{job.is_demo ? 'Sample listing — no real employer receives this.' : 'Your details go directly to the hiring team.'}</div>
      </aside>
    </div>

    {formOpen && <form id="application-form" className="application-form" onSubmit={apply}>
      <div className="form-heading"><div><p className="eyebrow">TAKE THE NEXT STEP</p><h2>Apply to {job.company}</h2></div><button type="button" className="close-form" onClick={() => setFormOpen(false)}>Close</button></div>
      <div className="form-grid">
        <label>Full name<input name="fullName" required autoComplete="name" defaultValue={user?.fullName || ''} placeholder="Your name" maxLength={100}/></label>
        <label>Email address<input name="email" type="email" required autoComplete="email" defaultValue={user?.email || ''} placeholder="you@example.com" maxLength={254}/></label>
        <label className="wide-label">Cover note<textarea name="coverNote" rows="4" maxLength={4000} placeholder="Tell the team what makes this role right for you…"/></label>
      </div>
      <button className="button-dark" disabled={busy}>{busy ? 'Sending…' : 'Submit application'} <Send size={16} aria-hidden="true"/></button>
      {status && <p className={`form-status${ok ? ' success' : ''}`} role={ok ? 'status' : 'alert'}>{status}</p>}
    </form>}
  </div>;
}
