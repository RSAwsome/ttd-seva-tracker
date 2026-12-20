/* ============================================================
   TTD Seva & Yatra Tracker — Main App Controller (Vanilla JS)
   Replicates arpnotifier's exact UI & PWA patterns
   ============================================================ */

const AppState = {
  activeTab: 'logins',
  logins: [],
  tickets: [],
  lockers: [],
  aadhaars: [],
  selectedLoginId: null,
  viewAllUpcoming: false,
  sevaFilter: 'ALL',
  lockerFilter: 'active',
  loginSearch: '',
  aadhaarSearch: '',
  installPrompt: null,
  // Modal form state
  ticketSevaType: 'SED_300',
  ticketVirtualBooked: false,
  ticketAccomBooked: false,
  ticketPilgrims: [{ name: '', aadhaar: '' }],
  trainForward: null,
  trainReturn: null
};

const EMPTY_PAX = (name = '') => ({
  name,
  date: '',
  trainName: '',
  src: '',
  dest: '',
  coach: '',
  seatNo: '',
  berth: '',
  pnr: '',
  price: ''
});

const EMPTY_TRAIN = () => ({
  status: 'no',
  bookingWhenDate: '',
  passengers: []
});

function normalizeTrainLeg(leg, pilgrimsCount = 1) {
  const base = { ...EMPTY_TRAIN(), ...(leg || {}) };
  let pax = Array.isArray(base.passengers)
    ? base.passengers.map((p) => ({
        ...EMPTY_PAX(),
        ...p,
        date: p.date || base.date || '',
        trainName: p.trainName || base.trainName || '',
        src: p.src || base.src || '',
        dest: p.dest || base.dest || '',
        pnr: p.pnr || base.pnr || '',
        price: p.price || base.price || ''
      }))
    : [];

  if (
    pax.length === 0 &&
    (base.passengerName || base.trainName || base.date || base.src || base.dest || base.coach || base.seatNo || base.pnr)
  ) {
    pax.push({
      name: base.passengerName || '',
      date: base.date || '',
      trainName: base.trainName || '',
      src: base.src || '',
      dest: base.dest || '',
      coach: base.coach || '',
      seatNo: base.seatNo || '',
      berth: base.berth || '',
      pnr: base.pnr || '',
      price: base.price || ''
    });
  }

  const targetLen = Math.max(1, pilgrimsCount);
  while (pax.length < targetLen) {
    pax.push(EMPTY_PAX());
  }
  if (pax.length > targetLen) {
    pax = pax.slice(0, targetLen);
  }
  base.passengers = pax;
  return base;
}

function syncTrainPassengersWithPilgrims() {
  const count = Math.max(1, AppState.ticketPilgrims.length);
  ['trainForward', 'trainReturn'].forEach((key) => {
    const leg = normalizeTrainLeg(AppState[key], count);
    leg.passengers.forEach((p, idx) => {
      const pilgrimName = (AppState.ticketPilgrims[idx]?.name || '').trim();
      if (!p.name && pilgrimName) p.name = pilgrimName;
    });
    AppState[key] = leg;
  });
}

function findPreviousBookedTrain(stateKey) {
  const editingId = document.getElementById('ticket-edit-id')?.value || '';
  const sorted = [...AppState.tickets]
    .filter((t) => t.id !== editingId)
    .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));

  const extractFirstPax = (leg) => {
    if (!leg || leg.status !== 'yes') return null;
    if (Array.isArray(leg.passengers) && leg.passengers.length) return leg.passengers[0];
    return leg;
  };

  for (const t of sorted) {
    const p = extractFirstPax(t[stateKey]);
    if (p) return p;
  }
  const otherKey = stateKey === 'trainForward' ? 'trainReturn' : 'trainForward';
  for (const t of sorted) {
    const p = extractFirstPax(t[otherKey]);
    if (p) return p;
  }
  return null;
}

window.AppUI = {
  openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  },
  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  },
  toast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'ttd-toast';
    div.textContent = msg;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3000);
  }
};

// ── Gentle Temple Om Sound (HTML5 Audio + Web Audio Fallback) ──
function playOmSplashSound(forceFromTap = false) {
  const audio = document.getElementById('om-audio');
  if (audio) {
    audio.currentTime = 0;
    audio.volume = 0.85;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (!forceFromTap) {
          const unlock = () => {
            audio.currentTime = 0;
            audio.play().catch(() => {});
            document.removeEventListener('touchstart', unlock);
            document.removeEventListener('pointerdown', unlock);
          };
          document.addEventListener('touchstart', unlock, { once: true });
          document.addEventListener('pointerdown', unlock, { once: true });
        }
      });
    }
    return;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.2, now + 0.4);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
    master.connect(ctx.destination);
    [136.1, 272.2, 408.3].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(idx === 0 ? 0.65 : idx === 1 ? 0.25 : 0.1, now);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 1.95);
    });
  } catch {}
}

// ── Init ──
document.addEventListener('DOMContentLoaded', async () => {
  // Smoothly dismiss Lord Venkateswara Swamy opening splash
  const splash = document.getElementById('ttd-splash');
  if (splash) {
    playOmSplashSound();
    const hideSplash = () => {
      splash.classList.add('splash-hide');
      setTimeout(() => { splash.style.display = 'none'; }, 620);
    };
    setTimeout(hideSplash, 1850);
    splash.addEventListener('click', hideSplash);
  }

  initTheme();
  initNav();
  initPWA();
  bindEvents();

  const cloudOk = await TtdCloud.init();
  const statusEl = document.getElementById('cloud-status-text');
  const settingsEl = document.getElementById('settings-cloud-info');
  if (cloudOk) {
    if (statusEl) statusEl.innerHTML = '<span style="color:var(--success)">●</span> Firebase Cloud Sync';
    if (settingsEl) settingsEl.innerHTML = 'Storage: <span style="color:var(--success)">Firebase Firestore (Cloud + Offline)</span>';
  } else {
    if (statusEl) statusEl.innerHTML = '<span style="color:var(--warning)">●</span> Local Storage Mode';
    if (settingsEl) settingsEl.innerHTML = 'Storage: <span style="color:var(--warning)">Local Browser Storage</span>';
  }

  TtdCloud.subscribe('logins', (items) => {
    AppState.logins = items;
    renderLoginsAndTickets();
  });
  TtdCloud.subscribe('tickets', (items) => {
    AppState.tickets = items;
    renderLoginsAndTickets();
  });
  TtdCloud.subscribe('lockers', (items) => {
    AppState.lockers = items;
    renderLockers();
  });
  TtdCloud.subscribe('aadhaars', (items) => {
    AppState.aadhaars = items;
    renderAadhaars();
  });
});

