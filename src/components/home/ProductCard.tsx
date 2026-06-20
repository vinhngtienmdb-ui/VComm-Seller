import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Share2, Heart, Truck, Eye, Star } from "lucide-react";
import * as Icons from "lucide-react";
import { formatCurrency } from "../../lib/utils";
import { useAppContext } from "../../context/AppContext";

interface ProductCardProps {
  product: any;
  openShareModal: (product: any) => void;
  openQuickView?: (product: any) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, openShareModal, openQuickView }) => {
  const { wishlist, addToWishlist, removeFromWishlist } = useAppContext();
  const isWishlisted = !!wishlist.find(p => p.id === product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.95 },
        show: { opacity: 1, scale: 1 }
      }}
      className="bg-white rounded-2xl overflow-hidden flex flex-col group shadow-sm hover:shadow-2xl hover:shadow-orange-500/10 hover:-translate-y-2 transition-all duration-500 relative border border-transparent hover:border-orange-100"
    >
      <Link
        to={`/product/${product.id}`}
        className="flex flex-col h-full"
      >
        <div className="relative pb-[100%] bg-gray-50 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 group-hover:rotate-1 transition-transform duration-1000 ease-out"
            loading="lazy"
          />
          
          {/* Action Buttons */}
          <div className="absolute top-2 right-2 flex flex-col gap-2 scale-90 translate-x-0 opacity-100 md:translate-x-12 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 transition-all duration-300">
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openShareModal(product);
              }}
              className="p-2 bg-white/95 backdrop-blur-sm rounded-xl text-gray-700 hover:text-[#ee4d2d] shadow-lg transition-all"
              title="Chia sẻ"
            >
              <Share2 size={16} />
            </button>
            <button 
              onClick={handleWishlist}
              className={`p-2 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg transition-all ${isWishlisted ? 'text-red-500' : 'text-gray-700 hover:text-red-500'}`}
              title="Thêm vào yêu thích"
            >
              <Heart size={16} className={isWishlisted ? "fill-current" : ""} />
            </button>
            {openQuickView && (
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openQuickView(product);
                }}
                className="p-2 bg-white/95 backdrop-blur-sm rounded-xl text-gray-700 hover:text-[#ee4d2d] shadow-lg transition-all"
                title="Xem nhanh"
              >
                <Eye size={16} />
              </button>
            )}
          </div>

          {/* Badges Container */}
          <div className="absolute top-0 left-0 flex flex-col items-start gap-1">
            {product.isMall && (
              <div className="bg-[#d0011b] text-white text-[9px] px-2 py-0.5 font-black uppercase tracking-tighter shadow-md rounded-br-sm">
                Mall
              </div>
            )}
            {product.isFlashSale && (
              <div className="bg-gradient-to-r from-[#ee4d2d] to-orange-500 text-white text-[9px] px-2 py-0.5 font-black uppercase tracking-tighter shadow-md rounded-br-sm">
                Flash Sale
              </div>
            )}
            {!product.isFlashSale && product.sold > 5000 && (
              <div className="bg-gradient-to-r from-orange-400 to-amber-500 text-white text-[9px] px-2 py-0.5 font-black uppercase tracking-tighter shadow-md rounded-br-sm">
                Bán chạy
              </div>
            )}
            {!product.isFlashSale && product.sold <= 5000 && product.rating >= 4.9 && (
              <div className="bg-gradient-to-r from-rose-400 to-pink-500 text-white text-[9px] px-2 py-0.5 font-black uppercase tracking-tighter shadow-md rounded-br-sm">
                Yêu thích
              </div>
            )}
          </div>

          {/* Footer Labels */}
          <div className="absolute bottom-2 left-2 flex gap-1 items-center">
            <span className="bg-green-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-sm flex items-center gap-0.5">
              <Truck size={8} /> FREESHIP
            </span>
            <span className="bg-[#ee4d2d] text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-sm">
              HOÀN XU %
            </span>
          </div>
        </div>
        
        <div className="p-2.5 flex-1 flex flex-col bg-white">
          <h3 className="text-xs text-gray-800 line-clamp-2 min-h-[32px] leading-snug font-medium group-hover:text-[#ee4d2d] transition-colors">
            {product.isMall && (
              <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
            )}
            {product.name}
          </h3>

          <div className="mt-auto space-y-1.5 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-[#ee4d2d] font-sans font-bold text-base md:text-lg">
                {formatCurrency(product.price)}
              </span>
              <span className="text-[10px] text-gray-400 font-medium">Đã bán {product.sold > 1000 ? (product.sold / 1000).toFixed(1) + 'k' : product.sold}</span>
            </div>
            {product.originalPrice && (
              <div className="flex items-center gap-1.5">
                 <span className="text-[10px] text-gray-400 line-through">{formatCurrency(product.originalPrice)}</span>
                 <span className="text-[10px] text-[#ee4d2d] font-black">-{((1 - product.price/product.originalPrice) * 100).toFixed(0)}%</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
