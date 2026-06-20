import React from 'react';
import { Navigation } from 'lucide-react';

interface DirectionsButtonProps {
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  storeName?: string | null;
  label?: string;
  className?: string;
}

export const DirectionsButton: React.FC<DirectionsButtonProps> = ({
  latitude,
  longitude,
  address,
  storeName,
  label = "Chỉ đường",
  className = "",
}) => {
  const hasGeo =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);
  
  const trimmedAddress = (address ?? "").trim();
  if (!hasGeo && !trimmedAddress) return null;

  const destination = hasGeo
    ? `${latitude},${longitude}`
    : storeName
      ? `${storeName}, ${trimmedAddress}`
      : trimmedAddress;
      
  const href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-[#ee4d2d] hover:from-orange-600 hover:to-[#d83f20] rounded-xl shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 ${className}`}
    >
      <Navigation className="w-4 h-4 animate-pulse" />
      <span>{label}</span>
    </a>
  );
};
