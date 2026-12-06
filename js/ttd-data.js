/* ============================================================
   TTD Seva & Yatra Tracker — Domain Logic, Cooling-Off & CRUD
   ============================================================ */

window.TtdUtils = {
  getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  addDaysISO(dateStr, days) {
    if (!dateStr) return '';
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return '';
    const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    dt.setUTCDate(dt.getUTCDate() + days);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  diffDaysISO(fromStr, toStr) {
    if (!fromStr || !toStr) return 0;
    const [y1, m1, d1] = fromStr.split('-').map(Number);
    const [y2, m2, d2] = toStr.split('-').map(Number);
    const t1 = Date.UTC(y1, m1 - 1, d1);
    const t2 = Date.UTC(y2, m2 - 1, d2);
    return Math.ceil((t2 - t1) / (1000 * 60 * 60 * 24));
  },

  computeCoolingOpenDates(entry) {
    return {
      sOpen: entry.sdDate ? this.addDaysISO(entry.sdDate, 31) : '',
      vOpen: entry.vsevaDate ? this.addDaysISO(entry.vsevaDate, 31) : '',
      aOpen: entry.arjithaDate ? this.addDaysISO(entry.arjithaDate, 120) : '',
      pOpen: entry.pacDate ? this.addDaysISO(entry.pacDate, 31) : ''
    };
  },

  getCoolingStatus(openDateStr) {
    if (!openDateStr) return { status: 'none', label: '—', daysLeft: 0 };
    const today = this.getTodayISO();
    const daysLeft = this.diffDaysISO(today, openDateStr);
    if (daysLeft <= 0) return { status: 'open', label: 'OPEN', daysLeft: 0 };
    return { status: 'locked', label: `${daysLeft}d left`, daysLeft };
  },

  formatShortDate(dateStr) {
    if (!dateStr) return '—';
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  },

  formatTime12h(timeStr) {
    if (!timeStr) return '';
    const [hStr, mStr] = timeStr.split(':');
    const h = Number(hStr);
    if (isNaN(h)) return timeStr;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${mStr || '00'} ${ampm}`;
  },

  formatDateTime(dateStr, timeStr) {
    if (!dateStr) return 'Not scheduled';
    const d = this.formatShortDate(dateStr);
    const t = this.formatTime12h(timeStr);
    return t ? `${d} · ${t}` : d;
  },

  sortTicketsByDarshanDate(list) {
    return [...list].sort((a, b) => {
      const aUnbooked = a.sevaType === 'VIRTUAL_SEVA' && !a.virtualDarshanBooked;
      const bUnbooked = b.sevaType === 'VIRTUAL_SEVA' && !b.virtualDarshanBooked;
      if (aUnbooked && !bUnbooked) return -1;
      if (!aUnbooked && bUnbooked) return 1;
      const da = `${a.darshanDate || '9999-99-99'} ${a.darshanTime || '99:99'}`;
      const db = `${b.darshanDate || '9999-99-99'} ${b.darshanTime || '99:99'}`;
      return da.localeCompare(db);
    });
  },

  esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
};

window.TtdService = {
  async saveLogin(id, data, existingLogins) {
    const mobile = (data.mobileNumber || '').trim();
    if (!mobile) throw new Error('Mobile number / Login ID is required.');
    const dup = existingLogins.find(
      (l) => l.id !== id && l.mobileNumber.toLowerCase() === mobile.toLowerCase()
    );
    if (dup) throw new Error(`Login "${mobile}" already exists.`);

    const payload = {
      mobileNumber: mobile,
      userName: (data.userName || '').trim(),
      notes: (data.notes || '').trim()
    };

    if (id) {
      await TtdCloud.updateLoginCascade(id, payload);
    } else {
      await TtdCloud.add('logins', payload);
    }
  },

  async saveAadhaar(id, data, existingAadhaars) {
    const num = (data.aadhaarNumber || '').trim();
    if (!num) throw new Error('Aadhaar number is required.');
    const dup = existingAadhaars.find(
      (a) => a.id !== id && a.aadhaarNumber.toLowerCase() === num.toLowerCase()
    );
    if (dup) throw new Error(`Aadhaar "${num}" is already in the tracker.`);

    const payload = {
      aadhaarNumber: num,
      labelName: (data.labelName || '').trim(),
      sdDate: data.sdDate || '',
      vsevaDate: data.vsevaDate || '',
      arjithaDate: data.arjithaDate || '',
      pacDate: data.pacDate || ''
    };

    if (id) {
      await TtdCloud.update('aadhaars', id, payload);
    } else {
      await TtdCloud.add('aadhaars', payload);
    }
  },

  async upsertAadhaarDate(aadhaarNum, field, dateVal, existingAadhaars) {
    const num = (aadhaarNum || '').trim();
    if (!num || !dateVal) return null;
    const match = existingAadhaars.find(
      (a) => a.aadhaarNumber.toLowerCase() === num.toLowerCase()
    );
    if (match) {
      const current = match[field] || '';
      if (!current || dateVal > current) {
        await TtdCloud.update('aadhaars', match.id, { [field]: dateVal });
        match[field] = dateVal;
      }
      return match;
    }
    const payload = {
      aadhaarNumber: num,
      labelName: '',
      sdDate: '',
      vsevaDate: '',
      arjithaDate: '',
      pacDate: '',
      [field]: dateVal
    };
    const newId = await TtdCloud.add('aadhaars', payload);
    const created = { id: newId, ...payload };
    existingAadhaars.push(created);
    return created;
  },

  async syncAadhaarFromTicket(ticket, existingAadhaars) {
    if (!ticket || ticket.tripStatus === 'cancelled') return;
    const dateVal = ticket.darshanDate || '';
    if (!dateVal) return;

    let field = null;
    if (ticket.sevaType === 'SED_300') field = 'sdDate';
    else if (ticket.sevaType === 'VIRTUAL_SEVA' && ticket.virtualDarshanBooked) field = 'vsevaDate';
    else if (ticket.sevaType === 'ARJITHA_SEVA') field = 'arjithaDate';
    if (!field) return;

    const list = [...existingAadhaars];
    for (const p of ticket.pilgrims || []) {
      if (p.aadhaar && p.aadhaar.trim()) {
        await this.upsertAadhaarDate(p.aadhaar, field, dateVal, list);
      }
    }
  },

  async syncAadhaarFromLocker(locker, existingAadhaars) {
    const num = (locker?.aadhaarNumber || '').trim();
    const dateVal = locker?.depositDate || locker?.pickupDate || '';
    if (!num || !dateVal) return;
    const list = [...existingAadhaars];
    await this.upsertAadhaarDate(num, 'pacDate', dateVal, list);
  },

  async syncAllExisting(tickets, lockers, existingAadhaars) {
    const list = [...existingAadhaars];
    for (const t of tickets) {
      await this.syncAadhaarFromTicket(t, list);
    }
    for (const l of lockers) {
      await this.syncAadhaarFromLocker(l, list);
    }
  },

  async seedSampleData(existingLogins) {
    if (existingLogins.length > 0) {
      throw new Error('Sample data can only be loaded when logins are empty.');
    }
    const l1 = await TtdCloud.add('logins', { mobileNumber: 'Surya', userName: 'Surya', notes: '' });
    const l2 = await TtdCloud.add('logins', { mobileNumber: '8185043868', userName: 'Family Login 1', notes: '' });
    const l3 = await TtdCloud.add('logins', { mobileNumber: '9989203868', userName: 'Family Login 2', notes: '' });

    const emptyLeg = {
      status: 'no', date: '', trainName: '', passengerName: '',
      src: '', dest: '', coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: ''
    };

    await TtdCloud.add('tickets', {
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
      trainForward: { ...emptyLeg },
      trainReturn: { ...emptyLeg },
      notes: ''
    });

    await TtdCloud.add('tickets', {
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
      trainForward: { ...emptyLeg },
      trainReturn: { ...emptyLeg },
      notes: ''
    });

    await TtdCloud.add('tickets', {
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
        status: 'yes', date: '2027-01-22', trainName: 'Narayanadri Exp',
        passengerName: 'Ramsai, Murthy', src: 'SC', dest: 'TPTY',
        coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: ''
      },
      trainReturn: {
        status: 'yes', date: '2027-01-24', trainName: 'TPTY-CCT',
        passengerName: 'Ramsai, Murthy', src: 'TPTY', dest: 'TDPG',
        coach: '', seatNo: '', berth: '', pnr: '', price: '', bookingWhenDate: ''
      },
      notes: ''
    });

    await TtdCloud.add('tickets', {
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
      trainForward: { ...emptyLeg, status: 'cancelled' },
      trainReturn: { ...emptyLeg, status: 'cancelled' },
      notes: ''
    });

    await TtdCloud.add('lockers', {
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

    await TtdCloud.add('aadhaars', { aadhaarNumber: '731857119145', pacDate: '2026-11-20', arjithaDate: '', sdDate: '2026-11-25' });
    await TtdCloud.add('aadhaars', { aadhaarNumber: '639545142609', pacDate: '2026-10-15', arjithaDate: '2026-09-01', sdDate: '' });
    await TtdCloud.add('aadhaars', { aadhaarNumber: '8503', pacDate: '', arjithaDate: '', sdDate: '2026-12-01' });
  }
};