function initTheme() {
  const saved = localStorage.getItem('ttd_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = saved === 'dark' ? '☀️' : '🌙';
  btn?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ttd_theme', next);
    btn.textContent = next === 'dark' ? '☀️' : '🌙';
  });
}

function initNav() {
  document.querySelectorAll('#bottom-nav .nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      AppState.activeTab = tab;
      document.querySelectorAll('#bottom-nav .nav-item').forEach((b) =>
        b.classList.toggle('active', b.dataset.tab === tab)
      );
      document.querySelectorAll('#main-content .tab-panel').forEach((p) =>
        p.classList.toggle('active', p.id === `tab-${tab}`)
      );
    });
  });
}

function initPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  const installBtn = document.getElementById('install-btn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    AppState.installPrompt = e;
    installBtn?.classList.remove('hidden');
  });
  installBtn?.addEventListener('click', async () => {
    if (!AppState.installPrompt) return;
    AppState.installPrompt.prompt();
    await AppState.installPrompt.userChoice;
    AppState.installPrompt = null;
    installBtn.classList.add('hidden');
  });
}

function bindEvents() {
  // Close modals on backdrop click
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  // Settings & Om Sound
  document.getElementById('om-sound-btn')?.addEventListener('click', () => playOmSplashSound(true));
  document.getElementById('settings-btn')?.addEventListener('click', () => AppUI.openModal('settings-modal'));
  document.getElementById('seed-sample-btn')?.addEventListener('click', async () => {
    try {
      await TtdService.seedSampleData(AppState.logins);
      AppUI.toast('Sample TTD data loaded!');
      AppUI.closeModal('settings-modal');
    } catch (err) {
      AppUI.toast(err.message);
    }
  });

  // Search
  document.getElementById('login-search')?.addEventListener('input', (e) => {
    AppState.loginSearch = e.target.value;
    renderLoginsAndTickets();
  });
  document.getElementById('aadhaar-search')?.addEventListener('input', (e) => {
    AppState.aadhaarSearch = e.target.value;
    renderAadhaars();
  });

  // Login CRUD
  document.getElementById('add-login-btn')?.addEventListener('click', () => openLoginModal(null));
  document.getElementById('login-form')?.addEventListener('submit', handleLoginSubmit);

  // Drill-down navigation
  document.getElementById('all-upcoming-btn')?.addEventListener('click', () => {
    AppState.viewAllUpcoming = true;
    AppState.selectedLoginId = null;
    AppState.sevaFilter = 'ALL';
    renderLoginsAndTickets();
  });
  document.getElementById('back-to-logins-btn')?.addEventListener('click', () => {
    AppState.selectedLoginId = null;
    AppState.viewAllUpcoming = false;
    AppState.sevaFilter = 'ALL';
    renderLoginsAndTickets();
  });

  // Seva filter pills
  document.querySelectorAll('#seva-filter-pills .ttd-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.sevaFilter = btn.dataset.seva;
      document.querySelectorAll('#seva-filter-pills .ttd-pill').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      renderLoginsAndTickets();
    });
  });

  // Ticket modal controls
  document.getElementById('add-ticket-btn')?.addEventListener('click', () => openTicketModal(null));
  document.getElementById('ticket-form')?.addEventListener('submit', handleTicketSubmit);
  document.getElementById('add-pilgrim-btn')?.addEventListener('click', () => {
    AppState.ticketPilgrims.push({ name: '', aadhaar: '' });
    renderPilgrimInputs();
    syncTrainPassengersWithPilgrims();
    renderTrainForm('train-forward-box', 'Forward Train Ticket', 'trainForward');
    renderTrainForm('train-return-box', 'Return Train Ticket', 'trainReturn');
  });

  document.querySelectorAll('#ticket-seva-btns .ttd-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.ticketSevaType = btn.dataset.seva;
      syncTicketModalVisibility();
    });
  });

  document.querySelectorAll('#virtual-booked-seg .ttd-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.ticketVirtualBooked = btn.dataset.val === 'true';
      syncTicketModalVisibility();
    });
  });

  document.querySelectorAll('#accom-booked-seg .ttd-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.ticketAccomBooked = btn.dataset.val === 'true';
      syncTicketModalVisibility();
    });
  });

  document.querySelectorAll('#accom-chips .ttd-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('accom-location').value = chip.dataset.loc;
      document.querySelectorAll('#accom-chips .ttd-chip').forEach((c) =>
        c.classList.toggle('active', c === chip)
      );
    });
  });

  // Locker controls
  document.querySelectorAll('#locker-filter-pills .ttd-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.lockerFilter = btn.dataset.status;
      document.querySelectorAll('#locker-filter-pills .ttd-pill').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      renderLockers();
    });
  });
  document.getElementById('add-locker-btn')?.addEventListener('click', () => openLockerModal(null));
  document.getElementById('locker-form')?.addEventListener('submit', handleLockerSubmit);
  document.querySelectorAll('#locker-chips .ttd-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('locker-location').value = chip.dataset.loc;
      document.querySelectorAll('#locker-chips .ttd-chip').forEach((c) =>
        c.classList.toggle('active', c === chip)
      );
    });
  });

  // Aadhaar controls
  document.getElementById('sync-aadhaar-btn')?.addEventListener('click', async () => {
    await TtdService.syncAllExisting(AppState.tickets, AppState.lockers, AppState.aadhaars);
    AppUI.toast('Synced Aadhaar dates from Tab 1 & 2');
  });
  document.getElementById('add-aadhaar-btn')?.addEventListener('click', () => openAadhaarModal(null));
  document.getElementById('aadhaar-form')?.addEventListener('submit', handleAadhaarSubmit);
  ['aadhaar-sd', 'aadhaar-vseva', 'aadhaar-arjitha', 'aadhaar-pac'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', updateAadhaarPreview);
  });
}

