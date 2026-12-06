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
    <div className="min-h-dvh text-[#f4f4f8] flex flex-col">
      {/* Top Glass App Bar */}
      <header className="sticky top-0 z-30 glass-nav border-b">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white to-[#a78bfa] bg-clip-text text-transparent">
              TTD Seva & Yatra
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-[#c4c4d4]">
              <span
                className={`w-2 h-2 rounded-full ${
                  isFirebaseConfigured
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                    : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]'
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
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#a78bfa] text-white text-xs font-bold shadow-lg shadow-[#6c63ff]/25"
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
              className="p-2 rounded-xl bg-white/[0.06] border border-white/10 hover:bg-white/10 active:bg-white/15"
              aria-label="Database & Settings"
            >
              <Database className="w-4 h-4 text-[#a78bfa]" />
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

      {/* Bottom Glass Navigation (Samsung S24 Plus Thumb-Friendly) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 glass-nav border-t bottom-nav-safe">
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
                className={`relative flex flex-col items-center justify-center py-2.5 gap-1 transition ${
                  active ? 'text-[#a78bfa]' : 'text-[#7a7a9a]'
                }`}
              >
                {active && (
                  <span className="absolute top-0 w-10 h-0.5 rounded-full bg-gradient-to-r from-[#6c63ff] to-[#a78bfa]" />
                )}
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span className={`text-[11px] ${active ? 'font-bold text-white' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Settings / Firebase & Sample Data Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md glass-modal rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">
                App & Firebase Status
              </h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-2 rounded-full text-[#c4c4d4] hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 text-xs space-y-1.5">
              <div className="font-bold text-[#f4f4f8]">
                Storage Mode:{' '}
                <span className={isFirebaseConfigured ? 'text-emerald-400' : 'text-amber-400'}>
                  {isFirebaseConfigured
                    ? 'Firebase Firestore (Cloud + Offline Cache)'
                    : 'Local Browser Storage'}
                </span>
              </div>
              <p className="text-[#7a7a9a]">
                To enable Cloud Sync on GitHub Pages, add your 6{' '}
                <code className="text-[#a78bfa]">VITE_FIREBASE_*</code> secrets in GitHub
                Repo Settings → Secrets → Actions and re-run the workflow.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleSeedData}
                className="w-full py-3 rounded-xl bg-[#6c63ff]/20 border border-[#6c63ff]/40 text-white font-bold text-sm flex items-center justify-center gap-2 active:bg-[#6c63ff]/30"
              >
                <Sparkles className="w-4 h-4 text-[#a78bfa]" />
                Load Sample TTD Data
              </button>
              {seedMsg && (
                <p className="text-xs text-center font-medium text-[#c4c4d4]">
                  {seedMsg}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-[11px] text-[#c4c4d4]">
              <strong className="text-white">Install on Samsung S24 Plus:</strong> Open
              in Chrome or Samsung Internet, tap{' '}
              <strong className="text-white">⋮ → "Install app"</strong> or{' '}
              <strong className="text-white">"Add to Home screen"</strong>.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
