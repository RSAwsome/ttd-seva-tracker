import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Train, BedDouble, Calendar, Users } from 'lucide-react';

const EMPTY_TRAIN = {
  status: 'no',
  date: '',
  trainName: '',
  passengerName: '',
  src: '',
  dest: '',
  coach: '',
  seatNo: '',
  berth: '',
  pnr: '',
  price: '',
  bookingWhenDate: ''
};

const ACCOM_LOCATIONS = [
  'Tirumala CRO',
  'Tirupati (TPTY)',
  'Srinivasam',
  'Vishnu Nivasam',
  'Madhavam',
  'PAC-1/2/3'
];

function TrainFormSection({ title, leg, onChange }) {
  const update = (field, val) => onChange({ ...leg, [field]: val });

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c4c4d4]">
          <Train className="w-4 h-4 text-[#a78bfa]" />
          {title}
        </div>
        <div className="flex rounded-lg bg-white/10 p-0.5 text-xs font-semibold">
          {[
            { id: 'yes', label: 'Booked' },
            { id: 'no', label: 'No' },
            { id: 'cancelled', label: 'Cancelled' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => update('status', opt.id)}
              className={`px-2.5 py-1 rounded-md transition ${
                leg.status === opt.id
                  ? 'bg-[#6c63ff] text-white shadow-xs'
                  : 'text-[#c4c4d4]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {leg.status === 'no' && (
        <div>
          <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
            Booking When? (Target Booking Date)
          </label>
          <input
            type="date"
            value={leg.bookingWhenDate || ''}
            onChange={(e) => update('bookingWhenDate', e.target.value)}
            className="w-full px-3 py-2 rounded-lg glass-input text-sm"
          />
        </div>
      )}

      {leg.status === 'yes' && (
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              Train Date
            </label>
            <input
              type="date"
              value={leg.date || ''}
              onChange={(e) => update('date', e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              Train Name / No
            </label>
            <input
              type="text"
              value={leg.trainName || ''}
              onChange={(e) => update('trainName', e.target.value)}
              placeholder="Narayanadri"
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              Passenger Name(s)
            </label>
            <input
              type="text"
              value={leg.passengerName || ''}
              onChange={(e) => update('passengerName', e.target.value)}
              placeholder="e.g. Ramsai, Murthy"
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              Source (Src)
            </label>
            <input
              type="text"
              value={leg.src || ''}
              onChange={(e) => update('src', e.target.value)}
              placeholder="SC"
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              Destination (Dest)
            </label>
            <input
              type="text"
              value={leg.dest || ''}
              onChange={(e) => update('dest', e.target.value)}
              placeholder="TPTY"
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              Coach
            </label>
            <input
              type="text"
              value={leg.coach || ''}
              onChange={(e) => update('coach', e.target.value)}
              placeholder="B2"
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                Seat
              </label>
              <input
                type="text"
                value={leg.seatNo || ''}
                onChange={(e) => update('seatNo', e.target.value)}
                placeholder="42"
                className="w-full px-2 py-2 rounded-lg glass-input text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                Berth
              </label>
              <select
                value={leg.berth || ''}
                onChange={(e) => update('berth', e.target.value)}
                className="w-full px-1.5 py-2 rounded-lg glass-input text-sm bg-[#14142a]"
              >
                <option value="">—</option>
                <option value="LB">LB</option>
                <option value="MB">MB</option>
                <option value="UB">UB</option>
                <option value="SL">SL</option>
                <option value="SU">SU</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              PNR Number
            </label>
            <input
              type="text"
              value={leg.pnr || ''}
              onChange={(e) => update('pnr', e.target.value)}
              placeholder="10-digit PNR"
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              Price (₹)
            </label>
            <input
              type="number"
              value={leg.price || ''}
              onChange={(e) => update('price', e.target.value)}
              placeholder="₹"
              className="w-full px-2.5 py-2 rounded-lg glass-input text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function TicketModal({ isOpen, onClose, onSave, initialData, login }) {
  const [sevaType, setSevaType] = useState('SED_300');
  const [sevaName, setSevaName] = useState('');
  const [pilgrims, setPilgrims] = useState([{ name: '', aadhaar: '' }]);
  const [virtualDarshanBooked, setVirtualDarshanBooked] = useState(false);
  const [darshanDate, setDarshanDate] = useState('');
  const [darshanTime, setDarshanTime] = useState('');
  const [tripStatus, setTripStatus] = useState('upcoming');
  const [accommodation, setAccommodation] = useState({
    booked: false,
    date: '',
    time: '',
    location: '',
    notes: ''
  });
  const [trainForward, setTrainForward] = useState({ ...EMPTY_TRAIN });
  const [trainReturn, setTrainReturn] = useState({ ...EMPTY_TRAIN });
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setSevaType(initialData.sevaType || 'SED_300');
      setSevaName(initialData.sevaName || '');
      setPilgrims(
        initialData.pilgrims?.length
          ? initialData.pilgrims
          : [{ name: '', aadhaar: '' }]
      );
      setVirtualDarshanBooked(Boolean(initialData.virtualDarshanBooked));
      setDarshanDate(initialData.darshanDate || '');
      setDarshanTime(initialData.darshanTime || '');
      setTripStatus(initialData.tripStatus || 'upcoming');
      setAccommodation(
        initialData.accommodation || {
          booked: false,
          date: '',
          time: '',
          location: '',
          notes: ''
        }
      );
      setTrainForward({ ...EMPTY_TRAIN, ...(initialData.trainForward || {}) });
      setTrainReturn({ ...EMPTY_TRAIN, ...(initialData.trainReturn || {}) });
      setNotes(initialData.notes || '');
    } else {
      setSevaType('SED_300');
      setSevaName('');
      setPilgrims([{ name: '', aadhaar: '' }]);
      setVirtualDarshanBooked(false);
      setDarshanDate('');
      setDarshanTime('');
      setTripStatus('upcoming');
      setAccommodation({ booked: false, date: '', time: '', location: '', notes: '' });
      setTrainForward({ ...EMPTY_TRAIN });
      setTrainReturn({ ...EMPTY_TRAIN });
      setNotes('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const showTripDetails =
    sevaType !== 'VIRTUAL_SEVA' || virtualDarshanBooked === true;

  function updatePilgrim(idx, field, val) {
    setPilgrims((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: val } : p))
    );
  }

  function addPilgrim() {
    setPilgrims((prev) => [...prev, { name: '', aadhaar: '' }]);
  }

  function removePilgrim(idx) {
    setPilgrims((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedPilgrims = pilgrims
        .map((p) => ({
          name: p.name.trim(),
          aadhaar: p.aadhaar.trim()
        }))
        .filter((p) => p.name || p.aadhaar);

      await onSave({
        loginId: login?.id || initialData?.loginId,
        mobileNumber: login?.mobileNumber || initialData?.mobileNumber,
        sevaType,
        sevaName: sevaName.trim(),
        pilgrims: cleanedPilgrims,
        virtualDarshanBooked:
          sevaType === 'VIRTUAL_SEVA' ? virtualDarshanBooked : true,
        darshanDate: showTripDetails ? darshanDate : '',
        darshanTime: showTripDetails ? darshanTime : '',
        tripStatus,
        accommodation: showTripDetails
          ? accommodation
          : { booked: false, date: '', time: '', location: '', notes: '' },
        trainForward: showTripDetails ? trainForward : { ...EMPTY_TRAIN },
        trainReturn: showTripDetails ? trainReturn : { ...EMPTY_TRAIN },
        notes: notes.trim()
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[92dvh] flex flex-col glass-modal rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-white">
              {initialData ? 'Edit Ticket' : 'Add TTD Ticket'}
            </h2>
            <p className="text-xs text-[#7a7a9a]">
              Login: <span className="font-semibold text-[#a78bfa]">{login?.mobileNumber}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#c4c4d4] hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Seva Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#c4c4d4] mb-2">
              Seva / Ticket Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'SED_300', label: '300₹ SED' },
                { id: 'VIRTUAL_SEVA', label: 'Virtual Seva' },
                { id: 'ARJITHA_SEVA', label: 'Arjitha Seva' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSevaType(t.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition ${
                    sevaType === t.id
                      ? 'bg-[#6c63ff] text-white border-[#6c63ff] shadow-md shadow-[#6c63ff]/25'
                      : 'bg-white/[0.05] text-[#c4c4d4] border-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Seva Name & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                Seva Name (Optional)
              </label>
              <input
                type="text"
                value={sevaName}
                onChange={(e) => setSevaName(e.target.value)}
                placeholder={
                  sevaType === 'VIRTUAL_SEVA'
                    ? 'e.g. Kalyanotsavam'
                    : sevaType === 'ARJITHA_SEVA'
                    ? 'e.g. Suprabhatam'
                    : 'e.g. Special Entry'
                }
                className="w-full px-3 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                Trip Status
              </label>
              <select
                value={tripStatus}
                onChange={(e) => setTripStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl glass-input text-sm bg-[#14142a]"
              >
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled Trip</option>
              </select>
            </div>
          </div>

          {/* Pilgrims */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c4c4d4]">
                <Users className="w-4 h-4 text-[#a78bfa]" />
                Pilgrims & Aadhaar
              </label>
              <button
                type="button"
                onClick={addPilgrim}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#a78bfa] px-2.5 py-1 rounded-lg bg-[#6c63ff]/20 border border-[#6c63ff]/30"
              >
                <Plus className="w-3.5 h-3.5" /> Add Person
              </button>
            </div>
            <div className="space-y-2">
              {pilgrims.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => updatePilgrim(idx, 'name', e.target.value)}
                    placeholder="Name (e.g. Ramsai)"
                    className="flex-1 px-3 py-2.5 rounded-xl glass-input text-sm"
                  />
                  <input
                    type="text"
                    value={p.aadhaar}
                    onChange={(e) => updatePilgrim(idx, 'aadhaar', e.target.value)}
                    placeholder="Aadhaar / Last 4"
                    className="w-36 px-3 py-2.5 rounded-xl glass-input text-sm font-mono"
                  />
                  {pilgrims.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePilgrim(idx)}
                      className="p-2 text-red-400 hover:bg-red-500/15 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Special Virtual Seva Toggle */}
          {sevaType === 'VIRTUAL_SEVA' && (
            <div className="rounded-2xl border border-purple-400/35 bg-purple-500/15 p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-white">
                  300₹ Darshan Booked?
                </div>
                <div className="text-[11px] text-purple-200/80">
                  Only ask Date/Time, Accommodation & Trains if booked
                </div>
              </div>
              <div className="flex rounded-xl bg-black/30 p-1 text-xs font-bold shrink-0">
                <button
                  type="button"
                  onClick={() => setVirtualDarshanBooked(false)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    !virtualDarshanBooked
                      ? 'bg-white/20 text-white'
                      : 'text-purple-200/70'
                  }`}
                >
                  No
                </button>
                <button
                  type="button"
                  onClick={() => setVirtualDarshanBooked(true)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    virtualDarshanBooked
                      ? 'bg-purple-500 text-white'
                      : 'text-purple-200/70'
                  }`}
                >
                  Yes
                </button>
              </div>
            </div>
          )}

          {showTripDetails && (
            <>
              <div className="rounded-xl border border-[#6c63ff]/35 bg-[#6c63ff]/15 p-3 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#a78bfa]">
                  <Calendar className="w-4 h-4" />
                  Darshan Date & Time
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="date"
                    value={darshanDate}
                    onChange={(e) => setDarshanDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm"
                  />
                  <input
                    type="time"
                    value={darshanTime}
                    onChange={(e) => setDarshanTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm"
                  />
                </div>
              </div>

              {/* Accommodation */}
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#c4c4d4]">
                    <BedDouble className="w-4 h-4 text-[#a78bfa]" />
                    Accommodation
                  </div>
                  <div className="flex rounded-lg bg-white/10 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() =>
                        setAccommodation((a) => ({ ...a, booked: false }))
                      }
                      className={`px-3 py-1 rounded-md ${
                        !accommodation.booked
                          ? 'bg-white/20 text-white'
                          : 'text-[#c4c4d4]'
                      }`}
                    >
                      No
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAccommodation((a) => ({ ...a, booked: true }))
                      }
                      className={`px-3 py-1 rounded-md ${
                        accommodation.booked
                          ? 'bg-[#6c63ff] text-white'
                          : 'text-[#c4c4d4]'
                      }`}
                    >
                      Booked
                    </button>
                  </div>
                </div>

                {accommodation.booked && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {ACCOM_LOCATIONS.map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() =>
                            setAccommodation((a) => ({ ...a, location: loc }))
                          }
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                            accommodation.location === loc
                              ? 'bg-sky-500 text-white border-sky-400'
                              : 'bg-white/[0.05] text-[#c4c4d4] border-white/15'
                          }`}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={accommodation.location}
                      onChange={(e) =>
                        setAccommodation((a) => ({ ...a, location: e.target.value }))
                      }
                      placeholder="Where? (e.g. Tirumala CRO / TPTY)"
                      className="w-full px-3 py-2 rounded-lg glass-input text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                          Reporting Date
                        </label>
                        <input
                          type="date"
                          value={accommodation.date || ''}
                          onChange={(e) =>
                            setAccommodation((a) => ({ ...a, date: e.target.value }))
                          }
                          className="w-full px-2.5 py-2 rounded-lg glass-input text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
                          Reporting Time
                        </label>
                        <input
                          type="time"
                          value={accommodation.time || ''}
                          onChange={(e) =>
                            setAccommodation((a) => ({ ...a, time: e.target.value }))
                          }
                          className="w-full px-2.5 py-2 rounded-lg glass-input text-sm"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={accommodation.notes || ''}
                      onChange={(e) =>
                        setAccommodation((a) => ({ ...a, notes: e.target.value }))
                      }
                      placeholder="Room / Sub-enquiry / Ref notes"
                      className="w-full px-3 py-2 rounded-lg glass-input text-sm"
                    />
                  </div>
                )}
              </div>

              <TrainFormSection
                title="Forward Train Ticket"
                leg={trainForward}
                onChange={setTrainForward}
              />
              <TrainFormSection
                title="Return Train Ticket"
                leg={trainReturn}
                onChange={setTrainReturn}
              />
            </>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-[#c4c4d4] mb-1">
              General Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any extra reminder..."
              className="w-full px-3 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="flex gap-3 pt-2 pb-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-white/15 font-semibold text-[#c4c4d4]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6c63ff] to-[#818cf8] text-white font-semibold shadow-lg shadow-[#6c63ff]/25 disabled:opacity-50"
            >
              {saving ? 'Saving...' : initialData ? 'Update Ticket' : 'Save Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