// ── Render: Logins & Tickets ──
function renderLoginsAndTickets() {
  const loginsView = document.getElementById('logins-view');
  const ticketsView = document.getElementById('tickets-view');
  const selectedLogin = AppState.logins.find((l) => l.id === AppState.selectedLoginId) || null;

  if (selectedLogin || AppState.viewAllUpcoming) {
    loginsView.classList.add('hidden');
    ticketsView.classList.remove('hidden');

    document.getElementById('add-ticket-btn').classList.toggle('hidden', !selectedLogin);
    document.getElementById('selected-login-label').textContent = AppState.viewAllUpcoming
      ? 'ALL LOGINS COMBINED'
      : 'TTD MOBILE LOGIN';
    document.getElementById('selected-login-mobile').textContent = AppState.viewAllUpcoming
      ? 'Upcoming Darshans'
      : selectedLogin.mobileNumber;
    document.getElementById('selected-login-username').textContent =
      selectedLogin?.userName || '';

    let list = AppState.viewAllUpcoming
      ? AppState.tickets.filter((t) => t.tripStatus !== 'cancelled')
      : AppState.tickets.filter((t) => t.loginId === selectedLogin.id);

    if (AppState.sevaFilter !== 'ALL') {
      list = list.filter((t) => t.sevaType === AppState.sevaFilter);
    }
    list = TtdUtils.sortTicketsByDarshanDate(list);

    document.getElementById('selected-login-count').textContent = list.length;
    const container = document.getElementById('tickets-list');

    if (!list.length) {
      container.innerHTML = `
        <div class="glass-card" style="padding:28px;text-align:center;border-radius:16px;">
          <div class="text-sm font-bold text-secondary">No tickets found here yet</div>
          <div class="text-xs text-muted mt-1">Tap + Add Ticket to record a 300₹ SED, Virtual Seva, or Arjitha Seva</div>
        </div>`;
      return;
    }

    container.innerHTML = list.map((t) => renderTicketCardHTML(t, AppState.viewAllUpcoming)).join('');
    container.querySelectorAll('[data-edit-ticket]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const ticket = AppState.tickets.find((x) => x.id === btn.dataset.editTicket);
        if (ticket) openTicketModal(ticket);
      })
    );
    container.querySelectorAll('[data-del-ticket]').forEach((btn) =>
      btn.addEventListener('click', async () => {
        if (confirm('Delete this ticket?')) {
          await TtdCloud.remove('tickets', btn.dataset.delTicket);
          AppUI.toast('Ticket deleted');
        }
      })
    );
    return;
  }

  // Top Stack View
  loginsView.classList.remove('hidden');
  ticketsView.classList.add('hidden');

  const upcomingBtn = document.getElementById('all-upcoming-btn');
  const activeCount = AppState.tickets.filter((t) => t.tripStatus !== 'cancelled').length;
  upcomingBtn.classList.toggle('hidden', AppState.tickets.length === 0);
  document.getElementById('all-upcoming-title').textContent = `All Upcoming Trips (${activeCount})`;

  const q = AppState.loginSearch.trim().toLowerCase();
  const filtered = q
    ? AppState.logins.filter(
        (l) =>
          l.mobileNumber.toLowerCase().includes(q) ||
          (l.userName || '').toLowerCase().includes(q)
      )
    : AppState.logins;

  const listEl = document.getElementById('logins-list');
  if (!filtered.length) {
    listEl.innerHTML = `
      <div class="glass-card" style="padding:28px;text-align:center;border-radius:16px;">
        <div class="text-sm font-bold text-secondary">No TTD mobile logins yet</div>
        <div class="text-xs text-muted mt-1">Tap + Login above or open ⚙️ Settings to load sample data.</div>
      </div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((login) => {
      const tix = AppState.tickets.filter((t) => t.loginId === login.id);
      const pendingV = tix.filter((t) => t.sevaType === 'VIRTUAL_SEVA' && !t.virtualDarshanBooked).length;
      return `
      <div class="glass-card" data-open-login="${TtdUtils.esc(login.id)}" style="padding:14px 16px;border-radius:16px;cursor:pointer;">
        <div class="row row-between">
          <div class="row row-gap-sm" style="min-width:0;">
            <div class="app-logo" style="width:38px;height:38px;font-size:18px;flex-shrink:0;">📱</div>
            <div style="min-width:0;">
              <div class="text-sm font-extrabold text-primary">${TtdUtils.esc(login.mobileNumber)}</div>
              <div class="text-xs text-muted">
                ${TtdUtils.esc(login.userName || 'No label')} · ${tix.length} ticket${tix.length === 1 ? '' : 's'}
                ${pendingV ? `<span style="color:var(--warning);font-weight:700;"> (${pendingV} Virtual pending)</span>` : ''}
              </div>
            </div>
          </div>
          <div class="row row-gap-sm" style="flex-shrink:0;">
            <button type="button" class="icon-btn" data-edit-login="${TtdUtils.esc(login.id)}" title="Edit">✏️</button>
            <button type="button" class="icon-btn" data-del-login="${TtdUtils.esc(login.id)}" title="Delete">🗑️</button>
            <span class="text-muted font-bold">›</span>
          </div>
        </div>
      </div>`;
    })
    .join('');

  listEl.querySelectorAll('[data-open-login]').forEach((card) =>
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      AppState.selectedLoginId = card.dataset.openLogin;
      AppState.viewAllUpcoming = false;
      renderLoginsAndTickets();
    })
  );
  listEl.querySelectorAll('[data-edit-login]').forEach((btn) =>
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const login = AppState.logins.find((l) => l.id === btn.dataset.editLogin);
      if (login) openLoginModal(login);
    })
  );
  listEl.querySelectorAll('[data-del-login]').forEach((btn) =>
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const login = AppState.logins.find((l) => l.id === btn.dataset.delLogin);
      if (!login) return;
      const count = AppState.tickets.filter((t) => t.loginId === login.id).length;
      if (confirm(`Delete login "${login.mobileNumber}"${count ? ` and its ${count} ticket(s)` : ''}?`)) {
        await TtdCloud.deleteLoginCascade(login.id);
        AppUI.toast('Login deleted');
      }
    })
  );
}

function renderTicketCardHTML(t, showLoginTag) {
  const sevaLabel =
    t.sevaType === 'VIRTUAL_SEVA'
      ? 'Virtual Seva'
      : t.sevaType === 'ARJITHA_SEVA'
      ? 'Arjitha Seva'
      : '300₹ SED';
  const badgeClass =
    t.sevaType === 'ARJITHA_SEVA'
      ? 'badge-warning'
      : 'badge-accent';
  const isVirtualUnbooked = t.sevaType === 'VIRTUAL_SEVA' && !t.virtualDarshanBooked;
  const isCancelled = t.tripStatus === 'cancelled';

  const pilgrimsHTML = (t.pilgrims || [])
    .map(
      (p) =>
        `<span class="ttd-pilgrim-chip"><strong>${TtdUtils.esc(p.name || 'Unnamed')}</strong>${
          p.aadhaar ? `<span class="font-mono text-accent">· ${TtdUtils.esc(p.aadhaar)}</span>` : ''
        }</span>`
    )
    .join('');

  const trainLegHTML = (label, leg) => {
    if (!leg || leg.status === 'cancelled') {
      return `<div class="ttd-status-bar ttd-status-err">🚆 <div><strong>${label}:</strong> Cancelled / Not Needed</div></div>`;
    }
    if (leg.status === 'no') {
      return `<div class="ttd-status-bar ttd-status-warn">🚆 <div><strong>${label}:</strong> Not Booked ${
        leg.bookingWhenDate ? `· Book on <strong>${TtdUtils.formatShortDate(leg.bookingWhenDate)}</strong>` : '· Set booking date'
      }</div></div>`;
    }
    const paxList = normalizeTrainLeg(leg, leg.passengers?.length || 1).passengers;
    const paxHTML = paxList
      .map((p, idx) => {
        const route = [p.src, p.dest].filter(Boolean).join(' → ');
        const seat = [p.coach && `Coach ${p.coach}`, p.seatNo && `#${p.seatNo}`, p.berth].filter(Boolean).join(' · ');
        const meta = [
          p.date ? TtdUtils.formatShortDate(p.date) : '',
          seat,
          p.pnr ? `PNR: <span class="font-mono">${TtdUtils.esc(p.pnr)}</span>` : '',
          p.price ? `₹${TtdUtils.esc(p.price)}` : ''
        ]
          .filter(Boolean)
          .join(' · ');
        return `
          <div style="margin-top:${idx > 0 ? '6px' : '2px'};padding-top:${idx > 0 ? '6px' : '0'};${idx > 0 ? 'border-top:1px dashed rgba(52,211,153,0.25);' : ''}">
            <div style="font-size:12px;">• <strong>${TtdUtils.esc(p.name || `Passenger ${idx + 1}`)}</strong>${
              p.trainName || route ? ` — ${TtdUtils.esc(p.trainName || '')}${route ? ` (${TtdUtils.esc(route)})` : ''}` : ''
            }</div>
            ${meta ? `<div style="font-size:11px;opacity:0.9;margin-left:10px;">${meta}</div>` : ''}
          </div>`;
      })
      .join('');
    return `
      <div class="ttd-status-bar ttd-status-ok">
        🚆
        <div style="flex:1;min-width:0;">
          <div><strong>${label} (${paxList.length} Pax)</strong></div>
          ${paxHTML}
        </div>
      </div>`;
  };

  return `
  <div class="glass-card" style="padding:15px;border-radius:16px;${isCancelled ? 'opacity:0.8;border-color:rgba(248,113,113,0.35);' : ''}">
    <div class="stack stack-sm">
      <div class="row row-between">
        <div class="ttd-chip-wrap" style="align-items:center;">
          <span class="badge ${badgeClass}">${sevaLabel}</span>
          ${t.sevaName ? `<span class="text-xs font-bold text-primary">${TtdUtils.esc(t.sevaName)}</span>` : ''}
          ${showLoginTag && t.mobileNumber ? `<span class="badge" style="background:var(--glass-bg);">${TtdUtils.esc(t.mobileNumber)}</span>` : ''}
          ${isCancelled ? `<span class="badge badge-error">Cancelled</span>` : ''}
        </div>
        <div class="row row-gap-sm">
          <button type="button" class="icon-btn" data-edit-ticket="${TtdUtils.esc(t.id)}">✏️</button>
          <button type="button" class="icon-btn" data-del-ticket="${TtdUtils.esc(t.id)}">🗑️</button>
        </div>
      </div>

      ${
        isVirtualUnbooked
          ? `<div class="ttd-status-bar ttd-status-warn">⏳ <div><strong>300₹ Darshan Slot:</strong> Not Booked Yet</div></div>`
          : `<div class="ttd-box-accent text-sm font-bold text-primary">📅 ${TtdUtils.formatDateTime(t.darshanDate, t.darshanTime)}</div>`
      }

      <div class="ttd-chip-wrap">${pilgrimsHTML}</div>

      ${
        !isVirtualUnbooked
          ? `
          ${
            t.accommodation?.booked
              ? `<div class="ttd-status-bar ttd-status-info">🏨 <div><strong>Accommodation:</strong> ${TtdUtils.esc(t.accommodation.location || 'Booked')} · ${TtdUtils.formatDateTime(t.accommodation.date, t.accommodation.time)}${t.accommodation.notes ? `<div style="font-size:11px;">${TtdUtils.esc(t.accommodation.notes)}</div>` : ''}</div></div>`
              : `<div class="ttd-status-bar" style="background:var(--glass-bg);color:var(--text-muted);">🏨 <div>NO Accommodation Booked</div></div>`
          }
          ${trainLegHTML('Forward', t.trainForward)}
          ${trainLegHTML('Return', t.trainReturn)}
          `
          : ''
      }

      ${t.notes ? `<div class="text-xs text-muted" style="font-style:italic;">${TtdUtils.esc(t.notes)}</div>` : ''}
    </div>
  </div>`;
}

