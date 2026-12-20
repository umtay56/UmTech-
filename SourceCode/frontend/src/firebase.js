import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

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
