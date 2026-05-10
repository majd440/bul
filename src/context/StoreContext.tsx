import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { StoreData, Product, Category, Sale } from '../types';
import { loadStoreData, saveStoreData } from '../lib/db';

interface StoreContextType {
  data: StoreData;
  isLoading: boolean;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Omit<Product, 'id'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (name: string) => Promise<void>;
  updateCategory: (id: string, name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addSale: (sale: Omit<Sale, 'id'>) => Promise<void>;
  deleteSale: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<StoreData['settings']>) => Promise<void>;
  importData: (importedData: StoreData) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<StoreData>({
    products: [],
    categories: [],
    sales: [],
    settings: { language: 'ar' },
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoreData().then(loadedData => {
      setData(loadedData);
      setIsLoading(false);
    });
  }, []);

  const saveAndSetData = async (newData: StoreData) => {
    setData(newData);
    await saveStoreData(newData);
  };

  const addProduct = async (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: uuidv4() };
    await saveAndSetData({ ...data, products: [...data.products, newProduct] });
  };

  const updateProduct = async (id: string, updatedProduct: Omit<Product, 'id'>) => {
    const products = data.products.map(p => (p.id === id ? { ...updatedProduct, id } : p));
    await saveAndSetData({ ...data, products });
  };

  const deleteProduct = async (id: string) => {
    const products = data.products.filter(p => p.id !== id);
    await saveAndSetData({ ...data, products });
  };

  const addCategory = async (name: string) => {
    const newCategory = { id: uuidv4(), name };
    await saveAndSetData({ ...data, categories: [...data.categories, newCategory] });
  };

  const updateCategory = async (id: string, name: string) => {
    const categories = data.categories.map(c => (c.id === id ? { ...c, name } : c));
    await saveAndSetData({ ...data, categories });
  };

  const deleteCategory = async (id: string) => {
    const categories = data.categories.filter(c => c.id !== id);
    // Also optional: remove categoryId from products that have this category
    const products = data.products.map(p => (p.categoryId === id ? { ...p, categoryId: '' } : p));
    await saveAndSetData({ ...data, categories, products });
  };

  const addSale = async (sale: Omit<Sale, 'id'>) => {
    const newSale = { ...sale, id: uuidv4() };
    // Deduct stock
    const products = [...data.products];
    newSale.items.forEach(item => {
      const productIndex = products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        products[productIndex] = {
          ...products[productIndex],
          quantity: Math.max(0, products[productIndex].quantity - item.quantity),
        };
      }
    });
    await saveAndSetData({ ...data, sales: [...data.sales, newSale], products });
  };

  const deleteSale = async (id: string) => {
    const saleToDelete = data.sales.find(s => s.id === id);
    if (!saleToDelete) return;
    
    // Restore stock
    const products = [...data.products];
    saleToDelete.items.forEach(item => {
      const productIndex = products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        products[productIndex] = {
          ...products[productIndex],
          quantity: products[productIndex].quantity + item.quantity,
        };
      }
    });

    const sales = data.sales.filter(s => s.id !== id);
    await saveAndSetData({ ...data, sales, products });
  };

  const updateSettings = async (settings: Partial<StoreData['settings']>) => {
    await saveAndSetData({ ...data, settings: { ...data.settings, ...settings } });
  };

  const importData = async (importedData: StoreData) => {
    await saveAndSetData(importedData);
  };

  return (
    <StoreContext.Provider
      value={{
        data,
        isLoading,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addSale,
        deleteSale,
        updateSettings,
        importData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};
