import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ChevronRight, Share2, ArrowRight } from "lucide-react";
import { formatCurrency } from "../../lib/utils";

interface HomeMallSectionProps {
  mallProducts: any[];
  openShareModal: (product: any) => void;
}

export const HomeMallSection: React.FC<HomeMallSectionProps> = ({ mallProducts, openShareModal }) => {
  return (
    <div className="bg-white p-3 md:p-6 shadow-sm border-b-8 border-gray-100 md:border-none md:rounded-sm">
      <div className="flex items-center justify-between mb-4 mt-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#d0011b] flex items-center justify-center text-white shadow-sm">
            <ShieldCheck size={18} />
          </div>
          <h2 className="text-[#d0011b] text-base md:text-xl font-black uppercase tracking-wider">
            VComm Mall
          </h2>
        </div>
        <Link to="/mall" className="text-xs md:text-sm text-[#d0011b] flex items-center font-bold">
          Xem thêm <ChevronRight size={16} />
        </Link>
      </div>

      <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide snap-x snap-mandatory">
        {mallProducts.slice(0, 6).map((product) => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="relative w-[140px] md:w-[180px] flex-shrink-0 bg-white border border-gray-100 rounded-lg overflow-hidden group snap-start block hover:shadow-md transition-shadow"
          >
            <div className="relative aspect-square bg-gray-50">
              <img 
                src={product.image} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                alt={product.name} 
                loading="lazy"
              />
              <div className="absolute top-0 left-0 bg-[#d0011b] text-white text-[10px] px-1.5 py-0.5 font-bold uppercase tracking-tighter">
                Mall
              </div>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openShareModal(product);
                }}
                className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:text-[#ee4d2d] shadow-sm transition-colors z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100"
              >
                <Share2 size={12} />
              </button>
            </div>
            <div className="p-2 h-20 flex flex-col justify-between">
              <h3 className="text-[11px] md:text-xs text-gray-800 line-clamp-2 leading-tight font-medium">
                {product.name}
              </h3>
              <div className="text-[#d0011b] font-bold text-sm">
                {formatCurrency(product.price)}
              </div>
            </div>
          </Link>
        ))}
        
        {/* See All Card */}
        <Link to="/mall" className="relative w-[140px] md:w-[180px] flex-shrink-0 aspect-[1/1.4] md:aspect-[1/1.3] bg-gray-50 border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-500 hover:text-[#d0011b] hover:border-[#d0011b] transition-colors group snap-start">
           <div className="w-12 h-12 rounded-full border-2 border-current flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <ArrowRight size={24} />
           </div>
           <span className="text-xs font-bold uppercase tracking-tighter">Xem Tất Cả</span>
        </Link>
      </div>
    </div>
  );
};
