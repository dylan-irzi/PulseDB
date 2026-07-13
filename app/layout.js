import "./globals.css";
import { AppProvider } from '@/lib/AppContext';

export const metadata = {
  title: "PulseDB – Fast SQLite Editor",
  description: "A fast, clean, Airtable-style SQLite web editor.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
