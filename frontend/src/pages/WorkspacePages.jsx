import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, BriefcaseBusiness, Building2,
  CheckCircle2, CircleHelp, Clock3, FileText, GraduationCap, Plus, Search, Sparkles,
  Target, UploadCloud, UsersRound, X
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts';
import { Bell } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button, Card, EmptyState, Field, Notice, PageTitle, SelectField, Spinner, StatusPill } from '../components/ui';

const money = (value) => value ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value) : '—';
const date = (value) => value ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) : '—';
const chartColors = ['#6758dc', '#38b88a', '#f4a340', '#5b9ef2', '#eb718a'];

function useRequest(loader, dependencies = [], enabled = true) {
  const [state, setState] = useState({ data: null, loading: enabled, error: '' });
  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: '' }));
    try {
      const { data } = await loader();
      setState({ data: data.data, loading: false, error: '' });
    } catch (error) {
      setState({ data: null, loading: false, error: error.message });
    }
  // loader is expected to be stable for this screen's lifetime.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  useEffect(() => {
    if (enabled) refresh();
    else setState({ data: null, loading: false, error: '' });
  }, [refresh, enabled]);
  return { ...state, refresh };
}

function LoadingPanel() {
  return <div className="grid min-h-48 place-items-center text-primary"><Spinner className="size-6" /></div>;
}

function Stat({ icon: Icon, label, value, note, tint = 'violet' }) {
  const themes = {
    violet: 'bg-violet-50 text-violet-700',
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700'
  };
  return <Card className="p-4 sm:p-5">
    <div className="flex items-start justify-between"><div className={`grid size-10 place-items-center rounded-xl ${themes[tint]}`}><Icon size={18} /></div><ArrowUpRight size={16} className="text-slate-300" /></div>
    <p className="mt-5 text-2xl font-bold tracking-tight text-ink">{value ?? '—'}</p>
    <p className="mt-1 text-xs font-medium text-muted">{label}</p>
    {note && <p className="mt-3 text-[10px] text-slate-400">{note}</p>}
  </Card>;
}

export function DashboardPage() {
  const { user } = useAuth();
  return user?.role === 'placement_officer' ? <PlacementDashboard /> : <DashboardContent />;
}

function PlacementDashboard() {
  const { user } = useAuth();
  const { data: stats, loading: statsLoading, error: statsError, refresh: refreshStats } = useRequest(
    () => api.get('/analytics/admin'),
    []
  );
  const { data: companyData, loading: companiesLoading, error: companiesError, refresh: refreshCompanies } = useRequest(
    () => api.get('/companies'),
    []
  );
  const { data: jobsData, loading: jobsLoading, error: jobsError } = useRequest(
    () => api.get('/jobs?limit=4'),
    []
  );
  const totals = stats?.totals || {};
  const companies = companyData?.companies || [];
  const jobs = jobsData?.jobs || [];

  return <>
    <PageTitle
      eyebrow="Placement cell"
      title={`Welcome, ${user?.name?.split(' ')[0] || 'team'}`}
      description="Publish employer profiles, share openings and coordinate your campus recruitment activity."
      action={<Link to="/app/jobs"><Button variant="secondary"><BriefcaseBusiness size={15} />Manage openings</Button></Link>}
    />
    {(statsError || companiesError || jobsError) && <Notice>{statsError || companiesError || jobsError}</Notice>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statsLoading ? <div className="sm:col-span-2 xl:col-span-4"><LoadingPanel /></div> : <>
        <Stat icon={GraduationCap} label="Student profiles" value={totals.students ?? 0} note="Candidates in your campus directory" tint="violet" />
        <Stat icon={Building2} label="Company partners" value={totals.companies ?? 0} note="Employer profiles published" tint="blue" />
        <Stat icon={BriefcaseBusiness} label="Job postings" value={totals.jobs ?? 0} note="Openings on the platform" tint="green" />
        <Stat icon={UsersRound} label="Applications" value={totals.applications ?? 0} note="Candidate applications received" tint="amber" />
      </>}
    </div>
    <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1.05fr_.95fr]">
      <div className="grid gap-5">
        <Card>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div><h2 className="font-bold text-ink">Company partners</h2><p className="mt-1 text-xs text-muted">Employer profiles visible to students.</p></div>
            <Link to="/app/companies" className="text-xs font-bold text-primary">View all <ArrowRight className="inline" size={13} /></Link>
          </div>
          {companiesLoading ? <LoadingPanel /> : companies.length ? <div className="grid gap-3 sm:grid-cols-2">
            {companies.slice(0, 4).map((company) => <div key={company._id} className="rounded-xl border border-slate-100 p-3.5">
              <div className="flex items-center gap-2.5"><div className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Building2 size={16} /></div><div className="min-w-0"><h3 className="truncate text-sm font-bold text-ink">{company.companyName}</h3><p className="text-[10px] text-muted">{company.industry || 'Industry not listed'}</p></div></div>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">{company.description || 'Add a description to help students learn about this company.'}</p>
            </div>)}
          </div> : <EmptyState icon={Building2} title="No company profiles yet" description="Add a company profile here to make it available to students." />}
        </Card>
        <Card>
          <div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="font-bold text-ink">Recent openings</h2><p className="mt-1 text-xs text-muted">Roles published by your placement cell.</p></div><Link to="/app/jobs" className="text-xs font-bold text-primary">Manage jobs <ArrowRight className="inline" size={13} /></Link></div>
          {jobsLoading ? <LoadingPanel /> : jobs.length ? <div className="grid gap-3">{jobs.map((job) => <JobRow key={job._id} job={job} compact />)}</div> : <EmptyState icon={BriefcaseBusiness} title="No openings published" description="Create a job posting when a company shares a role." action={<Link to="/app/jobs"><Button size="sm">Publish a job</Button></Link>} />}
        </Card>
      </div>
      <div className="grid gap-5">
        <CompanyPublishForm onCreated={() => { refreshCompanies(); refreshStats(); }} />
        <Card>
          <h2 className="font-bold text-ink">Placement cell tools</h2>
          <p className="mt-1 text-xs text-muted">Move from employer details to candidate coordination.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <Link to="/app/jobs"><Button variant="secondary" className="w-full justify-start"><Plus size={15} />Publish a job opening</Button></Link>
            <Link to="/app/applications"><Button variant="secondary" className="w-full justify-start"><UsersRound size={15} />Review applications</Button></Link>
            <Link to="/app/students"><Button variant="secondary" className="w-full justify-start"><GraduationCap size={15} />Search students</Button></Link>
          </div>
        </Card>
      </div>
    </div>
  </>;
}

