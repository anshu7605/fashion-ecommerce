import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAcsFoHrreF1zkmi1Q5nQ3a3ggVh6GCNHk",
  authDomain: "maison-c82ba.firebaseapp.com",
  projectId: "maison-c82ba",
  storageBucket: "maison-c82ba.firebasestorage.app",
  messagingSenderId: "200818564640",
  appId: "1:200818564640:web:0e73f5dd9c592855b56645",
  measurementId: "G-XRVZ98Z3PJ",
};

export const app = initializeApp(firebaseConfig);

/** Resolves in the browser when Analytics is available (e.g. not in some privacy modes). */
let analyticsPromise = null;
export function getAnalyticsIfSupported() {
  if (!analyticsPromise) {
    analyticsPromise = isSupported().then((ok) => (ok ? getAnalytics(app) : null));
  }
  return analyticsPromise;
}

getAnalyticsIfSupported().catch(() => {});
