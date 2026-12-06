import React, { useState, useMemo } from 'react';
import {
  Plus,
  Smartphone,
  ChevronRight,
  ArrowLeft,
  Edit3,
  Trash2,
  Search,
  CalendarClock
} from 'lucide-react';
import TicketCard from './TicketCard';
import LoginModal from './LoginModal';
import TicketModal from './TicketModal';
import {
  createLogin,
  updateLogin,
  deleteLogin,
  createTicket,
  updateTicket,
  deleteTicket
} from '../services/dataService';

function sortTicketsByDarshanDate(list) {
  return [...list].sort((a, b) => {
    const aUnbooked = a.sevaType === 'VIRTUAL_SEVA' && !a.virtualDarshanBooked;
    const bUnbooked = b.sevaType === 'VIRTUAL_SEVA' && !b.virtualDarshanBooked;
    if (aUnbooked && !bUnbooked) return -1;
    if (!aUnbooked && bUnbooked) return 1;
    const da = `${a.darshanDate || '9999-99-99'} ${a.darshanTime || '99:99'}`;
    const db = `${b.darshanDate || '9999-99-99'} ${b.darshanTime || '99:99'}`;
    return da.localeCompare(db);
  });
}

export default function LoginsTab({ logins, tickets }) {
  const [selectedLoginId, setSelectedLoginId] = useState(null);
  const [viewAllUpcoming, setViewAllUpcoming] = useState(false);
  const [search, setSearch] = useState('');
  const [sevaFilter, setSevaFilter] = useState('ALL');

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [editingLogin, setEditingLogin] = useState(null);

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);

  const selectedLogin = useMemo(
    () => logins.find((l) => l.id === selectedLoginId) || null,
    [logins, selectedLoginId]
  );

  const filteredLogins = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logins;
    return logins.filter(
      (l) =>
        l.mobileNumber.toLowerCase().includes(q) ||
        (l.userName || '').toLowerCase().includes(q)
    );
  }, [logins, search]);

  const loginTickets = useMemo(() => {
    if (!selectedLogin) return [];
    let list = tickets.filter((t) => t.loginId === selectedLogin.id);
    if (sevaFilter !== 'ALL') {
      list = list.filter((t) => t.sevaType === sevaFilter);
    }
    return sortTicketsByDarshanDate(list);
  }, [tickets, selectedLogin, sevaFilter]);

  const allSortedTickets = useMemo(() => {
    let list = tickets.filter((t) => t.tripStatus !== 'cancelled');
    if (sevaFilter !== 'ALL') {
      list = list.filter((t) => t.sevaType === sevaFilter);
    }
    return sortTicketsByDarshanDate(list);
  }, [tickets, sevaFilter]);

  async function handleSaveLogin(data) {
    if (editingLogin) {
      await updateLogin(editingLogin.id, data, logins);
    } else {
      await createLogin(data, logins);
    }
  }

  async function handleDeleteLogin(login, e) {
    e.stopPropagation();
    const count = tickets.filter((t) => t.loginId === login.id).length;
    const msg = count
      ? `Delete login "${login.mobileNumber}" and its ${count} ticket(s)?`
      : `Delete login "${login.mobileNumber}"?`;
    if (window.confirm(msg)) {
      await deleteLogin(login.id);
      if (selectedLoginId === login.id) setSelectedLoginId(null);
    }
  }

  async function handleSaveTicket(data) {
    if (editingTicket) {
      await updateTicket(editingTicket.id, data);
    } else {
      await createTicket(data);
    }
  }

  async function handleDeleteTicket(ticket) {
    if (window.confirm('Delete this ticket?')) {
      await deleteTicket(ticket.id);
    }
  }

  // --- DRILL-DOWN VIEW ---
  if (selectedLogin || viewAllUpcoming) {
    const listToShow = viewAllUpcoming ? allSortedTickets : loginTickets;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedLoginId(null);
              setViewAllUpcoming(false);
              setSevaFilter('ALL');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#a78bfa] py-1.5 pr-3 rounded-xl active:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4" />
            All Logins
          </button>

          {selectedLogin && (
            <button
              type="button"
              onClick={() => {
                setEditingTicket(null);
                setTicketModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#818cf8] text-white text-xs font-bold shadow-lg shadow-[#6c63ff]/25"
            >
              <Plus className="w-4 h-4" /> Add Ticket
            </button>
          )}
        </div>

        {/* Selected Login Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-[#6c63ff]/30 via-[#14142a] to-[#a78bfa]/20 border border-[#6c63ff]/40 p-4 shadow-lg flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#a78bfa] font-bold">
              {viewAllUpcoming ? 'All Logins Combined' : 'TTD Mobile Login'}
            </div>
            <div className="text-lg font-extrabold text-white">
              {viewAllUpcoming ? 'Upcoming Darshans' : selectedLogin.mobileNumber}
            </div>
            {selectedLogin?.userName && (
              <div className="text-xs text-[#c4c4d4]">
                {selectedLogin.userName}
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-white">{listToShow.length}</div>
            <div className="text-[11px] text-[#c4c4d4]">Tickets</div>
          </div>
        </div>

        {/* Seva Type Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: 'ALL', label: 'All Sevas' },
            { id: 'SED_300', label: '300₹ SED' },
            { id: 'VIRTUAL_SEVA', label: 'Virtual Seva' },
            { id: 'ARJITHA_SEVA', label: 'Arjitha Seva' }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSevaFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition ${
                sevaFilter === f.id
                  ? 'bg-[#6c63ff] text-white border-[#6c63ff] shadow-md shadow-[#6c63ff]/25'
                  : 'bg-white/[0.05] text-[#c4c4d4] border-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Ticket List */}
        {listToShow.length === 0 ? (
          <div className="glass-card rounded-2xl border-dashed p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[#c4c4d4]">
              No tickets found here yet.
            </p>
            {selectedLogin && (
              <button
                type="button"
                onClick={() => {
                  setEditingTicket(null);
                  setTicketModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#818cf8] text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" /> Add First Ticket
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {listToShow.map((t) => (
              <TicketCard
                key={t.id}
                ticket={t}
                showLoginTag={viewAllUpcoming}
                onEdit={(ticket) => {
                  setEditingTicket(ticket);
                  setTicketModalOpen(true);
                }}
                onDelete={handleDeleteTicket}
              />
            ))}
          </div>
        )}

        <TicketModal
          isOpen={ticketModalOpen}
          onClose={() => setTicketModalOpen(false)}
          onSave={handleSaveTicket}
          initialData={editingTicket}
          login={selectedLogin}
        />
      </div>
    );
  }

  // --- TOP STACK VIEW ---
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7a7a9a] absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search mobile or name..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl glass-input text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingLogin(null);
            setLoginModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#818cf8] text-white text-xs font-bold shadow-lg shadow-[#6c63ff]/25 shrink-0"
        >
          <Plus className="w-4 h-4" /> Login
        </button>
      </div>

      {/* Global All Upcoming Trips Shortcut */}
      {tickets.length > 0 && (
        <button
          type="button"
          onClick={() => setViewAllUpcoming(true)}
          className="w-full flex items-center justify-between rounded-2xl bg-[#6c63ff]/15 border border-[#6c63ff]/35 px-4 py-3 text-left active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-[#6c63ff] to-[#a78bfa] text-white">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                All Upcoming Trips ({tickets.filter((t) => t.tripStatus !== 'cancelled').length})
              </div>
              <div className="text-[11px] text-[#c4c4d4]">
                View all sevas sorted by Darshan date
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#a78bfa]" />
        </button>
      )}

      {/* Top Stack Login Cards */}
      {filteredLogins.length === 0 ? (
        <div className="glass-card rounded-2xl border-dashed p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[#c4c4d4]">
            No TTD mobile logins added yet.
          </p>
          <p className="text-xs text-[#7a7a9a]">
            Add a mobile number login (primary key) or load sample data from Settings.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredLogins.map((login) => {
            const loginTix = tickets.filter((t) => t.loginId === login.id);
            const pendingVirtual = loginTix.filter(
              (t) => t.sevaType === 'VIRTUAL_SEVA' && !t.virtualDarshanBooked
            ).length;

            return (
              <div
                key={login.id}
                onClick={() => setSelectedLoginId(login.id)}
                className="w-full glass-card rounded-2xl p-4 shadow-lg flex items-center justify-between gap-3 cursor-pointer active:bg-white/[0.08] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-[#6c63ff]/20 border border-[#6c63ff]/30 text-[#a78bfa] shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-base font-extrabold text-white truncate">
                      {login.mobileNumber}
                    </div>
                    <div className="text-xs text-[#c4c4d4] truncate">
                      {login.userName || 'No label'} · {loginTix.length} ticket
                      {loginTix.length === 1 ? '' : 's'}
                      {pendingVirtual > 0 && (
                        <span className="ml-1.5 text-amber-300 font-semibold">
                          ({pendingVirtual} Virtual pending)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingLogin(login);
                      setLoginModalOpen(true);
                    }}
                    className="p-2 rounded-xl text-[#7a7a9a] hover:text-white hover:bg-white/10"
                    aria-label="Edit login"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteLogin(login, e)}
                    className="p-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/15"
                    aria-label="Delete login"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ChevronRight className="w-5 h-5 text-[#7a7a9a]" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSave={handleSaveLogin}
        initialData={editingLogin}
      />
    </div>
  );
}
