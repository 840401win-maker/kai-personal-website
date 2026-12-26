import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp,
    doc, setDoc, updateDoc, deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
    getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut,
    updatePassword, verifyBeforeUpdateEmail, EmailAuthProvider, reauthenticateWithCredential
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getAnalytics, isSupported, logEvent } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";

const firebaseConfig = {
    apiKey: "AIzaSyBsdlmDz1LTcQiqlIYBbWbjdUZq0OzUXe0",
    authDomain: "kainursinglife.firebaseapp.com",
    projectId: "kainursinglife",
    storageBucket: "kainursinglife.firebasestorage.app",
    messagingSenderId: "203530414702",
    appId: "1:203530414702:web:3b76c908dfffcbf204147f",
    measurementId: "G-5JH7SP3NS2"
};

const ADMIN_UID = 'mYD4xk4Ii1aQI7DZSzC1kwllp5z1';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

let analyticsInstance = null;
isSupported().then((yes) => {
    if (yes) analyticsInstance = getAnalytics(app);
}).catch(() => {});

window.trackSiteEvent = function trackSiteEvent(eventName, params = {}) {
    try {
        if (analyticsInstance && typeof logEvent === 'function') {
            logEvent(analyticsInstance, eventName, params);
        }
    } catch { /* ignore ad-blocker or offline restrictions */ }
};

window.fb = {
    db, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp,
    auth, signInWithEmailAndPassword, signOut, doc, setDoc, updateDoc, deleteDoc,
    updatePassword, verifyBeforeUpdateEmail, EmailAuthProvider, reauthenticateWithCredential,
    trackSiteEvent: window.trackSiteEvent
};

onAuthStateChanged(auth, (user) => {
    const isAdmin = !!(user && user.uid === ADMIN_UID);
    window.dispatchEvent(new CustomEvent('auth-changed', {
        detail: { isAdmin, email: isAdmin && user.email ? user.email : '' }
    }));
});

window.dispatchEvent(new Event('fb-ready'));
