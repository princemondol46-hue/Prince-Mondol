import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Wallet as WalletIcon, ArrowUpRight, History as HistoryIcon, CreditCard, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, increment, doc, updateDoc, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { useAuth } from '../../lib/AuthContext';
import { Withdrawal } from '../../types';
import { cn } from '../../lib/utils';

export default function Wallet() {
  const { userData, settings } = useAuth();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Crypto' | null>(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'withdrawals'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('requestedAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setWithdrawals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Withdrawal)));
    });
    return () => unsubscribe();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData || !method || !amount) return;

    const withdrawAmount = parseInt(amount);
    const minWithdraw = settings?.minWithdraw || 1000;

    if (withdrawAmount < minWithdraw) {
      alert(`Minimum withdrawal is ${minWithdraw} coins.`);
      return;
    }

    if (withdrawAmount > userData.balance) {
      alert('Insufficient balance.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'withdrawals'), {
        userId: auth.currentUser?.uid,
        userName: userData.name,
        amount: withdrawAmount,
        method,
        accountNumber,
        status: 'pending',
        requestedAt: serverTimestamp()
      });

      await updateDoc(doc(db, 'users', userData.uid), {
        balance: increment(-withdrawAmount),
        totalWithdrawn: increment(withdrawAmount)
      });

      setAmount('');
      setMethod(null);
      setAccountNumber('');
      alert('Withdrawal request submitted!');
    } catch (err) {
      console.error(err);
      alert('Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const methods = [
    { id: 'bKash', label: 'bKash', color: 'bg-[#D12053]' },
    { id: 'Nagad', label: 'Nagad', color: 'bg-[#F7941D]' },
    { id: 'Rocket', label: 'Rocket', color: 'bg-[#8C3494]' },
    { id: 'Crypto', label: 'Crypto', color: 'bg-[#3C3C3D]' },
  ] as const;

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center gap-4">
        <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white">
          <WalletIcon size={22} />
        </div>
        <h1 className="text-xl font-display font-bold text-white">My Wallet</h1>
      </header>

      {/* Hero Balance Card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="btn-gradient rounded-[32px] p-8 text-center space-y-4 shadow-xl shadow-primary/30 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -ml-16 -mt-16" />
        <p className="text-white/60 text-xs font-bold uppercase tracking-[2px]">Total Balance</p>
        <div>
          <div className="text-5xl font-display font-black text-white flex items-center justify-center gap-3">
            <span className="text-2xl text-gold">🪙</span> {userData?.balance.toLocaleString()}
          </div>
          <p className="text-white/70 text-sm mt-1">≈ ${(userData?.balance || 0 / 1000).toFixed(2)} USD</p>
        </div>
        <div className="flex gap-4 pt-4">
          <button className="flex-1 bg-white/20 backdrop-blur-md rounded-2xl py-3.5 text-xs font-black uppercase tracking-widest text-white active:scale-95 transition-transform flex items-center justify-center gap-2">
            <ArrowUpRight size={16} /> Withdraw
          </button>
          <button className="flex-1 bg-white/10 backdrop-blur-md rounded-2xl py-3.5 text-xs font-black uppercase tracking-widest text-white active:scale-95 transition-transform flex items-center justify-center gap-2">
            <WalletIcon size={16} /> Earn More
          </button>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass rounded-2xl p-4 text-center border-white/5">
          <p className="text-[9px] font-black uppercase tracking-widest text-muted mb-1">Approved</p>
          <p className="text-sm font-bold text-accent">{userData?.tasksCompleted}</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center border-white/5">
          <p className="text-[9px] font-black uppercase tracking-widest text-muted mb-1">Pending</p>
          <p className="text-sm font-bold text-gold">3</p>
        </div>
        <div className="glass rounded-2xl p-4 text-center border-white/5">
          <p className="text-[9px] font-black uppercase tracking-widest text-muted mb-1">Total Earned</p>
          <p className="text-sm font-bold text-white">{userData?.totalEarned}</p>
        </div>
      </div>

      {/* Withdrawal Form */}
      <section className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-widest text-white px-1">Request Withdrawal</h3>
        <form onSubmit={handleWithdraw} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] text-muted ml-1 uppercase font-bold tracking-wider">Amount to Withdraw</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold font-bold">🪙</span>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Min ${settings?.minWithdraw || 1000} Coins`}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white outline-none focus:border-primary transition-all font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-muted ml-1 uppercase font-bold tracking-wider">Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              {methods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={cn(
                    "flex items-center gap-3 p-3.5 rounded-2xl border transition-all active:scale-95",
                    method === m.id ? "bg-primary/20 border-primary shadow-[0_0_15px_#7C3AED]/20" : "bg-white/5 border-white/5"
                  )}
                >
                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white", m.color)}>
                    <CreditCard size={16} />
                  </div>
                  <span className="text-xs font-bold text-white">{m.label}</span>
                  {method === m.id && (
                    <div className="ml-auto w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                      <CheckCircle2 size={10} className="text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {method && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="space-y-1"
            >
              <label className="text-[10px] text-muted ml-1 uppercase font-bold tracking-wider">
                {method === 'Crypto' ? 'USDT Wallet (TRC20)' : `${method} Number`}
              </label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder={`Enter your ${method} detail`}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white outline-none focus:border-primary transition-all font-mono"
              />
            </motion.div>
          )}

          <button
            type="submit"
            disabled={submitting || !method || !amount}
            className="w-full btn-gradient py-4 rounded-2xl text-white font-bold tracking-widest text-xs uppercase active:scale-95 transition-transform disabled:opacity-50"
          >
            {submitting ? 'Processing...' : 'Submit Request'}
          </button>
        </form>
      </section>

      {/* Transaction History */}
      <section className="space-y-4 pb-8">
        <div className="flex justify-between items-center text-white px-1">
          <h3 className="text-sm font-black uppercase tracking-widest">Recent Activity</h3>
          <button className="text-[10px] text-primary font-bold tracking-wider">View All</button>
        </div>

        <div className="space-y-3">
          {withdrawals.length === 0 ? (
            <div className="text-center py-8 glass rounded-3xl text-muted text-xs font-medium space-y-2">
              <HistoryIcon size={32} className="mx-auto opacity-20" />
              <p>No transactions yet.</p>
            </div>
          ) : (
            withdrawals.map((w) => (
              <div key={w.id} className="glass rounded-2xl p-4 flex items-center justify-between border-white/5">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    w.status === 'paid' ? 'bg-accent/10 text-accent' : w.status === 'rejected' ? 'bg-danger/10 text-danger' : 'bg-gold/10 text-gold'
                  )}>
                    {w.status === 'paid' ? <CheckCircle2 size={18} /> : w.status === 'rejected' ? <XCircle size={18} /> : <Clock size={18} />}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white capitalize">{w.method} Withdrawal</h4>
                    <p className="text-[10px] text-muted">{new Date(w.requestedAt?.toDate()).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">🪙 {w.amount}</p>
                  <p className={cn(
                    "text-[8px] font-black uppercase tracking-widest",
                    w.status === 'paid' ? 'text-accent' : w.status === 'rejected' ? 'text-danger' : 'text-gold'
                  )}>
                    {w.status}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
