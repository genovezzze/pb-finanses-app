import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '../context/AppContext';
import { ThemeProvider } from '../context/ThemeContext';
import SessionProvider from '../components/providers/SessionProvider';
import AppShell from '../components/AppShell';

export const metadata: Metadata = {
  title: 'PB Finanses — Dokumentu Asistents',
  description: 'Automatizēta dokumentu apstrāde PB Finanses grāmatvežiem',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="lv">
      <body>
        <SessionProvider>
          <ThemeProvider>
            <AppProvider>
              <AppShell>
                {children}
              </AppShell>
            </AppProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
