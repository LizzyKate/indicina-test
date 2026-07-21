"use client";

import { ChangeEvent } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="flex gap-2.5 mb-1">
      <input
        type="search"
        placeholder="Search by long URL (min. 3 characters)…"
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) =>
          onChange(e.target.value)
        }
        aria-label="Search URLs"
      />
    </div>
  );
}
