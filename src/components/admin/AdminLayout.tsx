import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Inbox, Users, Wallet, Bell, Settings, LogOut, Menu, X, Coins } from 'lucide-react';
import { useState, useEffect } from 'react';
import { auth } from '../../lib/firebase';
import { cn } from '../../lib/utils';

export default function AdminLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: ClipboardList, label: 'Task Management', path: '/admin/tasks' },
    { icon: Inbox, label: 'Submissions', path: '/admin/submissions' },
    { icon: Users, label: 'Users', path: '/admin/users' },
    { icon: Wallet, label: 'Withdrawals', path: '/admin/withdrawals' },
    { icon: Bell, label: 'Notifications', path: '/admin/notifications' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-[#1E293B] font-sans">
      {/* Sidebar Overlay for Mobile */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/50 z-40 transition-opacity lg:hidden",
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-[260px] bg-[#1E1B4B] text-white z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-20 flex items-center gap-3 px-6 shrink-0 border-b border-white/5">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Coins size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-display font-black text-xl tracking-tight leading-none">TaskEarn</h1>
            <span className="text-[10px] font-black uppercase text-primary tracking-widest">Admin Control</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all group",
                isActive 
                  ? "bg-primary text-white shadow-xl shadow-primary/10" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
          
          <div className="pt-8 mt-8 border-t border-white/5">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold text-red-400 hover:text-red-300 hover:bg-red-400/5 transition-all"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>

        {/* Footer Admin Info */}
        <div className="p-6 bg-black/20 mt-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center font-bold text-primary">
              AD
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Administrator</p>
              <p className="text-[10px] text-white/40 truncate">admin@taskearned.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 hover:bg-slate-50 rounded-lg text-slate-600">
              <Menu size={24} />
            </button>
            <h2 className="font-display font-black text-lg">Control Center</h2>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right pr-4 border-r border-slate-100">
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Server Time</p>
              <p className="text-xs font-bold font-mono">{new Date().toLocaleTimeString()}</p>
            </div>
            <button className="relative p-2 hover:bg-slate-50 rounded-lg text-slate-400">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200" />
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 space-y-10 scrollbar-thin scrollbar-thumb-slate-200">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
