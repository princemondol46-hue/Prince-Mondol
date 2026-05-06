import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, CheckCircle2, XCircle, Clock, ExternalLink, Image as ImageIcon, ChevronRight, Inbox, MessageSquare, User as UserIcon } from 'lucide-react';
import { collection, query, onSnapshot, updateDoc, doc, getDoc, increment, serverTimestamp, orderBy, where, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Submission, UserData } from '../../types';
import { cn } from '../../lib/utils';

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'submissions'), orderBy('submittedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubmissions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Submission)));
    });
    return () => unsubscribe();
  }, []);

  const handleApprove = async (sub: Submission) => {
    if (processing) return;
    setProcessing(sub.id);
    try {
      // 1. Update submission
      await updateDoc(doc(db, 'submissions', sub.id), {
        status: 'approved',
        reviewedAt: serverTimestamp()
      });

      // 2. Update user balance
      const xpAmount = sub.reward / 2; // Simple XP logic
      await updateDoc(doc(db, 'users', sub.userId), {
        balance: increment(sub.reward),
        totalEarned: increment(sub.reward),
        tasksCompleted: increment(1),
        xp: increment(xpAmount)
      });

      // 3. Add notification
      await addDoc(collection(db, 'notifications'), {
        userId: sub.userId,
        title: 'Task Approved! 🎉',
        message: `Your submission for "${sub.taskTitle}" was approved. +${sub.reward} coins added!`,
        isRead: false,
        createdAt: serverTimestamp()
      });

      alert('Submission approved and reward sent!');
    } catch (err) {
      alert('Failed to approve submission.');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async () => {
    if (!rejectId || !rejectReason.trim()) return;
    const sub = submissions.find(s => s.id === rejectId);
    if (!sub) return;

    setProcessing(rejectId);
    try {
      await updateDoc(doc(db, 'submissions', rejectId), {
        status: 'rejected',
        rejectReason: rejectReason.trim(),
        reviewedAt: serverTimestamp()
      });

      await addDoc(collection(db, 'notifications'), {
        userId: sub.userId,
        title: 'Submission Rejected',
        message: `Your submission for "${sub.taskTitle}" was rejected. Reason: ${rejectReason}`,
        isRead: false,
        createdAt: serverTimestamp()
      });

      setRejectId(null);
      setRejectReason('');
      alert('Submission rejected.');
    } catch (err) {
      alert('Failed to reject.');
    } finally {
      setProcessing(null);
    }
  };

  const filteredSubmissions = submissions.filter(s => {
    const matchesFilter = filter === 'all' || s.status === filter;
    const matchesSearch = s.userName.toLowerCase().includes(search.toLowerCase()) || s.taskTitle.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">Review Submissions</h1>
          <p className="text-slate-500 text-sm font-medium">Verify user work and distribute rewards accordingly.</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by user or task name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 outline-none focus:border-primary transition-all font-medium"
          />
        </div>
        <div className="flex gap-2 p-1 bg-white border border-slate-200 rounded-2xl">
          {['all', 'pending', 'approved', 'rejected'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                filter === f ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              {f === 'all' ? 'All Subs' : f} {f === 'pending' && submissions.filter(s => s.status === 'pending').length > 0 && `(${submissions.filter(s => s.status === 'pending').length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">User Info</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Task Detail</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Reward</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Submitted At</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Status</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 font-medium">No submissions found in this category.</td>
                </tr>
              ) : filteredSubmissions.map((sub) => (
                <>
                  <tr 
                    key={sub.id} 
                    onClick={() => setExpandedId(expandedId === sub.id ? null : sub.id)}
                    className={cn(
                      "group cursor-pointer transition-colors",
                      expandedId === sub.id ? "bg-slate-50" : "hover:bg-slate-50/50"
                    )}
                  >
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                          {sub.userName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{sub.userName}</p>
                          <p className="text-[10px] font-bold text-slate-400 truncate w-32">{sub.userEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{sub.taskTitle}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{sub.taskType}</p>
                      </div>
                    </td>
                    <td className="px-6 py-6 font-black text-gold">🪙 {sub.reward}</td>
                    <td className="px-6 py-6 text-xs text-slate-500">{new Date(sub.submittedAt?.toDate()).toLocaleString()}</td>
                    <td className="px-6 py-6 text-center">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                        sub.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : sub.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'
                      )}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center justify-center gap-2">
                        {sub.status === 'pending' ? (
                          <>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleApprove(sub); }}
                              disabled={!!processing}
                              className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600 hover:bg-emerald-100 transition-all active:scale-90"
                            >
                              <CheckCircle2 size={16} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); setRejectId(sub.id); }}
                              className="p-2.5 bg-red-50 rounded-xl text-red-600 hover:bg-red-100 transition-all active:scale-90"
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        ) : (
                          <div className="text-slate-300"><ChevronRight size={20} /></div>
                        )}
                      </div>
                    </td>
                  </tr>
                  
                  {/* Expanded Proof Section */}
                  <AnimatePresence>
                    {expandedId === sub.id && (
                      <motion.tr
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        <td colSpan={6} className="px-6 py-8 bg-slate-50 border-b border-slate-200">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <MessageSquare size={14} /> Submission Proof Text
                              </label>
                              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-sm text-slate-700 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap font-medium shadow-inner">
                                {sub.textProof}
                              </div>
                            </div>
                            <div className="space-y-3">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <ImageIcon size={14} /> Attachment / Screenshot
                              </label>
                              {sub.screenshotUrl ? (
                                <div className="space-y-4">
                                  <a 
                                    href={sub.screenshotUrl} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="block group relative rounded-2xl overflow-hidden border border-slate-200 shadow-md h-32"
                                  >
                                    <img src={sub.screenshotUrl} alt="Proof" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white scale-90 group-hover:scale-100">
                                      <span className="text-xs font-bold flex items-center gap-2">View Full Image <ExternalLink size={14} /></span>
                                    </div>
                                  </a>
                                  <div className="text-[10px] font-mono text-slate-400 truncate">{sub.screenshotUrl}</div>
                                </div>
                              ) : (
                                <div className="h-32 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 gap-2">
                                  <ImageIcon size={24} strokeWidth={1} />
                                  <span className="text-[10px] font-bold uppercase tracking-widest">No Screenshot Provided</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {sub.status === 'pending' && (
                            <div className="mt-8 pt-8 border-t border-slate-200 flex justify-end gap-3">
                              <button 
                                onClick={() => setRejectId(sub.id)}
                                className="px-6 py-3 rounded-xl border border-red-100 text-red-600 font-bold hover:bg-red-50 transition-all text-xs"
                              >
                                Reject Submission
                              </button>
                              <button 
                                onClick={() => handleApprove(sub)}
                                disabled={!!processing}
                                className="px-6 py-3 rounded-xl bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/10 hover:translate-y-[-2px] transition-all text-xs"
                              >
                                Approve & Grant Coins
                              </button>
                            </div>
                          )}
                          
                          {sub.status === 'rejected' && (
                            <div className="mt-6 p-4 bg-red-50 rounded-2xl border border-red-100">
                              <p className="text-[10px] font-black uppercase tracking-widest text-red-400 mb-1">Rejection Note:</p>
                              <p className="text-xs text-red-700 font-medium italic">"{sub.rejectReason || 'No reason provided.'}"</p>
                            </div>
                          )}
                        </td>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Reason Popup */}
      <AnimatePresence>
        {rejectId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setRejectId(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-8 max-w-sm w-full relative z-10 shadow-2xl space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 mx-auto">
                  <XCircle size={32} />
                </div>
                <h3 className="text-xl font-display font-black text-slate-900">Reject Submission</h3>
                <p className="text-slate-500 text-sm font-medium">Please provide a reason why this work was rejected.</p>
              </div>

              <div className="space-y-4">
                <textarea
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Incomplete proof, copy-pasted content..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 text-slate-900 text-sm outline-none focus:border-red-400 transition-all h-32 resize-none"
                />
                <div className="flex gap-3">
                  <button onClick={() => setRejectId(null)} className="flex-1 py-4 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all">Cancel</button>
                  <button 
                    onClick={handleReject}
                    disabled={!rejectReason.trim()}
                    className="flex-1 bg-slate-900 text-white font-black tracking-widest uppercase text-[10px] rounded-xl shadow-xl shadow-slate-900/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Confirm Reject
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
