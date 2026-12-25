'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, MapPin, ArrowRight, ArrowUpRight, Sparkles, Info } from 'lucide-react';
import JobCard from './JobCard';

export default function HomeExperience() {
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('All roles');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const categories = ['All roles', 'Engineering', 'Design', 'Marketing', 'Data & Analytics'];

  useEffect(() => {
    fetch('/api/jobs')
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => setJobs(data.jobs || []))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => jobs.filter((job) => {
    const text = `${job.title} ${job.company} ${(job.tags || []).join(' ')}`.toLowerCase();
    const matchesQuery = !query || text.includes(query.toLowerCase());
    const matchesLocation = !location || job.location.toLowerCase().includes(location.toLowerCase());
    const matchesCategory = category === 'All roles' || job.category === category;
    return matchesQuery && matchesLocation && matchesCategory;
  }), [jobs, query, location, category]);

  const demo = jobs.some((job) => job.is_demo);
  const preview = jobs.slice(0, 3);

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (location) params.set('location', location);
    if (category !== 'All roles') params.set('category', category);
    const qs = params.toString();
    if (qs) router.push(`/jobs?${qs}`);
    else document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' });
  }

  return <>
    <section className="home-hero">
      <div className="hero-inner">
        <div className="hero-copy-block">
          <p className="eyebrow">Your next chapter starts here</p>
          <h1>Find the role that fits what you already know.</h1>
          <p className="hero-copy">Search every opening by title, company, or place. Save the ones worth a second look and apply without leaving the page.</p>
          <form className="search-panel" onSubmit={search} role="search">
            <label className="search-field">
              <Search size={20} aria-hidden="true"/>
              <span className="sr-only">Job title, keywords, or company</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Title or company"/>
            </label>
            <span className="search-divider" aria-hidden="true"/>
            <label className="search-field">
              <MapPin size={19} aria-hidden="true"/>
              <span className="sr-only">Location</span>
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or remote"/>
            </label>
            <button className="search-submit" type="submit" aria-label="Search jobs">
              <Search size={18} aria-hidden="true"/><span>Search jobs</span>
            </button>
          </form>
          <p className="hero-note"><Sparkles size={15} aria-hidden="true"/>{loading ? 'Loading the current openings…' : `${jobs.length} openings listed · all sample data`}</p>
        </div>

        <div className="hero-preview" aria-hidden="true">
          <p className="hero-preview-label">Latest openings</p>
          <div className="job-grid" style={{ gridTemplateColumns: 'minmax(0,1fr)', gap: 'var(--space-3)' }}>
            {(loading ? [1, 2, 3] : preview).map((item, index) => loading
              ? <div className="skeleton-card" key={index} style={{ height: 92 }}/>
              : <div className="mini-card" key={item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.company} · {item.location}</span>
                  </div>
                  <span className="mini-tag">{item.workplace}</span>
                </div>)}
          </div>
        </div>
      </div>
    </section>

    <section className="opportunities section-wrap" id="opportunities">
      <div className="section-heading">
        <div>
          <p className="eyebrow">The right opportunity</p>
          <h2>Work that fits the life you want.</h2>
          <p className="section-subtitle">{loading ? 'Loading openings…' : `${jobs.length} opening${jobs.length === 1 ? '' : 's'} right now.`}</p>
        </div>
        <Link className="text-link" href="/jobs">View all jobs <ArrowRight size={17} aria-hidden="true"/></Link>
      </div>

      {demo && <div className="demo-note"><Info size={16} aria-hidden="true"/><p>These are sample listings with invented companies and salaries, kept in the app to show how search works. Replace them with real openings before launch.</p></div>}

      <div className="category-tabs" role="group" aria-label="Filter by role category">
        {categories.map((item) => <button key={item} className={category === item ? 'selected' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
      </div>

      {loading ? <div className="job-grid" aria-hidden="true">{[1, 2, 3].map((n) => <div className="skeleton-card" key={n}/>)}</div>
        : failed ? <div className="empty-state"><Search/><h2>We couldn’t load jobs</h2><p>Something went wrong on our side. Reload the page to try again.</p><button className="button-secondary" onClick={() => window.location.reload()}>Reload</button></div>
        : filtered.length ? <div className="job-grid">{filtered.slice(0, 6).map((job) => <JobCard key={job.id} job={job}/>)}</div>
        : <div className="empty-state"><Search/><h2>No roles match those filters</h2><p>Try a different title, place, or category.</p><button className="button-secondary" onClick={() => { setQuery(''); setLocation(''); setCategory('All roles'); }}>Clear search</button></div>}

      <div className="browse-strip">
        <div className="browse-icon" aria-hidden="true"><ArrowUpRight size={20}/></div>
        <div><strong>One search, every opening.</strong><p>Filter by place and work style on the jobs page.</p></div>
        <Link href="/jobs" className="button-dark">Browse all jobs <ArrowUpRight size={16} aria-hidden="true"/></Link>
      </div>
    </section>

    <section className="career-banner">
      <div className="career-banner-inner">
        <div className="banner-mark" aria-hidden="true">CD<span>✳</span></div>
        <div><p className="eyebrow">A career that fits</p><h2>Your skills have a story.<br/><em>Let’s find the next chapter.</em></h2></div>
        <Link href="/career-path" className="button-light">Explore your career path <ArrowRight size={17} aria-hidden="true"/></Link>
      </div>
    </section>

    <section className="trust-section section-wrap">
      <p className="eyebrow">How it works</p>
      <h2>Three steps, no account required.</h2>
      <ol className="step-list">
        <li>
          <div><h3>Search by what matters</h3><p>Filter by title, company, place, or work style. Results update as you type — no submit button needed.</p></div>
          <Link href="/jobs">Start searching <span className="sr-only">for jobs</span></Link>
        </li>
        <li>
          <div><h3>Save the shortlist</h3><p>Bookmark a role and it waits on this device. Sign in and the same list follows your account.</p></div>
          <Link href="/saved">See saved jobs</Link>
        </li>
        <li>
          <div><h3>Apply in one form</h3><p>Name, email, and an optional note. Your details go straight to the application record.</p></div>
          <Link href="/jobs">Find a role</Link>
        </li>
      </ol>
    </section>
  </>;
}
