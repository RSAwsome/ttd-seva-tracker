import React, { useState, useEffect } from 'react';
import { X, Smartphone, User, FileText } from 'lucide-react';

export default function LoginModal({ isOpen, onClose, onSave, initialData }) {
  const [mobileNumber, setMobileNumber] = useState('');
  const [userName, setUserName] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMobileNumber(initialData?.mobileNumber || '');
      setUserName(initialData?.userName || '');
      setNotes(initialData?.notes || '');
      setError('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!mobileNumber.trim()) {
      setError('Mobile number or Login ID is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ mobileNumber, userName, notes });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save login.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md glass-modal rounded-t-3xl sm:rounded-2xl shadow-2xl p-5">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h2 className="text-lg font-bold text-white">
            {initialData ? 'Edit TTD Login' : 'Add TTD Mobile Login'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#c4c4d4] hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#c4c4d4] mb-1">
              Mobile Number (Primary Key) *
            </label>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-[#7a7a9a] absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. 9989203868 or Surya"
                className="w-full pl-10 pr-3 py-3 rounded-xl glass-input text-base"
                required
              />
            </div>
            {initialData && (
              <p className="text-[11px] text-amber-300 mt-1">
                Editing mobile number will automatically update all tickets under this login.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#c4c4d4] mb-1">
              Account Holder / Label
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#7a7a9a] absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Ramsai / Daddy"
                className="w-full pl-10 pr-3 py-3 rounded-xl glass-input text-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#c4c4d4] mb-1">
              Notes (Optional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-[#7a7a9a] absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Primary family login"
                className="w-full pl-10 pr-3 py-3 rounded-xl glass-input text-base"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-white/15 font-semibold text-[#c4c4d4] active:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#818cf8] text-white font-semibold shadow-lg shadow-[#6c63ff]/25 disabled:opacity-50"
            >
              {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Add Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
