import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Send, Image as ImageIcon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { doc, getDoc, collection, addDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Task, UserData } from '../../types';
import { useAuth } from '../../lib/AuthContext';
import { cn } from '../../lib/utils';
import confetti from 'canvas-confetti';

export default function SubmitTask() {
  const { id } = useParams();
  const { userData } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [textProof, setTextProof] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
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

  const wordCount = textProof.trim() ? textProof.trim().split(/\s+/).length : 0;
  const isWordCountValid = wordCount >= (task?.minWordCount || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !userData) return;

    if (!isWordCountValid) {
      alert(`Minimum ${task.minWordCount} words required.`);
      return;
    }

    if (task.submissionType !== 'Text' && !screenshotUrl.match(/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)/i)) {
      alert('Please provide a valid image URL.');
      return;
    }

    setSubmitting(true);
    try {
      // Add submission
      await addDoc(collection(db, 'submissions'), {
        userId: auth.currentUser?.uid,
        userName: userData.name,
        userEmail: userData.email,
        taskId: task.id,
        taskTitle: task.title,
        taskType: task.type,
        reward: task.reward,
        textProof,
        screenshotUrl: task.submissionType !== 'Text' ? screenshotUrl : null,
        status: 'pending',
        submittedAt: serverTimestamp()
      });

      // Update task completed count
      await updateDoc(doc(db, 'tasks', task.id), {
        completedCount: increment(1)
      });

      // Telegram notification (Optional: in a real app, use a cloud function for security)
      // For this demo, I'll attempt the fetch if settings provide token
      const settingsSnap = await getDoc(doc(db, 'settings', 'config'));
      if (settingsSnap.exists()) {
        const config = settingsSnap.data();
        if (config.telegramToken && config.telegramChannelId) {
          try {
            fetch(`https://api.telegram.org/bot${config.telegramToken}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: config.telegramChannelId,
                parse_mode: 'Markdown',
                text: `━━━━━━━━━━━━━━━━━━━━━\n📥 *NEW TASK SUBMISSION*\n━━━━━━━━━━━━━━━━━━━━━\n👤 *User:* ${userData.name}\n📧 *Email:* ${userData.email}\n📋 *Task:* ${task.title}\n🎯 *Type:* ${task.type}\n💰 *Reward:* ${task.reward} Coins\n━━━━━━━━━━━━━━━━━━━━━\n📝 *Proof Text:* \n${textProof.substring(0, 500)}${textProof.length > 500 ? '...' : ''}\n━━━━━━━━━━━━━━━━━━━━━\n🖼 *Screenshot:* ${screenshotUrl || "Not provided"}\n⏰ *Submitted:* ${new Date().toLocaleString()}\n━━━━━━━━━━━━━━━━━━━━━`
              })
            });
          } catch (te) { console.error('Telegram failed', te); }
        }
      }

      setSuccess(true);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      setTimeout(() => navigate('/history'), 2000);
    } catch (err) {
      console.error(err);
      alert('Submission failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-6 skeleton h-64 rounded-3xl" />;
  if (!task) return <div className="p-12 text-center text-muted">Task not found.</div>;

  return (
    <div className="p-6 space-y-6 pb-32">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-display font-bold text-white">Submit Task</h1>
      </header>

      {/* Task Mini Card */}
      <div className="glass rounded-3xl p-4 flex items-center justify-between border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
            <ClipboardList size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">{task.title}</h3>
            <span className="text-[10px] text-accent font-bold uppercase tracking-widest">{task.category}</span>
          </div>
        </div>
        <div className="text-gold font-bold">🪙 {task.reward}</div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <div className="flex justify-between items-end px-1">
            <label className="text-xs font-bold text-white uppercase tracking-widest">Your Work</label>
            <span className={cn("text-[10px] font-bold", isWordCountValid ? "text-accent" : "text-danger")}>
              ({wordCount} / {task.minWordCount || 0} words)
            </span>
          </div>
          <textarea
            required
            value={textProof}
            onChange={(e) => setTextProof(e.target.value)}
            placeholder="Type your work here..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white text-sm outline-none focus:border-primary transition-all min-h-[200px] resize-none leading-relaxed"
          />
        </div>

        {task.submissionType !== 'Text' && (
          <div className="space-y-3">
            <label className="text-xs font-bold text-white uppercase tracking-widest px-1">Screenshot URL</label>
            <div className="relative">
              <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input
                type="url"
                required
                value={screenshotUrl}
                onChange={(e) => setScreenshotUrl(e.target.value)}
                placeholder="Paste your image URL here..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white text-sm outline-none focus:border-primary transition-all"
              />
            </div>
          </div>
        )}

        <div className="glass bg-danger/5 border-danger/10 rounded-2xl p-4 flex gap-4">
          <div className="text-danger shrink-0 mt-0.5">
            <AlertTriangle size={18} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-white">Note</h4>
            <p className="text-[11px] text-muted leading-relaxed">
              Please write meaningful content. Copy-pasting from other websites is strictly prohibited and will lead to account ban.
            </p>
          </div>
        </div>

        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-6 bg-gradient-to-t from-bg-dark via-bg-dark h-32 flex items-end">
          <button
            type="submit"
            disabled={submitting || success}
            className={cn(
              "w-full py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50",
              success ? "bg-accent" : "btn-gradient"
            )}
          >
            {success ? (
              <>
                <CheckCircle2 size={20} /> SUBMITTED SUCCESSFULLY
              </>
            ) : submitting ? (
              'SUBMITTING...'
            ) : (
              <>
                SUBMIT TASK <Send size={18} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Success Modal */}
      {success && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-dark/80 backdrop-blur-md p-6"
        >
          <motion.div
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="glass rounded-[40px] p-10 text-center space-y-6 max-w-sm w-full border-primary/20"
          >
            <div className="w-24 h-24 bg-accent/20 rounded-full flex items-center justify-center mx-auto text-accent">
              <CheckCircle2 size={56} />
            </div>
            <div>
              <h2 className="text-2xl font-display font-bold text-white mb-2">Awesome Job! 🎉</h2>
              <p className="text-muted text-sm px-4">Your submission has been received and is waiting for admin approval.</p>
            </div>
            <div className="py-2 text-primary font-bold text-sm">Redirecting...</div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

const ClipboardList = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>
);
