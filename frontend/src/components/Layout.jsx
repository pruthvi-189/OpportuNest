import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity, ArrowUpRight, Bell, BriefcaseBusiness, Building2, ChartNoAxesCombined,
  CheckSquare, ChevronDown, FileText, GraduationCap, LayoutDashboard, LogOut,
  Menu, Settings2, Sparkles, UserRound, UsersRound, X
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

const studentLinks = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/jobs', label: 'Explore jobs', icon: BriefcaseBusiness },
  { to: '/app/applications', label: 'My applications', icon: CheckSquare },
  { to: '/app/resume', label: 'Resume studio', icon: FileText },
  { to: '/app/practice', label: 'Practice hub', icon: Sparkles },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profile', label: 'My profile', icon: UserRound }
];
const teamLinks = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/jobs', label: 'Jobs & openings', icon: BriefcaseBusiness },
  { to: '/app/companies', label: 'Companies', icon: Building2 },
  { to: '/app/applications', label: 'Applications', icon: CheckSquare },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/students', label: 'Students', icon: GraduationCap },
  { to: '/app/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/app/officers', label: 'Placement officers', icon: UsersRound, adminOnly: true },
  { to: '/app/profile', label: 'My profile', icon: Settings2 }
];

function Sidebar({ mobileOpen, close }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'student' ? studentLinks : teamLinks;
  const name = user?.name || 'Member';
  const roleLabel = user?.role === 'placement_officer' ? 'Placement cell' : user?.role === 'admin' ? 'Administrator' : 'Student workspace';
  async function signOut() {
    await logout();
    navigate('/');
  }

  return <>
    {mobileOpen && <button className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" aria-label="Close menu" onClick={close} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col overflow-y-auto border-r border-slate-100 bg-white px-4 py-5 transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between px-2">
        <NavLink to="/app" className="flex items-center gap-2.5" onClick={close}>
          <div className="grid size-9 place-items-center rounded-xl bg-primary text-white"><GraduationCap size={21} /></div>
          <span className="text-lg font-extrabold tracking-tight text-ink">opportu<span className="text-primary">nest</span></span>
        </NavLink>
        <button className="rounded-lg p-2 text-slate-500 lg:hidden" onClick={close} aria-label="Close sidebar"><X size={18} /></button>
      </div>

      <div className="mt-8 rounded-2xl bg-canvas p-3.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{roleLabel}</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-full bg-[#e6e2ff] text-sm font-bold text-primary">{name.slice(0, 1).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
          <ChevronDown size={15} className="text-slate-400" />
        </div>
      </div>

      <p className="mb-2 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
      <nav className="grid gap-1">
        {links.filter((link) => !link.adminOnly || user?.role === 'admin').map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={close}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50 hover:text-ink'}`}>
          <Icon size={17} strokeWidth={1.9} />{label}
        </NavLink>)}
      </nav>

      {user?.role === 'student' && <div className="mt-auto rounded-2xl bg-[#f2f0ff] p-4">
        <div className="mb-2 flex items-center gap-2 text-primary"><Sparkles size={16} /><span className="text-xs font-bold">Career, in motion</span></div>
        <p className="text-xs leading-5 text-slate-600">Turn small steps into momentum. Your next opportunity starts here.</p>
        <NavLink to="/app/practice" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary" onClick={close}>Explore practice <ArrowUpRight size={13} /></NavLink>
      </div>}
      <button onClick={signOut} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700 ${user?.role === 'student' ? 'mt-3' : 'mt-auto'}`}><LogOut size={17} />Sign out</button>
    </aside>
  </>;
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function signOut() {
    await logout();
    navigate('/');
  }
  return <div className="min-h-screen bg-canvas">
    <Sidebar mobileOpen={mobileOpen} close={() => setMobileOpen(false)} />
    <main className="min-h-screen lg:pl-[260px]">
      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-slate-100 bg-white/90 px-4 backdrop-blur md:px-8">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu"><Menu size={19} /></button>
          <div className="hidden items-center gap-2 text-xs text-muted sm:flex">Campus careers <span className="text-slate-300">/</span> <span className="font-semibold text-ink">Workspace</span></div>
          <span className="text-sm font-bold text-ink sm:hidden">OpportuNest</span>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="inline-flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700 sm:px-3"><LogOut size={16} /><span className="hidden sm:inline">Sign out</span></button>
          <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 sm:flex"><Activity size={13} />Career journey active</div>
          <NavLink to="/app/notifications" className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100" aria-label="Notifications"><Bell size={18} /></NavLink>
          <div className="flex items-center gap-2.5 border-l border-slate-100 pl-3">
            <div className="grid size-8 place-items-center rounded-full bg-[#e6e2ff] text-xs font-bold text-primary">{user?.name?.slice(0, 1).toUpperCase()}</div>
            <span className="hidden max-w-28 truncate text-xs font-semibold text-ink sm:block">{user?.name}</span>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8"><Outlet /></div>
    </main>
  </div>;
}
