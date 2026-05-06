import { motion } from 'motion/react';
import { useAuth } from '../../lib/AuthContext';
import { Bell, Wallet, Trophy, Gift, ArrowRight, MousePointer2, Users, Calendar, ClipboardCheck, ShoppingBag, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useState } from 'react';
import { DailyBonusModal, SpinWheelModal, ScratchCardModal } from '../../components/user/GamificationModals';

export default function Dashboard() {
  const { userData } = useAuth();
  const [unreadNotifications] = useState(3);
  const [modal, setModal] = useState<'daily' | 'spin' | 'scratch' | null>(null);

  const quickActions = [
    { label: 'Visit & Earn', icon: MousePointer2, color: 'bg-[#00BFA5]', path: '/tasks' },
    { label: 'Refer & Earn', icon: Users, color: 'bg-blue-500', path: '/referral' },
    { label: 'Daily Bonus', icon: Gift, color: 'bg-orange-500', onClick: () => setModal('daily') },
    { label: 'Lucky Spin', icon: Smartphone, color: 'bg-primary', onClick: () => setModal('spin') },
    { label: 'Scratch Card', icon: ShoppingBag, color: 'bg-pink-500', onClick: () => setModal('scratch') },
    { label: 'Micro Jobs', icon: ClipboardCheck, color: 'bg-indigo-500', path: '/tasks' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-primary-light flex items-center justify-center font-bold text-white shadow-lg shadow-primary/20">
            {userData?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">Hi, {userData?.name.split(' ')[0]}! 👋</h1>
            <p className="text-muted text-[10px] uppercase tracking-wider">Keep completing tasks and earn more!</p>
          </div>
        </div>
        <button className="relative p-2 glass rounded-xl border-white/5 active:scale-90 transition-transform">
          <Bell size={20} className="text-white" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-primary text-[8px] text-white flex items-center justify-center rounded-full border-2 border-bg-dark font-bold">
              {unreadNotifications}
            </span>
          )}
        </button>
      </header>

      {/* Balance Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass rounded-3xl p-6 relative overflow-hidden border-white/5 group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/20 transition-colors" />
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-muted text-xs font-bold uppercase tracking-wider mb-1">My Balance</p>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center">
                <div className="w-5 h-5 rounded-full bg-gold animate-pulse shadow-[0_0_10px_#F59E0B]" />
              </span>
              <span className="text-4xl font-display font-extrabold text-white tracking-tight">
                {userData?.balance.toLocaleString()}
              </span>
            </div>
            <p className="text-muted text-xs mt-1.5">≈ ${(userData?.balance || 0 / 1000).toFixed(2)} USD</p>
          </div>
          <Link to="/wallet" className="py-2 px-4 glass border-primary/30 rounded-xl text-primary text-xs font-bold flex items-center gap-1.5 hover:bg-primary/10 transition-colors">
            Wallet <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 opacity-80">
          <div className="p-3 bg-white/5 rounded-2xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500">
              <ClipboardCheck size={18} />
            </div>
            <div>
              <p className="text-xs text-white font-bold">{userData?.tasksCompleted}</p>
              <p className="text-[10px] text-muted">Tasks Done</p>
            </div>
          </div>
          <div className="p-3 bg-white/5 rounded-2xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Users size={18} />
            </div>
            <div>
              <p className="text-xs text-white font-bold">Lvl {userData?.level}</p>
              <p className="text-[10px] text-muted">Level Status</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Action Grid */}
      <section className="grid grid-cols-3 gap-y-6 gap-x-4">
        {quickActions.map((action, idx) => {
          const Content = (
            <div className="flex flex-col items-center gap-2 group cursor-pointer">
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-black/20 group-active:scale-90 transition-all active-glow",
                action.color
              )}>
                <action.icon size={24} />
              </div>
              <span className="text-[10px] font-bold text-center text-white/80 group-hover:text-white transition-colors">{action.label}</span>
            </div>
          );

          return (
            <motion.div
              key={action.label}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
            >
              {action.path ? (
                <Link to={action.path}>{Content}</Link>
              ) : (
                <div onClick={action.onClick}>{Content}</div>
              )}
            </motion.div>
          );
        })}
      </section>

      {/* Gamification Modals */}
      <DailyBonusModal isOpen={modal === 'daily'} onClose={() => setModal(null)} />
      <SpinWheelModal isOpen={modal === 'spin'} onClose={() => setModal(null)} />
      <ScratchCardModal isOpen={modal === 'scratch'} onClose={() => setModal(null)} />

      {/* Promo Banner */}
      <Link to="/leaderboard">
        <motion.div 
          whileTap={{ scale: 0.98 }}
          className="bg-gradient-to-r from-primary to-primary-light p-5 rounded-3xl flex items-center justify-between shadow-xl shadow-primary/20"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Trophy className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Join Leaderboard</h3>
              <p className="text-white/70 text-[10px]">Compete with others & win extra rewards!</p>
            </div>
          </div>
          <ArrowRight className="text-white" size={20} />
        </motion.div>
      </Link>

      {/* Task Streak */}
      <section className="glass rounded-3xl p-5 border-white/5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Task Streak</h3>
          <span className="text-primary text-xs font-bold">{userData?.streakDay} Days</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
            <div key={day} className="flex flex-col items-center gap-1.5">
              <div className={cn(
                "w-full aspect-square rounded-full flex items-center justify-center text-xs font-bold transition-all",
                userData?.streakDay && userData.streakDay >= day 
                  ? 'bg-primary text-white shadow-[0_0_10px_#7C3AED]' 
                  : 'bg-white/5 text-muted'
              )}>
                {day === 7 ? <Gift size={12} /> : day}
              </div>
              <span className="text-[8px] text-muted font-medium">Day {day}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Notice Banner */}
      <div className="glass border-l-4 border-l-primary rounded-2xl p-4 overflow-hidden flex items-center gap-3">
        <div className="shrink-0 text-primary">
          <Bell size={18} className="animate-bounce" />
        </div>
        <div className="flex-1 whitespace-nowrap overflow-hidden">
          <div className="inline-block animate-[marquee_20s_linear_infinite] text-xs font-medium text-white/80">
             📢 Welcome to TaskEarn! Complete daily tasks to earn rewards. Refer friends for 20 coins bonus each! Minimum withdrawal is 1000 coins. New payments processed every 24 hours. Good luck! 🚀
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}} />
    </div>
  );
}
