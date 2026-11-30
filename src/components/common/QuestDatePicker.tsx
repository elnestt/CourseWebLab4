import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { Calendar as CalendarIcon } from 'lucide-react';
import 'react-day-picker/style.css';

interface QuestDatePickerProps {
  label?: string;
  value?: string;
  onChange: (isoDate: string) => void;
}

export default function QuestDatePicker({ label = 'Дата походу', value, onChange }: QuestDatePickerProps) {
  const [open, setOpen] = useState(false);
  const selectedDate = value ? new Date(value) : undefined;

  return (
    <div className="relative">
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-amber-900/25 bg-[#fdf8ee] px-3.5 text-sm text-[#2b1d12] dark:border-amber-500/25 dark:bg-[#1c130c] dark:text-amber-50"
      >
        <span>
          {selectedDate ? selectedDate.toLocaleDateString('uk-UA') : 'Оберіть дату у календарі'}
        </span>
        <CalendarIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
      </button>

      {open && (
        <div className="parchment-card absolute z-40 mt-2 rounded-2xl p-3 shadow-2xl">
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={(date) => {
              if (date) {
                onChange(date.toISOString().slice(0, 10));
                setOpen(false);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}