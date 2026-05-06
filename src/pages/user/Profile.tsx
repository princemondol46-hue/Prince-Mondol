import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Shield, Info, LogOut, Moon, Sun, Bell, Lock, ChevronRight, Edit3, Award, Flame, Zap, Trophy, Crown, Star } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../lib/AuthContext';
import { cn } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await auth.signOut();
      navigate('/login');
    }
  };

  const achievements = [
    { name: 'First Task', icon: Zap, color: 'text-blue-500', unlocked: (userData?.tasksCompleted || 0) >= 1 },
    { name: '5 Day Streak', icon: Flame, color: 'text-orange-500', unlocked: (userData?.streakDay || 0) >= 5 },
    { name: 'Top Earner', icon: Trophy, color: 'text-gold', unlocked: (userData?.totalEarned || 0) >= 10000 },
    { name: 'Referral King', icon: Users, color: 'text-primary', unlocked: (userData?.xp || 0) >= 500 }, // DummyXP logic
    { name: 'Century', icon: Crown, color: 'text-yellow-400', unlocked: (userData?.tasksCompleted || 0) >= 100 },
    { name: 'Level 5', icon: Star, color: 'text-accent', unlocked: (userData?.level || 0) >= 5 },
  ];

  return (
    <div className="p-6 space-y-8">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="relative group">
          <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-primary to-primary-light p-1 shadow-xl shadow-primary/20">
            <div className="w-full h-full rounded-[28px] bg-bg-dark border-2 border-primary/20 flex items-center justify-center font-display font-black text-white text-3xl">
              {userData?.name.charAt(0).toUpperCase()}
            </div>
          </div>
          <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-surface-dark border border-white/10 rounded-2xl flex items-center justify-center text-primary active:scale-90 transition-transform">
            <Edit3 size={18} />
          </button>
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-white">{userData?.name}</h2>
          <p className="text-muted text-sm">{userData?.email}</p>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-black uppercase text-primary tracking-widest leading-none pt-0.5">Level {userData?.level} · {userData?.xp} XP</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Tasks Done', value: userData?.tasksCompleted, color: 'text-accent' },
          { label: 'Coins Earned', value: userData?.totalEarned, color: 'text-gold' },
          { label: 'Referrals', value: 0, color: 'text-blue-500' }, // Map actual referrals if needed
          { label: 'Rank', value: '#12', color: 'text-primary' },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-3xl p-5 border-white/5 space-y-1">
            <p className="text-[9px] font-black uppercase tracking-widest text-muted">{stat.label}</p>
            <p className={cn("text-lg font-display font-black", stat.color)}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Achievements Horizontal Scroll */}
      <section className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-white px-1">Achievements</h3>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none px-1">
          {achievements.map((ach) => (
            <div key={ach.name} className={cn(
              "shrink-0 w-28 aspect-square rounded-[32px] glass p-4 flex flex-col items-center justify-center gap-2 border-white/5 transition-all duration-500",
              ach.unlocked ? "opacity-100 shadow-lg" : "opacity-30 grayscale saturate-0"
            )}>
              <div className={cn("w-10 h-10 rounded-full bg-white/5 flex items-center justify-center", ach.unlocked ? ach.color : 'text-muted')}>
                <ach.icon size={22} />
              </div>
              <span className="text-[9px] font-bold text-white text-center uppercase leading-tight">{ach.name}</span>
              {!ach.unlocked && <Lock size={10} className="text-muted" />}
            </div>
          ))}
        </div>
      </section>

      {/* Settings List */}
      <section className="space-y-3">
        <h3 className="text-xs font-black uppercase tracking-widest text-white px-1">Settings</h3>
        <div className="glass rounded-[32px] overflow-hidden border-white/5 divide-y divide-white/5">
          <div className="flex items-center justify-between p-5 group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Moon size={20} />
              </div>
              <span className="text-sm font-bold text-white/90">Dark / Light Mode</span>
            </div>
            <button className="w-12 h-6 bg-primary rounded-full p-1 relative transition-all">
              <div className="w-4 h-4 bg-white rounded-full absolute right-1" />
            </button>
          </div>

          <div className="flex items-center justify-between p-5 group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
                <Bell size={20} />
              </div>
              <span className="text-sm font-bold text-white/90">Notifications</span>
            </div>
            <button 
              onClick={() => setNotifications(!notifications)}
              className={cn("w-12 h-6 rounded-full p-1 relative transition-all", notifications ? 'bg-accent' : 'bg-white/10')}
            >
              <div className={cn("w-4 h-4 bg-white rounded-full absolute transition-all", notifications ? 'right-1' : 'left-1')} />
            </button>
          </div>

          <button className="w-full flex items-center justify-between p-5 group active:bg-white/5 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                <Lock size={20} />
              </div>
              <span className="text-sm font-bold text-white/90">Change Password</span>
            </div>
            <ChevronRight className="text-muted" size={18} />
          </button>

          <button className="w-full flex items-center justify-between p-5 group active:bg-white/5 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#2AABEE]/10 text-[#2AABEE] flex items-center justify-center">
                <Shield size={20} />
              </div>
              <span className="text-sm font-bold text-white/90">Terms & Privacy</span>
            </div>
            <ChevronRight className="text-muted" size={18} />
          </button>

          <button onClick={handleLogout} className="w-full flex items-center justify-between p-5 group active:bg-danger/10 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center">
                <LogOut size={20} />
              </div>
              <span className="text-sm font-bold text-danger">Logout</span>
            </div>
          </button>
        </div>
      </section>

      <div className="text-center pb-8">
        <p className="text-[10px] text-muted font-black uppercase tracking-widest">TaskEarn v1.0.4</p>
      </div>
    </div>
  );
}

const Users = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
);
