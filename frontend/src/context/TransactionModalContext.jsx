'use client';

import { createContext, useContext, useState, useCallback } from 'react';

const TransactionModalContext = createContext(undefined);

export function TransactionModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [dataVersion, setDataVersion] = useState(0);

  const openModal = useCallback((txn = null) => {
    setEditingTransaction(txn);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setEditingTransaction(null);
  }, []);

  const notifyDataChanged = useCallback(() => {
    setDataVersion((v) => v + 1);
  }, []);

  return (
    <TransactionModalContext.Provider
      value={{
        isOpen,
        editingTransaction,
        dataVersion,
        openModal,
        closeModal,
        notifyDataChanged
      }}
    >
      {children}
    </TransactionModalContext.Provider>
  );
}

export function useTransactionModal() {
  const ctx = useContext(TransactionModalContext);
  if (!ctx) {
    throw new Error('useTransactionModal must be used within TransactionModalProvider');
  }
  return ctx;
}
