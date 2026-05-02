import { Platform } from 'react-native';

/**
 * NETWORK FIX:
 * - For Android Emulator: Use 'http://10.0.2.2:3000/api'
 * - For iOS Simulator: Use 'http://localhost:3000/api'
 * - For Physical Device (Expo Go): Use your machine's local IP (e.g., 'http://192.168.1.9:3000/api')
 */
const getBaseUrl = () => {
  return "https://shekunj-app.loca.lt/api";
};

const BASE_URL = getBaseUrl();

export const fetchToday = async () => {
  try {
    const res = await fetch(`${BASE_URL}/today`, {
      headers: { "bypass-tunnel-reminder": "true" }
    });
    if (!res.ok) throw new Error('Failed to fetch today data');
    return await res.json();
  } catch (e) {
    console.error("Fetch Today Error:", e);
    throw e;
  }
};

export const fetchTimeline = async () => {
  try {
    const res = await fetch(`${BASE_URL}/timeline`, {
      headers: { "bypass-tunnel-reminder": "true" }
    });
    if (!res.ok) throw new Error('Failed to fetch timeline data');
    return await res.json();
  } catch (e) {
    console.error("Fetch Timeline Error:", e);
    throw e;
  }
};

export const fetchAlerts = async () => {
  try {
    const res = await fetch(`${BASE_URL}/alerts`, {
      headers: { "bypass-tunnel-reminder": "true" }
    });
    if (!res.ok) throw new Error('Failed to fetch alerts data');
    return await res.json();
  } catch (e) {
    console.error("Fetch Alerts Error:", e);
    throw e;
  }
};

export const fetchHospitals = async () => {
  try {
    const res = await fetch(`${BASE_URL}/hospitals`, {
      headers: { "bypass-tunnel-reminder": "true" }
    });
    if (!res.ok) throw new Error('Failed to fetch hospitals data');
    return await res.json();
  } catch (e) {
    console.error("Fetch Hospitals Error:", e);
    throw e;
  }
};

export const sendChatMessage = async (message: string) => {
  try {
    const res = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'bypass-tunnel-reminder': 'true'
      },
      body: JSON.stringify({ message })
    });
    if (!res.ok) throw new Error('Failed to send message');
    return await res.json();
  } catch (e) {
    console.error("Chat Error:", e);
    throw e;
  }
};
export const syncHealthData = async (records: any[]) => {
  try {
    const res = await fetch(`${BASE_URL}/sync`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'bypass-tunnel-reminder': 'true'
      },
      body: JSON.stringify({ records })
    });
    if (!res.ok) throw new Error('Failed to sync data');
    return await res.json();
  } catch (e) {
    console.error("Sync Data Error:", e);
    throw e;
  }
};
