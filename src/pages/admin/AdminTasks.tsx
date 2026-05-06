import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Filter, Edit2, Trash2, X, ChevronRight, CheckCircle2, Globe, Youtube, Instagram, Send, Type, FileText, ClipboardList, Wallet, Clock } from 'lucide-react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Task } from '../../types';
import { cn } from '../../lib/utils';

export default function AdminTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  // Form State
  const [form, setForm] = useState<Partial<Task>>({
    title: '',
    category: 'Easy',
    type: 'YouTube Comment',
    reward: 10,
    limit: 100,
    submissionType: 'Screenshot URL',
    description: '',
    instructions: [],
    isActive: true,
  });

  useEffect(() => {
    const q = query(collection(db, 'tasks'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const taskData = {
        ...form,
        updatedAt: serverTimestamp(),
      };

      if (editingTask) {
        await updateDoc(doc(db, 'tasks', editingTask.id), taskData);
      } else {
        await addDoc(collection(db, 'tasks'), {
          ...taskData,
          completedCount: 0,
          createdAt: serverTimestamp(),
        });
      }
      setDrawerOpen(false);
      setEditingTask(null);
      setForm({
        title: '',
        category: 'Easy',
        type: 'YouTube Comment',
        reward: 10,
        limit: 100,
        submissionType: 'Screenshot URL',
        description: '',
        instructions: [],
        isActive: true,
      });
      alert('Task saved successfully!');
    } catch (err) {
      alert('Failed to save task.');
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setForm(task);
    setDrawerOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this task?')) {
      await deleteDoc(doc(db, 'tasks', id));
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'youtube comment': return { icon: Youtube, color: 'bg-red-500' };
      case 'instagram like': return { icon: Instagram, color: 'bg-pink-500' };
      case 'telegram join': return { icon: Send, color: 'bg-blue-400' };
      case 'website visit': return { icon: Globe, color: 'bg-teal-500' };
      case 'typing task': return { icon: Type, color: 'bg-primary' };
      case 'data entry': return { icon: FileText, color: 'bg-orange-500' };
      case 'survey': return { icon: ClipboardList, color: 'bg-green-500' };
      default: return { icon: Wallet, color: 'bg-slate-400' };
    }
  };

  const filteredTasks = tasks.filter(t => {
    const matchesFilter = filter === 'All' || t.category === filter;
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">Task Management</h1>
          <p className="text-slate-500 text-sm font-medium">Create and manage micro-jobs for users.</p>
        </div>
        <button 
          onClick={() => { setEditingTask(null); setDrawerOpen(true); }}
          className="px-6 py-3.5 bg-primary text-white rounded-2xl text-sm font-black uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-primary/20 active:scale-95 transition-all"
        >
          <Plus size={20} /> Add New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search tasks by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-slate-900 outline-none focus:border-primary transition-all font-medium"
          />
        </div>
        <div className="flex gap-2 p-1 bg-white border border-slate-200 rounded-2xl">
          {['All', 'Easy', 'Medium', 'Hard'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                filter === cat ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 flex flex-col justify-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Active Tasks</p>
          <p className="text-2xl font-display font-black text-slate-900">{tasks.filter(t => t.isActive).length}</p>
        </div>
        <div className="bg-white p-6 rounded-[32px] border border-slate-200 flex flex-col justify-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Reward Flow</p>
          <p className="text-2xl font-display font-black text-gold">🪙 {tasks.reduce((acc, t) => acc + t.reward, 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">#</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Task Details</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Category</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Reward</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Progress</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Status</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center text-slate-400 font-medium">No tasks found. Click "Add New Task" to begin.</td>
                </tr>
              ) : filteredTasks.map((task, idx) => {
                const { icon: Icon, color } = getTypeIcon(task.type);
                return (
                  <tr key={task.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-6 text-xs font-bold text-slate-400">{idx + 1}</td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white", color)}>
                          <Icon size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{task.title}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{task.type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                        task.category === 'Easy' ? 'bg-emerald-50 text-emerald-600' : task.category === 'Medium' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                      )}>
                        {task.category}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-sm font-black text-gold">🪙 {task.reward}</span>
                    </td>
                    <td className="px-6 py-6 min-w-[140px]">
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] font-bold text-slate-400">
                          <span>{task.completedCount} / {task.limit}</span>
                          <span>{Math.round((task.completedCount / task.limit) * 100)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${(task.completedCount / task.limit) * 100}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={task.isActive} 
                          onChange={(e) => updateDoc(doc(db, 'tasks', task.id), { isActive: e.target.checked })}
                          className="sr-only peer" 
                        />
                        <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                      </label>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => handleEdit(task)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-primary transition-all">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(task.id)} className="p-2 hover:bg-red-50 rounded-xl text-slate-400 hover:text-red-500 transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Creation Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]" />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col"
            >
              <div className="h-20 flex items-center justify-between px-8 border-b border-slate-100 shrink-0">
                <h2 className="text-xl font-display font-black text-slate-900">{editingTask ? 'Edit Task' : 'Add New Task'}</h2>
                <button onClick={() => setDrawerOpen(false)} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:bg-slate-50 rounded-xl transition-all">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-thin">
                <form id="task-form" onSubmit={handleSave} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Task Title*</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({...form, title: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 outline-none focus:border-primary transition-all font-medium"
                      placeholder="e.g. Subscribe to our YouTube"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Category*</label>
                      <select
                        required
                        value={form.category}
                        onChange={(e) => setForm({...form, category: e.target.value as any})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 outline-none focus:border-primary transition-all font-bold appearance-none"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Submission*</label>
                      <select
                        required
                        value={form.submissionType}
                        onChange={(e) => setForm({...form, submissionType: e.target.value as any})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 outline-none focus:border-primary transition-all font-bold appearance-none"
                      >
                        <option value="Text">Text Only</option>
                        <option value="Screenshot URL">Screenshot URL</option>
                        <option value="Both">Both</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Task Type*</label>
                    <select
                      required
                      value={form.type}
                      onChange={(e) => setForm({...form, type: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 outline-none focus:border-primary transition-all font-bold appearance-none"
                    >
                      {['YouTube Comment', 'Instagram Like', 'Telegram Join', 'Website Visit', 'Typing Task', 'Data Entry', 'Survey', 'Purchase & Recharge'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Reward (Coins)*</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={form.reward}
                        onChange={(e) => setForm({...form, reward: parseInt(e.target.value)})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Limit (Users)*</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={form.limit}
                        onChange={(e) => setForm({...form, limit: parseInt(e.target.value)})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 font-mono font-bold"
                      />
                    </div>
                  </div>

                  {(form.type === 'Typing Task' || form.type === 'Data Entry') && (
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Min Word Count*</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={form.minWordCount || 0}
                        onChange={(e) => setForm({...form, minWordCount: parseInt(e.target.value)})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 font-mono font-bold"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Task URL (Optional)</label>
                    <input
                      type="url"
                      value={form.url || ''}
                      onChange={(e) => setForm({...form, url: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 font-medium"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Description*</label>
                    <textarea
                      required
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({...form, description: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 outline-none focus:border-primary transition-all font-medium resize-none"
                      placeholder="Briefly describe the task..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Instructions (One per line)*</label>
                    <textarea
                      required
                      rows={4}
                      value={form.instructions?.join('\n')}
                      onChange={(e) => setForm({...form, instructions: e.target.value.split('\n').filter(l => l.trim() !== '')})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-slate-900 outline-none focus:border-primary transition-all font-medium resize-none"
                      placeholder="1. Instruction one&#10;2. Instruction two..."
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-sm font-bold text-slate-700">Set as Active</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={form.isActive} 
                        onChange={(e) => setForm({...form, isActive: e.target.checked})}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </form>
              </div>

              <div className="p-8 border-t border-slate-100 flex gap-4 shrink-0 bg-slate-50/50">
                <button 
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 py-4 rounded-2xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  form="task-form"
                  type="submit"
                  className="flex-2 py-4 px-8 rounded-2xl bg-primary text-white font-black tracking-widest uppercase text-sm shadow-xl shadow-primary/20 hover:translate-y-[-2px] active:scale-95 transition-all"
                >
                  {editingTask ? 'Update Task' : 'Create Task Now'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
