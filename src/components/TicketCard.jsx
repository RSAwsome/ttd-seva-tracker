import React from 'react';
import {
  Calendar,
  Users,
  BedDouble,
  Train,
  Edit3,
  Trash2,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { formatDateTime, formatShortDate } from '../utils/dateUtils';

const SEVA_BADGES = {
  SED_300: {
    label: '300₹ SED',
    bg: 'bg-[#6c63ff]/25 text-[#a78bfa] border border-[#6c63ff]/40'
  },
  VIRTUAL_SEVA: {
    label: 'Virtual Seva',
    bg: 'bg-purple-500/20 text-purple-300 border border-purple-400/35'
  },
  ARJITHA_SEVA: {
    label: 'Arjitha Seva',
    bg: 'bg-amber-500/20 text-amber-300 border border-amber-400/35'
  }
};

function TrainLegSummary({ label, leg }) {
  if (!leg || leg.status === 'cancelled') {
    return (
      <div className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-400/20 rounded-xl px-2.5 py-2">
        <Train className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold">{label}:</span> Cancelled / Not Needed
        </div>
      </div>
    );
  }

  if (leg.status === 'no') {
    return (
      <div className="flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-400/20 rounded-xl px-2.5 py-2">
        <Train className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold">{label}:</span> Not Booked
          {leg.bookingWhenDate ? (
            <span className="ml-1 font-semibold text-amber-200">
              · Book on {formatShortDate(leg.bookingWhenDate)}
            </span>
          ) : (
            <span className="ml-1 text-amber-300/80">· Set booking date</span>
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
    <div className="flex items-start gap-2 text-xs text-emerald-200 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-2">
      <Train className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-400" />
      <div className="space-y-0.5 min-w-0">
        <div className="font-semibold flex flex-wrap items-center gap-x-1.5 text-white">
          <span>{label}:</span>
          {leg.trainName && <span>{leg.trainName}</span>}
          {route && <span className="text-emerald-300">({route})</span>}
        </div>
        <div className="text-[11px] text-emerald-200/85 flex flex-wrap gap-x-2">
          {leg.date && <span>{formatShortDate(leg.date)}</span>}
          {seatInfo && <span>{seatInfo}</span>}
          {leg.pnr && <span className="font-mono">PNR: {leg.pnr}</span>}
          {leg.price && <span>₹{leg.price}</span>}
        </div>
        {leg.passengerName && (
          <div className="text-[11px] text-emerald-300/80 truncate">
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
      className={`glass-card rounded-2xl p-4 space-y-3 shadow-lg ${
        isCancelled
          ? 'border-red-400/30 opacity-80'
          : isVirtualUnbooked
          ? 'border-amber-400/40'
          : ''
      }`}
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badge.bg}`}>
            {badge.label}
          </span>
          {ticket.sevaName && (
            <span className="text-xs font-semibold text-[#f4f4f8]">
              {ticket.sevaName}
            </span>
          )}
          {showLoginTag && ticket.mobileNumber && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-[#c4c4d4]">
              {ticket.mobileNumber}
            </span>
          )}
          {isCancelled && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-400/30">
              <XCircle className="w-3 h-3" /> Cancelled
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(ticket)}
            className="p-2 rounded-xl text-[#c4c4d4] hover:bg-white/10 active:bg-white/15"
            aria-label="Edit ticket"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(ticket)}
            className="p-2 rounded-xl text-red-400 hover:bg-red-500/15 active:bg-red-500/25"
            aria-label="Delete ticket"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Darshan Slot / Virtual Seva Status */}
      {isVirtualUnbooked ? (
        <div className="flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-400/30 px-3 py-2 text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <div className="text-xs font-semibold">
            300₹ Darshan Slot: <span className="underline">Not Booked Yet</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl bg-[#6c63ff]/15 border border-[#6c63ff]/35 px-3 py-2">
          <Calendar className="w-4 h-4 shrink-0 text-[#a78bfa]" />
          <div className="text-sm font-bold text-white">
            {formatDateTime(ticket.darshanDate, ticket.darshanTime)}
          </div>
        </div>
      )}

      {/* Pilgrims */}
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7a7a9a]">
          <Users className="w-3.5 h-3.5" /> Pilgrims ({ticket.pilgrims?.length || 0})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(ticket.pilgrims || []).map((p, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 text-xs bg-white/[0.06] border border-white/10 text-[#f4f4f8] px-2.5 py-1 rounded-lg"
            >
              <span className="font-semibold">{p.name || 'Unnamed'}</span>
              {p.aadhaar && (
                <span className="text-[11px] font-mono text-[#a78bfa]">
                  · {p.aadhaar}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Accommodation & Trains */}
      {!isVirtualUnbooked && (
        <div className="space-y-2 pt-2 border-t border-white/10">
          {ticket.accommodation?.booked ? (
            <div className="flex items-start gap-2 text-xs text-sky-200 bg-sky-500/10 border border-sky-400/25 rounded-xl px-2.5 py-2">
              <BedDouble className="w-3.5 h-3.5 mt-0.5 shrink-0 text-sky-400" />
              <div>
                <span className="font-semibold text-white">Accommodation:</span>{' '}
                {ticket.accommodation.location || 'Booked'} ·{' '}
                {formatDateTime(ticket.accommodation.date, ticket.accommodation.time)}
                {ticket.accommodation.notes && (
                  <div className="text-[11px] text-sky-300/80">{ticket.accommodation.notes}</div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-[#7a7a9a] bg-white/[0.03] border border-white/5 rounded-xl px-2.5 py-2">
              <BedDouble className="w-3.5 h-3.5 shrink-0" />
              <span>NO Accommodation Booked</span>
            </div>
          )}

          <div className="space-y-1.5">
            <TrainLegSummary label="Forward" leg={ticket.trainForward} />
            <TrainLegSummary label="Return" leg={ticket.trainReturn} />
          </div>
        </div>
      )}

      {ticket.notes && (
        <div className="text-[11px] text-[#7a7a9a] italic pt-1">{ticket.notes}</div>
      )}
    </div>
  );
}
