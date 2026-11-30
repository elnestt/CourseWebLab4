import { useState } from 'react';
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { Check, ChevronsUpDown } from 'lucide-react';

export interface SelectOption {
  id: number | string;
  label: string;
}

interface SearchableSelectProps {
  label?: string;
  options: SelectOption[];
  value: number | string | null;
  onChange: (value: number | string) => void;
  placeholder?: string;
}

export default function SearchableSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Оберіть або введіть назву...',
}: SearchableSelectProps) {
  const [query, setQuery] = useState('');
  const selected = options.find((o) => String(o.id) === String(value)) ?? null;

  const filtered =
    query === ''
      ? options.slice(0, 30)
      : options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())).slice(0, 30);

  return (
    <div className="w-full">
      {label && (
        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80">
          {label}
        </label>
      )}
      <Combobox
        value={selected}
        onChange={(opt) => opt && onChange(opt.id)}
        onClose={() => setQuery('')}
      >
        <div className="relative">
          <ComboboxInput
            displayValue={(opt: SelectOption | null) => opt?.label ?? ''}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="h-10 w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] pr-10 pl-3.5 text-sm text-[#2b1d12] outline-none focus:border-amber-600 dark:border-amber-500/25 dark:bg-[#1c130c] dark:text-amber-50"
          />
          <ComboboxButton className="absolute inset-y-0 right-0 flex items-center pr-3 text-amber-700 dark:text-amber-300">
            <ChevronsUpDown className="h-4 w-4" />
          </ComboboxButton>
          <ComboboxOptions className="parchment-card absolute z-40 mt-1 max-h-60 w-full overflow-auto rounded-xl p-1 shadow-xl empty:invisible">
            {filtered.map((opt) => (
              <ComboboxOption
                key={opt.id}
                value={opt}
                className="group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold data-focus:bg-amber-700 data-focus:text-amber-50"
              >
                <span className="truncate">{opt.label}</span>
                <Check className="hidden h-3.5 w-3.5 group-data-selected:block" />
              </ComboboxOption>
            ))}
          </ComboboxOptions>
        </div>
      </Combobox>
    </div>
  );
}