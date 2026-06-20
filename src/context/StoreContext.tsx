import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_STORES, Store } from '../data/mock';

interface StoreContextType {
  activeStoreId: string | null;
  activeStore: Store | null;
  setActiveStore: (id: string | null) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeStoreId, setActiveStoreId] = useState<string | null>(() => {
    return localStorage.getItem('vcomm-ecommerce_activeStoreId') || MOCK_STORES[0]?.id || null;
  });

  const activeStore = MOCK_STORES.find(s => s.id === activeStoreId) || null;

  const setActiveStore = (id: string | null) => {
    setActiveStoreId(id);
    if (id) {
      localStorage.setItem('vcomm-ecommerce_activeStoreId', id);
    } else {
      localStorage.removeItem('vcomm-ecommerce_activeStoreId');
    }
  };

  return (
    <StoreContext.Provider value={{ activeStoreId, activeStore, setActiveStore }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
