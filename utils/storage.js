import AsyncStorage from '@react-native-async-storage/async-storage';

export const setStorageItem = async (key, value) => {
  try {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, stringValue);
    }
    await AsyncStorage.setItem(key, stringValue);
  } catch (e) {
    console.warn(`Storage set error for ${key}:`, e);
  }
};

export const getStorageItem = async (key) => {
  try {
    let item = null;
    if (typeof window !== 'undefined' && window.localStorage) {
      item = window.localStorage.getItem(key);
    }
    if (!item) {
      item = await AsyncStorage.getItem(key);
    }
    return item;
  } catch (e) {
    console.warn(`Storage get error for ${key}:`, e);
    return null;
  }
};

export const removeStorageItem = async (key) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.warn(`Storage remove error for ${key}:`, e);
  }
};
