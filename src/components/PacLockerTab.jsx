import React, { useState } from 'react';
import {
  Plus,
  Lock,
  CheckCircle2,
  Edit3,
  Trash2,
  X,
  Clock
} from 'lucide-react';
import { createLocker, updateLocker, deleteLocker } from '../services/dataService';
import { formatDateTime } from '../utils/dateUtils';

const PAC_LOCATIONS = [
  'PAC-1 (Near CRO)',
  'PAC-2 (Near GNC)',
  'PAC-3',
  'PAC-4',
  'Alipiri / Srivari Mettu'
];

export default function PacLockerTab({ lockers, logins }) {
  const [filter, setFilter] = useState('active'); // 'active' | 'collected' | 'all'
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [pacLocation, setPacLocation] = useState('PAC-1 (Near CRO)');
  const [lockerNo, setLockerNo] = useState('');
  const [tokenNo, setTokenNo] = useState('');
  const [depositDate, setDepositDate] = useState('');
  const [depositTime, setDepositTime] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [status, setStatus] = useState('active');
  const [linkedMobile, setLinkedMobile] = useState('');
  const [itemsNote, setItemsNote] = useState('');
  const [saving, setSaving] = useState(false);

  function openModal(item = null) {
    setEditing(item);
    if (item) {
      setPacLocation(item.pacLocation || 'PAC-1 (Near CRO)');
      setLockerNo(item.lockerNo || '');
      setTokenNo(item.tokenNo || '');
      setDepositDate(item.depositDate || '');
      setDepositTime(item.depositTime || '');
      setPickupDate(item.pickupDate || '');
      setPickupTime(item.pickupTime || '');
      setStatus(item.status || 'active');
      setLinkedMobile(item.linkedMobile || '');
      setItemsNote(item.itemsNote || '');
    } else {
      setPacLocation('PAC-1 (Near CRO)');
      setLockerNo('');
      setTokenNo('');
      setDepositDate('');
      setDepositTime('');
      setPickupDate('');
      setPickupTime('');
      setStatus('active');
      setLinkedMobile('');
      setItemsNote('');
    }
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        pacLocation: pacLocation.trim(),
        lockerNo: lockerNo.trim(),
        tokenNo: tokenNo.trim(),
        depositDate,
        depositTime,
        pickupDate,
        pickupTime,
        status,
        linkedMobile: linkedMobile.trim(),
        itemsNote: itemsNote.trim()
      };
      if (editing) {
        await updateLocker(editing.id, payload);
      } else {
        await createLocker(payload);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(locker) {
    await updateLocker(locker.id, {
      status: locker.status === 'active' ? 'collected' : 'active'
    });
  }

  async function handleDelete(locker) {
    if (window.confirm('Delete this PAC locker record?')) {
      await deleteLocker(locker.id);
    }
  }

  const visibleLockers = lockers.filter((l) =>
    filter === 'all' ? true : l.status === filter
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[
            { id: 'active', label: `Active (${lockers.filter((l) => l.status === 'active').length})` },
            { id: 'collected', label: 'Collected' },
            { id: 'all', label: 'All' }
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                filter === f.id
                  ? 'bg-temple-maroon text-white border-temple-maroon'
                  : 'bg-white text-stone-700 border-stone-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-temple-maroon text-white text-xs font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Locker
        </button>
      </div>

      {visibleLockers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center space-y-2">
          <Lock className="w-8 h-8 mx-auto text-stone-300" />
          <p className="text-sm font-semibold text-stone-600">
            No PAC lockers in this view.
          </p>
          <p className="text-xs text-stone-500">
            Track PAC-1/2/3 locker numbers, cloakroom tokens & pickup times.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleLockers.map((locker) => {
            const isActive = locker.status === 'active';
            return (
              <div
                key={locker.id}
                className={`rounded-2xl border bg-white p-4 shadow-xs space-y-2.5 ${
                  isActive ? 'border-amber-300' : 'border-stone-200 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isActive ? 'Active / Deposited' : 'Collected'}
                      </span>
                      {locker.linkedMobile && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                          {locker.linkedMobile}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-stone-900 mt-1">
                      {locker.pacLocation}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openModal(locker)}
                      className="p-2 rounded-xl text-stone-500 hover:bg-stone-100"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(locker)}
                      className="p-2 rounded-xl text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-stone-50 px-3 py-2">
                    <div className="text-[10px] uppercase font-bold text-stone-400">
                      Locker No
                    </div>
                    <div className="font-bold text-stone-900">
                      {locker.lockerNo || '—'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-stone-50 px-3 py-2">
                    <div className="text-[10px] uppercase font-bold text-stone-400">
                      Token / Receipt
                    </div>
                    <div className="font-bold text-stone-900">
                      {locker.tokenNo || '—'}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-stone-600 space-y-1">
                  {locker.depositDate && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-stone-400" />
                      <span>
                        <span className="font-semibold">Deposited:</span>{' '}
                        {formatDateTime(locker.depositDate, locker.depositTime)}
                      </span>
                    </div>
                  )}
                  {locker.pickupDate && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-temple-maroon" />
                      <span>
                        <span className="font-semibold">Pickup:</span>{' '}
                        {formatDateTime(locker.pickupDate, locker.pickupTime)}
                      </span>
                    </div>
                  )}
                  {locker.itemsNote && (
                    <div className="text-stone-500 italic">{locker.itemsNote}</div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleStatus(locker)}
                  className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 active:bg-emerald-100'
                      : 'bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isActive ? 'Mark as Collected' : 'Reopen as Active'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 bg-temple-ivory">
              <h2 className="text-lg font-bold text-temple-maroon">
                {editing ? 'Edit PAC Locker' : 'Add PAC Locker'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-stone-500 hover:bg-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  PAC Location
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {PAC_LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setPacLocation(loc)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                        pacLocation === loc
                          ? 'bg-temple-maroon text-white border-temple-maroon'
                          : 'bg-white text-stone-700 border-stone-300'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={pacLocation}
                  onChange={(e) => setPacLocation(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Locker Number
                  </label>
                  <input
                    type="text"
                    value={lockerNo}
                    onChange={(e) => setLockerNo(e.target.value)}
                    placeholder="e.g. L-104"
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Token / Receipt No
                  </label>
                  <input
                    type="text"
                    value={tokenNo}
                    onChange={(e) => setTokenNo(e.target.value)}
                    placeholder="e.g. TK-882"
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Deposit Date
                  </label>
                  <input
                    type="date"
                    value={depositDate}
                    onChange={(e) => setDepositDate(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Deposit Time
                  </label>
                  <input
                    type="time"
                    value={depositTime}
                    onChange={(e) => setDepositTime(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Expected Pickup Date
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Pickup Time
                  </label>
                  <input
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Linked Login (Optional)
                  </label>
                  <select
                    value={linkedMobile}
                    onChange={(e) => setLinkedMobile(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    <option value="">None</option>
                    {logins.map((l) => (
                      <option key={l.id} value={l.mobileNumber}>
                        {l.mobileNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    <option value="active">Active / Deposited</option>
                    <option value="collected">Collected</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                  Items & Notes
                </label>
                <input
                  type="text"
                  value={itemsNote}
                  onChange={(e) => setItemsNote(e.target.value)}
                  placeholder="e.g. 2 bags (no cash/valuables)"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-stone-300 font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-temple-maroon text-white font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Locker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
