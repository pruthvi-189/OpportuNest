import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...values) {
  return twMerge(clsx(values));
}

export function Button({ variant = 'primary', size = 'md', className, ...props }) {
  return <button className={cn(
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
    variant === 'primary' && 'bg-primary text-white shadow-sm hover:bg-[#5749ca]',
    variant === 'secondary' && 'border border-slate-200 bg-white text-ink hover:bg-slate-50',
    variant === 'ghost' && 'text-slate-600 hover:bg-slate-100',
    variant === 'danger' && 'bg-rose-50 text-rose-700 hover:bg-rose-100',
    size === 'sm' ? 'px-3 py-2 text-xs' : size === 'lg' ? 'px-5 py-3.5 text-sm' : 'px-4 py-2.5 text-sm',
    className
  )} {...props} />;
}

export function Card({ className, ...props }) {
  return <section className={cn('rounded-2xl border border-slate-100 bg-white p-5 shadow-soft', className)} {...props} />;
}

export function Field({ label, className, ...props }) {
  return <label className={cn('grid gap-1.5 text-sm font-medium text-slate-700', className)}>
    {label}
    <input className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10" {...props} />
  </label>;
}

export function SelectField({ label, options, className, ...props }) {
  return <label className={cn('grid gap-1.5 text-sm font-medium text-slate-700', className)}>
    {label}
    <select className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-4 focus:ring-primary/10" {...props}>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>;
}

export function Notice({ children, tone = 'error' }) {
  if (!children) return null;
  return <div role="status" className={cn('rounded-xl px-4 py-3 text-sm', tone === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-800')}>{children}</div>;
}

export function Spinner({ className }) {
  return <span className={cn('inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent', className)} aria-label="Loading" />;
}

export function PageTitle({ eyebrow, title, description, action }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div>
      {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
      <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">{title}</h1>
      {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
    </div>
    {action}
  </div>;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
    {Icon && <div className="mb-4 rounded-2xl bg-violet-50 p-3 text-primary"><Icon size={22} /></div>}
    <h3 className="font-semibold text-ink">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>;
}

export function StatusPill({ children }) {
  const tone = ({
    Applied: 'bg-blue-50 text-blue-700',
    'Under Review': 'bg-amber-50 text-amber-700',
    Shortlisted: 'bg-violet-50 text-violet-700',
    Interview: 'bg-indigo-50 text-indigo-700',
    Selected: 'bg-emerald-50 text-emerald-700',
    Rejected: 'bg-rose-50 text-rose-700',
    Published: 'bg-emerald-50 text-emerald-700'
  })[children] || 'bg-slate-100 text-slate-600';
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{children}</span>;
}
