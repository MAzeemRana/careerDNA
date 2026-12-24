'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ArrowRight } from 'lucide-react';
import JobCard from '../../components/JobCard';
import { useSavedJobs } from '../../components/useSavedJobs';
export default function SavedPage() {
  const { ids } = useSavedJobs(); const [jobs,setJobs]=useState([]);
  useEffect(()=>{fetch('/api/jobs').then((r)=>r.json()).then((d)=>setJobs((d.jobs||[]).filter((j)=>ids.includes(j.id)))).catch(()=>setJobs([]));},[ids]);
  return <div className="page-shell"><section className="page-hero compact-hero"><p className="eyebrow"><Bookmark size={14}/> YOUR SHORTLIST</p><h1>Saved <em>for later.</em></h1><p>Keep the roles you love close while you decide what’s next.</p></section><section className="saved-content"><div className="results-head"><div><h2>Your saved jobs</h2><p>{jobs.length} roles saved on this device</p></div><Link className="text-link" href="/jobs">Explore jobs <ArrowRight size={17}/></Link></div>{jobs.length?<div className="job-grid">{jobs.map((job)=><JobCard key={job.id} job={job}/>)}</div>:<div className="empty-state"><Bookmark/><h3>Your shortlist starts here</h3><p>Save a role that catches your eye and it’ll be waiting here.</p><Link className="button-dark" href="/jobs">Explore open roles <ArrowRight size={16}/></Link></div>}</section></div>;
}
