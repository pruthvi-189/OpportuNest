import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, Check, ChevronRight, FileText, GraduationCap, MoveUpRight, ShieldCheck, Sparkles, Target, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../context/AuthContext';
import { Button, Field, Notice, Spinner } from '../components/ui';
import api from '../services/api';

const loginFormSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});
const registrationFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(10).max(128),
  registrationNumber: z.string().max(40).optional(),
  department: z.string().max(100).optional(),
  graduationYear: z.string().optional()
});
const placementRequestFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  institution: z.string().trim().min(2).max(150),
  employeeId: z.string().max(40).optional(),
  department: z.string().max(100).optional(),
  designation: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30)
});

export function LandingPage() {
  const { user } = useAuth();
  if (user) return <Navigate to="/app" replace />;
  return <div className="min-h-screen bg-[#fbfbfe]">
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
      <Link to="/" className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-primary text-white"><GraduationCap size={21} /></span><span className="text-lg font-extrabold text-ink">opportu<span className="text-primary">nest</span></span></Link>
      <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex"><a href="#platform" className="hover:text-primary">Platform</a><a href="#how-it-works" className="hover:text-primary">How it works</a><a href="#outcomes" className="hover:text-primary">For campuses</a></div>
      <div className="flex items-center gap-3"><Link to="/login" className="hidden px-3 py-2 text-sm font-semibold text-slate-600 sm:block">Sign in</Link><Link to="/register"><Button size="sm">Get started <ArrowRight size={15} /></Button></Link></div>
    </nav>
    <main>
      <section className="relative overflow-hidden px-6 pb-20 pt-10 md:pb-28 md:pt-20">
        <div className="absolute -right-36 -top-20 size-[500px] rounded-full bg-[#efedff] blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-3.5 py-2 text-xs font-semibold text-primary shadow-sm"><Sparkles size={14} /> A smarter campus-to-career journey</div>
            <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.08] tracking-[-0.045em] text-ink md:text-6xl">Make your next move <span className="text-primary">count.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 md:text-lg">One calm, connected place to build your profile, find the right roles and show up ready for what comes next.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/register"><Button size="lg">Start your journey <ArrowRight size={17} /></Button></Link><a href="#platform"><Button variant="secondary" size="lg">Explore the platform</Button></a></div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500"><span className="flex items-center gap-2"><Check size={15} className="text-emerald-600" />Made for campus careers</span><span className="flex items-center gap-2"><Check size={15} className="text-emerald-600" />AI tools, human first</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-[540px]">
            <div className="absolute -left-7 top-16 z-10 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink"><span className="grid size-7 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><Target size={14} /></span>Profile progress</div>
              <div className="flex items-end gap-2"><span className="text-2xl font-bold text-ink">82%</span><span className="pb-1 text-[10px] text-emerald-600">Looking strong</span></div>
              <div className="mt-2 h-1.5 w-36 rounded-full bg-slate-100"><div className="h-full w-[82%] rounded-full bg-emerald-500" /></div>
            </div>
            <div className="rounded-[28px] border border-slate-100 bg-white p-4 shadow-[0_32px_100px_rgba(46,45,95,0.12)] md:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-xs font-medium text-muted">Good morning, Aarav</p><p className="mt-1 text-lg font-bold text-ink">Your career dashboard</p></div><div className="grid size-10 place-items-center rounded-full bg-[#e6e2ff] text-sm font-bold text-primary">A</div></div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[['12', 'New roles'], ['04', 'Applications'], ['86%', 'Ready score']].map(([value, label]) => <div key={label} className="rounded-2xl bg-canvas p-3"><p className="text-xl font-bold text-ink">{value}</p><p className="mt-1 text-[10px] text-muted">{label}</p></div>)}
              </div>
              <div className="mt-5 flex items-center justify-between"><p className="text-sm font-bold text-ink">Roles picked for you</p><span className="text-xs font-semibold text-primary">View all <ChevronRight className="inline" size={13} /></span></div>
              <div className="mt-3 grid gap-2.5">
                {[['Northstar Technologies', 'Graduate Software Engineer', 'Full-time'], ['Brightpath Labs', 'Product Design Intern', 'Internship']].map(([company, title, type], index) => <div key={title} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3"><div className={`grid size-10 place-items-center rounded-xl ${index ? 'bg-amber-50 text-amber-700' : 'bg-violet-50 text-primary'}`}><BriefcaseBusiness size={17} /></div><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-ink">{title}</p><p className="mt-1 text-[10px] text-muted">{company} · {type}</p></div><ArrowUpRight size={15} className="text-slate-400" /></div>)}
              </div>
            </div>
            <div className="absolute -bottom-6 -right-5 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-soft"><div className="flex items-center gap-2.5"><div className="grid size-8 place-items-center rounded-xl bg-blue-50 text-blue-600"><UsersRound size={15} /></div><div><p className="text-xs font-bold text-ink">Your campus network</p><p className="text-[10px] text-muted">Opportunities, all in one place</p></div></div></div>
          </div>
        </div>
      </section>
      <section id="platform" className="bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Everything in one nest</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-ink md:text-4xl">From first draft to offer day</h2><p className="mt-3 text-sm leading-6 text-muted">Tools that help students prepare with confidence—and help campus teams manage the journey clearly.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              [FileText, 'Resume that reflects you', 'Get actionable feedback and a clearer view of your next improvement.'],
              [BriefcaseBusiness, 'Opportunities that fit', 'Explore roles, check eligibility and keep every application in view.'],
              [Sparkles, 'Practice with purpose', 'Build aptitude habits and rehearse interviews with guided AI feedback.'],
              [UsersRound, 'A connected campus', 'Give placement teams a shared view of companies, roles and candidate progress.']
            ].map(([Icon, title, text]) => <article key={title} className="rounded-2xl border border-slate-100 bg-[#fdfdff] p-5"><div className="grid size-10 place-items-center rounded-xl bg-violet-50 text-primary"><Icon size={19} /></div><h3 className="mt-4 text-sm font-bold text-ink">{title}</h3><p className="mt-2 text-xs leading-5 text-muted">{text}</p></article>)}
          </div>
        </div>
      </section>
      <section id="how-it-works" className="px-6 py-20"><div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[.8fr_1.2fr]"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">A simpler rhythm</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-ink">Good progress is built one step at a time.</h2><p className="mt-4 text-sm leading-6 text-muted">Bring preparation, discovery and coordination together. Keep the focus on people and their next opportunity.</p><Link to="/register" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary">Create your free account <MoveUpRight size={15} /></Link></div><div className="grid gap-3 sm:grid-cols-3">{[['01', 'Build your profile', 'Share your strengths and study journey.'], ['02', 'Prepare with clarity', 'Explore feedback, practice and readiness.'], ['03', 'Move with confidence', 'Find roles and track each next step.']].map(([number, title, text]) => <div key={number} className="rounded-2xl border border-slate-100 bg-white p-5"><span className="text-xs font-bold text-primary">{number}</span><h3 className="mt-6 text-sm font-bold text-ink">{title}</h3><p className="mt-2 text-xs leading-5 text-muted">{text}</p></div>)}</div></div></section>
      <section id="outcomes" className="bg-[#232440] px-6 py-16 text-white"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c4bdff]">Your next chapter</p><h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight">Ready to make career prep feel more connected?</h2></div><Link to="/register"><Button className="bg-white text-ink hover:bg-violet-50">Join OpportuNest <ArrowRight size={16} /></Button></Link></div></section>
    </main>
    <footer className="flex flex-col justify-between gap-3 px-6 py-6 text-xs text-muted sm:flex-row"><span>© {new Date().getFullYear()} OpportuNest. Built for the next step.</span><span>Campus careers, in motion.</span></footer>
  </div>;
}