function DashboardContent() {
  const { user } = useAuth();
  const student = user?.role === 'student';
  const { data: stats, loading, error } = useRequest(
    () => api.get(student ? '/analytics/student' : '/analytics/admin'),
    [student]
  );
  const { data: jobsData } = useRequest(() => api.get('/jobs?limit=4'), []);
  const { data: appsData } = useRequest(() => student ? api.get('/applications/my-applications') : Promise.resolve({ data: { data: { applications: [] } } }), [student]);
  const metrics = stats?.totals || {};
  const greetingName = user?.name?.split(' ')[0] || 'there';
  const overviewItems = student
    ? [
      [BriefcaseBusiness, 'Applications sent', stats?.applications ?? '—', 'Keep each next step in view', 'violet'],
      [FileText, 'Resume score', stats?.resumeScore ? `${stats.resumeScore}/100` : 'Not analyzed', 'Review your latest feedback', 'blue'],
      [Target, 'Placement readiness', stats?.readiness != null ? `${stats.readiness}%` : '—', 'A guide, not a hiring probability', 'green'],
      [Sparkles, 'Practice average', stats?.aptitudeAverage != null ? `${stats.aptitudeAverage}%` : '—', 'From completed aptitude tests', 'amber']
    ]
    : [
      [GraduationCap, 'Students', metrics.students, 'Student profiles in the system', 'violet'],
      [Building2, 'Companies', metrics.companies, 'Partner organizations', 'blue'],
      [BriefcaseBusiness, 'Active opportunities', metrics.jobs, 'Jobs currently tracked', 'green'],
      [UsersRound, 'Applications', metrics.applications, 'Applications received', 'amber']
    ];

  return <>
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold text-muted">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-ink md:text-3xl">{student ? `Welcome back, ${greetingName}` : `Good to see you, ${greetingName}`}<span className="text-primary">.</span></h1><p className="mt-1.5 text-sm text-muted">{student ? 'Your next move starts with one small step.' : 'Here’s the latest view of your campus career activity.'}</p></div>
      {student && <Link to="/app/jobs"><Button>Explore opportunities <ArrowRight size={15} /></Button></Link>}
    </div>
    {error && <Notice>{error}</Notice>}
    {loading ? <LoadingPanel /> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{overviewItems.map(([Icon, label, value, note, tint]) => <Stat key={label} {...{ icon: Icon, label, value, note, tint }} />)}</div>
      {student ? <StudentOverview apps={appsData?.applications || []} jobs={jobsData?.jobs || []} stats={stats} /> : <TeamOverview stats={stats} jobs={jobsData?.jobs || []} />}
    </>}
  </>;
}