// ── Modals: Login ──
function openLoginModal(login) {
  document.getElementById('login-edit-id').value = login?.id || '';
  document.getElementById('login-mobile').value = login?.mobileNumber || '';
  document.getElementById('login-username').value = login?.userName || '';
  document.getElementById('login-notes').value = login?.notes || '';
  document.getElementById('login-modal-title').textContent = login ? 'Edit TTD Login' : 'Add TTD Mobile Login';
  document.getElementById('login-cascade-hint').classList.toggle('hidden', !login);
  AppUI.openModal('login-modal');
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('login-edit-id').value;
  try {
    await TtdService.saveLogin(
      id,
      {
        mobileNumber: document.getElementById('login-mobile').value,
        userName: document.getElementById('login-username').value,
        notes: document.getElementById('login-notes').value
      },
      AppState.logins
    );
    AppUI.closeModal('login-modal');
    AppUI.toast(id ? 'Login updated' : 'Login added');
  } catch (err) {
    AppUI.toast(err.message);
  }
}

// ── Modals: Ticket ──
function openTicketModal(ticket) {
  const login = AppState.logins.find((l) => l.id === (ticket?.loginId || AppState.selectedLoginId));
  document.getElementById('ticket-edit-id').value = ticket?.id || '';
  document.getElementById('ticket-modal-title').textContent = ticket ? 'Edit Ticket' : 'Add TTD Ticket';
  document.getElementById('ticket-modal-login').textContent = login ? `Login: ${login.mobileNumber}` : '';

  AppState.ticketSevaType = ticket?.sevaType || 'SED_300';
  AppState.ticketVirtualBooked = Boolean(ticket?.virtualDarshanBooked);
  AppState.ticketAccomBooked = Boolean(ticket?.accommodation?.booked);
  AppState.ticketPilgrims = ticket?.pilgrims?.length
    ? ticket.pilgrims.map((p) => ({ ...p }))
    : [{ name: '', aadhaar: '' }];

  document.getElementById('ticket-seva-name').value = ticket?.sevaName || '';
  document.getElementById('ticket-status').value = ticket?.tripStatus || 'upcoming';
  document.getElementById('ticket-darshan-date').value = ticket?.darshanDate || '';
  document.getElementById('ticket-darshan-time').value = ticket?.darshanTime || '';
  document.getElementById('accom-location').value = ticket?.accommodation?.location || '';
  document.getElementById('accom-date').value = ticket?.accommodation?.date || '';
  document.getElementById('accom-time').value = ticket?.accommodation?.time || '';
  document.getElementById('accom-notes').value = ticket?.accommodation?.notes || '';
  document.getElementById('ticket-notes').value = ticket?.notes || '';

  AppState.trainForward = normalizeTrainLeg(ticket?.trainForward, AppState.ticketPilgrims.length);
  AppState.trainReturn = normalizeTrainLeg(ticket?.trainReturn, AppState.ticketPilgrims.length);
  syncTrainPassengersWithPilgrims();

  renderPilgrimInputs();
  renderTrainForm('train-forward-box', 'Forward Train Ticket', 'trainForward');
  renderTrainForm('train-return-box', 'Return Train Ticket', 'trainReturn');
  syncTicketModalVisibility();
  AppUI.openModal('ticket-modal');
}

