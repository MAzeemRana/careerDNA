import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Compass, Sparkles } from 'lucide-react';

export const metadata = {
  title: 'Career paths',
  description: 'Explore directions that connect your skills to real openings.',
};

const paths = [
  ['Product & Design', 'Shape useful experiences people love.', 'Design'],
  ['Engineering', 'Build the systems and tools of tomorrow.', 'Engineering'],
  ['Data & Analytics', 'Find the signals that help teams move forward.', 'Data & Analytics'],
  ['Marketing & Growth', 'Bring meaningful ideas to the people who need them.', 'Marketing'],
];

export default function CareerPathPage() {
  return <div className="page-shell info-page">
    <section className="page-hero compact-hero">
      <p className="eyebrow"><Compass size={14} aria-hidden="true"/> CAREER PATHS</p>
      <h1>Follow the thread.<br/><em>Find your direction.</em></h1>
      <p>Your skills connect to more possibilities than you think. Start with a path that feels like you.</p>
    </section>

    <section className="path-section">
      <div className="path-intro">
        <div><h2>Where could your skills take you?</h2><p>Pick a direction to see the openings that match it.</p></div>
        <Sparkles aria-hidden="true"/>
      </div>
      <div className="path-grid">
        {paths.map(([name, description, category], index) => <Link className="path-card" href={`/jobs?category=${encodeURIComponent(category)}`} key={name}>
          <span className="path-number" aria-hidden="true">0{index + 1}</span>
          <div><h3>{name}</h3><p>{description}</p></div>
          <ArrowUpRight aria-hidden="true"/>
        </Link>)}
      </div>
      <div className="path-next"><span>Not sure yet? Start with everything.</span><Link className="button-dark" href="/jobs">Browse matching roles <ArrowRight size={16} aria-hidden="true"/></Link></div>
    </section>
  </div>;
}
