import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Settings as SettingsIcon, Save, Gift, Wallet, AppWindow, Send, MessageSquare, ShieldAlert } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { AppSettings } from '../../types';
import { cn } from '../../lib/utils';

export default function AdminSettings() {
  const [settings, setSettings] = useState<AppSettings>({
    signupBonus: 50,
    referralBonus: 20,
    minWithdraw: 1000,
    dailyBonusDays: [10, 20, 30, 40, 50, 75, 100],
    spinMax: 100,
    scratchMax: 50,
    appName: 'TaskEarn',
    noticeText: 'Welcome to TaskEarn! Complete daily tasks to earn rewards.',
    maintenanceMode: false,
    bkashEnabled: true,
    nagadEnabled: true,
    rocketEnabled: true,
    cryptoEnabled: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'settings', 'config');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSettings(docSnap.data() as AppSettings);
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'config'), settings, { merge: true });
      alert('Settings saved successfully!');
    } catch (err) {
      alert('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 skeleton h-96 rounded-[32px]" />;

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">App Configuration</h1>
          <p className="text-slate-500 text-sm font-medium">Global system variables and feature flags.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="px-8 py-4 bg-primary text-white rounded-2xl text-sm font-black uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-primary/20 active:scale-95 transition-all"
        >
          <Save size={20} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bonus Settings */}
        <div className="bg-white rounded-[32px] border border-slate-200 p-8 space-y-6 shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
            <Gift className="text-primary" size={18} /> Bonus & Rewards
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Signup Bonus</label>
              <input type="number" value={settings.signupBonus} onChange={(e)=>setSettings({...settings, signupBonus: parseInt(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 font-bold text-slate-900 outline-none focus:border-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Referral Reward</label>
              <input type="number" value={settings.referralBonus} onChange={(e)=>setSettings({...settings, referralBonus: parseInt(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 font-bold text-slate-900 outline-none focus:border-primary" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Daily Bonus Sequence (7 Days)</label>
            <div className="grid grid-cols-7 gap-2">
              {settings.dailyBonusDays?.map((d, i) => (
                <input 
                  key={i} 
                  type="number" 
                  value={d} 
                  onChange={(e) => {
                    const newDays = [...settings.dailyBonusDays];
                    newDays[i] = parseInt(e.target.value);
                    setSettings({...settings, dailyBonusDays: newDays});
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 text-center font-bold text-slate-900 outline-none focus:border-primary text-xs" 
                />
              ))}
            </div>
          </div>
        </div>

        {/* Withdrawal Settings */}
        <div className="bg-white rounded-[32px] border border-slate-200 p-8 space-y-6 shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
            <Wallet className="text-emerald-500" size={18} /> Withdrawal Options
          </h3>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Minimum Payout (Coins)</label>
            <input type="number" value={settings.minWithdraw} onChange={(e)=>setSettings({...settings, minWithdraw: parseInt(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 font-bold text-slate-900 outline-none focus:border-primary" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: 'bkashEnabled', label: 'bKash' },
              { id: 'nagadEnabled', label: 'Nagad' },
              { id: 'rocketEnabled', label: 'Rocket' },
              { id: 'cryptoEnabled', label: 'Crypto/USDT' },
            ].map((m) => (
              <label key={m.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors">
                <span className="text-xs font-bold text-slate-700">{m.label}</span>
                <input 
                  type="checkbox" 
                  checked={(settings as any)[m.id]} 
                  onChange={(e) => setSettings({...settings, [m.id]: e.target.checked})}
                  className="w-4 h-4 accent-primary" 
                />
              </label>
            ))}
          </div>
        </div>

        {/* General App Settings */}
        <div className="bg-white rounded-[32px] border border-slate-200 p-8 space-y-6 shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
            <AppWindow className="text-blue-500" size={18} /> App General
          </h3>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Platform Name</label>
            <input type="text" value={settings.appName} onChange={(e)=>setSettings({...settings, appName: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 font-bold text-slate-900 outline-none focus:border-primary" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Announcement/Notice Bar Text</label>
            <textarea rows={3} value={settings.noticeText} onChange={(e)=>setSettings({...settings, noticeText: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 font-bold text-slate-900 outline-none focus:border-primary resize-none" />
          </div>
          <label className="flex items-center justify-between p-5 bg-red-50 border border-red-100 rounded-[24px] cursor-pointer group">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-red-500" size={20} />
              <div>
                <p className="text-xs font-bold text-red-600">Maintenance Mode</p>
                <p className="text-[10px] text-red-400 font-medium tracking-tight">Block all user activity except admin.</p>
              </div>
            </div>
            <input 
              type="checkbox" 
              checked={settings.maintenanceMode} 
              onChange={(e) => setSettings({...settings, maintenanceMode: e.target.checked})}
              className="w-5 h-5 accent-red-500" 
            />
          </label>
        </div>

        {/* Integration Settings */}
        <div className="bg-white rounded-[32px] border border-slate-200 p-8 space-y-6 shadow-sm">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
            <Send className="text-blue-400" size={18} /> Telegram Integration
          </h3>
          <div className="space-y-4">
             <div className="space-y-2">
               <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Bot API Token</label>
               <input type="password" placeholder="••••••••••••••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 font-mono text-xs outline-none focus:border-primary" />
             </div>
             <div className="space-y-2">
               <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Channel ID</label>
               <input type="text" placeholder="-100xxxxxxx" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 font-mono text-xs outline-none focus:border-primary" />
             </div>
          </div>
          <button type="button" className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-xs font-black uppercase tracking-widest hover:border-primary hover:text-primary transition-all">
            Test Bot Connection
          </button>
        </div>
      </form>
    </div>
  );
}
