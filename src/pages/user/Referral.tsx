import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Gift, Copy, Share2, ArrowRight, User as UserIcon } from 'lucide-react';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../lib/AuthContext';
import { UserData } from '../../types';
import { cn } from '../../lib/utils';

export default function Referral() {
  const { userData } = useAuth();
  const [referrals, setReferrals] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData?.referralCode) return;
    const q = query(collection(db, 'users'), where('referredBy', '==', userData.referralCode));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReferrals(snapshot.docs.map(doc => doc.data() as UserData));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userData]);

  const handleCopy = () => {
    if (userData?.referralCode) {
      navigator.clipboard.writeText(userData.referralCode);
      alert('Code copied!');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join TaskEarn',
          text: `Use my referral code ${userData?.referralCode} and earn rewards together!`,
          url: window.location.origin
        });
      } catch (err) { console.error(err); }
    }
  };

  return (
    <div className="p-6 space-y-8">
      <header className="flex items-center gap-4">
        <div className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white">
          <Gift size={22} />
        </div>
        <h1 className="text-xl font-display font-bold text-white">Refer & Earn</h1>
      </header>

      {/* Hero Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="btn-gradient rounded-[32px] p-8 text-center space-y-4 shadow-xl shadow-primary/30 relative overflow-hidden"
      >
        <div className="absolute inset-0 flex items-center justify-center opacity-10">
          <Gift size={200} />
        </div>
        <h2 className="text-2xl font-display font-black text-white">Earn 20 Coins Per Referral!</h2>
        <p className="text-white/70 text-sm">Invite your friends and earn rewards together.</p>
      </motion.div>

      {/* Code Card */}
      <div className="glass rounded-[32px] p-8 text-center space-y-6 border-white/5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted mb-4">Your Referral Code</p>
          <div className="text-4xl font-mono font-black text-primary tracking-[8px] select-all">
            {userData?.referralCode}
          </div>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={handleCopy}
            className="flex-1 glass border-white/10 rounded-2xl py-4 flex flex-col items-center gap-2 group active:scale-95 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
              <Copy size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase text-white">Copy Code</span>
          </button>
          <button 
            onClick={handleShare}
            className="flex-1 glass border-white/10 rounded-2xl py-4 flex flex-col items-center gap-2 group active:scale-95 transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
              <Share2 size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase text-white">Share Link</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-3xl p-6 text-center border-white/5 space-y-1">
          <div className="text-2xl font-display font-black text-white">{referrals.length}</div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted">Total Referred</p>
        </div>
        <div className="glass rounded-3xl p-6 text-center border-white/5 space-y-1">
          <div className="text-2xl font-display font-black text-gold">🪙 {referrals.length * 20}</div>
          <p className="text-[10px] font-black uppercase tracking-widest text-muted">Total Earned</p>
        </div>
      </div>

      {/* How it works */}
      <div className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-widest text-white px-1">How it works</h3>
        <div className="grid grid-cols-3 gap-2 relative">
          <div className="absolute top-6 left-1/2 -translate-x-1/2 w-[80%] h-px bg-white/5 -z-10" />
          {[
            { n: 1, l: 'Share Code' },
            { n: 2, l: 'Friend Signs Up' },
            { n: 3, l: 'Both Earn' }
          ].map((step) => (
            <div key={step.n} className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border border-primary flex items-center justify-center bg-bg-dark text-primary font-black shadow-[0_0_15px_#7C3AED]/30">
                {step.n}
              </div>
              <span className="text-[9px] font-bold text-muted text-center uppercase leading-tight">{step.l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Referral List */}
      <div className="space-y-4 pb-8">
        <h3 className="text-sm font-black uppercase tracking-widest text-white px-1">Referral Friends</h3>
        <div className="space-y-3">
          {referrals.length === 0 ? (
            <div className="text-center py-10 glass rounded-3xl text-muted text-xs font-medium border-dashed border-white/10">
              <Users size={32} className="mx-auto opacity-20 mb-2" />
              <p>No referrals yet. Start inviting!</p>
            </div>
          ) : (
            referrals.map((friend) => (
              <div key={friend.uid} className="glass rounded-2xl p-4 flex items-center gap-4 border-white/5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-light flex items-center justify-center font-bold text-white text-xs">
                  {friend.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white">{friend.name}</h4>
                  <p className="text-[10px] text-muted">Joined {new Date(friend.joinedAt?.toDate()).toLocaleDateString()}</p>
                </div>
                <div className="text-gold font-bold text-xs">+20 🪙</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