function syncTicketModalVisibility() {
  document.querySelectorAll('#ticket-seva-btns .ttd-seg-btn').forEach((b) =>
    b.classList.toggle('active', b.dataset.seva === AppState.ticketSevaType)
  );
  const isVirtual = AppState.ticketSevaType === 'VIRTUAL_SEVA';
  document.getElementById('virtual-booked-box').classList.toggle('hidden', !isVirtual);
  document.querySelectorAll('#virtual-booked-seg .ttd-seg-btn').forEach((b) =>
    b.classList.toggle('active', (b.dataset.val === 'true') === AppState.ticketVirtualBooked)
  );

  const showDetails = !isVirtual || AppState.ticketVirtualBooked;
  document.getElementById('ticket-trip-details').classList.toggle('hidden', !showDetails);

  document.querySelectorAll('#accom-booked-seg .ttd-seg-btn').forEach((b) =>
    b.classList.toggle('active', (b.dataset.val === 'true') === AppState.ticketAccomBooked)
  );
  document.getElementById('accom-fields').classList.toggle('hidden', !AppState.ticketAccomBooked);
}

function renderPilgrimInputs() {
  const container = document.getElementById('pilgrims-container');
  container.innerHTML = AppState.ticketPilgrims
    .map(
      (p, idx) => `
      <div class="row row-gap-sm">
        <input type="text" class="input-field" data-pilgrim-name="${idx}" value="${TtdUtils.esc(p.name)}" placeholder="Name (e.g. Ramsai)" style="flex:1;" />
        <input type="text" class="input-field font-mono" data-pilgrim-aadhaar="${idx}" value="${TtdUtils.esc(p.aadhaar)}" placeholder="Aadhaar / Last 4" style="width:130px;" />
        ${
          AppState.ticketPilgrims.length > 1
            ? `<button type="button" class="icon-btn" data-remove-pilgrim="${idx}">🗑️</button>`
            : ''
        }
      </div>`
    )
    .join('');

  container.querySelectorAll('[data-pilgrim-name]').forEach((inp) =>
    inp.addEventListener('input', () => {
      const idx = Number(inp.dataset.pilgrimName);
      AppState.ticketPilgrims[idx].name = inp.value;
      // Keep passenger name synced if user hasn't customized it differently
      ['trainForward', 'trainReturn'].forEach((k) => {
        if (AppState[k]?.passengers?.[idx]) {
          AppState[k].passengers[idx].name = inp.value;
        }
      });
      renderTrainForm('train-forward-box', 'Forward Train Ticket', 'trainForward');
      renderTrainForm('train-return-box', 'Return Train Ticket', 'trainReturn');
    })
  );
  container.querySelectorAll('[data-pilgrim-aadhaar]').forEach((inp) =>
    inp.addEventListener('input', () => {
      AppState.ticketPilgrims[Number(inp.dataset.pilgrimAadhaar)].aadhaar = inp.value;
    })
  );
  container.querySelectorAll('[data-remove-pilgrim]').forEach((btn) =>
    btn.addEventListener('click', () => {
      AppState.ticketPilgrims.splice(Number(btn.dataset.removePilgrim), 1);
      renderPilgrimInputs();
      syncTrainPassengersWithPilgrims();
      renderTrainForm('train-forward-box', 'Forward Train Ticket', 'trainForward');
      renderTrainForm('train-return-box', 'Return Train Ticket', 'trainReturn');
    })
  );
}

