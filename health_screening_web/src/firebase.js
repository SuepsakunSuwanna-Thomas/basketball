import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, set, onValue, update } from 'firebase/database';

// Default / Cached Firebase Config from localStorage or empty
const STORAGE_KEY = 'health_screening_firebase_config';

export const getSavedFirebaseConfig = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Error reading saved config', e);
  }
  return {
    apiKey: '',
    authDomain: '',
    databaseURL: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  };
};

export const saveFirebaseConfig = (config) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
};

let db = null;
let app = null;

export const initFirebase = (config) => {
  try {
    if (!config || !config.databaseURL) {
      return null;
    }
    if (!getApps().length) {
      app = initializeApp(config);
    } else {
      app = getApps()[0];
    }
    db = getDatabase(app);
    return db;
  } catch (err) {
    console.error('Firebase initialization error:', err);
    return null;
  }
};

export const getDb = () => db;

// Firebase listener helper
export const subscribeToHealthStation = (onDataChange) => {
  if (!db) return () => {};
  const stationRef = ref(db, 'health_station');
  return onValue(stationRef, (snapshot) => {
    if (snapshot.exists()) {
      onDataChange(snapshot.val());
    }
  });
};

// Two-way command dispatch
export const sendStationCommand = async (action, step = null) => {
  if (!db) return false;
  const sessionRef = ref(db, 'health_station/session');
  const updates = {
    trigger_action: action,
    updated_by: 'web',
    timestamp: Date.now(),
  };
  if (step !== null) {
    updates.step = step;
  }
  try {
    await update(sessionRef, updates);
    return true;
  } catch (e) {
    console.error('Failed to send command to Firebase', e);
    return false;
  }
};

export const pushSensorData = async (dataPayload) => {
  if (!db) return false;
  const dataRef = ref(db, 'health_station/data');
  try {
    await update(dataRef, dataPayload);
    return true;
  } catch (e) {
    console.error('Failed to push data to Firebase', e);
    return false;
  }
};