export function AuthPage({ mode }) {
  const { login, register: registerAccount, user } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === 'register';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [portal, setPortal] = useState('student');
  const isPlacementRequest = isRegister && portal === 'placement_officer';
  const { register: bindField, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(isPlacementRequest ? placementRequestFormSchema : isRegister ? registrationFormSchema : loginFormSchema)
  });
  if (user) return <Navigate to="/app" replace />;

  async function submit(values) {
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      if (isPlacementRequest) {
        const { data } = await api.post('/placement-requests', values);
        setSuccess(data.message);
        return;
      }
      if (isRegister) await registerAccount({
          ...values,
          graduationYear: values.graduationYear ? Number(values.graduationYear) : undefined
        });
      else await login({ ...values, portal });
      navigate('/app');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="grid min-h-screen bg-white lg:grid-cols-[1fr_.95fr]">
    <div className="flex flex-col p-6 sm:p-10">
      <Link to="/" className="flex w-fit items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl bg-primary text-white"><GraduationCap size={21} /></span><span className="text-lg font-extrabold text-ink">opportu<span className="text-primary">nest</span></span></Link>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{isRegister ? 'Your next chapter' : 'Welcome back'}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">{isRegister ? isPlacementRequest ? 'Request placement cell access' : 'Create your account' : 'Sign in to your nest'}</h1>
        <p className="mt-2 text-sm text-muted">{isRegister ? isPlacementRequest ? 'Tell us about your institution. An administrator will review your request.' : 'Start building momentum for your career journey.' : 'Pick up right where you left off.'}</p>
        <form className="mt-8 grid gap-4" onSubmit={handleSubmit(submit)}>
          {error && <Notice>{error}</Notice>}
          {success && <Notice tone="success">{success} An administrator will provide your account details after approval.</Notice>}
          {isRegister && !success && <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">I am registering as</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'student', label: 'Student', Icon: GraduationCap },
                { value: 'placement_officer', label: 'Placement cell', Icon: Building2 }
              ].map(({ value, label, Icon }) => (
                <label key={value} className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 py-3 text-sm font-semibold transition ${portal === value ? 'border-primary bg-violet-50 text-primary ring-2 ring-primary/10' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  <input className="sr-only" type="radio" name="registrationType" value={value} checked={portal === value} onChange={() => { setPortal(value); setError(''); setSuccess(''); }} />
                  <Icon size={18} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>}
          {!success && <>
            {isRegister && <>
              <Field label="Full name" {...bindField('name')} placeholder="Your name" autoComplete="name" aria-invalid={Boolean(errors.name)} />
              <InlineError>{errors.name?.message}</InlineError>
            </>}
            <Field label={isPlacementRequest ? 'Work email' : 'Email address'} {...bindField('email')} type="email" placeholder={isPlacementRequest ? 'you@college.edu' : 'you@university.edu'} autoComplete="email" aria-invalid={Boolean(errors.email)} />
            <InlineError>{errors.email?.message}</InlineError>
            {isPlacementRequest ? <>
              <Field label="Institution / college" {...bindField('institution')} placeholder="Your institution's name" aria-invalid={Boolean(errors.institution)} />
              <InlineError>{errors.institution?.message}</InlineError>
              <Field label="Designation" {...bindField('designation')} placeholder="e.g. Placement Officer" aria-invalid={Boolean(errors.designation)} />
              <InlineError>{errors.designation?.message}</InlineError>
              <Field label="Department (optional)" {...bindField('department')} placeholder="e.g. Training and Placements" />
              <Field label="Employee ID (optional)" {...bindField('employeeId')} placeholder="Your employee ID" />
              <Field label="Phone number" {...bindField('phone')} type="tel" autoComplete="tel" placeholder="Your contact number" aria-invalid={Boolean(errors.phone)} />
              <InlineError>{errors.phone?.message}</InlineError>
            </> : <>
              <Field label="Password" {...bindField('password')} type="password" placeholder={isRegister ? 'At least 10 characters' : 'Your password'} autoComplete={isRegister ? 'new-password' : 'current-password'} aria-invalid={Boolean(errors.password)} />
              <InlineError>{errors.password?.message}</InlineError>
              {isRegister && <>
                <Field label="Registration number (optional)" {...bindField('registrationNumber')} placeholder="e.g. CS2026-014" />
                <Field label="Department (optional)" {...bindField('department')} placeholder="e.g. Computer Science" />
                <Field label="Graduation year (optional)" {...bindField('graduationYear')} type="number" min="2000" max="2100" placeholder="2027" />
              </>}
            </>}
            {!isRegister && <>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-700">Choose your account type</legend>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'student', label: 'Student', Icon: GraduationCap },
                    { value: 'placement_officer', label: 'Placement cell', Icon: Building2 },
                    { value: 'admin', label: 'Administrator', Icon: ShieldCheck }
                  ].map(({ value, label, Icon }) => (
                    <label key={value} className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs font-semibold transition ${portal === value ? 'border-primary bg-violet-50 text-primary ring-2 ring-primary/10' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                      <input className="sr-only" type="radio" name="portal" value={value} checked={portal === value} onChange={() => setPortal(value)} />
                      <Icon size={18} />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="flex justify-end"><Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">Forgot password?</Link></div>
            </>}
            <Button type="submit" className="mt-1 w-full" size="lg" disabled={busy}>{busy ? <Spinner /> : null}{isRegister ? isPlacementRequest ? 'Request access' : 'Create account' : 'Sign in'} {!busy && <ArrowRight size={16} />}</Button>
          </>}
        </form>
        <p className="mt-6 text-center text-sm text-muted">{isRegister ? 'Already have an account?' : 'New to OpportuNest?'} <Link className="font-bold text-primary hover:underline" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
        <p className="mt-6 text-center text-[11px] leading-5 text-slate-400">By continuing, you agree to use OpportuNest respectfully and protect your account credentials.</p>
      </div>
    </div>
    <div className="relative hidden overflow-hidden bg-[#262541] p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/30 blur-3xl" /><div className="absolute -bottom-20 -left-20 size-80 rounded-full bg-[#c4bdff]/15 blur-3xl" />
      <div className="relative mt-20 max-w-lg"><div className="grid size-12 place-items-center rounded-2xl bg-white/10 text-[#d3ceff]"><Sparkles size={22} /></div><h2 className="mt-7 text-4xl font-bold leading-tight tracking-tight">Your campus journey deserves a clear path forward.</h2><p className="mt-5 text-sm leading-7 text-white/65">Prepare with purpose, discover opportunities and keep all the moving pieces in one thoughtful space.</p></div>
      <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-5"><p className="text-sm leading-6 text-white/85">“A good opportunity is easier to find when your preparation and your next step live in the same place.”</p><p className="mt-4 text-xs font-semibold text-[#cac4ff]">The OpportuNest approach</p></div>
    </div>
  </div>;
}

function InlineError({ children }) {
  return children ? <span className="-mt-3 text-xs text-rose-600">{children}</span> : null;
}

export function ForgotPasswordPage() {
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email: new FormData(event.currentTarget).get('email') });
      setMessage(data.message);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  return <AuthFrame title="Reset your password" description="We’ll send a one-time reset link to your email address.">
    <form className="grid gap-4" onSubmit={submit}><Notice>{error}</Notice>{message && <Notice tone="success">{message}</Notice>}<Field label="Email address" type="email" name="email" required /><Button disabled={busy}>{busy ? <Spinner /> : null}Send reset link</Button></form>
  </AuthFrame>;
}

export function ResetPasswordPage() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const password = form.get('password');
    if (password !== form.get('confirmPassword')) { setError('Passwords do not match.'); setBusy(false); return; }
    try {
      await api.post('/auth/reset-password', { token: new URLSearchParams(location.search).get('token'), password });
      setSuccess(true);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  return <AuthFrame title="Choose a new password" description="Use a strong password with at least 10 characters.">
    {success ? <div className="grid gap-4"><Notice tone="success">Password updated successfully.</Notice><Button onClick={() => navigate('/login')}>Continue to sign in</Button></div> : <form className="grid gap-4" onSubmit={submit}><Notice>{error}</Notice><Field label="New password" name="password" type="password" minLength={10} required /><Field label="Confirm password" name="confirmPassword" type="password" minLength={10} required /><Button disabled={busy}>{busy ? <Spinner /> : null}Update password</Button></form>}
  </AuthFrame>;
}

function AuthFrame({ title, description, children }) {
  return <div className="grid min-h-screen place-items-center bg-canvas p-5"><div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-7 shadow-soft sm:p-9"><Link to="/" className="text-sm font-extrabold text-ink">opportu<span className="text-primary">nest</span></Link><h1 className="mt-8 text-2xl font-bold text-ink">{title}</h1><p className="mt-2 mb-6 text-sm text-muted">{description}</p>{children}<Link to="/login" className="mt-5 inline-block text-xs font-semibold text-primary">Back to sign in</Link></div></div>;
}
