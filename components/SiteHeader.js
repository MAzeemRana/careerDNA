'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const links = [
  ['Home', '/'], ['Job', '/jobs'], ['Jobseekers', '/jobseekers'], ['Career path', '/career-path'], ['About', '/about']
];

export function Brand({ light = false }) {
  return <Link className={`brand${light ? ' brand-light' : ''}`} href="/" aria-label="RAFA Associates home">
    <svg className="brand-mark" viewBox="0 0 42 48" role="img" aria-hidden="true">
      <path d="M8 3c0 12 25 16 25 29 0 6-4 10-10 13M34 3C34 15 9 19 9 32c0 6 4 10 10 13" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
      <path d="M12 9h18M9 20h24M9 31h24M13 41h16" stroke="#171717" strokeWidth="3" strokeLinecap="round"/>
      <path d="M5 4h11M27 44h11" stroke="#1976d2" strokeWidth="4" strokeLinecap="round"/>
    </svg>
    <span>RAFA Associates<sup>®</sup></span>
  </Link>;
}

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="header-inner">
      <Brand />
      <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      <nav className={`main-nav${open ? ' nav-open' : ''}`} aria-label="Main navigation">
        {links.map(([label, href]) => <Link key={href} href={href} className={path === href ? 'active' : ''} onClick={() => setOpen(false)}>{label}</Link>)}
        <Link href="/saved" className="saved-nav" onClick={() => setOpen(false)}>Saved jobs</Link>
        <Link href="/login" className="login-nav" onClick={() => setOpen(false)}>Log in</Link>
        <Link href="/signup" className="nav-cta" onClick={() => setOpen(false)}>Find a job <span aria-hidden="true">↗</span></Link>
      </nav>
    </div>
  </header>;
}
