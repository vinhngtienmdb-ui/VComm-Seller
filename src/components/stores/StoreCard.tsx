import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, ArrowRight, Check } from 'lucide-react';
import { Store } from '../../data/mock';
import { useStore } from '../../context/StoreContext';
import { DirectionsButton } from '../DirectionsButton';

interface StoreCardProps {
  store: Store;
}

export const StoreCard: React.FC<StoreCardProps> = ({ store }) => {
  const { activeStoreId, setActiveStore } = useStore();
  
  const isSelected = activeStoreId === store.id;

  // Simple open status checker (assuming 8:00 - 22:00)
  const isCurrentlyOpen = () => {
    try {
      const now = new Date();
      const hours = now.getHours();
      return hours >= 8 && hours < 22;
    } catch {
      return true;
    }
  };

  const isOpen = isCurrentlyOpen();

  return (
    <div 
      className={`group relative overflow-hidden rounded-3xl border transition-all duration-300 transform hover:-translate-y-1 ${
        isSelected 
          ? 'bg-white border-[#ee4d2d] shadow-xl shadow-orange-500/5 ring-1 ring-[#ee4d2d]/30' 
          : 'bg-white/80 backdrop-blur-md border-gray-150 hover:border-gray-300 shadow-lg shadow-gray-100/50'
      }`}
    >
      {/* Decorative top colored bar */}
      <div className={`h-1.5 w-full transition-all duration-300 ${isSelected ? 'bg-gradient-to-r from-orange-500 to-[#ee4d2d]' : 'bg-transparent group-hover:bg-gray-200'}`} />
      
      <div className="p-6 space-y-4">
        {/* Header: Name & Status */}
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-extrabold text-gray-800 text-lg leading-snug group-hover:text-[#ee4d2d] transition-colors">{store.name}</h3>
            
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 uppercase tracking-wider ${
              isOpen 
                ? 'text-emerald-600 bg-emerald-50 border-emerald-500/20' 
                : 'text-gray-500 bg-gray-50 border-gray-300/30'
            }`}>
              {isOpen ? 'Mở cửa' : 'Đóng cửa'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Clock size={12} />
            <span>{store.openHours} (Hàng ngày)</span>
          </div>
        </div>

        {/* Content: Address & Phone */}
        <div className="space-y-2.5 text-sm text-gray-600 font-light">
          <p className="flex items-start gap-2.5">
            <MapPin size={16} className="text-[#ee4d2d] shrink-0 mt-0.5" />
            <span>{store.address}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone size={16} className="text-gray-400 shrink-0" />
            <span>Hotline: {store.phone}</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-2 items-center justify-between">
          <div className="flex gap-2">
            {isSelected ? (
              <button 
                disabled
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-600 bg-emerald-50 rounded-xl border border-emerald-500/10"
              >
                <Check size={14} />
                Đang mua sắm
              </button>
            ) : (
              <button 
                onClick={() => setActiveStore(store.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-orange-50 hover:text-[#ee4d2d] rounded-xl transition-all duration-300 active:scale-95 border border-transparent hover:border-[#ee4d2d]/10"
              >
                Chọn mua sắm
              </button>
            )}

            <DirectionsButton 
              latitude={store.latitude}
              longitude={store.longitude}
              address={store.address}
              storeName={store.name}
              label="Bản đồ"
              className="px-3 py-2 text-xs font-semibold rounded-xl"
            />
          </div>

          <Link 
            to={`/stores/${store.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#ee4d2d] hover:text-orange-600 px-2.5 py-2 hover:bg-orange-50 rounded-xl transition-all"
          >
            <span>Thực đơn</span>
            <ArrowRight size={14} className="transform group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
