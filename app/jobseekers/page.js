import Link from 'next/link';
import { ArrowRight, Bookmark, Search, Compass } from 'lucide-react';

export const metadata = {
  title: 'For jobseekers',
  description: 'Search every opening, keep a shortlist, and apply without an account.',
};

export default function JobseekersPage() {
  return <div className="page-shell info-page">
    <section className="page-hero compact-hero">
      <p className="eyebrow">For jobseekers</p>
      <h1>Search, shortlist, apply.</h1>
      <p>Three things, all free, no account needed until you want your shortlist to follow you.</p>
    </section>
    <section className="action-grid">
      <Link href="/jobs" className="action-tile">
        <Search aria-hidden="true"/>
        <span className="eyebrow">Discover</span>
        <h2>Find your next role</h2>
        <p>Filter by title, company, place, and work style. Results update as you type.</p>
        <span className="action-end">Explore jobs <ArrowRight aria-hidden="true"/></span>
      </Link>
      <Link href="/saved" className="action-tile">
        <Bookmark aria-hidden="true"/>
        <span className="eyebrow">Collect</span>
        <h2>Keep a shortlist</h2>
        <p>Bookmark a role and it waits on this device, or on your account once you sign in.</p>
        <span className="action-end">View saved jobs <ArrowRight aria-hidden="true"/></span>
      </Link>
      <Link href="/career-path" className="action-tile">
        <Compass aria-hidden="true"/>
        <span className="eyebrow">Grow</span>
        <h2>Explore your path</h2>
        <p>Pick a direction and jump straight to the openings that match it.</p>
        <span className="action-end">Explore career paths <ArrowRight aria-hidden="true"/></span>
      </Link>
    </section>
  </div>;
}
