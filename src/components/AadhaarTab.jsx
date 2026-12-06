import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  ShieldCheck
} from 'lucide-react';
import {
  createAadhaar,
  updateAadhaar,
  deleteAadhaar
} from '../services/dataService';
import {
  computeCoolingOpenDates,
  getCoolingStatus,
  formatShortDate
} from '../utils/dateUtils';

function StatusCell({ dateStr, openDateStr }) {
  const status = getCoolingStatus(openDateStr);

  if (!dateStr) {
    return <span className="text-stone-400 text-xs">—</span>;
  }

  return (
    <div className="space-y-0.5">
      <div className="text-[11px] font-semibold text-stone-800 whitespace-nowrap">
        {formatShortDate(openDateStr)}
      </div>
      <span
        className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
          status.status === 'open'
            ? 'bg-emerald-100 text-emerald-800'
            : 'bg-red-100 text-red-700'
        }`}
      >
        {status.label}
      </span>
    </div>
  );
}

export default function AadhaarTab({ aadhaars }) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [pacDate, setPacDate] = useState('');
  const [arjithaDate, setArjithaDate] = useState('');
  const [sdDate, setSdDate] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return aadhaars;
    return aadhaars.filter((a) => a.aadhaarNumber.toLowerCase().includes(q));
  }, [aadhaars, search]);

  function openModal(item = null) {
    setEditing(item);
    setAadhaarNumber(item?.aadhaarNumber || '');
    setPacDate(item?.pacDate || '');
    setArjithaDate(item?.arjithaDate || '');
    setSdDate(item?.sdDate || '');
    setError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { aadhaarNumber, pacDate, arjithaDate, sdDate };
      if (editing) {
        await updateAadhaar(editing.id, payload, aadhaars);
      } else {
        await createAadhaar(payload, aadhaars);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save Aadhaar.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (window.confirm(`Remove Aadhaar "${item.aadhaarNumber}" from tracker?`)) {
      await deleteAadhaar(item.id);
    }
  }

  const previewOpen = computeCoolingOpenDates({ pacDate, arjithaDate, sdDate });

  return (
    <div className="space-y-4">
      {/* Unlinked Privacy Notice */}
      <div className="rounded-2xl bg-temple-goldLight border border-temple-gold/40 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-temple-maroonDark">
        <ShieldCheck className="w-4 h-4 shrink-0 text-temple-maroon" />
        <span>
          <strong>Unlinked Tracker:</strong> Aadhaar numbers only (no names or mobiles). Auto-calculates{' '}
          <strong>P Open (+31d)</strong>, <strong>A Open (+120d)</strong>, and{' '}
          <strong>S Open (+31d)</strong>.
        </span>
      </div>

      {/* Search + Add */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Aadhaar digits..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-temple-maroon"
          />
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-temple-maroon text-white text-xs font-bold shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" /> Aadhaar
        </button>
      </div>

      {/* 3 + 3 Column Table (Sticky Aadhaar column for S24 Plus horizontal scroll) */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-stone-600">
            No Aadhaar entries yet.
          </p>
          <p className="text-xs text-stone-500">
            Add Aadhaar numbers to track PAC, Arjitha, and SD cooling-off dates.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-temple-sand text-[10px] font-extrabold uppercase tracking-wider text-stone-700 border-b border-stone-200">
                  <th className="sticky left-0 z-10 bg-temple-sand px-3 py-3 border-r border-stone-200">
                    Aadhaar
                  </th>
                  <th className="px-3 py-3 whitespace-nowrap">PAC</th>
                  <th className="px-3 py-3 whitespace-nowrap text-temple-maroon">
                    P Open (+31d)
                  </th>
                  <th className="px-3 py-3 whitespace-nowrap">Arjitha</th>
                  <th className="px-3 py-3 whitespace-nowrap text-temple-maroon">
                    A Open (+120d)
                  </th>
                  <th className="px-3 py-3 whitespace-nowrap">SD</th>
                  <th className="px-3 py-3 whitespace-nowrap text-temple-maroon">
                    S Open (+31d)
                  </th>
                  <th className="px-2 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filtered.map((item) => {
                  const openDates = computeCoolingOpenDates(item);
                  return (
                    <tr key={item.id} className="hover:bg-stone-50/70">
                      <td className="sticky left-0 z-10 bg-white px-3 py-3 font-mono font-bold text-stone-900 border-r border-stone-100 whitespace-nowrap">
                        {item.aadhaarNumber}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-stone-600">
                        {formatShortDate(item.pacDate)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusCell
                          dateStr={item.pacDate}
                          openDateStr={openDates.pOpen}
                        />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-stone-600">
                        {formatShortDate(item.arjithaDate)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusCell
                          dateStr={item.arjithaDate}
                          openDateStr={openDates.aOpen}
                        />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-stone-600">
                        {formatShortDate(item.sdDate)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusCell
                          dateStr={item.sdDate}
                          openDateStr={openDates.sOpen}
                        />
                      </td>
                      <td className="px-2 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openModal(item)}
                          className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                          aria-label="Edit Aadhaar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                          aria-label="Delete Aadhaar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h2 className="text-lg font-bold text-temple-maroon">
                {editing ? 'Edit Aadhaar Dates' : 'Add Aadhaar (Unlinked)'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Aadhaar Number *
                </label>
                <input
                  type="text"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  placeholder="e.g. 731857119145 or 8503"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 font-mono text-base"
                  required
                />
              </div>

              {/* PAC + P Open */}
              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    PAC Date
                  </label>
                  <input
                    type="date"
                    value={pacDate}
                    onChange={(e) => setPacDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div className="rounded-xl bg-temple-goldLight px-3 py-2">
                  <div className="text-[10px] font-bold uppercase text-temple-maroon">
                    P Open (+31d)
                  </div>
                  <div className="text-xs font-bold text-stone-900">
                    {previewOpen.pOpen ? formatShortDate(previewOpen.pOpen) : '—'}
                  </div>
                </div>
              </div>

              {/* Arjitha + A Open */}
              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Arjitha Date
                  </label>
                  <input
                    type="date"
                    value={arjithaDate}
                    onChange={(e) => setArjithaDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div className="rounded-xl bg-temple-goldLight px-3 py-2">
                  <div className="text-[10px] font-bold uppercase text-temple-maroon">
                    A Open (+120d)
                  </div>
                  <div className="text-xs font-bold text-stone-900">
                    {previewOpen.aOpen ? formatShortDate(previewOpen.aOpen) : '—'}
                  </div>
                </div>
              </div>

              {/* SD + S Open */}
              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    SD Date (300₹)
                  </label>
                  <input
                    type="date"
                    value={sdDate}
                    onChange={(e) => setSdDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div className="rounded-xl bg-temple-goldLight px-3 py-2">
                  <div className="text-[10px] font-bold uppercase text-temple-maroon">
                    S Open (+31d)
                  </div>
                  <div className="text-xs font-bold text-stone-900">
                    {previewOpen.sOpen ? formatShortDate(previewOpen.sOpen) : '—'}
                  </div>
                </div>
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
                  {saving ? 'Saving...' : 'Save Aadhaar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
