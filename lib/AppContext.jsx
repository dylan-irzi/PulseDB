'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { translations } from './translations';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const makeKey = () => 'pk_' + Array.from({length: 32}, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLang] = useState('es');
  const [apiEnabled, setApiEnabled] = useState(false);
  const [apiKey, setApiKey] = useState(makeKey);

  useEffect(() => {
    const saved = localStorage.getItem('pulsedb_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.lang) setLang(parsed.lang);
      if (parsed.apiEnabled !== undefined) setApiEnabled(parsed.apiEnabled);
      if (parsed.apiKey) setApiKey(parsed.apiKey);
    }
  }, []);

  const persist = (updates) => {
    const current = JSON.parse(localStorage.getItem('pulsedb_settings') || '{}');
    localStorage.setItem('pulsedb_settings', JSON.stringify({ ...current, ...updates }));
  };

  const syncServer = (data) => {
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  };

  const changeLang = (l) => {
    setLang(l);
    persist({ lang: l });
  };

  const toggleApi = (v) => {
    setApiEnabled(v);
    persist({ apiEnabled: v, apiKey });
    syncServer({ apiEnabled: v, apiKey });
  };

  const generateKey = () => {
    const key = makeKey();
    setApiKey(key);
    persist({ apiKey: key, apiEnabled });
    syncServer({ apiKey: key, apiEnabled });
    return key;
  };

  const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

  return (
    <AppContext.Provider value={{ lang, changeLang, t, apiEnabled, toggleApi, apiKey, generateKey }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
