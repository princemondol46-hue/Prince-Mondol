import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Ban, User as UserIcon, Wallet, ClipboardList, Users, ShieldAlert, TrendingUp, TrendingDown, Clock, X, Coins } from 'lucide-react';
import { collection, query, onSnapshot, updateDoc, doc, getDocs, where, limit, increment, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { UserData } from '../../types';
import { cn } from '../../lib/utils';

export default function AdminUsers() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'Active' | 'Banned'>('All');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  
  // Adjustment state
  const [adjAmount, setAdjAmount] = useState('');
  const [adjType, setAdjType] = useState<'add' | 'deduct'>('add');
  const [adjReason, setAdjReason] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as unknown as UserData)));
    });
    return () => unsubscribe();
  }, []);

  const handleAdjustBalance = async () => {
    if (!selectedUser || !adjAmount || !adjReason) return;
    const amountNum = parseInt(adjAmount);
    const finalAmount = adjType === 'add' ? amountNum : -amountNum;

    try {
      await updateDoc(doc(db, 'users', selectedUser.uid), {
        balance: increment(finalAmount)
      });

      await addDoc(collection(db, 'adminLogs'), {
        action: 'balance_adjustment',
        admin: 'admin@taskearned.com',
        targetUserId: selectedUser.uid,
        amount: finalAmount,
        reason: adjReason,
        timestamp: serverTimestamp()
      });

      setAdjAmount('');
      setAdjReason('');
      alert('Balance adjusted successfully!');
    } catch (err) {
      alert('Adjustment failed.');
    }
  };

  const handleToggleBan = async (user: UserData) => {
    const newStatus = !user.isBanned;
    if (confirm(`${newStatus ? 'Ban' : 'Unban'} this user?`)) {
      await updateDoc(doc(db, 'users', user.uid), {
        isBanned: newStatus,
        banReason: newStatus ? prompt('Enter ban reason:') : null
      });
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || (filter === 'Banned' ? u.isBanned : !u.isBanned);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">User Management</h1>
          <p className="text-slate-500 text-sm font-medium">Manage user profiles, accounts, and security.</p>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-slate-200">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Users</p>
          <p className="text-2xl font-display font-black text-slate-900">{users.length}</p>
        </div>
        <div className="bg-white p-6 rounded-[32px] border border-slate-200">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Active Today</p>
          <p className="text-2xl font-display font-black text-emerald-500">{users.filter(u => !u.isBanned).length}</p>
        </div>
        <div className="bg-white p-6 rounded-[32px] border border-slate-200">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Banned</p>
          <p className="text-2xl font-display font-black text-red-500">{users.filter(u => u.isBanned).length}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 outline-none focus:border-primary transition-all font-medium"
          />
        </div>
        <div className="flex gap-2 p-1 bg-white border border-slate-200 rounded-2xl">
          {['All', 'Active', 'Banned'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                filter === f ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">User Profile</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Balance</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Tasks</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Joined</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Security</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 font-medium">No users found.</td>
                </tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.uid} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-11 h-11 rounded-xl flex items-center justify-center font-black text-white text-sm",
                        user.isBanned ? 'bg-slate-400' : 'bg-gradient-to-br from-primary to-primary-light'
                      )}>
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{user.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 truncate w-32">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-1.5 font-black text-slate-900">
                      <span className="text-xs text-gold">🪙</span> {user.balance.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-6 text-sm font-bold text-slate-600">
                    {user.tasksCompleted} <span className="text-[10px] text-slate-400 font-medium ml-1">Done</span>
                  </td>
                  <td className="px-6 py-6 text-xs text-slate-500">
                    {new Date(user.joinedAt?.toDate()).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-6 text-center">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                      user.isBanned ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                    )}>
                      {user.isBanned ? 'Banned' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => setSelectedUser(user)} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-primary transition-all active:scale-90">
                        <Wallet size={16} />
                      </button>
                      <button onClick={() => handleToggleBan(user)} className={cn(
                        "p-2.5 rounded-xl transition-all active:scale-90",
                        user.isBanned ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-red-50 text-red-600 hover:bg-red-100'
                      )}>
                        <Ban size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Balance Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedUser(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-10 max-w-lg w-full relative z-10 shadow-2xl space-y-8"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-2xl">
                    {selectedUser.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-display font-black text-slate-900">{selectedUser.name}</h3>
                    <p className="text-slate-500 font-medium text-sm">{selectedUser.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400">
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Current Balance</p>
                  <p className="text-xl font-display font-black text-slate-900">🪙 {selectedUser.balance.toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Level</p>
                  <p className="text-xl font-display font-black text-primary">Level {selectedUser.level}</p>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                  <Coins size={16} /> Balance Adjustment
                </h4>
                
                <div className="flex gap-4">
                  <button 
                    onClick={() => setAdjType('add')}
                    className={cn(
                      "flex-1 py-4 rounded-xl border-2 font-bold flex items-center justify-center gap-2 transition-all",
                      adjType === 'add' ? "bg-emerald-50 border-emerald-500 text-emerald-600" : "bg-white border-slate-100 text-slate-400"
                    )}
                  >
                    <TrendingUp size={18} /> Add Coins
                  </button>
                  <button 
                    onClick={() => setAdjType('deduct')}
                    className={cn(
                      "flex-1 py-4 rounded-xl border-2 font-bold flex items-center justify-center gap-2 transition-all",
                      adjType === 'deduct' ? "bg-red-50 border-red-500 text-red-600" : "bg-white border-slate-100 text-slate-400"
                    )}
                  >
                    <TrendingDown size={18} /> Deduct Coins
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Coins Amount*</label>
                    <input
                      type="number"
                      value={adjAmount}
                      onChange={(e) => setAdjAmount(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 font-mono font-bold outline-none focus:border-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Reason (Internal)*</label>
                    <input
                      type="text"
                      value={adjReason}
                      onChange={(e) => setAdjReason(e.target.value)}
                      placeholder="e.g. Loyalty bonus, Correction..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 font-medium outline-none focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleAdjustBalance}
                  disabled={!adjAmount || !adjReason}
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black tracking-widest uppercase text-sm shadow-xl shadow-slate-900/10 active:scale-95 transition-all disabled:opacity-50"
                >
                  Apply Adjustment
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
