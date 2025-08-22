// firebase/config.js
import { initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCb7FqpIQpr8F6NvwOCKVSj0QdPuEOC9Nk",
  authDomain: "app-scheduler-police.firebaseapp.com",
  projectId: "app-scheduler-police",
  storageBucket: "app-scheduler-police.firebasestorage.app",
  messagingSenderId: "219265690734",
  appId: "1:219265690734:web:01bf3d476e9531b9400a7f"
};

const app = initializeApp(firebaseConfig);

const db = initializeFirestore(app, {
  experimentalForceLongPolling: true, // Para React Native
});

let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
} catch (error) {
  // Se já foi inicializado, use getAuth
  auth = getAuth(app);
}

export { db, auth };
export default app;