function renderTrainForm(containerId, title, stateKey) {
  const box = document.getElementById(containerId);
  const leg = normalizeTrainLeg(AppState[stateKey], AppState.ticketPilgrims.length);
  AppState[stateKey] = leg;
  const prevTrain = findPreviousBookedTrain(stateKey);

  box.innerHTML = `
    <div class="row row-between" style="flex-wrap:wrap;gap:6px;">
      <span class="text-xs font-bold uppercase text-secondary">🚆 ${title}</span>
      <div class="row row-gap-sm">
        ${
          leg.status === 'yes' && prevTrain
            ? `<button type="button" class="ttd-chip active" data-copy-prev-train="${stateKey}" title="Copy Date, Train, Src, Dest, PNR, Price">📋 Copy Prev</button>`
            : ''
        }
        <div class="ttd-seg">
          ${['yes', 'no', 'cancelled']
            .map(
              (st) =>
                `<button type="button" class="ttd-seg-btn ${leg.status === st ? 'active' : ''}" data-leg-status="${st}">${
                  st === 'yes' ? 'Booked' : st === 'no' ? 'No' : 'Cancelled'
                }</button>`
            )
            .join('')}
        </div>
      </div>
    </div>
    ${
      leg.status === 'no'
        ? `<div class="input-group">
            <label class="input-label">Booking When? (Target Date)</label>
            <input type="date" class="input-field" data-leg-field="bookingWhenDate" value="${TtdUtils.esc(leg.bookingWhenDate)}" />
          </div>`
        : ''
    }
    ${
      leg.status === 'yes'
        ? `<div class="stack stack-sm" style="margin-top:4px;">
            <div class="text-xs font-bold text-accent">Passengers (${leg.passengers.length} = Pilgrims)</div>
            ${leg.passengers
              .map(
                (p, idx) => `
              <div class="ttd-box" style="padding:10px;">
                <div class="row row-between" style="margin-bottom:8px;">
                  <span class="text-xs font-bold text-primary">Passenger ${idx + 1}</span>
                  ${
                    idx > 0
                      ? `<button type="button" class="ttd-chip active" data-copy-pax1="${idx}">📋 Same as Pax 1</button>`
                      : ''
                  }
                </div>
                <div class="ttd-grid-2" style="gap:8px;">
                  <div class="input-group" style="grid-column:span 2;">
                    <label class="input-label">Passenger Name</label>
                    <input type="text" class="input-field" data-pax-idx="${idx}" data-pax-field="name" value="${TtdUtils.esc(p.name)}" placeholder="Name" />
                  </div>
                  <div class="input-group"><label class="input-label">Train Date</label><input type="date" class="input-field" data-pax-idx="${idx}" data-pax-field="date" value="${TtdUtils.esc(p.date)}" /></div>
                  <div class="input-group"><label class="input-label">Train Name</label><input type="text" class="input-field" data-pax-idx="${idx}" data-pax-field="trainName" value="${TtdUtils.esc(p.trainName)}" placeholder="Narayanadri" /></div>
                  <div class="input-group"><label class="input-label">Src</label><input type="text" class="input-field" data-pax-idx="${idx}" data-pax-field="src" value="${TtdUtils.esc(p.src)}" placeholder="SC" /></div>
                  <div class="input-group"><label class="input-label">Dest</label><input type="text" class="input-field" data-pax-idx="${idx}" data-pax-field="dest" value="${TtdUtils.esc(p.dest)}" placeholder="TPTY" /></div>
                  <div class="input-group"><label class="input-label">Coach</label><input type="text" class="input-field" data-pax-idx="${idx}" data-pax-field="coach" value="${TtdUtils.esc(p.coach)}" placeholder="B2" /></div>
                  <div class="ttd-grid-2" style="gap:6px;">
                    <div class="input-group"><label class="input-label">Seat</label><input type="text" class="input-field" data-pax-idx="${idx}" data-pax-field="seatNo" value="${TtdUtils.esc(p.seatNo)}" placeholder="42" /></div>
                    <div class="input-group"><label class="input-label">Berth</label>
                      <select class="input-field" data-pax-idx="${idx}" data-pax-field="berth">
                        ${['', 'LB', 'MB', 'UB', 'SL', 'SU'].map((b) => `<option value="${b}" ${p.berth === b ? 'selected' : ''}>${b || '—'}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                  <div class="input-group"><label class="input-label">PNR</label><input type="text" class="input-field font-mono" data-pax-idx="${idx}" data-pax-field="pnr" value="${TtdUtils.esc(p.pnr)}" placeholder="PNR" /></div>
                  <div class="input-group"><label class="input-label">Price (₹)</label><input type="number" class="input-field" data-pax-idx="${idx}" data-pax-field="price" value="${TtdUtils.esc(p.price)}" placeholder="₹" /></div>
                </div>
              </div>`
              )
              .join('')}
          </div>`
        : ''
    }`;

  box.querySelectorAll('[data-leg-status]').forEach((btn) =>
    btn.addEventListener('click', () => {
      AppState[stateKey].status = btn.dataset.legStatus;
      renderTrainForm(containerId, title, stateKey);
    })
  );
  box.querySelector('[data-copy-prev-train]')?.addEventListener('click', () => {
    if (!prevTrain) return;
    AppState[stateKey].passengers.forEach((p) => {
      p.date = prevTrain.date || '';
      p.trainName = prevTrain.trainName || '';
      p.src = prevTrain.src || '';
      p.dest = prevTrain.dest || '';
      p.pnr = prevTrain.pnr || '';
      p.price = prevTrain.price || '';
    });
    renderTrainForm(containerId, title, stateKey);
    AppUI.toast('Copied train details (kept Name, Coach, Seat, Berth)');
  });
  box.querySelectorAll('[data-copy-pax1]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.copyPax1);
      const pax1 = AppState[stateKey].passengers[0];
      const target = AppState[stateKey].passengers[idx];
      if (!pax1 || !target) return;
      target.date = pax1.date || '';
      target.trainName = pax1.trainName || '';
      target.src = pax1.src || '';
      target.dest = pax1.dest || '';
      target.pnr = pax1.pnr || '';
      target.price = pax1.price || '';
      renderTrainForm(containerId, title, stateKey);
      AppUI.toast(`Copied Pax 1 train to Pax ${idx + 1} (kept Name, Coach, Seat, Berth)`);
    })
  );
  box.querySelectorAll('[data-leg-field]').forEach((el) =>
    el.addEventListener('input', () => {
      AppState[stateKey][el.dataset.legField] = el.value;
    })
  );
  box.querySelectorAll('[data-pax-field]').forEach((el) =>
    el.addEventListener('input', () => {
      const idx = Number(el.dataset.paxIdx);
      AppState[stateKey].passengers[idx][el.dataset.paxField] = el.value;
    })
  );
}

async function handleTicketSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('ticket-edit-id').value;
  const existing = AppState.tickets.find((t) => t.id === id);
  const login = AppState.logins.find((l) => l.id === (existing?.loginId || AppState.selectedLoginId));
  const showDetails = AppState.ticketSevaType !== 'VIRTUAL_SEVA' || AppState.ticketVirtualBooked;

  const payload = {
    loginId: login?.id || existing?.loginId,
    mobileNumber: login?.mobileNumber || existing?.mobileNumber,
    sevaType: AppState.ticketSevaType,
    sevaName: document.getElementById('ticket-seva-name').value.trim(),
    tripStatus: document.getElementById('ticket-status').value,
    pilgrims: AppState.ticketPilgrims
      .map((p) => ({ name: p.name.trim(), aadhaar: p.aadhaar.trim() }))
      .filter((p) => p.name || p.aadhaar),
    virtualDarshanBooked:
      AppState.ticketSevaType === 'VIRTUAL_SEVA' ? AppState.ticketVirtualBooked : true,
    darshanDate: showDetails ? document.getElementById('ticket-darshan-date').value : '',
    darshanTime: showDetails ? document.getElementById('ticket-darshan-time').value : '',
    accommodation: showDetails
      ? {
          booked: AppState.ticketAccomBooked,
          location: document.getElementById('accom-location').value.trim(),
          date: document.getElementById('accom-date').value,
          time: document.getElementById('accom-time').value,
          notes: document.getElementById('accom-notes').value.trim()
        }
      : { booked: false, location: '', date: '', time: '', notes: '' },
    trainForward: showDetails ? AppState.trainForward : EMPTY_TRAIN(),
    trainReturn: showDetails ? AppState.trainReturn : EMPTY_TRAIN(),
    notes: document.getElementById('ticket-notes').value.trim()
  };

  if (id) {
    await TtdCloud.update('tickets', id, payload);
  } else {
    await TtdCloud.add('tickets', payload);
  }
  await TtdService.syncAadhaarFromTicket(payload, AppState.aadhaars);
  AppUI.closeModal('ticket-modal');
  AppUI.toast(id ? 'Ticket updated' : 'Ticket saved');
}

// ── Render & Modals: PAC Lockers ──
function renderLockers() {
  const listEl = document.getElementById('lockers-list');
  const visible = AppState.lockers.filter((l) =>
    AppState.lockerFilter === 'all' ? true : l.status === AppState.lockerFilter
  );

  if (!visible.length) {
    listEl.innerHTML = `
      <div class="glass-card" style="padding:28px;text-align:center;border-radius:16px;">
        <div class="text-sm font-bold text-secondary">No PAC lockers here</div>
        <div class="text-xs text-muted mt-1">Track PAC-1/2/3 locker numbers, tokens & pickup times.</div>
      </div>`;
    return;
  }

  listEl.innerHTML = visible
    .map((l) => {
      const isActive = l.status === 'active';
      return `
      <div class="glass-card" style="padding:15px;border-radius:16px;">
        <div class="stack stack-sm">
          <div class="row row-between">
            <div class="ttd-chip-wrap" style="align-items:center;">
              <span class="badge ${isActive ? 'badge-warning' : 'badge-success'}">${
        isActive ? 'Active / Deposited' : 'Collected'
      }</span>
              ${l.linkedMobile ? `<span class="badge" style="background:var(--glass-bg);">${TtdUtils.esc(l.linkedMobile)}</span>` : ''}
            </div>
            <div class="row row-gap-sm">
              <button type="button" class="icon-btn" data-edit-locker="${TtdUtils.esc(l.id)}">✏️</button>
              <button type="button" class="icon-btn" data-del-locker="${TtdUtils.esc(l.id)}">🗑️</button>
            </div>
          </div>
          <div class="text-base font-extrabold text-primary">${TtdUtils.esc(l.pacLocation)}</div>
          <div class="ttd-grid-2">
            <div class="ttd-box"><div class="text-xs text-muted">Locker</div><div class="text-sm font-bold font-mono">${TtdUtils.esc(l.lockerNo || '—')}</div></div>
            <div class="ttd-box"><div class="text-xs text-muted">Aadhaar</div><div class="text-sm font-bold font-mono">${TtdUtils.esc(l.aadhaarNumber || l.tokenNo || '—')}</div></div>
          </div>
          ${l.depositDate ? `<div class="text-xs text-secondary">🕒 Deposited: ${TtdUtils.formatDateTime(l.depositDate, l.depositTime)}</div>` : ''}
          ${l.pickupDate ? `<div class="text-xs text-accent">🕒 Pickup: ${TtdUtils.formatDateTime(l.pickupDate, l.pickupTime)}</div>` : ''}
          ${l.itemsNote ? `<div class="text-xs text-muted" style="font-style:italic;">${TtdUtils.esc(l.itemsNote)}</div>` : ''}
          <button type="button" class="btn btn-secondary btn-sm" data-toggle-locker="${TtdUtils.esc(l.id)}">
            ${isActive ? '✓ Mark as Collected' : '↺ Reopen as Active'}
          </button>
        </div>
      </div>`;
    })
    .join('');

  listEl.querySelectorAll('[data-edit-locker]').forEach((b) =>
    b.addEventListener('click', () => {
      const l = AppState.lockers.find((x) => x.id === b.dataset.editLocker);
      if (l) openLockerModal(l);
    })
  );
  listEl.querySelectorAll('[data-del-locker]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (confirm('Delete this PAC locker record?')) {
        await TtdCloud.remove('lockers', b.dataset.delLocker);
        AppUI.toast('Locker deleted');
      }
    })
  );
  listEl.querySelectorAll('[data-toggle-locker]').forEach((b) =>
    b.addEventListener('click', async () => {
      const l = AppState.lockers.find((x) => x.id === b.dataset.toggleLocker);
      if (l) {
        await TtdCloud.update('lockers', l.id, {
          status: l.status === 'active' ? 'collected' : 'active'
        });
      }
    })
  );
}

function openLockerModal(locker) {
  document.getElementById('locker-edit-id').value = locker?.id || '';
  document.getElementById('locker-modal-title').textContent = locker ? 'Edit PAC Locker' : 'Add PAC Locker';
  document.getElementById('locker-location').value = locker?.pacLocation || 'PAC-1 (Near CRO)';
  document.getElementById('locker-no').value = locker?.lockerNo || '';
  document.getElementById('locker-aadhaar').value = locker?.aadhaarNumber || locker?.tokenNo || '';
  document.getElementById('locker-dep-date').value = locker?.depositDate || '';
  document.getElementById('locker-dep-time').value = locker?.depositTime || '';
  document.getElementById('locker-pick-date').value = locker?.pickupDate || '';
  document.getElementById('locker-pick-time').value = locker?.pickupTime || '';
  document.getElementById('locker-status').value = locker?.status || 'active';
  document.getElementById('locker-notes').value = locker?.itemsNote || '';

  const sel = document.getElementById('locker-linked-mobile');
  sel.innerHTML =
    `<option value="">None</option>` +
    AppState.logins
      .map(
        (l) =>
          `<option value="${TtdUtils.esc(l.mobileNumber)}" ${
            locker?.linkedMobile === l.mobileNumber ? 'selected' : ''
          }>${TtdUtils.esc(l.mobileNumber)}</option>`
      )
      .join('');

  AppUI.openModal('locker-modal');
}

async function handleLockerSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('locker-edit-id').value;
  const payload = {
    pacLocation: document.getElementById('locker-location').value.trim(),
    lockerNo: document.getElementById('locker-no').value.trim(),
    aadhaarNumber: document.getElementById('locker-aadhaar').value.trim(),
    depositDate: document.getElementById('locker-dep-date').value,
    depositTime: document.getElementById('locker-dep-time').value,
    pickupDate: document.getElementById('locker-pick-date').value,
    pickupTime: document.getElementById('locker-pick-time').value,
    linkedMobile: document.getElementById('locker-linked-mobile').value,
    status: document.getElementById('locker-status').value,
    itemsNote: document.getElementById('locker-notes').value.trim()
  };
  if (id) await TtdCloud.update('lockers', id, payload);
  else await TtdCloud.add('lockers', payload);
  await TtdService.syncAadhaarFromLocker(payload, AppState.aadhaars);
  AppUI.closeModal('locker-modal');
  AppUI.toast(id ? 'Locker updated' : 'Locker saved');
}

// ── Render & Modals: Aadhaar (Unlinked 4+4: SD, VSeva, Arjitha, PAC) ──
function renderAadhaars() {
  const container = document.getElementById('aadhaar-table-container');
  const q = AppState.aadhaarSearch.trim().toLowerCase();
  const list = q
    ? AppState.aadhaars.filter(
        (a) =>
          a.aadhaarNumber.toLowerCase().includes(q) ||
          (a.labelName || '').toLowerCase().includes(q)
      )
    : AppState.aadhaars;

  if (!list.length) {
    container.innerHTML = `
      <div class="glass-card" style="padding:28px;text-align:center;border-radius:16px;">
        <div class="text-sm font-bold text-secondary">No Aadhaar entries yet</div>
        <div class="text-xs text-muted mt-1">Add tickets/lockers or tap ↻ Sync / + Aadhaar.</div>
      </div>`;
    return;
  }

  const cell = (dateStr, openStr) => {
    if (!dateStr) return `<span class="text-muted">—</span>`;
    const st = TtdUtils.getCoolingStatus(openStr);
    return `
      <div style="font-weight:600;">${TtdUtils.formatShortDate(openStr)}</div>
      <span class="badge ${st.status === 'open' ? 'badge-success' : 'badge-error'}" style="font-size:10px;padding:2px 6px;">${st.label}</span>`;
  };

  container.innerHTML = `
    <div class="ttd-table-wrap">
      <table class="ttd-table">
        <thead>
          <tr>
            <th class="sticky-col">Aadhaar</th>
            <th>SD</th>
            <th style="color:var(--accent2);">S Open (+31d)</th>
            <th>V Seva</th>
            <th style="color:var(--accent2);">V Open (+31d)</th>
            <th>Arjitha</th>
            <th style="color:var(--accent2);">A Open (+120d)</th>
            <th>PAC</th>
            <th style="color:var(--accent2);">P Open (+31d)</th>
            <th style="text-align:right;">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map((a) => {
              const o = TtdUtils.computeCoolingOpenDates(a);
              return `
              <tr>
                <td class="sticky-col">
                  <div class="font-mono font-bold text-primary">${TtdUtils.esc(a.aadhaarNumber)}</div>
                  <div data-edit-aadhaar="${TtdUtils.esc(a.id)}" style="font-size:11px;cursor:pointer;margin-top:2px;${
                    a.labelName ? 'color:var(--accent2);font-weight:600;' : 'color:var(--text-muted);font-style:italic;'
                  }">${a.labelName ? TtdUtils.esc(a.labelName) : '+ Add name'}</div>
                </td>
                <td class="text-secondary">${TtdUtils.formatShortDate(a.sdDate)}</td>
                <td>${cell(a.sdDate, o.sOpen)}</td>
                <td class="text-secondary">${TtdUtils.formatShortDate(a.vsevaDate)}</td>
                <td>${cell(a.vsevaDate, o.vOpen)}</td>
                <td class="text-secondary">${TtdUtils.formatShortDate(a.arjithaDate)}</td>
                <td>${cell(a.arjithaDate, o.aOpen)}</td>
                <td class="text-secondary">${TtdUtils.formatShortDate(a.pacDate)}</td>
                <td>${cell(a.pacDate, o.pOpen)}</td>
                <td style="text-align:right;">
                  <button type="button" class="icon-btn" data-edit-aadhaar="${TtdUtils.esc(a.id)}">✏️</button>
                  <button type="button" class="icon-btn" data-del-aadhaar="${TtdUtils.esc(a.id)}">🗑️</button>
                </td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>`;

  container.querySelectorAll('[data-edit-aadhaar]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = AppState.aadhaars.find((x) => x.id === b.dataset.editAadhaar);
      if (a) openAadhaarModal(a);
    })
  );
  container.querySelectorAll('[data-del-aadhaar]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (confirm('Remove this Aadhaar from tracker?')) {
        await TtdCloud.remove('aadhaars', b.dataset.delAadhaar);
        AppUI.toast('Aadhaar removed');
      }
    })
  );
}

