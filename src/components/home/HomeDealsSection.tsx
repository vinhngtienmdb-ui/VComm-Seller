import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Target, Flame, Users, ChevronRight, Share2 } from "lucide-react";
import { formatCurrency } from "../../lib/utils";

interface HomeDealsSectionProps {
  products: any[];
  groupBuyProducts: any[];
  activeDealTab: "flash" | "group";
  setActiveDealTab: (tab: "flash" | "group") => void;
  openShareModal: (product: any) => void;
}

export const HomeDealsSection: React.FC<HomeDealsSectionProps> = ({ 
  products, 
  groupBuyProducts, 
  activeDealTab, 
  setActiveDealTab,
  openShareModal 
}) => {
  return (
    <div className="bg-white p-3 md:p-6 shadow-sm md:mt-4 border-b-8 border-gray-100 md:border-none md:rounded-xl mx-0 md:mx-0 border border-gray-50">
       <div className="flex flex-col items-start gap-4 mb-6 border-b pb-4 border-gray-100 md:flex-row md:items-center md:justify-between">
           <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                  <Target size={16} />
               </div>
               <h2 className="text-[#ee4d2d] text-base md:text-2xl font-display font-black tracking-tight uppercase">
                 Siêu Deal Độc Quyền
               </h2>
           </div>

           {/* Tab Switcher */}
           <div className="flex items-center bg-gray-100/80 p-1 rounded-2xl border border-gray-200/50 w-full md:w-auto">
              <button 
                onClick={() => setActiveDealTab("flash")}
                className={`flex-1 md:flex-none px-4 md:px-5 py-2 rounded-xl text-[10px] md:text-sm font-black transition-all flex items-center justify-center gap-2 ${activeDealTab === 'flash' ? 'bg-white text-[#ee4d2d] shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'}`}
              >
                <Flame size={16} className={activeDealTab === 'flash' ? 'fill-current animate-pulse' : ''} />
                FLASH SALE
              </button>
              <button 
                onClick={() => setActiveDealTab("group")}
                className={`flex-1 md:flex-none px-4 md:px-5 py-2 rounded-xl text-[10px] md:text-sm font-black transition-all flex items-center justify-center gap-2 ${activeDealTab === 'group' ? 'bg-white text-[#ee4d2d] shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'}`}
              >
                <Users size={16} strokeWidth={3} className={activeDealTab === 'group' ? 'animate-bounce' : ''} />
                MUA CHUNG
              </button>
           </div>
       </div>

       <AnimatePresence mode="wait">
          {activeDealTab === 'flash' ? (
            <motion.div
              key="flash-sale-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between xl:justify-start gap-4 mb-4 mt-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-[#ee4d2d] uppercase font-black text-sm md:text-base">
                    ĐANG DIỄN RA
                  </div>
                  <div className="flex items-center gap-1 scale-90 md:scale-100 origin-left">
                    <span className="bg-[#ee4d2d] text-white px-1.5 py-0.5 rounded text-sm font-bold shadow-sm">04</span>
                    <span className="font-bold text-[#ee4d2d]">:</span>
                    <span className="bg-[#ee4d2d] text-white px-1.5 py-0.5 rounded text-sm font-bold shadow-sm">20</span>
                    <span className="font-bold text-[#ee4d2d]">:</span>
                    <span className="bg-[#ee4d2d] text-white px-1.5 py-0.5 rounded text-sm font-bold shadow-sm">15</span>
                  </div>
                </div>
                <Link
                  to="/flash-sale"
                  className="ml-auto text-xs md:text-sm text-[#ee4d2d] flex items-center font-bold hover:underline"
                >
                  Xem tất cả <ChevronRight size={16} />
                </Link>
              </div>

              <div className="flex overflow-x-auto whitespace-nowrap scrollbar-hide pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-6 lg:gap-4 gap-3">
                {products
                  .filter((p) => p.isFlashSale)
                  .map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      className="block relative focus:outline-none group flex-shrink-0 w-36 lg:w-auto snap-start bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-all"
                    >
                      <div className="relative pb-[100%] bg-gray-50 overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:text-[#ee4d2d] shadow-sm transition-colors z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openShareModal(product);
                          }}
                        >
                          <Share2 size={12} />
                        </div>
                        <div className="absolute top-0 right-0 bg-gradient-to-l from-[#ee4d2d] to-orange-500 text-white text-[10px] px-2 py-1 font-bold shadow-md rounded-bl-lg">
                          -{(100 - (product.flashSalePrice! / (product.originalPrice || product.price)) * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div className="p-2 bg-white">
                        <h3 className="text-[11px] md:text-xs text-gray-800 line-clamp-2 leading-tight font-bold mb-1 h-[32px] md:h-[40px] whitespace-normal">
                          {product.isMall && (
                            <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                          )}
                          {product.name}
                        </h3>
                        <div className="text-[#ee4d2d] font-black text-center text-base md:text-lg">
                          {formatCurrency(product.flashSalePrice!)}
                        </div>
                        <div className="mt-2 relative h-4 bg-orange-100 rounded-full overflow-hidden flex items-center justify-center mx-1 mb-1 border border-orange-200">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${(product.flashSaleSold! / product.flashSaleStock!) * 100}%` }}
                            viewport={{ once: true }}
                            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-orange-500 to-[#ee4d2d] transition-all rounded-full"
                          />
                          <span className="relative z-10 text-[9px] text-white font-black drop-shadow-md tracking-tighter">
                            ĐÃ BÁN {product.flashSaleSold}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="group-buy-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between mb-4 mt-2">
                <div className="flex items-center gap-2">
                  <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">Hợp tác tiết kiệm</span>
                  <h3 className="text-gray-800 font-black text-sm md:text-base uppercase tracking-tight">
                    Mua Chung Giảm Sâu
                  </h3>
                </div>
                <Link
                  to="/group-buy"
                  className="text-xs md:text-sm text-blue-600 flex items-center font-bold hover:underline"
                >
                  Xem tất cả <ChevronRight size={16} />
                </Link>
              </div>

              <div className="flex overflow-x-auto whitespace-nowrap scrollbar-hide pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-5 lg:gap-5 gap-3">
                {groupBuyProducts.map((product) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.id}`}
                    className="block bg-white hover:shadow-xl transition-all border border-gray-100 rounded-xl overflow-hidden group flex-shrink-0 w-[170px] md:w-auto snap-start"
                  >
                    <div className="relative pb-[100%] bg-gray-50">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute top-2 left-2 bg-[#ee4d2d] text-white text-[9px] px-2 py-1 font-black rounded-lg shadow-lg backdrop-blur-md flex items-center gap-1">
                        <Users size={10} /> MUA CHUNG
                      </div>
                      <div className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:text-[#ee4d2d] shadow-sm transition-colors z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          openShareModal(product);
                        }}
                      >
                        <Share2 size={12} />
                      </div>
                    </div>
                    <div className="p-3 whitespace-normal flex flex-col justify-between min-h-[160px]">
                      <h3 className="text-[11px] md:text-xs text-gray-800 line-clamp-2 leading-tight font-bold mb-1">
                        {product.isMall && (
                          <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                        )}
                        {product.name}
                      </h3>
                      <div className="mt-auto space-y-3">
                        <div className="flex flex-col">
                          <div className="flex items-center justify-between">
                            <span className="text-[#ee4d2d] font-black text-sm md:text-lg">
                              {formatCurrency(product.groupBuyPrice || product.price)}
                            </span>
                            <div className="bg-orange-50 text-[#ee4d2d] text-[9px] px-1.5 py-0.5 rounded-full font-black border border-orange-100">
                              GIẢM SÂU
                            </div>
                          </div>
                          <span className="text-[10px] text-gray-400 line-through">
                            {formatCurrency(product.originalPrice || product.price)}
                          </span>
                        </div>
                        
                        <div className="space-y-2">
                           <div className="relative flex justify-between h-4">
                              {product.groupBuyTiers?.map((tier, idx) => {
                                const isReached = product.groupBuyCurrentUsers! >= tier.minUsers;
                                return (
                                  <div key={idx} className="flex flex-col items-center flex-1 relative">
                                    {idx < (product.groupBuyTiers?.length || 0) - 1 && (
                                      <div className="absolute left-[50%] right-[-50%] h-[2px] top-[7px] bg-gray-100 z-0">
                                        <motion.div 
                                          initial={{ width: 0 }}
                                          animate={{ width: isReached ? '100%' : '0%' }}
                                          className="h-full bg-[#ee4d2d]"
                                        />
                                      </div>
                                    )}
                                    <div className={`w-3 h-3 rounded-full border-2 z-10 transition-colors ${isReached ? 'bg-[#ee4d2d] border-[#ee4d2d]' : 'bg-white border-gray-200'}`} />
                                    <span className={`text-[8px] mt-1 font-black leading-none ${isReached ? 'text-[#ee4d2d]' : 'text-gray-400'}`}>
                                      {formatCurrency(tier.price).replace(/₫/g, '')}
                                    </span>
                                  </div>
                                );
                              })}
                           </div>
                           
                           <div className="mt-6">
                             <div className="flex justify-between items-center text-[9px] font-black mb-1">
                                <span className="text-gray-500 italic">Cần thêm {Math.max(0, (product.groupBuyTiers?.[0]?.minUsers || 0) - (product.groupBuyCurrentUsers || 0))} người</span>
                                <span className="text-[#ee4d2d]">{product.groupBuyCurrentUsers} đã tham gia</span>
                             </div>
                             <div className="w-full bg-orange-100/50 rounded-full h-1.5 overflow-hidden border border-orange-100">
                               <motion.div
                                 initial={{ width: 0 }}
                                 animate={{ width: `${Math.min(100, (product.groupBuyCurrentUsers! / (product.groupBuyTiers?.[product.groupBuyTiers.length - 1]?.minUsers || 1)) * 100)}%` }}
                                 className="bg-gradient-to-r from-orange-400 to-[#ee4d2d] h-full rounded-full"
                               />
                             </div>
                           </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
       </AnimatePresence>
    </div>
  );
};
