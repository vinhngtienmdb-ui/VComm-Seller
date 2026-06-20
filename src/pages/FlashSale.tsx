import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { Flame, Clock, CalendarClock, Share2, Users } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ShareModal from "../components/ShareModal";

const TIME_SLOTS = [
  { id: "slot-1", label: "Đang diễn ra", time: "9:00 - 12:00", isActive: true },
  { id: "slot-2", label: "Sắp diễn ra", time: "12:00 - 15:00", isActive: false },
  { id: "slot-3", label: "Sắp diễn ra", time: "15:00 - 18:00", isActive: false },
  { id: "slot-4", label: "Sắp diễn ra", time: "18:00 - 21:00", isActive: false },
  { id: "slot-5", label: "Ngày mai", time: "9:00 - 12:00", isActive: false },
];

const FlashSale = () => {
  const { products } = useAppContext();
  const flashSaleProducts = products.filter((p) => p.isFlashSale);
  const groupBuyProducts = products.filter((p) => p.isGroupBuy);
  const [activeSlot, setActiveSlot] = useState(TIME_SLOTS[0].id);
  const [activeTab, setActiveTab] = useState<"flash" | "group">("flash");

  const [selectedProductForShare, setSelectedProductForShare] = useState<any>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const openShareModal = (product: any) => {
    setSelectedProductForShare(product);
    setIsShareModalOpen(true);
  };

  return (
    <div className="md:py-4 space-y-4 px-2 md:px-0">
      {/* Header Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] border border-[#ff7e5f]/20 rounded-sm md:rounded-lg p-6 text-white shadow-sm flex flex-col md:flex-row items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <Flame size={40} className="fill-current text-yellow-300 drop-shadow-md animate-pulse" />
          <div>
            <h1 className="text-2xl md:text-4xl font-black tracking-wide uppercase drop-shadow-sm">
              Flash Sale Ở VComm
            </h1>
            <p className="text-sm md:text-base font-medium opacity-90 drop-shadow-sm">Rẻ Vô Địch - Vớt Giờ Chót</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-4 bg-black/25 p-3 md:px-5 md:py-4 rounded-xl backdrop-blur-md shadow-inner border border-white/10">
          <div className="text-sm md:text-base font-medium flex items-center gap-2">
            <Clock size={18} />
            Kết thúc trong
          </div>
          <div className="flex items-center gap-1.5 font-black text-xl md:text-2xl tabular-nums tracking-widest">
            <span className="bg-white text-[#ee4d2d] px-2 py-1 rounded shadow-sm">
              04
            </span>
            <span className="opacity-75">:</span>
            <span className="bg-white text-[#ee4d2d] px-2 py-1 rounded shadow-sm">
              20
            </span>
            <span className="opacity-75">:</span>
            <span className="bg-white text-[#ee4d2d] px-2 py-1 rounded shadow-sm">
              15
            </span>
          </div>
        </div>
      </motion.div>

      {/* Time Slots */}
      <div className="bg-white shadow-sm flex flex-col md:flex-row border-b border-gray-100 rounded-lg overflow-hidden">
        <div className="flex overflow-x-auto whitespace-nowrap scrollbar-hide snap-x snap-mandatory flex-1 border-b md:border-b-0 md:border-r border-gray-100">
          {TIME_SLOTS.map((slot) => {
            const isSelected = activeSlot === slot.id;
            return (
              <div
                key={slot.id}
                onClick={() => setActiveSlot(slot.id)}
                className={`relative min-w-[120px] p-3 md:p-4 text-center cursor-pointer transition-colors snap-start flex flex-col items-center justify-center
                  ${isSelected ? 'text-[#ee4d2d] bg-orange-50/30' : 'text-gray-500 hover:bg-gray-50'}
                `}
              >
                <div className={`font-bold text-base transition-transform ${isSelected ? 'scale-105' : ''}`}>
                  {slot.label}
                </div>
                <div className={`text-[10px] md:text-xs mt-0.5 ${isSelected ? 'opacity-90 font-black' : ''}`}>
                  {slot.time}
                </div>
                {isSelected && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-[#ee4d2d]"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </div>
            );
          })}
        </div>
        
        {/* Deal Type Switcher */}
        <div className="p-2 flex items-center justify-center bg-gray-50/50">
           <div className="flex items-center bg-gray-200/50 p-1 rounded-xl">
              <button 
                onClick={() => setActiveTab("flash")}
                className={`px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 ${activeTab === 'flash' ? 'bg-white text-[#ee4d2d] shadow-sm' : 'text-gray-500'}`}
              >
                <Flame size={14} className={activeTab === 'flash' ? 'fill-current' : ''} />
                FLASH SALE
              </button>
              <button 
                onClick={() => setActiveTab("group")}
                className={`px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 ${activeTab === 'group' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500'}`}
              >
                <Users size={14} strokeWidth={3} />
                MUA CHUNG
              </button>
           </div>
        </div>
      </div>

      {/* Product List or Empty State */}
      <div className="bg-white p-4 shadow-sm rounded-sm md:rounded-b-lg min-h-[400px]">
        <AnimatePresence mode="wait">
          {activeSlot === "slot-1" ? (
            <motion.div
              key={`${activeSlot}-${activeTab}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6"
            >
              {(activeTab === 'flash' ? flashSaleProducts : groupBuyProducts).map((product) => {
                if (activeTab === 'flash') {
                  const percentageSold = (product.flashSaleSold! / product.flashSaleStock!) * 100;
                  return (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      className="flex flex-col border border-gray-100 rounded-lg overflow-hidden hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 group bg-white"
                    >
                      <div className="relative pb-[100%] bg-gray-50">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-0 right-0 bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white text-xs px-2.5 py-1 font-black shadow-sm rounded-bl-lg backdrop-blur-sm">
                          -{(100 - (product.flashSalePrice! / (product.originalPrice || product.price)) * 100).toFixed(0)}%
                        </div>
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openShareModal(product);
                          }}
                          className="absolute bottom-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:text-[#ee4d2d] shadow-sm transition-colors z-10"
                        >
                          <Share2 size={12} />
                        </button>
                      </div>
                      <div className="p-3 bg-white flex-1 flex flex-col">
                        <h3 className="text-sm text-gray-800 line-clamp-2 min-h-[40px] leading-snug font-bold">
                          {product.isMall && (
                            <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                          )}
                          {product.name}
                        </h3>
                        <div className="mt-auto pt-3">
                          <div className="flex items-baseline justify-between mb-2">
                            <span className="text-[#ee4d2d] font-black text-lg">
                              {formatCurrency(product.flashSalePrice!)}
                            </span>
                            <span className="text-[10px] text-gray-400 line-through">
                              {formatCurrency(product.originalPrice || product.price)}
                            </span>
                          </div>
                          <div className="relative h-[18px] bg-orange-100 rounded-full overflow-hidden flex items-center justify-center border border-orange-200">
                            <div
                              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-orange-400 to-[#ee4d2d] transition-all duration-700"
                              style={{ width: `${percentageSold}%` }}
                            />
                            <span className="relative z-10 text-[9px] uppercase tracking-wider text-white font-black drop-shadow-sm flex items-center gap-1">
                              {percentageSold >= 90 && <Flame size={12} className="fill-current text-white animate-pulse" />}
                              Đã bán {product.flashSaleSold}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                } else {
                  return (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      className="flex flex-col border border-gray-100 rounded-xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group bg-white"
                    >
                      <div className="relative pb-[100%] bg-gray-50">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-2 left-2 bg-[#ee4d2d] text-white text-[9px] px-2 py-1 font-black rounded-lg shadow-lg flex items-center gap-1">
                          <Users size={10} strokeWidth={3} /> MUA CHUNG
                        </div>
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            openShareModal(product);
                          }}
                          className="absolute bottom-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:text-[#ee4d2d] shadow-sm transition-colors z-10"
                        >
                          <Share2 size={12} />
                        </button>
                      </div>
                      <div className="p-3 bg-white flex-1 flex flex-col">
                        <h3 className="text-sm text-gray-800 line-clamp-2 min-h-[40px] leading-snug font-bold mb-2">
                          {product.isMall && (
                            <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                          )}
                          {product.name}
                        </h3>
                        
                        <div className="mt-auto space-y-4">
                          <div className="flex flex-col">
                            <div className="flex items-center justify-between">
                              <span className="text-[#ee4d2d] font-black text-lg">
                                {formatCurrency(product.groupBuyPrice || product.price)}
                              </span>
                              <div className="bg-orange-50 text-[#ee4d2d] text-[10px] px-1.5 py-0.5 rounded-full font-black border border-orange-100">
                                -{(100 - ((product.groupBuyPrice || product.price) / (product.originalPrice || product.price)) * 100).toFixed(0)}%
                              </div>
                            </div>
                            <span className="text-xs text-gray-400 line-through">
                              {formatCurrency(product.originalPrice || product.price)}
                            </span>
                          </div>

                          {/* Tiered Visualization for Flash Sale Page */}
                          <div className="space-y-2">
                            <div className="relative flex justify-between h-4 items-center px-1">
                              {product.groupBuyTiers?.map((tier, idx) => {
                                const isReached = (product.groupBuyCurrentUsers || 0) >= tier.minUsers;
                                return (
                                  <div key={idx} className="flex-1 flex flex-col items-center relative">
                                    <div className={`w-2 h-2 rounded-full border-2 transition-all ${isReached ? 'bg-[#ee4d2d] border-[#ee4d2d] scale-125 shadow-sm shadow-orange-200' : 'bg-white border-gray-200'} z-10`} />
                                    <span className={`text-[8px] mt-1 font-black ${isReached ? 'text-[#ee4d2d]' : 'text-gray-400'}`}>
                                      {formatCurrency(tier.price).replace(/₫/g, '')}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                            
                            <div className="pt-2">
                              <div className="flex justify-between items-center text-[10px] font-black mb-1 px-0.5">
                                <span className="text-gray-400">Cần {product.groupBuyTiers?.[0]?.minUsers || product.groupBuyMinUsers}</span>
                                <span className="text-[#ee4d2d]">{product.groupBuyCurrentUsers} ĐÃ CHỐT</span>
                              </div>
                              <div className="w-full bg-orange-100/50 rounded-full h-1.5 overflow-hidden border border-orange-100/50">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${Math.min(100, (product.groupBuyCurrentUsers! / (product.groupBuyTiers?.[product.groupBuyTiers.length - 1]?.minUsers || 1)) * 100)}%` }}
                                  className="bg-[#ee4d2d] h-full rounded-full"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                }
              })}
            </motion.div>
          ) : (
            <motion.div
              key="upcoming"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full min-h-[300px] text-gray-500 gap-4"
            >
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center ring-8 ring-gray-50/50">
                <CalendarClock size={36} className="text-[#ee4d2d] opacity-50" />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium text-gray-800 mb-1">Tính năng đang trong thời gian đếm ngược</p>
                <p className="text-sm text-gray-500">Sản phẩm Flash Sale sắp diễn ra sẽ sớm được bật mí.</p>
              </div>
              <button 
                onClick={() => setActiveSlot(TIME_SLOTS[0].id)}
                className="mt-4 px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full font-medium transition-colors text-sm hover:scale-105 active:scale-95 duration-200"
              >
                Quay lại phiên hiện tại
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {selectedProductForShare && (
        <ShareModal 
          isOpen={isShareModalOpen} 
          onClose={() => setIsShareModalOpen(false)} 
          product={{
            id: selectedProductForShare.id,
            name: selectedProductForShare.name,
            image: selectedProductForShare.image
          }} 
        />
      )}
    </div>
  );
};

export default FlashSale;
