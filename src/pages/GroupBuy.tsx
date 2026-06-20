import React from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { Users, Search, Target, UsersRound, Share2 } from "lucide-react";
import ShareModal from "../components/ShareModal";

const GroupBuy = () => {
  const { products } = useAppContext();
  const groupBuyProducts = products.filter((p) => p.isGroupBuy);

  const [selectedProductForShare, setSelectedProductForShare] = React.useState<any>(null);
  const [isShareModalOpen, setIsShareModalOpen] = React.useState(false);

  const openShareModal = (product: any) => {
    setSelectedProductForShare(product);
    setIsShareModalOpen(true);
  };

  return (
    <div className="md:py-4 space-y-4 px-2 md:px-0">
      {/* Header Banner */}
      <div className="bg-[#ee4d2d] rounded-sm p-6 text-white shadow-sm flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-3 rounded-full">
            <UsersRound size={40} className="text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-wide">
              MUA CHUNG - GIẢM NỬA GIÁ
            </h1>
            <p className="text-sm mt-1 opacity-90">
              Rủ rê bạn bè, mua sắm thả ga không lo về giá.
            </p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 w-full md:w-72 relative">
          <input
            type="text"
            placeholder="Tìm deal mua chung..."
            className="w-full text-gray-800 bg-white rounded-full py-2.5 px-5 pr-12 focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
          <div className="absolute right-2 top-1.5 bottom-1.5 w-8 bg-[#ee4d2d] rounded-full flex items-center justify-center text-white">
            <Search size={16} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groupBuyProducts.map((product) => {
          const progress =
            (product.groupBuyCurrentUsers! / product.groupBuyMinUsers!) * 100;
          return (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="bg-white shadow-sm rounded-sm border border-gray-100 flex p-3 hover:shadow-md transition"
            >
              <div className="w-32 h-32 md:w-40 md:h-40 bg-gray-100 rounded-sm overflow-hidden flex-shrink-0 relative">
                <img
                  src={product.image}
                  className="w-full h-full object-cover"
                  alt={product.name}
                />
                <div className="absolute top-0 left-0 bg-[#ee4d2d] text-white text-[10px] font-bold px-2 py-0.5 rounded-br-sm shadow-sm">
                  MUA CHUNG
                </div>
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openShareModal(product);
                  }}
                  className="absolute bottom-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:text-[#ee4d2d] shadow-sm transition-colors z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                >
                  <Share2 size={12} />
                </button>
              </div>

              <div className="ml-3 flex-1 flex flex-col justify-between">
                <h3 className="text-sm font-medium text-gray-800 line-clamp-2">
                  {product.isMall && (
                    <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                  )}
                  {product.name}
                </h3>
                <div className="text-xs text-gray-500 mt-1 lines">
                  Đã bán {product.sold}
                </div>

                <div className="mt-auto pt-2">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-[#ee4d2d] font-bold text-lg">
                        {formatCurrency(product.groupBuyPrice!)}
                      </div>
                      <div className="text-gray-400 text-xs line-through">
                        {formatCurrency(product.originalPrice || product.price)}
                      </div>
                    </div>
                    <div className="bg-orange-50 text-[#ee4d2d] text-xs font-bold px-2 py-1 flex items-center gap-1 rounded border border-orange-100 mb-1">
                      <Target size={12} /> Tiết kiệm{" "}
                      {formatCurrency(
                        (product.originalPrice || product.price) -
                          product.groupBuyPrice!,
                      )}
                    </div>
                  </div>

                  <div className="mt-3 bg-gray-50 p-2 rounded relative">
                    <div className="flex justify-between text-[10px] mb-1 font-medium text-gray-700 z-10 relative">
                       <span className="bg-orange-100 text-[#ee4d2d] px-1.5 py-0.5 rounded border border-orange-200">
                          Đạt mốc {product.groupBuyMinUsers} người - Giảm ngay {(100 - (product.groupBuyPrice! / (product.originalPrice || product.price)) * 100).toFixed(0)}%
                       </span>
                    </div>
                    <div className="flex justify-between text-xs mb-1 font-medium text-gray-700 z-10 relative mt-1">
                      <span className="flex items-center gap-1">
                        <Users size={12} className="text-blue-500" />{" "}
                        {product.groupBuyCurrentUsers} tham gia
                      </span>
                      <span>Cần {product.groupBuyMinUsers}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#ee4d2d] h-1.5 rounded-full"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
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

export default GroupBuy;
