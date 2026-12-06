import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Lock,
  ShieldCheck,
  Database,
  Download,
  Sparkles,
  X
} from 'lucide-react';
import LoginsTab from './components/LoginsTab';
import PacLockerTab from './components/PacLockerTab';
import AadhaarTab from './components/AadhaarTab';
import { subscribeCollection, seedSampleData } from './services/dataService';
import { isFirebaseConfigured } from './lib/firebase';

export default function App() {
  const [activeTab, setActiveTab] = useState('logins'); // 'logins' | 'lockers' | 'aadhaar'
  const [logins, setLogins] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [lockers, setLockers] = useState([]);
  const [aadhaars, setAadhaars] = useState([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [seedMsg, setSeedMsg] = useState('');

  useEffect(() => {
    const unsub1 = subscribeCollection('logins', setLogins);
    const unsub2 = subscribeCollection('tickets', setTickets);
    const unsub3 = subscribeCollection('lockers', setLockers);
    const unsub4 = subscribeCollection('aadhaars', setAadhaars);
    return () => {
      unsub1();
      unsub2();
      unsub3();
      unsub4();
    };
  }, []);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  async function handleInstallApp() {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  async function handleSeedData() {
    setSeedMsg('');
    try {
      await seedSampleData(logins);
      setSeedMsg('Sample TTD tickets, PAC locker, and Aadhaar entries loaded!');
    } catch (err) {
      setSeedMsg(err.message);
    }
  }

  return (
    <div className="min-h-dvh bg-temple-ivory text-stone-900 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-temple-maroon text-white shadow-md">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-extrabold tracking-tight leading-tight">
              TTD Seva & Yatra
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-temple-goldLight/90">
              <span
                className={`w-2 h-2 rounded-full ${
                  isFirebaseConfigured ? 'bg-emerald-400' : 'bg-amber-300'
                }`}
              />
              {isFirebaseConfigured ? 'Firebase Cloud Sync' : 'Local Mode (Offline)'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-temple-gold text-stone-950 text-xs font-extrabold shadow-xs"
              >
                <Download className="w-3.5 h-3.5" /> Install
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSeedMsg('');
                setSettingsOpen(true);
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25"
              aria-label="Database & Settings"
            >
              <Database className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-safe">
        {activeTab === 'logins' && (
          <LoginsTab logins={logins} tickets={tickets} />
        )}
        {activeTab === 'lockers' && (
          <PacLockerTab lockers={lockers} logins={logins} />
        )}
        {activeTab === 'aadhaar' && <AadhaarTab aadhaars={aadhaars} />}
      </main>

      {/* Bottom Navigation (Samsung S24 Plus Thumb-Friendly) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 bottom-nav-safe">
        <div className="max-w-lg mx-auto grid grid-cols-3">
          {[
            { id: 'logins', label: 'Logins & Tickets', icon: Smartphone },
            { id: 'lockers', label: 'PAC Lockers', icon: Lock },
            { id: 'aadhaar', label: 'Aadhaar', icon: ShieldCheck }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center py-2.5 gap-1 transition ${
                  active ? 'text-temple-maroon' : 'text-stone-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span className={`text-[11px] ${active ? 'font-extrabold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Settings / Firebase & Sample Data Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h2 className="text-lg font-bold text-temple-maroon">
                App & Firebase Status
              </h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-2 rounded-full text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5 text-xs space-y-1.5">
              <div className="font-bold text-stone-800">
                Storage Mode:{' '}
                <span className={isFirebaseConfigured ? 'text-emerald-700' : 'text-amber-700'}>
                  {isFirebaseConfigured
                    ? 'Firebase Firestore (Cloud + Offline Cache)'
                    : 'Local Browser Storage (Add .env to enable Firebase)'}
                </span>
              </div>
              <p className="text-stone-500">
                To connect your Firebase project, copy <code>.env.example</code> to{' '}
                <code>.env</code>, paste your 6 Firebase keys, and rebuild/restart.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleSeedData}
                className="w-full py-3 rounded-xl bg-temple-goldLight border border-temple-gold/50 text-temple-maroonDark font-bold text-sm flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Load Sample TTD Data
              </button>
              {seedMsg && (
                <p className="text-xs text-center font-medium text-stone-700">
                  {seedMsg}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-stone-50 p-3 text-[11px] text-stone-600">
              <strong>Install on Samsung S24 Plus:</strong> Open this app in Chrome or
              Samsung Internet, tap the <strong>⋮ menu → "Install app"</strong> or{' '}
              <strong>"Add to Home screen"</strong>.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
