import { api } from '../api/client';

/**
 * The device list (about 200 models) is the same for every page, so it is loaded once
 * and shared by the menu, the model search and the product pages.
 */
let devicesPromise = null;

export function loadDevices() {
  if (!devicesPromise) {
    devicesPromise = api.get('/api/devices').catch((error) => {
      devicesPromise = null; // try again next time
      throw error;
    });
  }
  return devicesPromise;
}

/** Order in menus: flagship series first. */
const SERIES_ORDER = ['S Series', 'Z Series', 'Note Series', 'A Series', 'M Series', 'J Series',
  'C Series', 'E Series', 'Other', 'Tab Series'];

export function compareSeries(a, b) {
  const ia = SERIES_ORDER.indexOf(a);
  const ib = SERIES_ORDER.indexOf(b);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
}

/** "Galaxy A5 (2017)" < "Galaxy A10": compares the numbers inside names as numbers. */
export function compareModels(a, b) {
  return a.modelName.localeCompare(b.modelName, 'en', { numeric: true });
}

export const deviceKind = (device) => (device.series === 'Tab Series' ? 'Tablet' : 'Phone');

/** Series name without " Series", for compact menus: "A Series" -> "A". */
export const shortSeries = (series) => series.replace(/ Series$/, '');

// ---------------------------------------------------------------- "my device"
// The last model the customer picked is remembered, so a case listing can open
// with that model already selected.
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