function openAadhaarModal(item) {
  document.getElementById('aadhaar-edit-id').value = item?.id || '';
  document.getElementById('aadhaar-modal-title').textContent = item ? 'Edit Aadhaar' : 'Add Aadhaar';
  document.getElementById('aadhaar-number').value = item?.aadhaarNumber || '';
  document.getElementById('aadhaar-label-name').value = item?.labelName || '';
  document.getElementById('aadhaar-sd').value = item?.sdDate || '';
  document.getElementById('aadhaar-vseva').value = item?.vsevaDate || '';
  document.getElementById('aadhaar-arjitha').value = item?.arjithaDate || '';
  document.getElementById('aadhaar-pac').value = item?.pacDate || '';
  updateAadhaarPreview();
  AppUI.openModal('aadhaar-modal');
}

function updateAadhaarPreview() {
  const o = TtdUtils.computeCoolingOpenDates({
    sdDate: document.getElementById('aadhaar-sd').value,
    vsevaDate: document.getElementById('aadhaar-vseva').value,
    arjithaDate: document.getElementById('aadhaar-arjitha').value,
    pacDate: document.getElementById('aadhaar-pac').value
  });
  document.getElementById('preview-s-open').textContent = o.sOpen ? TtdUtils.formatShortDate(o.sOpen) : '—';
  document.getElementById('preview-v-open').textContent = o.vOpen ? TtdUtils.formatShortDate(o.vOpen) : '—';
  document.getElementById('preview-a-open').textContent = o.aOpen ? TtdUtils.formatShortDate(o.aOpen) : '—';
  document.getElementById('preview-p-open').textContent = o.pOpen ? TtdUtils.formatShortDate(o.pOpen) : '—';
}

async function handleAadhaarSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('aadhaar-edit-id').value;
  try {
    await TtdService.saveAadhaar(
      id,
      {
        aadhaarNumber: document.getElementById('aadhaar-number').value,
        labelName: document.getElementById('aadhaar-label-name').value,
        sdDate: document.getElementById('aadhaar-sd').value,
        vsevaDate: document.getElementById('aadhaar-vseva').value,
        arjithaDate: document.getElementById('aadhaar-arjitha').value,
        pacDate: document.getElementById('aadhaar-pac').value
      },
      AppState.aadhaars
    );
    AppUI.closeModal('aadhaar-modal');
    AppUI.toast(id ? 'Aadhaar updated' : 'Aadhaar added');
  } catch (err) {
    AppUI.toast(err.message);
  }
}
