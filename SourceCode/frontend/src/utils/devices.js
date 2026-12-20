import { api } from '../api/client';

let devicesPromise = null;

export function loadDevices() {
  if (!devicesPromise) {
    devicesPromise = api.get('/api/devices').catch((error) => {
      devicesPromise = null;
      throw error;
    });
  }
  return devicesPromise;
}

const SERIES_ORDER = ['S Series', 'Z Series', 'Note Series', 'A Series', 'M Series', 'J Series',
  'C Series', 'E Series', 'Other', 'Tab Series'];

export function compareSeries(a, b) {
  const ia = SERIES_ORDER.indexOf(a);
  const ib = SERIES_ORDER.indexOf(b);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
}

export function compareModels(a, b) {
  return a.modelName.localeCompare(b.modelName, 'en', { numeric: true });
}

export const deviceKind = (device) => (device.series === 'Tab Series' ? 'Tablet' : 'Phone');

export const shortSeries = (series) => series.replace(/ Series$/, '');

const MY_DEVICE_KEY = 'umtech-my-device';
const listeners = new Set();

export function getMyDevice() {
  try {
    return JSON.parse(localStorage.getItem(MY_DEVICE_KEY));
  } catch {
    return null;
  }
}

export function setMyDevice(device) {
  const value = device ? { id: device.id, modelName: device.modelName } : null;
  if (value) localStorage.setItem(MY_DEVICE_KEY, JSON.stringify(value));
  else localStorage.removeItem(MY_DEVICE_KEY);
  listeners.forEach((listener) => listener(value));
}

export function onMyDeviceChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
