"use client";

import type { Locale } from "@/i18n/routing";

interface SegmentedGroupProps<T extends string> {
  name: string;
  locale: Locale;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** A row of radio buttons drawn as a pill selector. Put it inside a <fieldset> with a <legend>. */
export function SegmentedGroup<T extends string>({
  name,
  locale,
  value,
  options,
  onChange,
}: SegmentedGroupProps<T>) {
  const font =
    locale === "ar"
      ? "font-arabic text-[15px] leading-[1.4]"
      : "font-sans text-[15px] leading-[1.2]";

  return (
    <div className="grid grid-flow-col auto-cols-[minmax(0,1fr)] gap-1 p-1 bg-beige rounded-[6px]">
      {options.map((opt) => {
        const on = opt.value === value;
        return (
          <label
            key={opt.value}
            className={`relative flex items-center justify-center min-h-[46px] px-[10px] py-2 rounded-[4px] text-center cursor-pointer transition-colors duration-200 focus-within:outline-2 focus-within:outline-orange focus-within:outline-offset-1 ${font} ${
              on
                ? "bg-navy text-ivory font-medium"
                : "text-navy/74 font-normal rtl:font-medium"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={on}
              onChange={() => onChange(opt.value)}
              className="absolute inset-0 m-0 opacity-0 cursor-pointer"
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}