function StudentOverview({ apps, jobs, stats }) {
  const chartData = [
    { name: 'Aptitude', score: stats?.aptitudeAverage || 0 },
    { name: 'Interview', score: stats?.interviewAverage || 0 },
    { name: 'Resume', score: stats?.resumeScore || 0 }
  ];
  return <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
    <Card>
      <div className="mb-4 flex items-start justify-between"><div><h2 className="font-bold text-ink">Picked for your next step</h2><p className="mt-1 text-xs text-muted">Explore roles shared by your campus team.</p></div><Link to="/app/jobs" className="text-xs font-bold text-primary">Browse all <ArrowRight className="inline" size={13} /></Link></div>
      {jobs.length ? <div className="grid gap-3">{jobs.slice(0, 3).map((job) => <JobRow key={job._id} job={job} compact />)}</div> : <EmptyState icon={BriefcaseBusiness} title="No opportunities yet" description="New roles will show up here when your campus team shares them." />}
    </Card>
    <Card>
      <h2 className="font-bold text-ink">Your preparation mix</h2><p className="mt-1 text-xs text-muted">Signals from your recent practice.</p>
      <div className="mt-3 h-48">{chartData.some((item) => item.score) ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chartData} dataKey="score" nameKey="name" innerRadius={52} outerRadius={76} paddingAngle={4}>{chartData.map((item, index) => <Cell key={item.name} fill={chartColors[index]} />)}</Pie><Tooltip formatter={(value) => `${value}%`} /></PieChart></ResponsiveContainer> : <div className="grid h-full place-items-center text-center text-xs text-muted">Complete practice activities to see your progress.</div>}</div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">{chartData.map((item, index) => <span key={item.name} className="flex items-center gap-1.5 text-[10px] text-slate-500"><span className="size-2 rounded-full" style={{ backgroundColor: chartColors[index] }} />{item.name}</span>)}</div>
    </Card>
    <Card className="xl:col-span-2">
      <div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-ink">Recent applications</h2><p className="mt-1 text-xs text-muted">Your activity, at a glance.</p></div><Link to="/app/applications" className="text-xs font-bold text-primary">See history <ArrowRight className="inline" size={13} /></Link></div>
      {apps.length ? <div className="divide-y divide-slate-100">{apps.slice(0, 4).map((app) => <div key={app._id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold text-ink">{app.jobId?.jobTitle || 'Position'}</p><p className="mt-1 text-xs text-muted">{app.companyId?.companyName || 'Company'} · Applied {date(app.appliedAt)}</p></div><StatusPill>{app.status}</StatusPill></div>)}</div> : <EmptyState icon={CheckCircle2} title="Your applications will appear here" description="When you apply for a role, you can follow its progress from this dashboard." action={<Link to="/app/jobs"><Button size="sm">Find a role</Button></Link>} />}
    </Card>
  </div>;
}

function TeamOverview({ stats, jobs }) {
  const departmentData = stats?.departments || [];
  return <div className="mt-6 grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
    <Card>
      <div className="mb-5 flex items-start justify-between"><div><h2 className="font-bold text-ink">Placement snapshot</h2><p className="mt-1 text-xs text-muted">Accepted placements recorded in the system.</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">{stats?.placementPercentage ?? 0}% placed</span></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-canvas p-4"><p className="text-xl font-bold text-ink">{stats?.totals?.placements ?? 0}</p><p className="mt-1 text-[10px] text-muted">Accepted offers</p></div>
        <div className="rounded-xl bg-canvas p-4"><p className="text-xl font-bold text-ink">{money(stats?.averageSalary)}</p><p className="mt-1 text-[10px] text-muted">Average package</p></div>
        <div className="col-span-2 rounded-xl bg-canvas p-4 sm:col-span-1"><p className="text-xl font-bold text-ink">{stats?.totals?.placementOfficers ?? 0}</p><p className="mt-1 text-[10px] text-muted">Placement officers</p></div>
      </div>
      <div className="mt-6"><p className="mb-2 text-xs font-bold text-ink">Department outcomes</p>{departmentData.length ? <div className="h-52"><ResponsiveContainer width="100%" height="100%"><AreaChart data={departmentData}><defs><linearGradient id="placementFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6758dc" stopOpacity={0.22} /><stop offset="95%" stopColor="#6758dc" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#eef0f6" vertical={false} /><XAxis dataKey="_id" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip /><Area dataKey="placements" type="monotone" stroke="#6758dc" fill="url(#placementFill)" strokeWidth={2} /></AreaChart></ResponsiveContainer></div> : <div className="grid h-44 place-items-center text-xs text-muted">Placement records will appear here once they are added.</div>}</div>
    </Card>
    <Card>
      <div className="mb-4 flex items-start justify-between"><div><h2 className="font-bold text-ink">Latest openings</h2><p className="mt-1 text-xs text-muted">Recent roles on the platform.</p></div><Link to="/app/jobs" className="text-xs font-bold text-primary">Manage <ArrowRight className="inline" size={13} /></Link></div>
      <div className="grid gap-3">{jobs.slice(0, 4).map((job) => <JobRow key={job._id} job={job} compact />)}{!jobs.length && <p className="py-8 text-center text-xs text-muted">No job postings to show.</p>}</div>
    </Card>
  </div>;
}

function JobRow({ job, compact }) {
  return <div className={`flex items-center gap-3 rounded-xl border border-slate-100 ${compact ? 'p-3' : 'p-4'}`}>
    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-primary"><BriefcaseBusiness size={17} /></div>
    <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-ink">{job.jobTitle}</p><p className="mt-1 truncate text-xs text-muted">{job.companyId?.companyName || 'Company'} · {job.location || 'Location flexible'} · {job.jobType}</p></div>
    <div className="hidden text-right sm:block"><p className="text-xs font-semibold text-ink">{money(job.salary)}</p><p className="mt-1 text-[10px] text-muted">Closes {date(job.applicationDeadline)}</p></div>
    <StatusPill>{job.status}</StatusPill>
  </div>;
}

export function JobsPage() {
  const { user } = useAuth();
  const canManage = user?.role !== 'student';
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState('');
  const { data, loading, error, refresh } = useRequest(() => api.get('/jobs', { params: { search: search || undefined } }), [search]);
  async function apply(job) {
    setBusy(job._id); setMessage('');
    try {
      await api.post('/applications', { jobId: job._id });
      setMessage(`Application submitted for ${job.jobTitle}.`);
    } catch (requestError) { setMessage(requestError.message); }
    finally { setBusy(''); }
  }
  return <>
    <PageTitle eyebrow={canManage ? 'Recruitment' : 'Discover'} title={canManage ? 'Jobs & openings' : 'Find your next opportunity'} description={canManage ? 'Create roles and keep current opportunities up to date.' : 'Explore campus opportunities and apply to roles that match your goals.'} action={canManage ? <Button onClick={() => document.getElementById('job-create')?.scrollIntoView({ behavior: 'smooth' })}><Plus size={16} />Post a role</Button> : null} />
    {!canManage && <div className="mb-5 flex max-w-lg items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5"><Search size={16} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400" placeholder="Search role or keyword" aria-label="Search jobs" /></div>}
    <Notice>{error || message}</Notice>
    <div className="mt-4 grid gap-3">{loading ? <LoadingPanel /> : data?.jobs?.length ? data.jobs.map((job) => <JobCard key={job._id} job={job} canManage={canManage} busy={busy === job._id} onApply={() => apply(job)} onChanged={refresh} />) : <EmptyState icon={BriefcaseBusiness} title="No roles found" description={search ? 'Try another search phrase.' : 'New opportunities will show up here when available.'} />}</div>
    {canManage && <div id="job-create" className="mt-8"><CreateJobForm onCreated={refresh} /></div>}
  </>;
}

function JobCard({ job, canManage, busy, onApply, onChanged }) {
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');
  async function updateStatus(status) {
    setError('');
    try { await api.put(`/jobs/${job._id}`, { status }); onChanged(); }
    catch (requestError) { setError(requestError.message); }
  }
  return <Card className="p-4 sm:p-5">
    <div className="flex flex-wrap items-start gap-3">
      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-primary"><BriefcaseBusiness size={19} /></div>
      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-ink">{job.jobTitle}</h2><StatusPill>{job.status}</StatusPill></div><p className="mt-1 text-xs text-muted">{job.companyId?.companyName} · {job.location || 'Location flexible'} · {job.jobType}</p><p className="mt-2 text-xs font-semibold text-slate-700">{money(job.salary)} <span className="font-normal text-muted">· Deadline {date(job.applicationDeadline)}</span></p></div>
      <div className="flex gap-2">{canManage ? <SelectField aria-label="Job status" label="" value={job.status} onChange={(event) => updateStatus(event.target.value)} options={[{ value: 'Draft', label: 'Draft' }, { value: 'Published', label: 'Published' }, { value: 'Closed', label: 'Closed' }]} className="min-w-32" /> : <Button onClick={onApply} disabled={busy || job.status !== 'Published'}>{busy ? <Spinner /> : null}Apply</Button>}</div>
    </div>
    {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    <button className="mt-3 text-xs font-semibold text-primary" onClick={() => setExpanded(!expanded)}>{expanded ? 'Hide details' : 'View details'} <span aria-hidden="true">{expanded ? '−' : '+'}</span></button>
    {expanded && <div className="mt-3 border-t border-slate-100 pt-3"><p className="whitespace-pre-line text-sm leading-6 text-slate-600">{job.description}</p><div className="mt-3 flex flex-wrap gap-2">{job.requiredSkills?.map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">{skill}</span>)}</div><p className="mt-3 text-xs text-muted">Minimum CGPA {job.minimumCGPA} · Maximum backlogs {job.maximumBacklogs} · {job.vacancies} opening(s)</p></div>}
  </Card>;
}

function CreateJobForm({ onCreated }) {
  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/companies').then(({ data }) => setCompanies(data.data.companies)).catch((requestError) => setError(requestError.message)); }, []);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const formElement = event.currentTarget;
    const form = Object.fromEntries(new FormData(formElement));
    try {
      await api.post('/jobs', {
        ...form, minimumCGPA: Number(form.minimumCGPA), maximumBacklogs: Number(form.maximumBacklogs),
        salary: form.salary ? Number(form.salary) : undefined, vacancies: Number(form.vacancies),
        eligibleDepartments: form.eligibleDepartments.split(',').map((item) => item.trim()).filter(Boolean),
        requiredSkills: form.requiredSkills.split(',').map((item) => item.trim()).filter(Boolean)
      });
      formElement.reset(); setSuccess('Opportunity published.'); onCreated();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  return <Card>
    <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Create opportunity</p><h2 className="mt-1 text-lg font-bold text-ink">Post a new role</h2><p className="mt-1 text-xs text-muted">Set eligibility criteria so students can check their fit.</p></div>
    <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
      <Notice>{error || success}</Notice>
      <SelectField label="Company" name="companyId" required options={[{ value: '', label: 'Choose a company' }, ...companies.map((company) => ({ value: company._id, label: company.companyName }))]} />
      <Field label="Job title" name="jobTitle" required placeholder="e.g. Graduate Software Engineer" />
      <SelectField label="Job type" name="jobType" options={['Full-time', 'Internship', 'Part-time'].map((value) => ({ value, label: value }))} />
      <Field label="Location" name="location" placeholder="Bengaluru / Hybrid" />
      <Field label="Annual compensation (INR)" name="salary" type="number" min="0" placeholder="Optional" />
      <Field label="Minimum CGPA" name="minimumCGPA" type="number" step="0.1" min="0" max="10" defaultValue="0" />
      <Field label="Maximum backlogs" name="maximumBacklogs" type="number" min="0" defaultValue="0" />
      <Field label="Vacancies" name="vacancies" type="number" min="1" defaultValue="1" />
      <Field label="Application deadline" name="applicationDeadline" type="date" min={new Date().toISOString().slice(0, 10)} required />
      <Field label="Eligible departments (comma-separated)" name="eligibleDepartments" placeholder="Computer Science, IT" />
      <Field label="Required skills (comma-separated)" name="requiredSkills" placeholder="JavaScript, React, SQL" />
      <label className="grid gap-1.5 text-sm font-medium text-slate-700 md:col-span-2">Role description<textarea className="min-h-28 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10" name="description" minLength={20} required placeholder="Describe the role, responsibilities and candidate profile." /></label>
      <div className="md:col-span-2"><Button disabled={busy}>{busy ? <Spinner /> : <Plus size={15} />}Publish opportunity</Button></div>
    </form>
  </Card>;
}

export function ApplicationsPage() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const [error, setError] = useState('');
  const { data, loading, refresh } = useRequest(async () => {
    if (isStudent) return api.get('/applications/my-applications');
    const { data: jobsResponse } = await api.get('/jobs?limit=100');
    const batches = await Promise.all(
      jobsResponse.data.jobs.map((job) =>
        api.get(`/applications/job/${job._id}`).catch(() => ({ data: { data: { applications: [] } } }))
      )
    );
    return { data: { data: { applications: batches.flatMap((response) => response.data.data.applications) } } };
  }, [isStudent]);

  async function changeStatus(applicationId, status) {
    setError('');
    try { await api.patch(`/applications/${applicationId}/status`, { status }); refresh(); }
    catch (requestError) { setError(requestError.message); }
  }
  return <>
    <PageTitle eyebrow="Pipeline" title={isStudent ? 'My applications' : 'Candidate applications'} description={isStudent ? 'Follow each opportunity and know what is coming next.' : 'Review applications across active opportunities.'} />
    {error && <Notice>{error}</Notice>}
    <Card className="overflow-hidden p-0">
      {loading ? <LoadingPanel /> : data?.applications?.length ? <div className="overflow-x-auto"><table className="w-full min-w-[690px] text-left text-sm"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Role / candidate</th><th className="px-5 py-3">Company</th><th className="px-5 py-3">Applied</th><th className="px-5 py-3">Status</th>{!isStudent && <th className="px-5 py-3">Update</th>}</tr></thead><tbody className="divide-y divide-slate-100">{data.applications.map((application) => <tr key={application._id}><td className="px-5 py-4"><p className="font-semibold text-ink">{application.jobId?.jobTitle || application.studentId?.userId?.name || 'Position'}</p>{!isStudent && <p className="mt-1 text-xs text-muted">{application.studentId?.userId?.email}</p>}</td><td className="px-5 py-4 text-slate-600">{application.companyId?.companyName || '—'}</td><td className="px-5 py-4 text-xs text-muted">{date(application.appliedAt)}</td><td className="px-5 py-4"><StatusPill>{application.status}</StatusPill></td>{!isStudent && <td className="px-5 py-4"><select aria-label="Update application status" className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs" value={application.status} onChange={(event) => changeStatus(application._id, event.target.value)}>{['Applied', 'Under Review', 'Shortlisted', 'Assessment', 'Interview', 'Selected', 'Rejected'].map((status) => <option key={status}>{status}</option>)}</select></td>}</tr>)}</tbody></table></div> : <div className="p-5"><EmptyState icon={CheckCircle2} title="No applications yet" description={isStudent ? 'Find a role that feels like a good fit and apply when you are ready.' : 'Applications from students will appear here.'} action={isStudent && <Link to="/app/jobs"><Button size="sm">Explore jobs</Button></Link>} /></div>}
    </Card>
  </>;
}

export function ResumePage() {
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [selectedResume, setSelectedResume] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [report, setReport] = useState(null);
  const { data, loading, refresh } = useRequest(() => api.get('/resumes/my-resumes'), []);
  const { data: jobs } = useRequest(() => api.get('/jobs'), []);
  const resumes = data?.resumes || [];
  const opportunities = jobs?.jobs || [];

  async function upload(event) {
    event.preventDefault(); setError(''); setMessage('');
    const formElement = event.currentTarget;
    const file = new FormData(formElement).get('resume');
    if (!(file instanceof File) || !file.size) { setError('Choose a PDF file first.'); return; }
    const body = new FormData(); body.append('resume', file);
    setBusy(true);
    try { await api.post('/resumes/upload', body, { headers: { 'Content-Type': 'multipart/form-data' } }); setMessage('Resume uploaded and text extracted.'); formElement.reset(); refresh(); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function analyzeResume(id) {
    setBusy(true); setError(''); setAnalysis(null);
    try { const { data: response } = await api.post(`/resumes/${id}/analyze`); setAnalysis(response.data.analysis); setSelectedResume(id); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function analyzeATS(event) {
    event.preventDefault(); setBusy(true); setError(''); setReport(null);
    try { const { data: response } = await api.post('/ats/analyze', { resumeId: selectedResume, jobId: selectedJob }); setReport(response.data.report); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function removeResume(id) {
    if (!window.confirm('Delete this resume and its saved ATS reports?')) return;
    setError('');
    try { await api.delete(`/resumes/${id}`); if (selectedResume === id) { setSelectedResume(''); setAnalysis(null); } refresh(); }
    catch (requestError) { setError(requestError.message); }
  }
  return <>
    <PageTitle eyebrow="Resume studio" title="Put your experience into words" description="Upload a PDF, get structured feedback and compare your resume against a role. AI feedback is guidance, not a guarantee." />
    <Notice>{error || message}</Notice>
    <div className="mt-4 grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
      <Card>
        <div className="flex items-start gap-3"><div className="grid size-10 place-items-center rounded-xl bg-violet-50 text-primary"><UploadCloud size={18} /></div><div><h2 className="font-bold text-ink">Upload a resume</h2><p className="mt-1 text-xs text-muted">PDF only · Up to 5 MB</p></div></div>
        <form className="mt-5 grid gap-3" onSubmit={upload}><input name="resume" type="file" accept="application/pdf,.pdf" required className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary" /><Button disabled={busy}>{busy ? <Spinner /> : <UploadCloud size={16} />}Upload PDF</Button></form>
        <div className="mt-6 border-t border-slate-100 pt-5"><h3 className="text-sm font-bold text-ink">Your resume library</h3>
          {loading ? <LoadingPanel /> : resumes.length ? <div className="mt-3 grid gap-2">{resumes.map((resume) => <div key={resume._id} className={`flex items-center gap-2 rounded-xl border p-3 ${selectedResume === resume._id ? 'border-primary/40 bg-violet-50/50' : 'border-slate-100'}`}><FileText size={17} className="shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-ink">{resume.originalFileName}</p><p className="mt-1 text-[10px] text-muted">{date(resume.createdAt)} · {(resume.fileSize / 1024).toFixed(0)} KB</p></div><button onClick={() => analyzeResume(resume._id)} className="rounded-lg bg-violet-50 px-2 py-1.5 text-[10px] font-bold text-primary hover:bg-violet-100" disabled={busy}>Analyze</button><button onClick={() => removeResume(resume._id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${resume.originalFileName}`}><X size={15} /></button></div>)}</div> : <p className="mt-3 rounded-xl bg-canvas p-4 text-xs text-muted">No resume uploaded. Upload one to start your resume review.</p>}
        </div>
        <p className="mt-5 rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-800">Uploaded documents are private. Only you can download or analyze your resume.</p>
      </Card>
      <div className="grid content-start gap-5">
        {analysis && <AnalysisCard analysis={analysis} />}
        <Card>
          <div className="flex items-start gap-3"><div className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Target size={18} /></div><div><h2 className="font-bold text-ink">Role compatibility</h2><p className="mt-1 text-xs text-muted">Compare a resume with one published opportunity.</p></div></div>
          <form className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={analyzeATS}>
            <SelectField label="Resume" value={selectedResume} onChange={(event) => setSelectedResume(event.target.value)} options={[{ value: '', label: 'Choose a resume' }, ...resumes.map((resume) => ({ value: resume._id, label: resume.originalFileName }))]} required />
            <SelectField label="Opportunity" value={selectedJob} onChange={(event) => setSelectedJob(event.target.value)} options={[{ value: '', label: 'Choose a role' }, ...opportunities.map((job) => ({ value: job._id, label: `${job.jobTitle} · ${job.companyId?.companyName || 'Company'}` }))]} required />
            <Button className="sm:col-span-2" disabled={busy || !selectedResume || !selectedJob}>{busy ? <Spinner /> : <Sparkles size={15} />}Estimate compatibility</Button>
          </form>
          <p className="mt-3 text-[10px] text-muted">Estimated compatibility only; not an actual employer ATS result.</p>
        </Card>
        {report && <ReportCard report={report} />}
      </div>
    </div>
  </>;
}

function AnalysisCard({ analysis }) {
  return <Card>
    <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-primary">Resume review</p><h2 className="mt-1 font-bold text-ink">Your next improvements</h2></div><div className="rounded-2xl bg-violet-50 px-4 py-2 text-center"><p className="text-xl font-extrabold text-primary">{analysis.score}<span className="text-xs">/100</span></p><p className="text-[9px] text-muted">Quality guide</p></div></div>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">{[['Strengths', analysis.strengths], ['Suggestions', analysis.suggestions], ['Skills found', analysis.skills], ['Missing information', analysis.missingInformation]].map(([label, items]) => <div key={label}><h3 className="mb-2 text-xs font-bold text-ink">{label}</h3>{items?.length ? <ul className="grid gap-1.5">{items.slice(0, 5).map((item, index) => <li key={`${label}-${index}`} className="flex gap-2 text-xs leading-5 text-slate-600"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary/60" />{item}</li>)}</ul> : <p className="text-xs text-muted">No items identified.</p>}</div>)}</div>
    <p className="mt-4 border-t border-slate-100 pt-3 text-[10px] text-muted">AI review is based only on extracted resume text and may miss context.</p>
  </Card>;
}

function ReportCard({ report }) {
  return <Card>
    <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Role fit estimate</p><h2 className="mt-1 font-bold text-ink">Compatibility overview</h2></div><div className="rounded-2xl bg-blue-50 px-4 py-2 text-center"><p className="text-xl font-extrabold text-blue-700">{report.overallScore}<span className="text-xs">/100</span></p><p className="text-[9px] text-muted">Estimate</p></div></div>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">{[['Matched skills', report.matchedSkills], ['Skills to build', report.missingSkills], ['Suggestions', report.suggestions]].map(([label, items]) => <div key={label}><h3 className="mb-2 text-xs font-bold text-ink">{label}</h3><div className="flex flex-wrap gap-1.5">{items?.length ? items.map((item) => <span key={item} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{item}</span>) : <span className="text-xs text-muted">Nothing to show</span>}</div></div>)}</div>
    <p className="mt-4 border-t border-slate-100 pt-3 text-[10px] text-amber-700">This is an estimated compatibility score, not an actual employer ATS result.</p>
  </Card>;
}

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const isStudent = user?.role === 'student';
  const { data, loading, error, refresh } = useRequest(() => api.get('/students/profile'), [isStudent], isStudent);
  const student = data?.student;
  const [notice, setNotice] = useState('');
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setFailure(''); setNotice('');
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api.put('/students/profile', {
        name: form.name, phone: form.phone, department: form.department, college: form.college,
        registrationNumber: form.registrationNumber,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
        cgpa: Number(form.cgpa || 0), backlogs: Number(form.backlogs || 0),
        skills: form.skills.split(',').map((value) => value.trim()).filter(Boolean),
        programmingLanguages: form.programmingLanguages.split(',').map((value) => value.trim()).filter(Boolean)
      });
      setNotice('Your profile has been saved.'); await Promise.all([refresh(), refreshUser()]);
    } catch (requestError) { setFailure(requestError.message); }
    finally { setBusy(false); }
  }
  return <>
    <PageTitle eyebrow="Your profile" title={isStudent ? 'Make your strengths visible' : 'Account settings'} description={isStudent ? 'Keep your academic and skill details current so you can check role eligibility.' : 'Your account details are associated with this workspace.'} />
    {loading ? <LoadingPanel /> : isStudent && student ? <Card className="max-w-3xl">
      <Notice>{failure || notice || error}</Notice>
      <form className="mt-3 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <Field label="Full name" name="name" defaultValue={user.name} required />
        <Field label="Email address" value={user.email} disabled />
        <Field label="Registration number" name="registrationNumber" defaultValue={student.registrationNumber || ''} />
        <Field label="Phone" name="phone" defaultValue={student.phone || ''} />
        <Field label="Department" name="department" defaultValue={student.department || ''} />
        <Field label="College" name="college" defaultValue={student.college || ''} />
        <Field label="Graduation year" name="graduationYear" type="number" min="2000" max="2100" defaultValue={student.graduationYear || ''} />
        <Field label="CGPA (out of 10)" name="cgpa" type="number" min="0" max="10" step=".01" defaultValue={student.cgpa || 0} />
        <Field label="Active backlogs" name="backlogs" type="number" min="0" defaultValue={student.backlogs || 0} />
        <Field label="Skills (comma-separated)" name="skills" defaultValue={student.skills?.join(', ') || ''} placeholder="React, Node.js, communication" />
        <Field label="Programming languages (comma-separated)" name="programmingLanguages" defaultValue={student.programmingLanguages?.join(', ') || ''} placeholder="JavaScript, Python" className="sm:col-span-2" />
        <Button className="sm:col-span-2" disabled={busy}>{busy ? <Spinner /> : null}Save profile</Button>
      </form>
    </Card> : <Card className="max-w-2xl"><Notice>{error}</Notice><p className="mt-2 text-sm text-muted">Signed in as {user?.name} ({user?.role}).</p><p className="mt-2 text-xs text-muted">To update placement officer details, contact a platform administrator.</p></Card>}
  </>;
}

function CompanyPublishForm({ onCreated }) {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = Object.fromEntries(new FormData(formElement));
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/companies', form);
      formElement.reset();
      setSuccess('Company profile published and visible to students.');
      onCreated?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <Card>
    <div className="mb-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">Employer network</p><h2 className="mt-1 font-bold text-ink">Publish company details</h2><p className="mt-1 text-xs text-muted">Active company profiles are visible to students.</p></div>
    {(error || success) && <div className="mb-3"><Notice tone={success ? 'success' : 'error'}>{error || success}</Notice></div>}
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
      <Field label="Company name" name="companyName" required className="sm:col-span-2" />
      <Field label="Industry" name="industry" placeholder="e.g. Software" />
      <Field label="Location" name="location" placeholder="City or region" />
      <Field label="Website" name="website" type="url" placeholder="https://" />
      <Field label="Contact person" name="contactPerson" placeholder="Recruiter name" />
      <Field label="Contact email" name="contactEmail" type="email" placeholder="recruiter@company.com" className="sm:col-span-2" />
      <label className="grid gap-1.5 text-sm font-medium text-slate-700 sm:col-span-2">Company description<textarea name="description" rows={3} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10" placeholder="Introduce the company and its campus opportunities." /></label>
      <Button className="sm:col-span-2" disabled={busy}>{busy ? <Spinner /> : <Plus size={15} />}Publish company</Button>
    </form>
  </Card>;
}

export function CompaniesPage() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useRequest(() => api.get('/companies'), []);
  return <>
    <PageTitle eyebrow="Employer network" title="Companies" description="Keep a clear view of the organizations recruiting from your campus." />
    {error && <Notice>{error}</Notice>}
    <div className="mt-4 grid gap-5 xl:grid-cols-[1fr_.85fr]">
      <Card><h2 className="font-bold text-ink">Partner companies</h2>{loading ? <LoadingPanel /> : data?.companies?.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{data.companies.map((company) => <div key={company._id} className="rounded-xl border border-slate-100 p-4"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Building2 size={17} /></div><div><h3 className="text-sm font-bold text-ink">{company.companyName}</h3><p className="text-xs text-muted">{company.industry || 'Industry not listed'}</p></div></div><p className="mt-3 text-xs leading-5 text-slate-600">{company.description || 'Company profile'}</p><p className="mt-3 text-[10px] text-muted">{company.location || 'Location not listed'} · {company.website || 'No website'}</p></div>)}</div> : <p className="mt-4 text-sm text-muted">No companies added yet.</p>}</Card>
      {user?.role !== 'student' && <CompanyPublishForm onCreated={refresh} />}
    </div>
  </>;
}

export function StudentsPage() {
  const [search, setSearch] = useState('');
  const { data, loading, error } = useRequest(() => api.get('/students', { params: { search: search || undefined } }), [search]);
  return <>
    <PageTitle eyebrow="Campus directory" title="Students" description="Search student profiles and academic details for your placement workflows." />
    <div className="mb-4 flex max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5"><Search size={16} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full bg-transparent py-3 text-sm outline-none" placeholder="Filter by department" /></div>
    {error && <Notice>{error}</Notice>}
    <Card className="overflow-hidden p-0">{loading ? <LoadingPanel /> : data?.students?.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Department</th><th className="px-5 py-3">Grad year</th><th className="px-5 py-3">CGPA</th><th className="px-5 py-3">Skills</th></tr></thead><tbody className="divide-y divide-slate-100">{data.students.map((student) => <tr key={student._id}><td className="px-5 py-4"><p className="font-semibold text-ink">{student.userId?.name}</p><p className="mt-1 text-xs text-muted">{student.userId?.email}</p></td><td className="px-5 py-4 text-slate-600">{student.department || '—'}</td><td className="px-5 py-4 text-slate-600">{student.graduationYear || '—'}</td><td className="px-5 py-4 text-slate-600">{student.cgpa || '—'}</td><td className="px-5 py-4"><div className="flex max-w-xs flex-wrap gap-1">{student.skills?.slice(0, 3).map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{skill}</span>)}</div></td></tr>)}</tbody></table></div> : <div className="p-5"><EmptyState icon={GraduationCap} title="No matching students" description="Try another search or check back when profiles are available." /></div>}</Card>
  </>;
}

export function PracticePage() {
  const { user } = useAuth();
  const [error, setError] = useState('');
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [interview, setInterview] = useState(null);
  const [interviewAnswers, setInterviewAnswers] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [showTestForm, setShowTestForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [testRemaining, setTestRemaining] = useState(null);
  const { data, loading, refresh } = useRequest(() => api.get('/aptitude/tests'), []);
  const isStudent = user?.role === 'student';
  async function openTest(id) {
    setError(''); setResult(null); setAnswers({});
    try {
      const { data: response } = await api.get(`/aptitude/tests/${id}`);
      setTestRemaining(response.data.test.duration * 60);
      setActiveTest(response.data.test);
    }
    catch (requestError) { setError(requestError.message); }
  }
  async function submitTest(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { data: response } = await api.post(`/aptitude/tests/${activeTest._id}/submit`, {
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({ questionId, selectedAnswer: Number(selectedAnswer) })),
        timeTaken: activeTest.duration * 60 - (testRemaining ?? activeTest.duration * 60)
      });
      setResult(response.data.result); setActiveTest(null);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function startInterview(event) {
    event.preventDefault(); setBusy(true); setError(''); setInterview(null); setFeedback(null);
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try { const { data: response } = await api.post('/interviews/start', form); setInterview(response.data.interview); setInterviewAnswers({}); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function finishInterview() {
    setBusy(true); setError('');
    try {
      for (let questionIndex = 0; questionIndex < interview.questions.length; questionIndex += 1) {
        await api.post(`/interviews/${interview._id}/answer`, { questionIndex, answer: interviewAnswers[questionIndex] || '' });
      }
      const { data: response } = await api.post(`/interviews/${interview._id}/complete`);
      setFeedback(response.data.interview.feedback); setInterview(null);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  if (activeTest) return <TestRunner test={activeTest} answers={answers} setAnswers={setAnswers} onCancel={() => { setActiveTest(null); setTestRemaining(null); }} onSubmit={submitTest} busy={busy} error={error} onTimeChange={setTestRemaining} />;
  return <>
    <PageTitle eyebrow="Career practice" title="Practice hub" description="Short exercises and AI-guided interview practice help you prepare at your own pace." action={!isStudent ? <Button onClick={() => setShowTestForm(!showTestForm)}><Plus size={15} />Create aptitude test</Button> : null} />
    {error && <Notice>{error}</Notice>}
    {result && <Notice tone="success">Test complete: {result.correctAnswers}/{result.totalQuestions} correct · {result.percentage}%.</Notice>}
    {feedback && <InterviewFeedback feedback={feedback} />}
    {showTestForm && <div className="mb-5"><CreateTestForm onCancel={() => setShowTestForm(false)} onCreated={() => { setShowTestForm(false); refresh(); }} /></div>}
    <div className="mt-4 grid gap-5 xl:grid-cols-[1fr_.85fr]">
      <Card>
        <div className="mb-4 flex items-start justify-between"><div><div className="flex items-center gap-2"><div className="grid size-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><CircleHelp size={17} /></div><h2 className="font-bold text-ink">Aptitude practice</h2></div><p className="mt-2 text-xs text-muted">Try a published quiz and review your score.</p></div>{!isStudent && <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">Officer access</span>}</div>
        {loading ? <LoadingPanel /> : data?.tests?.length ? <div className="grid gap-3">{data.tests.map((test) => <div key={test._id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3"><div className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><Clock3 size={17} /></div><div className="min-w-0 flex-1"><p className="text-sm font-bold text-ink">{test.title}</p><p className="mt-1 text-xs text-muted">{test.category} · {test.duration} min · {test.questions?.length || '?'} questions</p></div>{isStudent ? <Button size="sm" onClick={() => openTest(test._id)}>Start test <ArrowRight size={13} /></Button> : <StatusPill>{test.status}</StatusPill>}</div>)}</div> : <EmptyState icon={CircleHelp} title="No tests published yet" description="Aptitude practice sets will appear when they're published by your campus team." />}
      </Card>
      <Card>
        <div className="flex items-center gap-2"><div className="grid size-9 place-items-center rounded-xl bg-violet-50 text-primary"><Sparkles size={17} /></div><h2 className="font-bold text-ink">AI mock interview</h2></div>
        {isStudent ? !interview ? <><p className="mt-2 text-xs text-muted">Choose a role and practice category to generate tailored questions.</p><form className="mt-4 grid gap-3" onSubmit={startInterview}><Field label="Role you are targeting" name="role" required placeholder="e.g. Frontend Engineer" /><SelectField label="Category" name="category" options={['Technical', 'HR', 'Behavioural', 'Programming'].map((value) => ({ value, label: value }))} /><SelectField label="Difficulty" name="difficulty" options={['Beginner', 'Intermediate', 'Advanced'].map((value) => ({ value, label: value }))} /><Button disabled={busy}>{busy ? <Spinner /> : <Sparkles size={15} />}Generate practice questions</Button></form></> : <div className="mt-4 grid gap-4"><p className="text-xs text-muted">Answer each prompt below, then get feedback.</p>{interview.questions.map((question, index) => <label key={index} className="grid gap-2 text-sm font-medium text-ink"><span>{index + 1}. {question.prompt}</span><textarea value={interviewAnswers[index] || ''} onChange={(event) => setInterviewAnswers({ ...interviewAnswers, [index]: event.target.value })} rows={3} className="rounded-xl border border-slate-200 p-3 text-xs font-normal outline-none focus:border-primary" placeholder="Write your response…" /></label>)}<Button onClick={finishInterview} disabled={busy}>{busy ? <Spinner /> : null}Complete and review</Button></div> : <p className="mt-4 rounded-xl bg-canvas p-4 text-xs leading-5 text-muted">AI mock interviews are available from student accounts. Placement teams can publish aptitude tests from their workspace.</p>}
      </Card>
    </div>
  </>;
}

function TestRunner({ test, answers, setAnswers, onCancel, onSubmit, busy, error, onTimeChange }) {
  const [seconds, setSeconds] = useState(test.duration * 60);
  const formRef = useRef(null);
  const submittedRef = useRef(false);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => { onTimeChange(seconds); }, [seconds, onTimeChange]);
  useEffect(() => {
    if (seconds === 0 && !submittedRef.current) {
      submittedRef.current = true;
      formRef.current?.requestSubmit();
    }
  }, [seconds]);
  const minutesLabel = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return <><PageTitle eyebrow="Aptitude practice" title={test.title} description={`${test.category} · ${test.questions.length} questions`} action={<div className="flex items-center gap-2"><span className={`rounded-xl px-3 py-2 text-sm font-bold tabular-nums ${seconds < 60 ? 'bg-rose-50 text-rose-700' : 'bg-white text-ink'}`} aria-live="polite">{minutesLabel}</span><Button variant="secondary" onClick={onCancel}><X size={15} />Exit test</Button></div>} />{error && <Notice>{error}</Notice>}<form ref={formRef} onSubmit={onSubmit} className="grid gap-4">{test.questions.map((question, index) => <Card key={question._id}><p className="text-xs font-semibold text-primary">Question {index + 1} · {question.marks || 1} point(s)</p><h2 className="mt-2 font-semibold leading-6 text-ink">{question.prompt}</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{question.options.map((option, optionIndex) => <label key={optionIndex} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm ${Number(answers[question._id]) === optionIndex ? 'border-primary bg-violet-50 text-primary' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}><input type="radio" name={question._id} value={optionIndex} checked={Number(answers[question._id]) === optionIndex} onChange={() => setAnswers({ ...answers, [question._id]: optionIndex })} className="accent-primary" />{option}</label>)}</div></Card>)}<Button className="justify-self-start" disabled={busy}>{busy ? <Spinner /> : null}Submit test</Button></form></>;
}

function CreateTestForm({ onCancel, onCreated }) {
  const [questions, setQuestions] = useState([{ prompt: '', options: ['', '', '', ''], correctAnswer: 0, marks: 1 }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function updateQuestion(index, patch) {
    setQuestions((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  }
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api.post('/aptitude/tests', {
        title: form.title,
        category: form.category,
        duration: Number(form.duration),
        description: form.description,
        status: 'Published',
        questions: questions.map((question) => ({
          ...question,
          options: question.options.map((option) => option.trim()).filter(Boolean),
          correctAnswer: Number(question.correctAnswer),
          marks: Number(question.marks)
        }))
      });
      onCreated();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  return <Card>
    <div className="mb-4 flex items-start justify-between"><div><h2 className="font-bold text-ink">Create an aptitude test</h2><p className="mt-1 text-xs text-muted">Questions and answers are stored in MongoDB; students only receive the options.</p></div><button onClick={onCancel} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close test editor"><X size={17} /></button></div>
    <form onSubmit={submit} className="grid gap-4">
      {error && <Notice>{error}</Notice>}
      <div className="grid gap-3 sm:grid-cols-3"><Field label="Test title" name="title" required minLength="3" /><SelectField label="Category" name="category" options={['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'].map((value) => ({ value, label: value }))} /><Field label="Duration (minutes)" name="duration" type="number" min="1" max="240" defaultValue="20" required /></div>
      <Field label="Short description" name="description" />
      {questions.map((question, index) => <div key={index} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
        <div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold text-ink">Question {index + 1}</p>{questions.length > 1 && <button type="button" className="text-[10px] font-semibold text-rose-600" onClick={() => setQuestions((items) => items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>}</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-xs font-medium text-slate-700 sm:col-span-2">Prompt<textarea required minLength="5" value={question.prompt} onChange={(event) => updateQuestion(index, { prompt: event.target.value })} className="min-h-16 rounded-lg border border-slate-200 p-2.5 text-sm outline-none focus:border-primary" /></label>
          {question.options.map((option, optionIndex) => <Field key={optionIndex} label={`Option ${optionIndex + 1}`} required value={option} onChange={(event) => updateQuestion(index, { options: question.options.map((value, i) => i === optionIndex ? event.target.value : value) })} />)}
          <SelectField label="Correct answer" value={question.correctAnswer} onChange={(event) => updateQuestion(index, { correctAnswer: Number(event.target.value) })} options={question.options.map((_, optionIndex) => ({ value: optionIndex, label: `Option ${optionIndex + 1}` }))} />
          <Field label="Points" type="number" min="1" value={question.marks} onChange={(event) => updateQuestion(index, { marks: Number(event.target.value) })} />
        </div>
      </div>)}
      <div className="flex flex-wrap gap-2"><Button type="button" variant="secondary" onClick={() => setQuestions((items) => [...items, { prompt: '', options: ['', '', '', ''], correctAnswer: 0, marks: 1 }])}><Plus size={14} />Add question</Button><Button disabled={busy}>{busy ? <Spinner /> : null}Publish test</Button></div>
    </form>
  </Card>;
}

function InterviewFeedback({ feedback }) {
  return <Card className="mb-5 border-emerald-100 bg-emerald-50/40"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Interview complete</p><h2 className="mt-1 font-bold text-ink">Practice feedback</h2></div><div className="text-right"><p className="text-2xl font-extrabold text-emerald-700">{feedback.overallScore}/100</p><p className="text-[10px] text-muted">overall guide</p></div></div><div className="mt-4 grid gap-3 sm:grid-cols-3">{[['Strengths', feedback.strengths], ['Focus areas', feedback.weaknesses], ['Suggestions', feedback.suggestions]].map(([title, items]) => <div key={title} className="rounded-xl bg-white p-3"><h3 className="text-xs font-bold text-ink">{title}</h3><ul className="mt-2 grid gap-1.5">{items?.slice(0, 4).map((item, index) => <li key={index} className="text-xs leading-5 text-slate-600">• {item}</li>)}</ul></div>)}</div><p className="mt-3 text-[10px] text-muted">AI-generated practice guidance; not a hiring decision.</p></Card>;
}

export function AnalyticsPage() {
  const { data, loading, error } = useRequest(() => api.get('/analytics/admin'), []);
  const stats = data || {};
  const outcomes = useMemo(() => stats.departments || [], [stats.departments]);
  return <>
    <PageTitle eyebrow="Insights" title="Placement analytics" description="A live snapshot based on records in your MongoDB database." />
    {error && <Notice>{error}</Notice>}
    {loading ? <LoadingPanel /> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat icon={GraduationCap} label="Total students" value={stats.totals?.students ?? 0} tint="violet" /><Stat icon={BriefcaseBusiness} label="Applications" value={stats.totals?.applications ?? 0} tint="blue" /><Stat icon={CheckCircle2} label="Accepted placements" value={stats.totals?.placements ?? 0} tint="green" /><Stat icon={Target} label="Placement percentage" value={`${stats.placementPercentage ?? 0}%`} tint="amber" /></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2"><Card><h2 className="font-bold text-ink">Placements by department</h2><div className="mt-4 h-64">{outcomes.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={outcomes}><CartesianGrid stroke="#eef0f6" vertical={false} /><XAxis dataKey="_id" tick={{ fontSize: 10 }} axisLine={false} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} /><Tooltip /><Area dataKey="placements" stroke="#6758dc" fill="#e7e4ff" strokeWidth={2} /></AreaChart></ResponsiveContainer> : <div className="grid h-full place-items-center text-xs text-muted">No placement records yet.</div>}</div></Card><Card><h2 className="font-bold text-ink">Organizations hiring</h2><div className="mt-4 grid gap-3">{stats.companies?.length ? stats.companies.map((company, index) => <div key={company._id || index} className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-lg bg-violet-50 text-xs font-bold text-primary">{index + 1}</span><span className="flex-1 text-sm font-semibold text-ink">{company.companyName || 'Unknown company'}</span><span className="text-xs text-muted">{company.hires} hire(s)</span></div>) : <p className="py-12 text-center text-xs text-muted">No accepted placement records yet.</p>}</div><div className="mt-6 border-t border-slate-100 pt-4"><p className="text-xs text-muted">Average recorded salary</p><p className="mt-1 text-2xl font-bold text-ink">{money(stats.averageSalary)}</p></div></Card></div>
    </>}
  </>;
}

export function PlacementOfficersPage() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const { data, loading, refresh } = useRequest(() => api.get('/placement-officers'), []);
  const { data: requestData, loading: requestsLoading, error: requestsError, refresh: refreshRequests } = useRequest(() => api.get('/placement-requests'), []);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewBusy, setReviewBusy] = useState('');
  const [temporaryPasswords, setTemporaryPasswords] = useState({});
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    const formElement = event.currentTarget;
    const form = Object.fromEntries(new FormData(formElement));
    try {
      await api.post('/placement-officers', form);
      formElement.reset();
      setSuccess('Placement officer account created.');
      refresh();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  async function approveRequest(request) {
    const password = temporaryPasswords[request._id] || '';
    if (password.length < 10) {
      setReviewError('Set a temporary password with at least 10 characters before approving.');
      setReviewSuccess('');
      return;
    }
    setReviewBusy(request._id);
    setReviewError('');
    setReviewSuccess('');
    try {
      const { data: response } = await api.post(`/placement-requests/${request._id}/approve`, { password });
      setTemporaryPasswords((current) => ({ ...current, [request._id]: '' }));
      setReviewSuccess(response.message);
      refreshRequests();
      refresh();
    } catch (requestError) {
      setReviewError(requestError.message);
    } finally {
      setReviewBusy('');
    }
  }

  async function rejectRequest(request) {
    setReviewBusy(request._id);
    setReviewError('');
    setReviewSuccess('');
    try {
      const { data: response } = await api.post(`/placement-requests/${request._id}/reject`);
      setReviewSuccess(response.message);
      refreshRequests();
    } catch (requestError) {
      setReviewError(requestError.message);
    } finally {
      setReviewBusy('');
    }
  }

  return <>
    <PageTitle eyebrow="Platform administration" title="Placement officers" description="Review placement cell access requests and manage authorized team accounts." />
    <Card className="mb-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-ink">Access requests</h2><p className="mt-1 text-xs text-muted">Approve only after verifying the applicant’s institution and role.</p></div><span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-primary">{requestData?.requests?.length || 0} pending</span></div>
      {(requestsError || reviewError) && <div className="mt-3"><Notice>{requestsError || reviewError}</Notice></div>}
      {reviewSuccess && <div className="mt-3"><Notice tone="success">{reviewSuccess}</Notice></div>}
      {requestsLoading ? <LoadingPanel /> : requestData?.requests?.length ? <div className="mt-4 grid gap-3">
        {requestData.requests.map((request) => <article key={request._id} className="grid gap-4 rounded-xl border border-slate-100 p-4 lg:grid-cols-[1fr_auto]">
          <div className="grid gap-x-5 gap-y-2 sm:grid-cols-2">
            <div><p className="text-sm font-bold text-ink">{request.name}</p><p className="mt-1 text-xs text-muted">{request.email}</p></div>
            <div><p className="text-xs font-semibold text-ink">{request.institution}</p><p className="mt-1 text-xs text-muted">{request.designation}{request.department ? ` · ${request.department}` : ''}</p></div>
            <p className="text-xs text-muted">Phone: {request.phone}</p>
            <p className="text-xs text-muted">Employee ID: {request.employeeId || 'Not provided'}</p>
            <p className="text-[10px] text-slate-400 sm:col-span-2">Submitted {date(request.createdAt)}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-[minmax(190px,1fr)_auto_auto] lg:min-w-[460px] lg:items-end">
            <Field label="Temporary password (min 10 characters)" type="password" autoComplete="new-password" value={temporaryPasswords[request._id] || ''} onChange={(event) => setTemporaryPasswords((current) => ({ ...current, [request._id]: event.target.value }))} />
            <Button type="button" disabled={reviewBusy === request._id} onClick={() => approveRequest(request)}>{reviewBusy === request._id ? <Spinner /> : null}Approve</Button>
            <Button type="button" variant="secondary" disabled={reviewBusy === request._id} onClick={() => rejectRequest(request)}>Reject</Button>
          </div>
        </article>)}
      </div> : <p className="mt-4 text-sm text-muted">There are no pending placement cell requests.</p>}
    </Card>
    <Notice>{error || success}</Notice>
    <div className="mt-4 grid gap-5 xl:grid-cols-[1fr_.85fr]">
      <Card><h2 className="font-bold text-ink">Placement team</h2>{loading ? <LoadingPanel /> : data?.officers?.length ? <div className="mt-4 grid gap-3">{data.officers.map((officer) => <div key={officer._id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><div className="grid size-10 place-items-center rounded-full bg-violet-50 text-sm font-bold text-primary">{officer.userId?.name?.slice(0, 1)}</div><div className="flex-1"><p className="text-sm font-bold text-ink">{officer.userId?.name}</p><p className="mt-1 text-xs text-muted">{officer.userId?.email} · {officer.designation || 'Placement officer'}</p><p className="mt-1 text-[10px] text-muted">{officer.institution || 'Institution not listed'}</p></div><StatusPill>{officer.userId?.isActive ? 'Active' : 'Inactive'}</StatusPill></div>)}</div> : <p className="mt-4 text-sm text-muted">No placement officer accounts yet.</p>}</Card>
      <Card><h2 className="font-bold text-ink">Create an officer account</h2><p className="mt-1 text-xs text-muted">Use a temporary password and share it securely with the new officer.</p><form className="mt-4 grid gap-3" onSubmit={submit}><Field label="Full name" name="name" required /><Field label="Work email" name="email" type="email" required /><Field label="Temporary password" name="password" type="password" minLength="10" required /><Field label="Institution / college" name="institution" /><Field label="Employee ID" name="employeeId" /><Field label="Department" name="department" /><Field label="Designation" name="designation" /><Field label="Phone" name="phone" /><Button disabled={busy}>{busy ? <Spinner /> : <Plus size={15} />}Create officer</Button></form></Card>
    </div>
  </>;
}

export function NotificationsPage() {
  const { data, loading, error, refresh } = useRequest(() => api.get('/notifications'), []);
  const [failure, setFailure] = useState('');
  async function markRead(id) {
    setFailure('');
    try { await api.patch(`/notifications/${id}/read`); refresh(); }
    catch (requestError) { setFailure(requestError.message); }
  }
  return <>
    <PageTitle eyebrow="Updates" title="Notifications" description="Keep up with changes to your applications and campus activity." />
    {(error || failure) && <Notice>{error || failure}</Notice>}
    <Card>{loading ? <LoadingPanel /> : data?.notifications?.length ? <div className="divide-y divide-slate-100">{data.notifications.map((notification) => <article key={notification._id} className={`flex items-start gap-3 py-4 first:pt-0 last:pb-0 ${notification.isRead ? 'opacity-70' : ''}`}><div className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl ${notification.isRead ? 'bg-slate-100 text-slate-500' : 'bg-violet-50 text-primary'}`}><Bell size={16} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-bold text-ink">{notification.title}</h2>{!notification.isRead && <span className="size-1.5 rounded-full bg-primary" />}</div><p className="mt-1 text-xs leading-5 text-slate-600">{notification.message}</p><p className="mt-2 text-[10px] text-muted">{date(notification.createdAt)}</p></div>{!notification.isRead && <Button variant="ghost" size="sm" onClick={() => markRead(notification._id)}>Mark read</Button>}</article>)}</div> : <EmptyState icon={Bell} title="You're all caught up" description="Important application updates will appear here." />}</Card>
  </>;
}
