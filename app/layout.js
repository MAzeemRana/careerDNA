import './globals.css';
import { DM_Sans, Manrope } from 'next/font/google';
import SiteHeader, { Brand } from '../components/SiteHeader';
import { AuthProvider } from '../components/AuthProvider';
import SaveToast from '../components/SaveToast';

const sans = DM_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-sans', weight: ['400', '500', '600', '700'] });
const display = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-display', weight: ['500', '600', '700', '800'] });

export const metadata = {
  title: { default: 'RAFA Associates — Find your next right role', template: '%s — RAFA Associates' },
  description: 'Search opportunities that fit your skills, goals, and next career chapter.',
};

export default function RootLayout({ children }) {
  return <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('careerdna-theme');if(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)t='dark';if(t)document.documentElement.dataset.theme=t}catch(e){}` }}/>
  </head><body>
    <a className="skip-link" href="#main">Skip to content</a>
    <AuthProvider>
      <SiteHeader/>
      <main id="main">{children}</main>
      <footer className="site-footer"><div className="footer-inner"><div><Brand light/><p>Careers, in your DNA.<br/>Find your fit.</p></div><div className="footer-links"><div><strong>Explore</strong><a href="/jobs">Search jobs</a><a href="/career-path">Career paths</a><a href="/jobseekers">For jobseekers</a></div><div><strong>RAFA Associates</strong><a href="/about">About us</a><a href="/contact">Contact</a><a href="/saved">Saved jobs</a></div></div><div className="footer-bottom"><span>© 2026 RAFA Associates. All rights reserved.</span><span>Built for what’s next.</span></div></div></footer>
      <SaveToast/>
    </AuthProvider>
  </body></html>;
}
