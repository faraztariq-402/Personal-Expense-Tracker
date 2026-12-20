import { Outfit } from 'next/font/google';
import { Providers } from '@/components/Providers';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap'
});

export const metadata = {
  title: 'Personal Expense Tracker | Take Control of Your Money',
  description:
    'Personal Expense Tracker - Full-Stack Web Application for Bahria University Karachi Campus. Track daily income, manage expenses, set budgets, and gain financial clarity.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" className={outfit.variable} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
