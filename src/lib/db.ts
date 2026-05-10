import { get, set } from 'idb-keyval';
import { StoreData } from '../types';

const STORE_KEY = 'local-sales-manager-data';

const defaultData: StoreData = {
  products: [],
  categories: [],
  sales: [],
  settings: {
    language: 'ar',
  },
};

export async function loadStoreData(): Promise<StoreData> {
  try {
    const data = await get<StoreData>(STORE_KEY);
    return data || defaultData;
  } catch (err) {
    console.error('Failed to load DB', err);
    return defaultData;
  }
}

export async function saveStoreData(data: StoreData): Promise<void> {
  try {
    await set(STORE_KEY, data);
  } catch (err) {
    console.error('Failed to save DB', err);
  }
}
