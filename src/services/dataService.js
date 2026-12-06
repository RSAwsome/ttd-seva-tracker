import {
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
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

const LOCAL_KEYS = {
  logins: 'ttd_tracker_logins_v1',
  tickets: 'ttd_tracker_tickets_v1',
  lockers: 'ttd_tracker_lockers_v1',
  aadhaars: 'ttd_tracker_aadhaars_v1'
};

const listeners = {
  logins: new Set(),
  tickets: new Set(),
  lockers: new Set(),
  aadhaars: new Set()
};

function readLocal(key) {
  try {
    const raw = localStorage.getItem(LOCAL_KEYS[key]);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocal(key, items) {
  localStorage.setItem(LOCAL_KEYS[key], JSON.stringify(items));
  listeners[key].forEach((cb) => cb(items));
}

function makeId() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function subscribeCollection(colName, callback) {
  if (isFirebaseConfigured && db) {
    const colRef = collection(db, colName);
    return onSnapshot(colRef, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(items);
    });
  }

  listeners[colName].add(callback);
  callback(readLocal(colName));
  return () => {
    listeners[colName].delete(callback);
  };
}

// --- LOGINS (Primary Key: mobileNumber) ---

export async function createLogin(data, existingLogins = []) {
  const mobile = (data.mobileNumber || '').trim();
  if (!mobile) throw new Error('Mobile number / Login ID is required.');
  const duplicate = existingLogins.find(
    (l) => l.mobileNumber.toLowerCase() === mobile.toLowerCase()
  );
  if (duplicate) {
    throw new Error(`Login "${mobile}" already exists.`);
  }

  const payload = {
    mobileNumber: mobile,
    userName: (data.userName || '').trim(),
    notes: (data.notes || '').trim(),
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'logins'), payload);
    return ref.id;
  }
  const items = readLocal('logins');
  const id = makeId();
  writeLocal('logins', [...items, { id, ...payload }]);
  return id;
}

export async function updateLogin(id, data, existingLogins = []) {
  const newMobile = (data.mobileNumber || '').trim();
  if (!newMobile) throw new Error('Mobile number / Login ID is required.');
  const duplicate = existingLogins.find(
    (l) => l.id !== id && l.mobileNumber.toLowerCase() === newMobile.toLowerCase()
  );
  if (duplicate) {
    throw new Error(`Another login already uses "${newMobile}".`);
  }

  const updates = {
    mobileNumber: newMobile,
    userName: (data.userName || '').trim(),
    notes: (data.notes || '').trim(),
    updatedAt: Date.now()
  };

  if (isFirebaseConfigured && db) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'logins', id), updates);

    // Cascade mobileNumber update to all tickets linked to this loginId
    const q = query(collection(db, 'tickets'), where('loginId', '==', id));
    const snap = await getDocs(q);
    snap.forEach((ticketDoc) => {
      batch.update(ticketDoc.ref, { mobileNumber: newMobile, updatedAt: Date.now() });
    });
    await batch.commit();
    return;
  }

  const logins = readLocal('logins').map((l) => (l.id === id ? { ...l, ...updates } : l));
  writeLocal('logins', logins);

  const tickets = readLocal('tickets').map((t) =>
    t.loginId === id ? { ...t, mobileNumber: newMobile, updatedAt: Date.now() } : t
  );
  writeLocal('tickets', tickets);
}

export async function deleteLogin(id) {
  if (isFirebaseConfigured && db) {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'logins', id));
    const q = query(collection(db, 'tickets'), where('loginId', '==', id));
    const snap = await getDocs(q);
    snap.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    return;
  }

  writeLocal(
    'logins',
    readLocal('logins').filter((l) => l.id !== id)
  );
  writeLocal(
    'tickets',
    readLocal('tickets').filter((t) => t.loginId !== id)
  );
}

// --- TICKETS ---

export async function createTicket(data) {
  const payload = {
    ...data,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'tickets'), payload);
    return ref.id;
  }
  const id = makeId();
  writeLocal('tickets', [...readLocal('tickets'), { id, ...payload }]);
  return id;
}

export async function updateTicket(id, data) {
  const updates = { ...data, updatedAt: Date.now() };
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'tickets', id), updates);
    return;
  }
  const next = readLocal('tickets').map((t) => (t.id === id ? { ...t, ...updates } : t));
  writeLocal('tickets', next);
}

