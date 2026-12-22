import { History, Trash2, X } from 'lucide-react';
import { SignalHistoryEntry, getDigitBallSrc } from '../utils/signalEngine';

interface HistorySheetProps {
  open: boolean;
  entries: SignalHistoryEntry[];
  onClose: () => void;
  onClear: () => void;
}

export function HistorySheet({ open, entries, onClose, onClear }: HistorySheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Signal history"
      onClick={onClose}
    >
      <div
        className="drawer-sheet-enter w-full sm:max-w-md max-h-[76dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#10060a] border-t sm:border border-[#ff3a5c]/35 shadow-[0_-12px_40px_rgba(0,0,0,0.8)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (mobile affordance) */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-white/25" aria-hidden="true" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#ff5c78]" />
            <h2 className="text-base font-bold text-white">Signal History</h2>
            <span className="text-xs text-white/55 font-period">({entries.length})</span>
          </div>

          <div className="flex items-center gap-1.5">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-white/80 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#ff6b85]" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close history"
              className="min-w-[36px] min-h-[36px] rounded-lg bg-white/5 hover:bg-white/10 grid place-items-center text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Entries List */}
        <div className="flex-1 overflow-y-auto scrollbar-none divide-y divide-white/8 px-2 py-1">
          {entries.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-sm font-medium text-white/80">No signals recorded yet</p>
              <p className="mt-1 text-xs text-white/50">
                Tap Get Signal in the top video box to record your first prediction.
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 px-2.5 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={getDigitBallSrc(entry.digit)}
                    alt={`Ball ${entry.digit}`}
                    className="w-9 h-9 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-period text-sm font-bold text-white truncate">
                      Period #{entry.shortPeriod}
                    </div>
                    <div className="text-xs text-white/55 font-period truncate">
                      {entry.fullPeriod}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold text-white tracking-wide">
                    {entry.pred}
                  </div>
                  <div className="text-xs text-white/65">
                    {entry.colorName} · #{entry.digit}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
