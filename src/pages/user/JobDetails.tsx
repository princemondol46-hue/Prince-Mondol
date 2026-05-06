import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, Info, CheckCircle2, AlertCircle, Youtube, Instagram, Send, Globe, Type, FileText, ClipboardList, Wallet } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Task } from '../../types';
import { cn } from '../../lib/utils';

export default function JobDetails() {
  const { id } = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const fetchTask = async () => {
      const docRef = doc(db, 'tasks', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setTask({ id: docSnap.id, ...docSnap.data() } as Task);
      }
      setLoading(false);
    };
    fetchTask();
  }, [id]);

  const getTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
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

  if (loading) {
    return <div className="p-6 space-y-6"><div className="h-64 glass rounded-3xl skeleton" /></div>;
  }

  if (!task) {
    return <div className="p-12 text-center text-muted">Task not found.</div>;
  }

  const { icon: Icon, color } = getTypeIcon(task.type);

  return (
    <div className="p-6 space-y-6 pb-24">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-display font-bold text-white">Job Details</h1>
      </header>

      {/* Header Info */}
      <div className="flex flex-col items-center text-center space-y-4">
        <div className={cn("w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-black/20", color)}>
          <Icon size={40} />
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-white">{task.title}</h2>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className={cn(
              "text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded",
              task.category === 'Easy' ? 'bg-accent/10 text-accent' : task.category === 'Medium' ? 'bg-gold/10 text-gold' : 'bg-danger/10 text-danger'
            )}>
              {task.category}
            </span>
            <span className="text-gold font-bold text-sm">🪙 {task.reward} Coin</span>
          </div>
        </div>
      </div>

      {/* Detail Cards */}
      <div className="space-y-4">
        <div className="glass rounded-3xl p-5 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted flex items-center gap-2">
            <Info size={14} /> Description
          </h3>
          <p className="text-sm text-white/90 leading-relaxed font-medium">
            {task.description}
          </p>
        </div>

        <div className="glass rounded-3xl p-5 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-widest text-muted flex items-center gap-2">
            <ClipboardList size={14} /> Instructions
          </h3>
          <ul className="space-y-2">
            {task.instructions && task.instructions.length > 0 ? task.instructions.map((inst, idx) => (
              <li key={idx} className="text-sm text-white/80 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                {inst}
              </li>
            )) : (
              <li className="text-sm text-white/80">Follow the link and complete the requirement.</li>
            )}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="glass rounded-3xl p-4 space-y-1 text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted">Submission</p>
            <p className="text-sm font-bold text-primary">{task.submissionType}</p>
          </div>
          <div className="glass rounded-3xl p-4 space-y-1 text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted">Slots</p>
            <p className={cn("text-sm font-bold", task.completedCount >= task.limit ? "text-danger" : "text-accent")}>
              {task.completedCount} / {task.limit}
            </p>
          </div>
        </div>

        <div className="glass rounded-3xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted">Deadline</p>
              <p className="text-sm font-bold text-white">3 Days Left</p>
            </div>
          </div>
          <div className="text-danger">
            <AlertCircle size={18} />
          </div>
        </div>
      </div>

      {/* Button */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-6 bg-gradient-to-t from-bg-dark via-bg-dark h-32 flex items-end">
        <Link 
          to={`/tasks/${task.id}/submit`}
          className="w-full btn-gradient py-4 rounded-2xl text-white font-bold text-center active:scale-95 transition-transform"
        >
          Start Task
        </Link>
      </div>
    </div>
  );
}