export async function deleteTicket(id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'tickets', id));
    return;
  }
  writeLocal(
    'tickets',
    readLocal('tickets').filter((t) => t.id !== id)
  );
}

// --- PAC LOCKERS ---

export async function createLocker(data) {
  const payload = { ...data, createdAt: Date.now(), updatedAt: Date.now() };
  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'lockers'), payload);
    return ref.id;
  }
  const id = makeId();
  writeLocal('lockers', [...readLocal('lockers'), { id, ...payload }]);
  return id;
}

export async function updateLocker(id, data) {
  const updates = { ...data, updatedAt: Date.now() };
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'lockers', id), updates);
    return;
  }
  writeLocal(
    'lockers',
    readLocal('lockers').map((l) => (l.id === id ? { ...l, ...updates } : l))
  );
}

export async function deleteLocker(id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'lockers', id));
    return;
  }
  writeLocal(
    'lockers',
    readLocal('lockers').filter((l) => l.id !== id)
  );
}

// --- AADHAARS (STRICTLY UNLINKED: No names or mobile numbers) ---

export async function createAadhaar(data, existingAadhaars = []) {
  const num = (data.aadhaarNumber || '').trim();
  if (!num) throw new Error('Aadhaar number is required.');
  const duplicate = existingAadhaars.find(
    (a) => a.aadhaarNumber.toLowerCase() === num.toLowerCase()
  );
  if (duplicate) {
    throw new Error(`Aadhaar "${num}" is already in the tracker.`);
  }

  const payload = {
    aadhaarNumber: num,
    pacDate: data.pacDate || '',
    arjithaDate: data.arjithaDate || '',
    sdDate: data.sdDate || '',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, 'aadhaars'), payload);
    return ref.id;
  }
  const id = makeId();
  writeLocal('aadhaars', [...readLocal('aadhaars'), { id, ...payload }]);
  return id;
}

export async function updateAadhaar(id, data, existingAadhaars = []) {
  const num = (data.aadhaarNumber || '').trim();
  if (!num) throw new Error('Aadhaar number is required.');
  const duplicate = existingAadhaars.find(
    (a) => a.id !== id && a.aadhaarNumber.toLowerCase() === num.toLowerCase()
  );
  if (duplicate) {
    throw new Error(`Another entry already uses Aadhaar "${num}".`);
  }

  const updates = {
    aadhaarNumber: num,
    pacDate: data.pacDate || '',
    arjithaDate: data.arjithaDate || '',
    sdDate: data.sdDate || '',
    updatedAt: Date.now()
  };

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'aadhaars', id), updates);
    return;
  }
  writeLocal(
    'aadhaars',
    readLocal('aadhaars').map((a) => (a.id === id ? { ...a, ...updates } : a))
  );
}

export async function deleteAadhaar(id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'aadhaars', id));
    return;
  }
  writeLocal(
    'aadhaars',
    readLocal('aadhaars').filter((a) => a.id !== id)
  );
}

// --- SAMPLE DATA SEEDER ---

