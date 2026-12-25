import './globals.css';
import SiteHeader, { Brand } from '../components/SiteHeader';
import { AuthProvider } from '../components/AuthProvider';
import SaveToast from '../components/SaveToast';

export const metadata = {
  title: { default: 'RAFA Associates — Find your next right role', template: '%s — RAFA Associates' },
  description: 'Search opportunities that fit your skills, goals, and next career chapter.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>
    <a className="skip-link" href="#main">Skip to content</a>
    <AuthProvider>
      <SiteHeader/>
      <main id="main">{children}</main>
      <footer className="site-footer"><div className="footer-inner"><div><Brand light/><p>Careers, in your DNA.<br/>Find your fit.</p></div><div className="footer-links"><div><strong>Explore</strong><a href="/jobs">Search jobs</a><a href="/career-path">Career paths</a><a href="/jobseekers">For jobseekers</a></div><div><strong>RAFA Associates</strong><a href="/about">About us</a><a href="/contact">Contact</a><a href="/saved">Saved jobs</a></div></div><div className="footer-bottom"><span>© 2026 RAFA Associates. All rights reserved.</span><span>Built for what’s next.</span></div></div></footer>
      <SaveToast/>
    </AuthProvider>
  </body></html>;
}
