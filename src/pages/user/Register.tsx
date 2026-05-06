import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, query, collection, where, getDocs, updateDoc, increment } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { Link, useNavigate } from 'react-router-dom';
import { generateReferralCode } from '../../lib/utils';
import confetti from 'canvas-confetti';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const getPasswordStrength = () => {
    if (!password) return { label: '', color: 'bg-white/10' };
    if (password.length < 6) return { label: 'Weak', color: 'bg-danger' };
    if (password.length < 10) return { label: 'Fair', color: 'bg-gold' };
    return { label: 'Strong', color: 'bg-accent' };
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const myReferralCode = generateReferralCode();
      const signupBonus = 50; // Initial default, admin can change in settings later

      let referredByUid = null;
      if (referralCode) {
        const q = query(collection(db, 'users'), where('referralCode', '==', referralCode.toUpperCase()));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const referrerDoc = querySnapshot.docs[0];
          referredByUid = referrerDoc.id;
          // Add bonus to referrer
          await updateDoc(doc(db, 'users', referredByUid), {
            balance: increment(20), // Referral bonus
            totalEarned: increment(20)
          });
        }
      }

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name,
        email,
        balance: signupBonus,
        coins: signupBonus,
        referralCode: myReferralCode,
        referredBy: referralCode ? referralCode.toUpperCase() : null,
        tasksCompleted: 0,
        joinedAt: serverTimestamp(),
        isBanned: false,
        xp: 0,
        level: 1,
        lastBonusDate: null,
        streakDay: 0,
        lastSpinDate: null,
        lastScratchDate: null,
        totalEarned: signupBonus,
        totalWithdrawn: 0
      });

      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark p-6">
      <Link to="/login" className="inline-flex items-center gap-2 text-muted mb-8">
        <ArrowLeft size={18} /> Back to Login
      </Link>

      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-white mb-2">Create Account ✨</h2>
        <p className="text-muted">Join thousands of earners today</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-5 pb-12">
        <div className="space-y-1 relative">
          <label className="text-xs text-muted ml-1">Full Name</label>
          <div className="relative">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="John Doe"
            />
          </div>
        </div>

        <div className="space-y-1 relative">
          <label className="text-xs text-muted ml-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="email@example.com"
            />
          </div>
        </div>

        <div className="space-y-1 relative">
          <label className="text-xs text-muted ml-1 flex justify-between">
            Password
            <span className={`text-[10px] font-bold uppercase ${getPasswordStrength().label === 'Strong' ? 'text-accent' : getPasswordStrength().label === 'Fair' ? 'text-gold' : 'text-danger'}`}>
              {getPasswordStrength().label}
            </span>
          </label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="********"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden mt-2">
            <motion.div 
              className={`h-full ${getPasswordStrength().color}`}
              initial={{ width: 0 }}
              animate={{ width: password ? (password.length < 6 ? '33%' : password.length < 10 ? '66%' : '100%') : 0 }}
            />
          </div>
        </div>

        <div className="space-y-1 relative">
          <label className="text-xs text-muted ml-1">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="********"
            />
          </div>
        </div>

        <div className="space-y-1 relative">
          <label className="text-xs text-muted ml-1">Referral Code (Optional)</label>
          <input
            type="text"
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
            maxLength={6}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none text-center tracking-[4px] uppercase"
            placeholder="ABC123"
          />
        </div>

        <div className="flex items-start gap-3 py-2">
          <input type="checkbox" required className="mt-1 accent-primary" id="terms" />
          <label htmlFor="terms" className="text-xs text-muted leading-relaxed">
            I agree to the <button type="button" className="text-primary font-bold">Terms of Service</button> and <button type="button" className="text-primary font-bold">Privacy Policy</button>.
          </label>
        </div>

        {error && (
          <div className="p-3 bg-danger/10 border border-danger/20 rounded-xl text-danger text-center text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full btn-gradient py-4 rounded-xl text-white font-bold active:scale-95 transition-transform disabled:opacity-50"
        >
          {loading ? 'Creating Account...' : 'CREATE ACCOUNT'}
        </button>
      </form>
    </div>
  );
}
