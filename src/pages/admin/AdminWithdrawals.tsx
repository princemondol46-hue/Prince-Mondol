import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Wallet, CheckCircle2, XCircle, Clock, CreditCard, ChevronRight, Filter, AlertCircle } from 'lucide-react';
import { collection, query, onSnapshot, updateDoc, doc, increment, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Withdrawal } from '../../types';
import { cn } from '../../lib/utils';

export default function AdminWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'paid' | 'rejected'>('pending');
  const [search, setSearch] = useState('');
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'withdrawals'), orderBy('requestedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setWithdrawals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Withdrawal)));
    });
    return () => unsubscribe();
  }, []);

  const handlePay = async (req: Withdrawal) => {
    if (!confirm(`Mark ${req.amount} coins as paid to ${req.userName}?`)) return;
    setProcessing(req.id);
    try {
      await updateDoc(doc(db, 'withdrawals', req.id), {
        status: 'paid',
        paidAt: serverTimestamp()
      });

      await addDoc(collection(db, 'notifications'), {
        userId: req.userId,
        title: 'Withdrawal Successful! 💸',
        message: `Your withdrawal of ${req.amount} coins via ${req.method} has been processed successfully.`,
        isRead: false,
        createdAt: serverTimestamp()
      });

      alert('Withdrawal marked as paid!');
    } catch (err) {
      alert('Failed to process.');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (req: Withdrawal) => {
    const reason = prompt('Enter rejection reason (User will be refunded):');
    if (!reason) return;

    setProcessing(req.id);
    try {
      await updateDoc(doc(db, 'withdrawals', req.id), {
        status: 'rejected',
        adminNote: reason,
        reviewedAt: serverTimestamp()
      });

      // Refund coins
      await updateDoc(doc(db, 'users', req.userId), {
        balance: increment(req.amount)
      });

      await addDoc(collection(db, 'notifications'), {
        userId: req.userId,
        title: 'Withdrawal Rejected',
        message: `Your withdrawal request was rejected. Reason: ${reason}. Coins have been refunded to your wallet.`,
        isRead: false,
        createdAt: serverTimestamp()
      });

      alert('Withdrawal rejected and coins refunded.');
    } catch (err) {
      alert('Failed to reject.');
    } finally {
      setProcessing(null);
    }
  };

  const filtered = withdrawals.filter(w => {
    const matchesFilter = filter === 'all' || w.status === filter;
    const matchesSearch = w.userName.toLowerCase().includes(search.toLowerCase()) || w.accountNumber.includes(search);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">Withdrawal Requests</h1>
          <p className="text-slate-500 text-sm font-medium">Process user payout requests efficiently.</p>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Pending Requests</p>
            <p className="text-3xl font-display font-black text-orange-500">{withdrawals.filter(w => w.status === 'pending').length}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Pending Volume</p>
            <p className="text-xl font-display font-black text-slate-900">🪙 {withdrawals.filter(w => w.status === 'pending').reduce((a,c)=>a+c.amount,0).toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-emerald-500 p-8 rounded-[32px] text-white flex items-center justify-between shadow-xl shadow-emerald-500/10">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Completed Payouts</p>
            <p className="text-3xl font-display font-black">{withdrawals.filter(w => w.status === 'paid').length}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Total Distributed</p>
            <p className="text-xl font-display font-black">🪙 {withdrawals.filter(w => w.status === 'paid').reduce((a,c)=>a+c.amount,0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by user or account number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 outline-none focus:border-primary transition-all font-medium"
          />
        </div>
        <div className="flex gap-2 p-1 bg-white border border-slate-200 rounded-2xl">
          {['all', 'pending', 'paid', 'rejected'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                filter === f ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              {f === 'all' ? 'All Req' : f}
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
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">User</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Amount</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Method</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Account / Wallet</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Time</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 font-medium">No withdrawal requests found.</td>
                </tr>
              ) : filtered.map((req) => (
                <tr key={req.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-6 font-bold text-slate-900">{req.userName}</td>
                  <td className="px-6 py-6">
                    <span className="text-sm font-black text-slate-900">🪙 {req.amount.toLocaleString()}</span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">≈ ${(req.amount / 1000).toFixed(2)}</p>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2">
                       <div className={cn(
                         "w-8 h-8 rounded-lg flex items-center justify-center text-white",
                         req.method === 'bKash' ? 'bg-[#D12053]' : req.method === 'Nagad' ? 'bg-[#F7941D]' : req.method === 'Rocket' ? 'bg-[#8C3494]' : 'bg-slate-800'
                       )}>
                         <CreditCard size={14} />
                       </div>
                       <span className="text-xs font-bold text-slate-700">{req.method}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-sm font-mono font-bold text-slate-600">{req.accountNumber}</td>
                  <td className="px-6 py-6 text-[10px] text-slate-500 font-medium">
                    {new Date(req.requestedAt?.toDate()).toLocaleString()}
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center justify-center gap-2">
                      {req.status === 'pending' ? (
                        <>
                          <button 
                            onClick={() => handlePay(req)}
                            disabled={!!processing}
                            className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-500/10"
                          >
                            Mark Paid
                          </button>
                          <button 
                            onClick={() => handleReject(req)}
                            disabled={!!processing}
                            className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 active:scale-90 transition-all"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      ) : (
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                          req.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                        )}>
                          {req.status}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
