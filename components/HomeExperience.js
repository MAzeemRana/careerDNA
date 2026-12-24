'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, MapPin, ArrowRight, ArrowUpRight, Sparkles, BriefcaseBusiness, UsersRound, Building2 } from 'lucide-react';
import JobCard from './JobCard';

export default function HomeExperience() {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('All roles');
  const [loading, setLoading] = useState(true);
  const categories = ['All roles', 'Engineering', 'Design', 'Marketing', 'Data & Analytics'];
  useEffect(() => {
    fetch('/api/jobs').then((r) => r.json()).then((data) => setJobs(data.jobs || [])).catch(() => setJobs([])).finally(() => setLoading(false));
  }, []);
  const filtered = useMemo(() => jobs.filter((job) => {
    const text = `${job.title} ${job.company} ${job.tags.join(' ')}`.toLowerCase();
    const matchesQuery = !query || text.includes(query.toLowerCase());
    const matchesLocation = !location || job.location.toLowerCase().includes(location.toLowerCase());
    const matchesCategory = category === 'All roles' || job.category === category;
    return matchesQuery && matchesLocation && matchesCategory;
  }), [jobs, query, location, category]);
  function search(e) { e.preventDefault(); document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' }); }
  return <>
    <section className="home-hero">
      <div className="hero-watermark" aria-hidden="true"><svg viewBox="0 0 300 300"><path d="M8 20c0 80 220 180 220 260M228 20C228 100 8 200 8 280" fill="none" stroke="currentColor" strokeWidth="21"/><path d="M55 54h126M27 113h184M27 185h184M55 246h126" fill="none" stroke="currentColor" strokeWidth="12"/></svg></div>
      <div className="hero-content">
        <p className="eyebrow"><span className="eyebrow-dot"/> YOUR NEXT CHAPTER STARTS HERE</p>
        <h1>Find the <em>Next Right</em><br className="desktop-break"/> Role for You.</h1>
        <p className="hero-copy">Start your career journey by searching for the newest<br className="wide-break"/> opportunities made for where you want to go.</p>
        <form className="search-panel" onSubmit={search}>
          <label className="search-field"><Search size={22}/><span className="sr-only">Job title, keywords, or company</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Job title, keywords, or company"/></label>
          <span className="search-divider"/>
          <label className="search-field location-field"><MapPin size={21} fill="currentColor"/><span className="sr-only">Location</span><input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, state, zip code, or ‘remote’"/></label>
          <button className="search-submit" type="submit"><Search size={18}/><span>Search jobs</span></button>
        </form>
        <div className="hero-note"><Sparkles size={15}/> Fresh opportunities, thoughtful career moves.</div>
        <div className="hero-stats"><div><strong>3M</strong><span>Live vacancies</span></div><i/><div><strong>220,000</strong><span>New vacancies today</span></div><i/><div><strong>85%</strong><span>Roles with salary insights</span></div></div>
      </div>
      <div className="hero-side-note">CAREERS, IN YOUR DNA <span>—</span> FIND YOUR FIT</div>
    </section>

    <section className="opportunities section-wrap" id="opportunities">
      <div className="section-heading"><div><p className="eyebrow">THE RIGHT OPPORTUNITY</p><h2>Find work that <em>fits you.</em></h2><p className="section-subtitle">Explore roles from teams building what’s next.</p></div><Link className="text-link" href="/jobs">View all jobs <ArrowRight size={17}/></Link></div>
      <div className="category-tabs" aria-label="Filter by role category">{categories.map((item) => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
      {loading ? <div className="job-grid">{[1,2,3].map((n) => <div className="skeleton-card" key={n}/>)}</div> : filtered.length ? <div className="job-grid">{filtered.slice(0, 6).map((job) => <JobCard key={job.id} job={job}/>)}</div> : <div className="empty-state"><Search/><h3>No roles match those filters</h3><p>Try a different title, location, or category.</p><button className="button-secondary" onClick={() => { setQuery(''); setLocation(''); setCategory('All roles'); }}>Clear search</button></div>}
      <div className="browse-strip"><div className="browse-icon"><BriefcaseBusiness size={22}/></div><div><strong>One search, more possibility.</strong><p>Browse every opening and find the role that moves you forward.</p></div><Link href="/jobs" className="button-dark">Browse all jobs <ArrowUpRight size={17}/></Link></div>
    </section>

    <section className="career-banner"><div className="career-banner-inner"><div className="banner-mark">CD<span>✳</span></div><div><p className="eyebrow">A CAREER THAT FITS</p><h2>Your skills have a story.<br/><em>Let’s find the next chapter.</em></h2></div><Link href="/career-path" className="button-light">Explore your career path <ArrowRight size={17}/></Link></div></section>
    <section className="trust-section section-wrap"><p className="eyebrow">A BETTER WAY TO MOVE FORWARD</p><h2>More than a job board.<br/><em>A career platform built around you.</em></h2><div className="trust-grid"><div><UsersRound/><strong>People first</strong><p>Discover opportunities aligned with the work and life you want.</p></div><div><Building2/><strong>Companies with purpose</strong><p>Meet teams that value your skills and your next big idea.</p></div><div><Sparkles/><strong>Smarter discovery</strong><p>Use clear signals to find work where you can thrive.</p></div></div></section>
  </>;
}
