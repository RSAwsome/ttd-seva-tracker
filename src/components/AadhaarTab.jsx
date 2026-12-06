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
    return <span className="text-[#7a7a9a] text-xs">—</span>;
  }

  return (
    <div className="space-y-0.5">
      <div className="text-[11px] font-semibold text-white whitespace-nowrap">
        {formatShortDate(openDateStr)}
      </div>
      <span
        className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
          status.status === 'open'
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
            : 'bg-red-500/20 text-red-300 border border-red-400/30'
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
      <div className="rounded-2xl bg-[#6c63ff]/15 border border-[#6c63ff]/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-[#c4c4d4]">
        <ShieldCheck className="w-4 h-4 shrink-0 text-[#a78bfa]" />
        <span>
          <strong className="text-white">Unlinked Tracker:</strong> Aadhaar numbers only (no names or mobiles).{' '}
          <strong className="text-[#a78bfa]">P Open (+31d)</strong>,{' '}
          <strong className="text-[#a78bfa]">A Open (+120d)</strong>,{' '}
          <strong className="text-[#a78bfa]">S Open (+31d)</strong>.
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7a7a9a] absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Aadhaar digits..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl glass-input text-sm font-mono"
          />
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#818cf8] text-white text-xs font-bold shadow-lg shadow-[#6c63ff]/25 shrink-0"
        >
          <Plus className="w-4 h-4" /> Aadhaar
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl border-dashed p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[#c4c4d4]">
            No Aadhaar entries yet.
          </p>
          <p className="text-xs text-[#7a7a9a]">
            Add Aadhaar numbers to track PAC, Arjitha, and SD cooling-off dates.
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.06] text-[10px] font-extrabold uppercase tracking-wider text-[#c4c4d4] border-b border-white/10">
                  <th className="sticky left-0 z-10 bg-[#14142a] px-3 py-3 border-r border-white/10">
                    Aadhaar
                  </th>
                  <th className="px-3 py-3 whitespace-nowrap">PAC</th>
                  <th className="px-3 py-3 whitespace-nowrap text-[#a78bfa]">
                    P Open (+31d)
                  </th>
                  <th className="px-3 py-3 whitespace-nowrap">Arjitha</th>
                  <th className="px-3 py-3 whitespace-nowrap text-[#a78bfa]">
                    A Open (+120d)
                  </th>
                  <th className="px-3 py-3 whitespace-nowrap">SD</th>
                  <th className="px-3 py-3 whitespace-nowrap text-[#a78bfa]">
                    S Open (+31d)
                  </th>
                  <th className="px-2 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-xs">
                {filtered.map((item) => {
                  const openDates = computeCoolingOpenDates(item);
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.04]">
                      <td className="sticky left-0 z-10 bg-[#14142a] px-3 py-3 font-mono font-bold text-white border-r border-white/10 whitespace-nowrap">
                        {item.aadhaarNumber}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-[#c4c4d4]">
                        {formatShortDate(item.pacDate)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusCell
                          dateStr={item.pacDate}
                          openDateStr={openDates.pOpen}
                        />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-[#c4c4d4]">
                        {formatShortDate(item.arjithaDate)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusCell
                          dateStr={item.arjithaDate}
                          openDateStr={openDates.aOpen}
                        />
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-[#c4c4d4]">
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
                          className="p-1.5 rounded-lg text-[#c4c4d4] hover:bg-white/10"
                          aria-label="Edit Aadhaar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/15"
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
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md glass-modal rounded-t-3xl sm:rounded-2xl shadow-2xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">
                {editing ? 'Edit Aadhaar Dates' : 'Add Aadhaar (Unlinked)'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-[#c4c4d4] hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/30 text-red-300 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#c4c4d4] mb-1">
                  Aadhaar Number *
                </label>
                <input
                  type="text"
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value)}
                  placeholder="e.g. 731857119145 or 8503"
                  className="w-full px-3 py-2.5 rounded-xl glass-input font-mono text-base"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                    PAC Date
                  </label>
                  <input
                    type="date"
                    value={pacDate}
                    onChange={(e) => setPacDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl glass-input text-sm"
                  />
                </div>
                <div className="rounded-xl bg-[#6c63ff]/15 border border-[#6c63ff]/30 px-3 py-2">
                  <div className="text-[10px] font-bold uppercase text-[#a78bfa]">
                    P Open (+31d)
                  </div>
                  <div className="text-xs font-bold text-white">
                    {previewOpen.pOpen ? formatShortDate(previewOpen.pOpen) : '—'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                    Arjitha Date
                  </label>
                  <input
                    type="date"
                    value={arjithaDate}
                    onChange={(e) => setArjithaDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl glass-input text-sm"
                  />
                </div>
                <div className="rounded-xl bg-[#6c63ff]/15 border border-[#6c63ff]/30 px-3 py-2">
                  <div className="text-[10px] font-bold uppercase text-[#a78bfa]">
                    A Open (+120d)
                  </div>
                  <div className="text-xs font-bold text-white">
                    {previewOpen.aOpen ? formatShortDate(previewOpen.aOpen) : '—'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                    SD Date (300₹)
                  </label>
                  <input
                    type="date"
                    value={sdDate}
                    onChange={(e) => setSdDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl glass-input text-sm"
                  />
                </div>
                <div className="rounded-xl bg-[#6c63ff]/15 border border-[#6c63ff]/30 px-3 py-2">
                  <div className="text-[10px] font-bold uppercase text-[#a78bfa]">
                    S Open (+31d)
                  </div>
                  <div className="text-xs font-bold text-white">
                    {previewOpen.sOpen ? formatShortDate(previewOpen.sOpen) : '—'}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-white/15 font-semibold text-[#c4c4d4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#818cf8] text-white font-semibold shadow-lg shadow-[#6c63ff]/25"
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