export async function seedSampleData(existingLogins = []) {
  if (existingLogins.length > 0) {
    throw new Error('Sample data can only be loaded when logins are empty.');
  }

  const l1 = await createLogin({ mobileNumber: 'Surya', userName: 'Surya' }, []);
  const l2 = await createLogin({ mobileNumber: '8185043868', userName: 'Family Login 1' }, []);
  const l3 = await createLogin({ mobileNumber: '9989203868', userName: 'Family Login 2' }, []);

  // Surya -> Virtual Seva (Not Booked)
  await createTicket({
    loginId: l1,
    mobileNumber: 'Surya',
    sevaType: 'VIRTUAL_SEVA',
    sevaName: 'Kalyanotsavam (Virtual)',
    pilgrims: [{ name: 'Ramsai', aadhaar: 'surya aadhar' }],
    virtualDarshanBooked: false,
    darshanDate: '',
    darshanTime: '',
    tripStatus: 'upcoming',
    accommodation: { booked: false, date: '', time: '', location: '', notes: '' },
    trainForward: { status: 'no', date: '', trainName: '', passengerName: '', src: '', dest: '', coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: '' },
    trainReturn: { status: 'no', date: '', trainName: '', passengerName: '', src: '', dest: '', coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: '' }
  });

  // 8185043868 -> Virtual Seva (Booked 12 Feb 2027 2pm)
  await createTicket({
    loginId: l2,
    mobileNumber: '8185043868',
    sevaType: 'VIRTUAL_SEVA',
    sevaName: 'Virtual Seva',
    pilgrims: [
      { name: 'daddy', aadhaar: '731857119145' },
      { name: 'mummy', aadhaar: '639545142609' }
    ],
    virtualDarshanBooked: true,
    darshanDate: '2027-02-12',
    darshanTime: '14:00',
    tripStatus: 'upcoming',
    accommodation: { booked: false, date: '', time: '', location: '', notes: '' },
    trainForward: { status: 'no', date: '', trainName: '', passengerName: '', src: '', dest: '', coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: '' },
    trainReturn: { status: 'no', date: '', trainName: '', passengerName: '', src: '', dest: '', coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: '' }
  });

  // 9989203868 -> 300RS SED (23 Jan 2027 10pm)
  await createTicket({
    loginId: l3,
    mobileNumber: '9989203868',
    sevaType: 'SED_300',
    sevaName: '300₹ Special Entry Darshan',
    pilgrims: [
      { name: 'Ramsai', aadhaar: '8503' },
      { name: 'Murthy', aadhaar: '1825' }
    ],
    virtualDarshanBooked: true,
    darshanDate: '2027-01-23',
    darshanTime: '22:00',
    tripStatus: 'upcoming',
    accommodation: { booked: false, date: '', time: '', location: '', notes: '' },
    trainForward: {
      status: 'yes',
      date: '2027-01-22',
      trainName: 'Narayanadri Exp',
      passengerName: 'Ramsai, Murthy',
      src: 'SC',
      dest: 'TPTY',
      coach: '',
      seatNo: '',
      berth: '',
      pnr: '',
      price: '',
      bookingWhenDate: ''
    },
    trainReturn: {
      status: 'yes',
      date: '2027-01-24',
      trainName: 'TPTY-CCT',
      passengerName: 'Ramsai, Murthy',
      src: 'TPTY',
      dest: 'TDPG',
      coach: '',
      seatNo: '',
      berth: '',
      pnr: '',
      price: '',
      bookingWhenDate: ''
    }
  });

  // 9989203868 -> Virtual Seva (05 Dec 2026 1pm, cancelled trip)
  await createTicket({
    loginId: l3,
    mobileNumber: '9989203868',
    sevaType: 'VIRTUAL_SEVA',
    sevaName: 'Virtual Seva',
    pilgrims: [
      { name: 'peddamma', aadhaar: '5464' },
      { name: 'peddananna', aadhaar: '8346' }
    ],
    virtualDarshanBooked: true,
    darshanDate: '2026-12-05',
    darshanTime: '13:00',
    tripStatus: 'cancelled',
    accommodation: { booked: false, date: '', time: '', location: '', notes: '' },
    trainForward: { status: 'cancelled', date: '', trainName: '', passengerName: '', src: '', dest: '', coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: '' },
    trainReturn: { status: 'cancelled', date: '', trainName: '', passengerName: '', src: '', dest: '', coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: '' }
  });

  // Sample PAC Locker
  await createLocker({
    pacLocation: 'PAC-1 (Near CRO)',
    lockerNo: 'L-104',
    tokenNo: 'TK-882',
    depositDate: '2027-01-23',
    depositTime: '08:30',
    pickupDate: '2027-01-23',
    pickupTime: '23:30',
    status: 'active',
    linkedMobile: '9989203868',
    itemsNote: '2 backpacks (no valuables)'
  });

  // Sample Unlinked Aadhaars
  await createAadhaar({ aadhaarNumber: '731857119145', pacDate: '2026-11-20', arjithaDate: '', sdDate: '2026-11-25' }, []);
  await createAadhaar({ aadhaarNumber: '639545142609', pacDate: '2026-10-15', arjithaDate: '2026-09-01', sdDate: '' }, []);
  await createAadhaar({ aadhaarNumber: '8503', pacDate: '', arjithaDate: '', sdDate: '2026-12-01' }, []);
}
