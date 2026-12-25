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
