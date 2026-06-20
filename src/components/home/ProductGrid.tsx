import React from "react";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: any[];
  sortOption: string;
  setSortOption: (option: string) => void;
  openShareModal: (product: any) => void;
  openQuickView?: (product: any) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({ 
  products, 
  sortOption, 
  setSortOption, 
  openShareModal,
  openQuickView
}) => {
  return (
    <div className="bg-white md:bg-transparent">
      <div className="sticky top-14 md:top-16 z-40 bg-white shadow-sm p-3 mb-4 flex justify-between items-center rounded-2xl md:rounded-none border border-gray-100 md:border-transparent mx-2 md:mx-0">
        <h2 className="text-[#ee4d2d] font-display font-black uppercase tracking-tight text-sm md:text-lg flex items-center gap-2">
          <span className="w-2 h-6 bg-[#ee4d2d] rounded-full hidden md:block"></span>
          Gợi Ý Hôm Nay
        </h2>
        <div className="relative">
          <select 
             className="text-[11px] md:text-sm border border-gray-100 bg-gray-50 rounded-xl px-3 py-2 outline-none focus:border-[#ee4d2d] font-sans font-bold appearance-none cursor-pointer hover:bg-gray-100 transition-colors shadow-inner pr-8"
             value={sortOption}
             onChange={e => setSortOption(e.target.value)}
          >
             <option value="relevant">Liên Quan</option>
             <option value="top_sales">Bán Chạy</option>
             <option value="price_asc">Giá: Thấp &gt; Cao</option>
             <option value="price_desc">Giá: Cao &gt; Thấp</option>
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <ChevronRight size={14} className="rotate-90 text-gray-400" />
          </div>
        </div>
      </div>
      
      <motion.div 
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: {
              staggerChildren: 0.05
            }
          }
        }}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 px-3 md:px-0 pb-10"
      >
        {products.map((product) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            openShareModal={openShareModal} 
            openQuickView={openQuickView}
          />
        ))}
      </motion.div>

      {products.length === 0 && (
        <div className="py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                <Icons.Search size={40} />
            </div>
            <p className="text-gray-500 font-bold">Không tìm thấy sản phẩm nào</p>
        </div>
      )}
    </div>
  );
};

import * as Icons from "lucide-react";
