import React, { useEffect, useState } from 'react';
import { PlusCircle, Check, Calendar, X, ArrowUpRight } from 'lucide-react';
import type { ItineraryDay, LanguageMode, TimeSlot } from '../../types';
import { getLocalized, t } from '../../logic/i18n';

interface AddToItineraryPickerProps {
  days: ItineraryDay[];
  lang: LanguageMode;
  defaultDayId?: string;
  onAdd: (dayId: string, slot: TimeSlot) => void;
  onViewDay?: (dayId: string) => void;
  compact?: boolean;
}

const SLOTS: { id: TimeSlot; icon: string; en: string; zh: string }[] = [
  { id: 'morning', icon: '🌅', en: 'Morning', zh: '上午' },
  { id: 'afternoon', icon: '☀️', en: 'Afternoon', zh: '下午' },
  { id: 'evening', icon: '🌙', en: 'Evening', zh: '晚間' },
];

export const AddToItineraryPicker: React.FC<AddToItineraryPickerProps> = ({
  days,
  lang,
  defaultDayId,
  onAdd,
  onViewDay,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedDayId, setSelectedDayId] = useState<string>(
    defaultDayId || days[0]?.id || 'day-1'
  );
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot>('afternoon');
  const [addedInfo, setAddedInfo] = useState<{ dayId: string; dayNumber: number; slot: TimeSlot } | null>(
    null
  );

  useEffect(() => {
    if (defaultDayId) {
      setSelectedDayId(defaultDayId);
    }
  }, [defaultDayId]);

  const activeDay = days.find((d) => d.id === selectedDayId) ?? days[0];

  const handleConfirm = () => {
    if (!activeDay) return;
    onAdd(activeDay.id, selectedSlot);
    setAddedInfo({ dayId: activeDay.id, dayNumber: activeDay.dayNumber, slot: selectedSlot });
    setOpen(false);
  };

  const slotLabel = SLOTS.find((s) => s.id === selectedSlot);

  return (
    <div className={compact ? 'inline-block w-full' : 'w-full'}>
      {/* Trigger Button Row */}
      {!open && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setAddedInfo(null);
              setOpen(true);
            }}
            className={
              compact
                ? 'inline-flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1 text-[10px] font-extrabold text-white hover:bg-orange-500 transition'
                : `flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    addedInfo
                      ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                      : 'bg-orange-600 text-white hover:bg-orange-500'
                  }`
            }
          >
            {addedInfo ? (
              <>
                <Check className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
                {t(`Added to Day ${addedInfo.dayNumber}!`, `已加入 Day ${addedInfo.dayNumber}！`, lang)}
              </>
            ) : (
              <>
                <PlusCircle className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
                {t('Add to Itinerary', '加入行程（選天數）', lang)}
              </>
            )}
          </button>

          {addedInfo && onViewDay && (
            <button
              type="button"
              onClick={() => onViewDay(addedInfo.dayId)}
              className="inline-flex items-center gap-0.5 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-[11px] font-extrabold text-emerald-800 hover:bg-emerald-600 hover:text-white transition shrink-0"
            >
              {t(`Day ${addedInfo.dayNumber}`, `看 Day ${addedInfo.dayNumber}`, lang)}
              <ArrowUpRight className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      {/* Inline Day + Slot Selector Panel */}
      {open && (
        <div className="rounded-xl border-2 border-orange-400 bg-orange-50/90 p-2.5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-orange-950">
              <Calendar className="h-3.5 w-3.5 text-orange-600" />
              {t('Choose Day & Time Slot', '選擇要加入的天數與時段', lang)}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-0.5 text-orange-700 hover:bg-orange-200/70"
              aria-label="Close"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Day Chips */}
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
            {days.map((d) => {
              const selected = d.id === activeDay?.id;
              const shortDate = d.date.slice(5).replace('-', '/');
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDayId(d.id)}
                  className={`rounded-lg border px-1 py-1 text-center transition ${
                    selected
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-orange-200 bg-white text-slate-700 hover:border-orange-400'
                  }`}
                >
                  <div className="text-[10px] font-black leading-tight">D{d.dayNumber}</div>
                  <div
                    className={`text-[9px] font-semibold leading-tight ${
                      selected ? 'text-orange-300' : 'text-slate-500'
                    }`}
                  >
                    {shortDate}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Title Hint */}
          {activeDay && (
            <p className="text-[10px] font-bold text-slate-700 truncate bg-white/80 rounded-md px-2 py-1 border border-orange-200/70">
              Day {activeDay.dayNumber} ({activeDay.date})：{getLocalized(activeDay.title, lang)}
            </p>
          )}

          {/* Time Slot Selector */}
          <div className="grid grid-cols-3 gap-1">
            {SLOTS.map((sl) => {
              const selected = sl.id === selectedSlot;
              return (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => setSelectedSlot(sl.id)}
                  className={`rounded-lg border py-1 text-[10px] font-extrabold transition ${
                    selected
                      ? 'border-orange-600 bg-orange-600 text-white'
                      : 'border-orange-200 bg-white text-slate-700 hover:border-orange-400'
                  }`}
                >
                  {sl.icon} {t(sl.en, sl.zh, lang)}
                </button>
              );
            })}
          </div>

          {/* Confirm Button */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-700 transition"
            >
              <Check className="h-3.5 w-3.5" />
              {activeDay && slotLabel
                ? t(
                    `Confirm: Day ${activeDay.dayNumber} (${slotLabel.en})`,
                    `確認加入 Day ${activeDay.dayNumber} · ${slotLabel.zh}`,
                    lang
                  )
                : t('Confirm Add', '確認加入', lang)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
