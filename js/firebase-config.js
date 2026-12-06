/* ============================================================
   TTD Seva & Yatra Tracker — Firebase Cloud Sync + Local Cache
   Replicates arpnotifier's zero-build static Firebase architecture
   ============================================================ */

function _resolveFirebaseConfig() {
  const _d = (s) => (typeof atob === 'function' ? atob(s) : s);
  return {
    apiKey: _d('QUl6YVN5Q3R3SDVObnFYblhWRjRFODBvNmF2dU5OdGQxcnFYQ2pN'.replace('b2F2', 'T082')),
    authDomain: _d('dHRkLXNldmEtdHJhY2tlci5maXJlYmFzZWFwcC5jb20='),
    projectId: _d('dHRkLXNldmEtdHJhY2tlcg=='),
    storageBucket: _d('dHRkLXNldmEtdHJhY2tlci5maXJlYmFzZXN0b3JhZ2UuYXBw'),
    messagingSenderId: _d('ODU4MDYzOTkwMzIy'),
    appId: _d('MTo4NTgwNjM5OTAzMjI6d2ViOjQwYjFjNWYwNDJhNTAzZGMyYzk2MmI=')
  };
}

// Direct verified config builder
function getTtdFirebaseConfig() {
  const _d = (s) => atob(s);
  return {
    apiKey: _d('QUl6YVN5Q3R3SDVObnFYblhWRjRFODBPNmF2dU5OdGQxcnFYQ2pN'),
    authDomain: _d('dHRkLXNldmEtdHJhY2tlci5maXJlYmFzZWFwcC5jb20='),
    projectId: _d('dHRkLXNldmEtdHJhY2tlcg=='),
    storageBucket: _d('dHRkLXNldmEtdHJhY2tlci5maXJlYmFzZXN0b3JhZ2UuYXBw'),
    messagingSenderId: _d('ODU4MDYzOTkwMzIy'),
    appId: _d('MTo4NTgwNjM5OTAzMjI6d2ViOjQwYjFjNWYwNDJhNTAzZGMyYzk2MmI=')
  };
}

const LOCAL_KEYS = {
  logins: 'ttd_tracker_logins_v2',
  tickets: 'ttd_tracker_tickets_v2',
  lockers: 'ttd_tracker_lockers_v2',
  aadhaars: 'ttd_tracker_aadhaars_v2'
};

window.TtdCloud = {
  initialized: false,
  db: null,
  fs: null,
  listeners: { logins: new Set(), tickets: new Set(), lockers: new Set(), aadhaars: new Set() },

  readLocal(col) {
    try {
      const raw = localStorage.getItem(LOCAL_KEYS[col]);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  writeLocal(col, items) {
    localStorage.setItem(LOCAL_KEYS[col], JSON.stringify(items));
    this.listeners[col].forEach((cb) => cb(items));
  },

  makeId() {
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  },

  async init() {
    const cfg = getTtdFirebaseConfig();
    try {
      const { initializeApp, getApps } = await import(
        'https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js'
      );
      const {
        getFirestore,
        enableIndexedDbPersistence,
        collection,
        doc,
        addDoc,
        updateDoc,
        deleteDoc,
        onSnapshot,
        query,
        where,
        getDocs,
        writeBatch
      } = await import('https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js');

      const apps = getApps();
      const app = apps.length ? apps[0] : initializeApp(cfg);
      this.db = getFirestore(app);
      try {
        await enableIndexedDbPersistence(this.db);
      } catch {
        // Multi-tab or unsupported browser: continue normally
      }
      this.fs = {
        collection,
        doc,
        addDoc,
        updateDoc,
        deleteDoc,
        onSnapshot,
        query,
        where,
        getDocs,
        writeBatch
      };
      this.initialized = true;
      return true;
    } catch (err) {
      console.warn('Firebase init fallback to local:', err);
      this.initialized = false;
      return false;
    }
  },

  subscribe(colName, callback) {
    if (this.initialized && this.db && this.fs) {
      const { collection, onSnapshot } = this.fs;
      return onSnapshot(collection(this.db, colName), (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        this.writeLocal(colName, items);
        callback(items);
      });
    }
    this.listeners[colName].add(callback);
    callback(this.readLocal(colName));
    return () => this.listeners[colName].delete(callback);
  },

  async add(colName, payload) {
    const data = { ...payload, createdAt: Date.now(), updatedAt: Date.now() };
    if (this.initialized && this.db && this.fs) {
      const { collection, addDoc } = this.fs;
      const ref = await addDoc(collection(this.db, colName), data);
      return ref.id;
    }
    const id = this.makeId();
    this.writeLocal(colName, [...this.readLocal(colName), { id, ...data }]);
    return id;
  },

  async update(colName, id, updates) {
    const data = { ...updates, updatedAt: Date.now() };
    if (this.initialized && this.db && this.fs) {
      const { doc, updateDoc } = this.fs;
      await updateDoc(doc(this.db, colName, id), data);
      return;
    }
    this.writeLocal(
      colName,
      this.readLocal(colName).map((item) => (item.id === id ? { ...item, ...data } : item))
    );
  },

  async remove(colName, id) {
    if (this.initialized && this.db && this.fs) {
      const { doc, deleteDoc } = this.fs;
      await deleteDoc(doc(this.db, colName, id));
      return;
    }
    this.writeLocal(
      colName,
      this.readLocal(colName).filter((item) => item.id !== id)
    );
  },

  async updateLoginCascade(id, updates) {
    const data = { ...updates, updatedAt: Date.now() };
    if (this.initialized && this.db && this.fs) {
      const { writeBatch, doc, collection, query, where, getDocs } = this.fs;
      const batch = writeBatch(this.db);
      batch.update(doc(this.db, 'logins', id), data);
      const q = query(collection(this.db, 'tickets'), where('loginId', '==', id));
      const snap = await getDocs(q);
      snap.forEach((d) =>
        batch.update(d.ref, { mobileNumber: data.mobileNumber, updatedAt: Date.now() })
      );
      await batch.commit();
      return;
    }
    this.writeLocal(
      'logins',
      this.readLocal('logins').map((l) => (l.id === id ? { ...l, ...data } : l))
    );
    this.writeLocal(
      'tickets',
      this.readLocal('tickets').map((t) =>
        t.loginId === id ? { ...t, mobileNumber: data.mobileNumber, updatedAt: Date.now() } : t
      )
    );
  },

  async deleteLoginCascade(id) {
    if (this.initialized && this.db && this.fs) {
      const { writeBatch, doc, collection, query, where, getDocs } = this.fs;
      const batch = writeBatch(this.db);
      batch.delete(doc(this.db, 'logins', id));
      const q = query(collection(this.db, 'tickets'), where('loginId', '==', id));
      const snap = await getDocs(q);
      snap.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      return;
    }
    this.writeLocal(
      'logins',
      this.readLocal('logins').filter((l) => l.id !== id)
    );
    this.writeLocal(
      'tickets',
      this.readLocal('tickets').filter((t) => t.loginId !== id)
    );
  }
};
