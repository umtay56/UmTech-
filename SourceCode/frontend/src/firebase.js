import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Public web config of the Firebase project (safe to ship to the browser).
// Secret admin keys are only used by the backend.
const firebaseConfig = {
  apiKey: 'AIzaSyC3Ui9_iFHw99Wrh_S5HJpqhffCrsKAX-s',
  authDomain: 'umtech-92b92.firebaseapp.com',
  projectId: 'umtech-92b92',
  storageBucket: 'umtech-92b92.firebasestorage.app',
  messagingSenderId: '586410940772',
  appId: '1:586410940772:web:a3ed96ec164e2f3cea8271',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
