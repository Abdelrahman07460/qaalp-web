"use client";

import { useQuote, type PickPreset } from "@/components/home/QuoteContext";

export function PickQuoteButton({
  preset,
  className,
  children,
}: {
  preset: PickPreset;
  className: string;
  children: React.ReactNode;
}) {
  const { pickPreset } = useQuote();

  return (
    <a
      href="#quote"
      data-pick={preset}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        pickPreset(preset);
      }}
    >
      {children}
    </a>
  );
}
