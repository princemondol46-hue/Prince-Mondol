import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Bell, Send, User, Users, Clock, Trash2 } from 'lucide-react';
import { collection, query, onSnapshot, addDoc, getDocs, where, limit, serverTimestamp, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { cn } from '../../lib/utils';

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [targetType, setTargetType] = useState<'all' | 'specific'>('all');
  const [userEmail, setUserEmail] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      if (targetType === 'all') {
        await addDoc(collection(db, 'notifications'), {
          userId: 'all',
          title,
          message,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else {
        const userQ = query(collection(db, 'users'), where('email', '==', userEmail.trim()));
        const snap = await getDocs(userQ);
        if (snap.empty) {
          alert('User not found.');
          return;
        }
        const targetUserId = snap.docs[0].id;
        await addDoc(collection(db, 'notifications'), {
          userId: targetUserId,
          title,
          message,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }
      setTitle('');
      setMessage('');
      setUserEmail('');
      alert('Notification sent successfully!');
    } catch (err) {
      alert('Failed to send.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this notification?')) {
      await deleteDoc(doc(db, 'notifications', id));
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">System Notifications</h1>
          <p className="text-slate-500 text-sm font-medium">Broadcast messages to all users or specific earners.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Send Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm flex flex-col h-full">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6 flex items-center gap-2">
              <Send className="text-primary" size={18} /> Send New Broadcast
            </h3>
            
            <form onSubmit={handleSend} className="space-y-6 flex-1">
              <div className="flex gap-4 p-1 bg-slate-50 rounded-2xl border border-slate-200">
                <button 
                  type="button" 
                  onClick={() => setTargetType('all')}
                  className={cn("flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", targetType === 'all' ? "bg-slate-900 text-white" : "text-slate-500")}
                >
                  All Users
                </button>
                <button 
                  type="button" 
                  onClick={() => setTargetType('specific')}
                  className={cn("flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", targetType === 'specific' ? "bg-slate-900 text-white" : "text-slate-500")}
                >
                  Specific User
                </button>
              </div>

              {targetType === 'specific' && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Email Address*</label>
                  <input
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 font-bold text-slate-900 outline-none focus:border-primary transition-all text-sm"
                    placeholder="user@example.com"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Notification Title*</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 font-bold text-slate-900 outline-none focus:border-primary transition-all text-sm"
                  placeholder="e.g. Important Update!"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Message Content*</label>
                <textarea
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 font-medium text-slate-900 outline-none focus:border-primary transition-all text-sm resize-none"
                  placeholder="Type your message here..."
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full bg-primary text-white py-4 rounded-2xl font-black tracking-widest uppercase text-xs shadow-xl shadow-primary/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Broadcast Message Now'}
              </button>
            </form>
          </div>
        </div>

        {/* History */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
               <h3 className="font-display font-black text-lg">Broadcast History</h3>
               <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Last 20 messages</span>
            </div>
            
            <div className="p-8 space-y-6 flex-1 overflow-y-auto max-h-[600px]">
              {notifications.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                   <Bell size={48} className="mx-auto mb-4 opacity-10" />
                   <p className="font-medium">No broadcast history yet.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="group relative flex gap-6 p-6 rounded-3xl bg-slate-50/50 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200">
                    <div className="shrink-0 w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                      {notif.userId === 'all' ? <Users size={20} /> : <User size={20} />}
                    </div>
                    <div className="flex-1 min-w-0 pr-8">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-slate-900 truncate">{notif.title}</h4>
                        <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-slate-200 text-slate-600">
                          {notif.userId === 'all' ? 'Group' : 'Direct'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed mb-3">{notif.message}</p>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <Clock size={12} />
                        {new Date(notif.createdAt?.toDate()).toLocaleString()}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(notif.id)}
                      className="absolute right-6 top-6 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
