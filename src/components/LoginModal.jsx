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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-5 animate-in slide-in-from-bottom duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <h2 className="text-lg font-bold text-temple-maroon">
            {initialData ? 'Edit TTD Login' : 'Add TTD Mobile Login'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-stone-500 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Mobile Number (Primary Key) *
            </label>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. 9989203868 or Surya"
                className="w-full pl-10 pr-3 py-3 rounded-xl border border-stone-300 text-base focus:outline-none focus:ring-2 focus:ring-temple-maroon"
                required
              />
            </div>
            {initialData && (
              <p className="text-[11px] text-amber-700 mt-1">
                Editing mobile number will automatically update all tickets under this login.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Account Holder / Label
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Ramsai / Daddy"
                className="w-full pl-10 pr-3 py-3 rounded-xl border border-stone-300 text-base focus:outline-none focus:ring-2 focus:ring-temple-maroon"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Notes (Optional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Primary family login"
                className="w-full pl-10 pr-3 py-3 rounded-xl border border-stone-300 text-base focus:outline-none focus:ring-2 focus:ring-temple-maroon"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-stone-300 font-semibold text-stone-700 active:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-temple-maroon text-white font-semibold active:bg-temple-maroonDark disabled:opacity-50"
            >
              {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Add Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
