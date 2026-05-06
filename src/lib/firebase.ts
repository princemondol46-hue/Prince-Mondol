import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDtoUqAD_iQp2a3ZC4oJQ_AZvRJBSbs_pE",
  authDomain: "talk-bd-b083e.firebaseapp.com",
  databaseURL: "https://talk-bd-b083e-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "talk-bd-b083e",
  storageBucket: "talk-bd-b083e.firebasestorage.app",
  messagingSenderId: "333960043406",
  appId: "1:333960043406:web:2e152631eba686b0c722df"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const ADMIN_EMAIL = "admin@taskearned.com";
