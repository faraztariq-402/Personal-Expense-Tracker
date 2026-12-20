'use client';

import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { TransactionModalProvider } from '@/context/TransactionModalContext';

export function Providers({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TransactionModalProvider>
          {children}
          <Toaster
            position="top-right"
            containerStyle={{ zIndex: 99999 }}
            toastOptions={{
              duration: 4500,
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-lg)',
                fontSize: '0.875rem',
                fontWeight: 500
              },
              success: {
                style: { borderLeft: '4px solid var(--accent-income)' }
              },
              error: {
                style: { borderLeft: '4px solid var(--accent-expense)' }
              }
            }}
          />
        </TransactionModalProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
