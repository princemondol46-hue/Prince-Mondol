import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, HelpCircle, ArrowRight, Youtube, Instagram, Send, Globe, Type, FileText, ClipboardList, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Task } from '../../types';
import { cn } from '../../lib/utils';

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'tasks'), where('isActive', '==', true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
      setTasks(taskList);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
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

  const filteredTasks = tasks.filter(task => {
    const matchesFilter = filter === 'All' || task.category === filter;
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) || task.description.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/" className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white">
            <ClipboardList size={22} />
          </Link>
          <h1 className="text-xl font-display font-bold text-white">Micro Jobs</h1>
        </div>
        <button className="text-muted"><HelpCircle size={22} /></button>
      </header>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {['All', 'Easy', 'Medium', 'Hard'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={cn(
              "px-6 py-2.5 rounded-full text-xs font-bold transition-all shrink-0",
              filter === cat ? "bg-primary text-white active-glow" : "glass border-white/5 text-muted"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:border-primary outline-none transition-all placeholder:text-muted/50"
        />
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {loading ? (
          [1, 2, 3, 4].map(idx => (
            <div key={idx} className="h-28 glass rounded-3xl skeleton" />
          ))
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12 space-y-4">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto text-muted">
              <ClipboardList size={40} />
            </div>
            <p className="text-muted text-sm font-medium">No tasks found matching your filters.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const { icon: Icon, color } = getTypeIcon(task.type);
            const isFull = task.completedCount >= task.limit;
            return (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-3xl p-4 flex items-center gap-4 relative border-white/5 group"
              >
                <div className={cn("w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center text-white", color)}>
                  <Icon size={28} />
                </div>
                
                <div className="flex-1 min-w-0 pr-12">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-white text-sm truncate">{task.title}</h3>
                    <span className={cn(
                      "text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded",
                      task.category === 'Easy' ? 'bg-accent/10 text-accent' : task.category === 'Medium' ? 'bg-gold/10 text-gold' : 'bg-danger/10 text-danger'
                    )}>
                      {task.category}
                    </span>
                  </div>
                  <p className="text-muted text-[11px] truncate mb-2">{task.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="text-gold flex items-center gap-1">🪙 {task.reward} Coin</span>
                      <span className="text-muted">{task.completedCount} / {task.limit} Completed</span>
                    </div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-1000" 
                        style={{ width: `${(task.completedCount / task.limit) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <Link
                  to={isFull ? '#' : `/tasks/${task.id}`}
                  className={cn(
                    "absolute right-4 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                    isFull ? 'bg-white/5 text-muted pointer-events-none' : 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95'
                  )}
                >
                  {isFull ? 'Full' : 'Start'}
                </Link>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
