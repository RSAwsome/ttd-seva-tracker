import React from 'react';
import {
  Calendar,
  Users,
  BedDouble,
  Train,
  Edit3,
  Trash2,
  AlertCircle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { formatDateTime, formatShortDate } from '../utils/dateUtils';

const SEVA_BADGES = {
  SED_300: { label: '300₹ SED', bg: 'bg-temple-maroon text-white' },
  VIRTUAL_SEVA: { label: 'Virtual Seva', bg: 'bg-purple-700 text-white' },
  ARJITHA_SEVA: { label: 'Arjitha Seva', bg: 'bg-amber-700 text-white' }
};

function TrainLegSummary({ label, leg }) {
  if (!leg || leg.status === 'cancelled') {
    return (
      <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 rounded-lg px-2.5 py-1.5">
        <Train className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold">{label}:</span> Cancelled / Not Needed
        </div>
      </div>
    );
  }

  if (leg.status === 'no') {
    return (
      <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 rounded-lg px-2.5 py-1.5">
        <Train className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold">{label}:</span> Not Booked
          {leg.bookingWhenDate ? (
            <span className="ml-1 font-medium text-amber-900">
              · Book on {formatShortDate(leg.bookingWhenDate)}
            </span>
          ) : (
            <span className="ml-1 text-amber-700">· Set booking date</span>
          )}
        </div>
      </div>
    );
  }

  const route = [leg.src, leg.dest].filter(Boolean).join(' → ');
  const seatInfo = [
    leg.coach && `Coach ${leg.coach}`,
    leg.seatNo && `Seat ${leg.seatNo}`,
    leg.berth
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex items-start gap-2 text-xs text-emerald-900 bg-emerald-50 rounded-lg px-2.5 py-1.5">
      <Train className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-700" />
      <div className="space-y-0.5 min-w-0">
        <div className="font-semibold flex flex-wrap items-center gap-x-1.5">
          <span>{label}:</span>
          {leg.trainName && <span>{leg.trainName}</span>}
          {route && <span className="text-emerald-700">({route})</span>}
        </div>
        <div className="text-[11px] text-emerald-800 flex flex-wrap gap-x-2">
          {leg.date && <span>{formatShortDate(leg.date)}</span>}
          {seatInfo && <span>{seatInfo}</span>}
          {leg.pnr && <span>PNR: {leg.pnr}</span>}
          {leg.price && <span>₹{leg.price}</span>}
        </div>
        {leg.passengerName && (
          <div className="text-[11px] text-emerald-700 truncate">
            Pax: {leg.passengerName}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TicketCard({ ticket, showLoginTag, onEdit, onDelete }) {
  const badge = SEVA_BADGES[ticket.sevaType] || SEVA_BADGES.SED_300;
  const isVirtualUnbooked =
    ticket.sevaType === 'VIRTUAL_SEVA' && !ticket.virtualDarshanBooked;
  const isCancelled = ticket.tripStatus === 'cancelled';

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm p-4 space-y-3 ${
        isCancelled
          ? 'border-red-200 opacity-85'
          : isVirtualUnbooked
          ? 'border-amber-300'
          : 'border-stone-200'
      }`}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badge.bg}`}>
            {badge.label}
          </span>
          {ticket.sevaName && (
            <span className="text-xs font-semibold text-stone-700">
              {ticket.sevaName}
            </span>
          )}
          {showLoginTag && ticket.mobileNumber && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
              {ticket.mobileNumber}
            </span>
          )}
          {isCancelled && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
              <XCircle className="w-3 h-3" /> Cancelled
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(ticket)}
            className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 active:bg-stone-200"
            aria-label="Edit ticket"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(ticket)}
            className="p-2 rounded-xl text-red-500 hover:bg-red-50 active:bg-red-100"
            aria-label="Delete ticket"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Darshan Slot / Virtual Seva Status */}
      {isVirtualUnbooked ? (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <div className="text-xs font-semibold">
            300₹ Darshan Slot: <span className="underline">Not Booked Yet</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl bg-temple-goldLight border border-temple-gold/30 px-3 py-2">
          <Calendar className="w-4 h-4 shrink-0 text-temple-maroon" />
          <div className="text-sm font-bold text-temple-maroonDark">
            {formatDateTime(ticket.darshanDate, ticket.darshanTime)}
          </div>
        </div>
      )}

      {/* Pilgrims */}
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          <Users className="w-3.5 h-3.5" /> Pilgrims ({ticket.pilgrims?.length || 0})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(ticket.pilgrims || []).map((p, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 text-xs bg-stone-100 text-stone-800 px-2.5 py-1 rounded-lg"
            >
              <span className="font-semibold">{p.name || 'Unnamed'}</span>
              {p.aadhaar && (
                <span className="text-[11px] font-mono text-stone-500">
                  · {p.aadhaar}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Accommodation & Trains (Only shown if NOT Virtual-Unbooked) */}
      {!isVirtualUnbooked && (
        <div className="space-y-2 pt-1 border-t border-stone-100">
          {/* Accommodation */}
          {ticket.accommodation?.booked ? (
            <div className="flex items-start gap-2 text-xs text-sky-900 bg-sky-50 rounded-lg px-2.5 py-1.5">
              <BedDouble className="w-3.5 h-3.5 mt-0.5 shrink-0 text-sky-700" />
              <div>
                <span className="font-semibold">Accommodation:</span>{' '}
                {ticket.accommodation.location || 'Booked'} ·{' '}
                {formatDateTime(ticket.accommodation.date, ticket.accommodation.time)}
                {ticket.accommodation.notes && (
                  <div className="text-[11px] text-sky-700">{ticket.accommodation.notes}</div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-stone-600 bg-stone-50 rounded-lg px-2.5 py-1.5">
              <BedDouble className="w-3.5 h-3.5 shrink-0 text-stone-400" />
              <span>NO Accommodation Booked</span>
            </div>
          )}

          {/* Trains: Forward & Return */}
          <div className="space-y-1.5">
            <TrainLegSummary label="Forward" leg={ticket.trainForward} />
            <TrainLegSummary label="Return" leg={ticket.trainReturn} />
          </div>
        </div>
      )}

      {ticket.notes && (
        <div className="text-[11px] text-stone-500 italic pt-1">{ticket.notes}</div>
      )}
    </div>
  );
}
