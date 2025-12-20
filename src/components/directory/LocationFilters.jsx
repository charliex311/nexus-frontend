import React from "react";
import { MapPin } from "lucide-react";

const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
  "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
  "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
];

export default function LocationFilters({ country, state, city, onCountryChange, onStateChange, onCityChange }) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <MapPin className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
      
      <select
        value={country}
        onChange={(e) => onCountryChange(e.target.value)}
        className="px-4 py-2 rounded-lg border bg-white md-elevation-1 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
        style={{ color: 'var(--md-text-primary)' }}
      >
        <option value="all">All Countries</option>
        <option value="USA">USA</option>
        <option value="Canada">Canada</option>
        <option value="UK">UK</option>
        <option value="Australia">Australia</option>
      </select>

      <select
        value={state}
        onChange={(e) => onStateChange(e.target.value)}
        className="px-4 py-2 rounded-lg border bg-white md-elevation-1 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
        style={{ color: 'var(--md-text-primary)', minWidth: '160px' }}
      >
        <option value="all">All States</option>
        {US_STATES.map(st => (
          <option key={st} value={st}>{st}</option>
        ))}
      </select>

      <select
        value={city}
        onChange={(e) => onCityChange(e.target.value)}
        className="px-4 py-2 rounded-lg border bg-white md-elevation-1 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
        style={{ color: 'var(--md-text-primary)', minWidth: '160px' }}
      >
        <option value="all">All Cities</option>
      </select>
    </div>
  );
}