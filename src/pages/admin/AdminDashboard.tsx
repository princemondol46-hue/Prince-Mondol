import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, ClipboardList, Inbox, Wallet, Coins, CheckCircle2, TrendingUp, Clock, ArrowUpRight } from 'lucide-react';
import { collection, query, onSnapshot, getDocs, where, limit, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Submission, UserData, Withdrawal } from '../../types';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    tasks: 0,
    pendingSubmissions: 0,
    pendingWithdrawals: 0,
    totalCoins: 0,
    approvedSubmissions: 0
  });

  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    // Basic stats fetching (in real app, use count queries or sync a stats doc)
    const fetchData = async () => {
      const usersSnap = await getDocs(collection(db, 'users'));
      const tasksSnap = await getDocs(collection(db, 'tasks'));
      const pendingSubSnap = await getDocs(query(collection(db, 'submissions'), where('status', '==', 'pending')));
      const approvedSubSnap = await getDocs(query(collection(db, 'submissions'), where('status', '==', 'approved')));
      const withdrawSnap = await getDocs(query(collection(db, 'withdrawals'), where('status', '==', 'pending')));

      let totalEarned = 0;
      usersSnap.forEach(doc => {
        totalEarned += (doc.data().totalEarned || 0);
      });

      setStats({
        users: usersSnap.size,
        tasks: tasksSnap.size,
        pendingSubmissions: pendingSubSnap.size,
        pendingWithdrawals: withdrawSnap.size,
        totalCoins: totalEarned,
        approvedSubmissions: approvedSubSnap.size
      });
    };

    fetchData();

    // Listen for recent activity
    const q = query(collection(db, 'submissions'), orderBy('submittedAt', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRecentActivity(snapshot.docs.map(doc => ({ id: doc.id, type: 'submission', ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats.users, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Tasks', value: stats.tasks, icon: ClipboardList, color: 'text-violet-600', bg: 'bg-violet-50' },
    { label: 'Pending Subs', value: stats.pendingSubmissions, icon: Inbox, color: 'text-orange-600', bg: 'bg-orange-50', badge: stats.pendingSubmissions > 0 },
    { label: 'Withdrawal Req', value: stats.pendingWithdrawals, icon: Wallet, color: 'text-yellow-600', bg: 'bg-yellow-50', badge: stats.pendingWithdrawals > 0 },
    { label: 'Coins Dist.', value: stats.totalCoins, icon: Coins, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Approved', value: stats.approvedSubmissions, icon: CheckCircle2, color: 'text-teal-600', bg: 'bg-teal-50' },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">Executive Dashboard</h1>
          <p className="text-slate-500 font-medium">Monitoring platform health and activities in real-time.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/tasks" className="px-5 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold shadow-lg shadow-slate-900/10 hover:translate-y-[-2px] transition-all">
            + Add Task
          </Link>
          <Link to="/admin/submissions" className="px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all">
            Review Pending
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center gap-5 group hover:shadow-md transition-shadow relative"
          >
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110", card.bg, card.color)}>
              <card.icon size={28} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-0.5">{card.label}</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-display font-black text-slate-900">{card.value.toLocaleString()}</span>
                {card.badge && (
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                )}
              </div>
            </div>
            <ArrowUpRight className="absolute top-6 right-6 text-slate-200 group-hover:text-slate-400 transition-colors" size={20} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display font-black text-lg flex items-center gap-2">
              <TrendingUp className="text-primary" size={20} /> Recent Activity
            </h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Stream</span>
          </div>
          <div className="p-6 space-y-6 flex-1">
            {recentActivity.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 py-10">
                <Clock size={40} strokeWidth={1} />
                <p className="text-sm font-medium">Waiting for new events...</p>
              </div>
            ) : (
              recentActivity.map((act) => (
                <div key={act.id} className="flex gap-4">
                  <div className="w-2 rounded-full h-auto bg-slate-100 relative">
                    <div className={cn("absolute top-2 -left-1 w-4 h-4 rounded-full border-4 border-white shadow-sm", 
                      act.status === 'approved' ? 'bg-emerald-500' : act.status === 'rejected' ? 'bg-red-500' : 'bg-orange-500'
                    )} />
                  </div>
                  <div className="flex-1 pb-2">
                    <p className="text-sm text-slate-900 font-bold leading-tight">
                      {act.status === 'pending' ? 'New submission' : `Submission ${act.status}`} from <span className="text-primary">{act.userName}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Task: {act.taskTitle}</p>
                    <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wider">
                      {new Date(act.submittedAt?.toDate()).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Insights */}
        <div className="space-y-8">
          <div className="bg-violet-900 rounded-[32px] p-8 text-white relative overflow-hidden shadow-xl shadow-violet-900/20">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-24 -mt-24" />
            <div className="relative z-10 space-y-6">
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-widest text-white/60">Payout Readiness</h4>
                <p className="text-3xl font-display font-black">${(stats.totalCoins * 0.001).toFixed(2)}</p>
                <p className="text-white/40 text-sm">Amount available in platform circulation.</p>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 w-3/4" />
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                <span>Healthy Reserves</span>
                <span>Active Volume: Moderate</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[32px] border border-slate-200 p-8 space-y-6 shadow-sm">
            <h3 className="font-display font-black text-lg">System Health</h3>
            <div className="space-y-4">
              {[
                { label: 'Firestore Sync', status: 'Optimal', health: 100 },
                { label: 'Authentication', status: 'Stable', health: 98 },
                { label: 'Telegram Service', status: 'Active', health: 100 },
              ].map((svc) => (
                <div key={svc.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{svc.label}</p>
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{svc.status}</p>
                  </div>
                  <div className="w-16 h-1 w-full max-w-[100px] bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${svc.health}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
