import { Timestamp } from 'firebase/firestore';

export interface UserData {
  uid: string;
  name: string;
  email: string;
  balance: number;
  coins: number;
  referralCode: string;
  referredBy: string | null;
  tasksCompleted: number;
  joinedAt: Timestamp;
  isBanned: boolean;
  xp: number;
  level: number;
  lastBonusDate: string | null;
  streakDay: number;
  lastSpinDate: string | null;
  lastScratchDate: string | null;
  totalEarned: number;
  totalWithdrawn: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  instructions: string[];
  reward: number;
  limit: number;
  completedCount: number;
  category: 'Easy' | 'Medium' | 'Hard';
  type: string;
  url?: string;
  submissionType: 'Text' | 'Screenshot URL' | 'Both';
  minWordCount?: number;
  isActive: boolean;
  deadline?: Timestamp;
  createdAt: Timestamp;
}

export interface Submission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  taskId: string;
  taskTitle: string;
  taskType: string;
  reward: number;
  textProof: string;
  screenshotUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectReason?: string;
  submittedAt: Timestamp;
  reviewedAt?: Timestamp;
}

export interface Withdrawal {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  method: 'bKash' | 'Nagad' | 'Rocket' | 'Crypto';
  accountNumber: string;
  status: 'pending' | 'paid' | 'rejected';
  adminNote?: string;
  requestedAt: Timestamp;
  paidAt?: Timestamp;
}

export interface AppSettings {
  signupBonus: number;
  referralBonus: number;
  minWithdraw: number;
  dailyBonusDays: number[];
  spinMax: number;
  scratchMax: number;
  appName: string;
  noticeText: string;
  maintenanceMode: boolean;
  bkashEnabled: boolean;
  nagadEnabled: boolean;
  rocketEnabled: boolean;
  cryptoEnabled: boolean;
}
