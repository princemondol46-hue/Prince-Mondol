import { NavLink, Outlet } from 'react-router-dom';
import { Home, ClipboardList, Wallet, History, User } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function UserLayout() {
  const tabs = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: ClipboardList, label: 'Tasks', path: '/tasks' },
    { icon: Wallet, label: 'Wallet', path: '/wallet' },
    { icon: History, label: 'History', path: '/history' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <div className="min-h-screen bg-bg-dark pb-32">
      <main className="max-w-[430px] mx-auto w-full">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-bg-dark/95 backdrop-blur-xl border-t border-white/5 h-[84px] px-4 flex items-center justify-between z-50">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1.5 flex-1 relative py-2 transition-all duration-300',
                isActive ? 'text-primary' : 'text-muted'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-10 h-0.5 bg-primary shadow-[0_0_10px_#7C3AED]" />
                )}
                <tab.icon size={22} className={cn('transition-all', isActive && 'scale-110')} />
                <span className="text-[10px] font-bold uppercase tracking-wider">{tab.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
