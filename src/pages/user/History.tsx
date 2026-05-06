import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { History as HistoryIcon, Clock, CheckCircle2, XCircle, ChevronRight, Youtube, Instagram, Send, Globe, Type, FileText, ClipboardList, Wallet } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Submission } from '../../types';
import { cn } from '../../lib/utils';

export default function History() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'submissions'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('submittedAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubmissions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Submission)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const getTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'youtube comment': return { icon: Youtube, color: 'bg-red-500' };
      case 'instagram like': return { icon: Instagram, color: 'bg-pink-500' };
      case 'telegram join': return { icon: Send, color: 'bg-blue-400' };
      case 'website visit': return { icon: Globe, color: 'bg-teal-500' };
      case 'typing task': return { icon: Type, color: 'bg-primary' };
      case 'data entry': return { icon: FileText, color: 'bg-orange-500' };
      case 'survey': return { icon: ClipboardList, color: 'bg-green-500' };
      default: return { icon: Wallet, color: 'bg-muted' };
    }
  };

  const filteredSubmissions = submissions.filter(s => filter === 'all' || s.status === filter);

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white">
          <HistoryIcon size={22} />
        </div>
        <h1 className="text-xl font-display font-bold text-white">My Submissions</h1>
      </header>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {['all', 'pending', 'approved', 'rejected'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={cn(
              "px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shrink-0",
              filter === f ? "bg-primary text-white" : "glass border-white/5 text-muted"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Submission List */}
      <div className="space-y-4">
        {loading ? (
          [1, 2, 3].map(idx => (
            <div key={idx} className="h-28 glass rounded-3xl skeleton" />
          ))
        ) : filteredSubmissions.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <HistoryIcon size={64} className="mx-auto text-muted/20" />
            <p className="text-muted font-medium text-sm">No submissions found.</p>
          </div>
        ) : (
          filteredSubmissions.map((s) => {
            const { icon: Icon, color } = getTypeIcon(s.taskType);
            return (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass rounded-3xl p-4 flex items-center gap-4 border-white/5 relative group active:scale-98 transition-transform"
              >
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0", color)}>
                  <Icon size={24} />
                </div>
                <div className="flex-1 min-w-0 pr-8">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-white truncate">{s.taskTitle}</h3>
                    <span className={cn(
                      "text-[8px] font-black uppercase tracking-widest",
                      s.status === 'approved' ? 'text-accent' : s.status === 'rejected' ? 'text-danger' : 'text-gold'
                    )}>
                      {s.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-muted text-[10px]">
                      <Clock size={12} />
                      {s.submittedAt?.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <span className="text-gold font-bold text-xs">🪙 {s.reward}</span>
                  </div>
                </div>
                <ChevronRight className="absolute right-4 text-muted/30 group-hover:text-primary transition-colors" size={20} />
                
                {s.status === 'rejected' && s.rejectReason && (
                  <div className="absolute top-full left-0 w-full mt-2 p-3 bg-danger/10 border border-danger/20 rounded-2xl z-10 animate-fade-up">
                    <p className="text-[10px] text-danger font-bold uppercase tracking-wider mb-1">Rejection Reason:</p>
                    <p className="text-[11px] text-white/80 italic">"{s.rejectReason}"</p>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
