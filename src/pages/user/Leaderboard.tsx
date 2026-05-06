import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Crown, ArrowUp, ArrowDown, User as UserIcon } from 'lucide-react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { UserData } from '../../types';
import { cn } from '../../lib/utils';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<UserData[]>([]);
  const [filter, setFilter] = useState('All Time');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('balance', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeaderboard(snapshot.docs.map(doc => doc.data() as UserData));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const topThree = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="min-h-screen">
      <div className="p-6 pb-2 space-y-6">
        <header className="flex items-center gap-4">
          <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white">
            <Trophy size={22} className="text-gold" />
          </div>
          <h1 className="text-xl font-display font-bold text-white">Leaderboard</h1>
        </header>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 p-1 glass rounded-2xl border-white/5">
          {['Daily', 'Weekly', 'Monthly', 'All Time'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all",
                filter === f ? "bg-primary text-white shadow-lg" : "text-muted"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent pt-12 pb-16 relative">
        <div className="flex items-end justify-center gap-4 px-6">
          {/* Rank 2 */}
          {topThree[1] && (
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="flex flex-col items-center gap-3 basis-1/3">
              <div className="relative">
                <Crown className="text-slate-400 absolute -top-5 left-1/2 -translate-x-1/2" size={24} />
                <div className="w-20 h-20 rounded-full border-4 border-slate-400/30 overflow-hidden glass p-1">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center font-bold text-white text-xl">
                    {topThree[1].name.charAt(0)}
                  </div>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-400 text-bg-dark font-black text-xs px-3 py-1 rounded-lg">2</div>
              </div>
              <div className="text-center">
                <h4 className="text-sm font-bold text-white truncate w-24">{topThree[1].name.split(' ')[0]}</h4>
                <p className="text-xs text-gold font-bold">🪙 {topThree[1].balance.toLocaleString()}</p>
              </div>
            </motion.div>
          )}

          {/* Rank 1 */}
          {topThree[0] && (
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center gap-3 basis-1/3 z-10 -mt-8">
              <div className="relative group">
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-primary/40 blur-3xl rounded-full" />
                <Crown size={32} className="text-gold absolute -top-8 left-1/2 -translate-x-1/2 drop-shadow-[0_0_15px_#F59E0B]" />
                <div className="w-28 h-28 rounded-full border-4 border-gold overflow-hidden glass p-1 shadow-[0_0_25px_#F59E0B]/30">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-gold to-yellow-600 flex items-center justify-center font-bold text-white text-3xl">
                    {topThree[0].name.charAt(0)}
                  </div>
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gold text-bg-dark font-black text-sm px-4 py-1.5 rounded-xl">1</div>
              </div>
              <div className="text-center pt-2">
                <h4 className="text-lg font-display font-bold text-white truncate w-28">{topThree[0].name.split(' ')[0]}</h4>
                <p className="text-sm text-gold font-bold">🪙 {topThree[0].balance.toLocaleString()}</p>
              </div>
            </motion.div>
          )}

          {/* Rank 3 */}
          {topThree[2] && (
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="flex flex-col items-center gap-3 basis-1/3">
              <div className="relative">
                <Crown className="text-amber-700 absolute -top-5 left-1/2 -translate-x-1/2" size={24} />
                <div className="w-16 h-16 rounded-full border-4 border-amber-700/30 overflow-hidden glass p-1">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-700 to-amber-900 flex items-center justify-center font-bold text-white text-lg">
                    {topThree[2].name.charAt(0)}
                  </div>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-amber-700 text-bg-dark font-black text-[10px] px-2 py-0.5 rounded-lg">3</div>
              </div>
              <div className="text-center">
                <h4 className="text-xs font-bold text-white truncate w-20">{topThree[2].name.split(' ')[0]}</h4>
                <p className="text-[10px] text-gold font-bold">🪙 {topThree[2].balance.toLocaleString()}</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* List */}
      <div className="glass rounded-t-[40px] px-6 pt-10 min-h-screen border-t border-white/5 space-y-4">
        {rest.map((user, idx) => (
          <motion.div
            key={user.uid}
            initial={{ x: 50, opacity: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={cn(
              "p-4 rounded-2xl flex items-center gap-4 transition-all duration-300",
              user.uid === auth.currentUser?.uid ? "bg-primary/20 border border-primary/30" : "bg-white/5"
            )}
          >
            <span className="text-sm font-black text-muted w-6">{idx + 4}</span>
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-white text-xs">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-white">{user.name}</h4>
              <p className="text-[10px] text-muted">{user.tasksCompleted} Tasks Completed</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-white">🪙 {user.balance.toLocaleString()}</p>
              <div className="flex items-center justify-end text-[8px] text-accent gap-0.5 font-bold uppercase">
                <ArrowUp size={8} /> 2h ago
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
