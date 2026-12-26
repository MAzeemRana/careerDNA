export const CATEGORIES = ['All roles', 'Engineering', 'Design', 'Marketing', 'Data & Analytics'];

export function companyInitials(company) {
  return (company || 'C')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

// Deterministic avatar tint so the same company always looks the same.
const TINTS = ['#1f2937', '#0b5cad', '#7c3f00', '#14532d', '#4c1d95', '#7f1d1d', '#164e63', '#3f3f46'];

export function avatarColor(company) {
  let hash = 0;
  for (const char of company || '') hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TINTS[hash % TINTS.length];
}

export function salaryLabel(job, { compact = true } = {}) {
  if (!job.salary_min || !job.salary_max) return 'Salary not listed';
  const format = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: job.currency || 'USD',
    maximumFractionDigits: 0,
    ...(compact ? { notation: 'compact' } : {}),
  });
  return `${format.format(job.salary_min)} – ${format.format(job.salary_max)}`;
}

// "Today", "3 days ago" — more useful than a bare date when scanning a list.
export function relativeDate(value) {
  if (!value) return '';
  const posted = new Date(`${value}T00:00:00`);
  if (Number.isNaN(posted.getTime())) return '';
  const days = Math.floor((Date.now() - posted.getTime()) / 864e5);
  if (days <= 0) return 'Posted today';
  if (days === 1) return 'Posted yesterday';
  if (days < 7) return `Posted ${days} days ago`;
  if (days < 14) return 'Posted last week';
  if (days < 30) return `Posted ${Math.floor(days / 7)} weeks ago`;
  return `Posted ${posted.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

const WORKPLACE_STYLES = {
  Remote: { background: '#e8f1fb', color: '#0b4a87' },
  Hybrid: { background: '#f0eefb', color: '#3d2f80' },
  'On-site': { background: '#f1f1f1', color: '#3d4348' },
};

export function workplaceStyles(workplace) {
  return WORKPLACE_STYLES[workplace] || WORKPLACE_STYLES['On-site'];
}
