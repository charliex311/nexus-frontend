import React from "react";
import { Search, X } from "lucide-react";

export default function SearchBar({ value, onChange, directoryColor }) {
  return (
    <div className="relative md-elevation-2 rounded-lg bg-white overflow-hidden">
      <Search 
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" 
        style={{ color: 'var(--md-text-secondary)' }}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search..."
        className="w-full pl-10 pr-10 py-3 border-0 focus:outline-none focus:ring-2 focus:ring-offset-0 text-sm"
        style={{ 
          color: 'var(--md-text-primary)',
          fontFamily: 'Roboto, sans-serif',
          focusRingColor: directoryColor
        }}
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 md-ripple rounded-full p-1 hover:bg-gray-100"
        >
          <X className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
        </button>
      )}
    </div>
  );
}