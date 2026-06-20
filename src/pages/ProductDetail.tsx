import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { formatCurrency, shareProduct } from "../lib/utils";
import {
  ShoppingCart,
  Heart,
  Share2,
  Star,
  Users,
  ArrowRight,
  ShieldCheck,
  Truck,
  TrendingUp,
} from "lucide-react";
import { checkInventoryERP } from "../services/erp";
import ShareModal from "../components/ShareModal";
import { Link } from "react-router-dom";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, products, addToWishlist, removeFromWishlist, isInWishlist, addRecentView } = useAppContext();
  const product = products.find((p) => p.id === id);
  const [quantity, setQuantity] = useState(1);
  const [purchaseMode, setPurchaseMode] = useState<"normal" | "group">("group");
  const [realTimeStock, setRealTimeStock] = useState<number | null>(null);
  const [loadingStock, setLoadingStock] = useState(true);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"ALL" | "5_STAR" | "4_STAR" | "HAS_MEDIA">("ALL");

  const productReviews = [
    { id: 1, user: "minh_anh2026", rating: 5, date: "2026-05-18", classification: "Mặc định", comment: `Sản phẩm cực kì chất lượng, đóng gói vô cùng cẩn thận. Giao hàng rất nhanh chóng, shipper thân thiện nhiệt tình. Sẽ tiếp tục mua ủng hộ VComm!`, hasMedia: true },
    { id: 2, user: "hoang_dung_vip", rating: 5, date: "2026-05-12", classification: "Mặc định", comment: `Giá cả mua chung vô cùng hợp lí, tiết kiệm được rất nhiều so với mua lẻ bình thường. Rất khuyến khích mọi người cùng tham gia mua chung để nhận ưu đãi!`, hasMedia: false },
    { id: 3, user: "thu_trang_99", rating: 4, date: "2026-05-10", classification: "Mặc định", comment: `Sản phẩm dùng tốt đúng mô tả, tuy nhiên dịch vụ giao hàng trễ mất một chút, hi vọng VComm sẽ hỗ trợ tối ưu hơn.`, hasMedia: true },
    { id: 4, user: "lan_phuong_cute", rating: 5, date: "2026-05-02", classification: "Mặc định", comment: `Hàng chuẩn chính hãng, được đồng bộ bảo hành điện tử chính xác trên hệ thống VComm ERP. Cực kì hài lòng và thiết kế đẹp.`, hasMedia: false },
    { id: 5, user: "viet_dung_le", rating: 4, date: "2026-04-28", classification: "Mặc định", comment: `Trải nghiệm tính năng Mua Chung gom nhóm vô cùng thích thú, có tiến độ cập nhật minh bạch theo thời gian thực!`, hasMedia: false }
  ];

  const filteredReviews = productReviews.filter(r => {
    if (reviewFilter === "5_STAR") return r.rating === 5;
    if (reviewFilter === "4_STAR") return r.rating === 4;
    if (reviewFilter === "HAS_MEDIA") return r.hasMedia;
    return true;
  });

  useEffect(() => {
    if (product) {
      addRecentView(product);
      setLoadingStock(true);
      checkInventoryERP(product.id).then((stock) => {
        setRealTimeStock(stock);
        setLoadingStock(false);
      });
    }
  }, [product]);

  if (!product) {
    return (
      <div className="p-8 text-center text-xl text-gray-500">
        Sản phẩm không tồn tại
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);

  const toggleWishlist = () => {
     if (inWishlist) {
        removeFromWishlist(product.id);
     } else {
        addToWishlist(product);
     }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, purchaseMode === "group");
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, purchaseMode === "group");
    navigate("/checkout");
  };

  return (
    <div className="bg-white md:mt-2 shadow-sm rounded-sm overflow-hidden md:p-4 mb-4">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Product Image */}
        <div className="w-full md:w-2/5">
          <div className="aspect-square bg-gray-100 relative">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <button 
              onClick={() => setIsShareModalOpen(true)}
              className="md:hidden absolute top-4 right-4 p-2.5 bg-black/30 backdrop-blur-md rounded-full text-white shadow-lg z-10"
            >
              <Share2 size={22} />
            </button>
          </div>
          <div className="flex gap-2 mt-2 px-2 md:px-0">
            {/* Thumbnail placeholders */}
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-square w-20 border-2 border-transparent hover:border-[#ee4d2d] cursor-pointer bg-gray-100"
              >
                <img
                  src={product.image}
                  className="w-full h-full object-cover opacity-70 hover:opacity-100"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex-1 px-4 md:px-0 pb-6 md:pb-0">
          <h1 className="text-xl md:text-3xl font-display font-bold text-gray-900 leading-tight">
            {product.isMall && (
              <span className="bg-[#d0011b] text-white text-[10px] px-1.5 rounded-sm mr-2 font-black leading-none inline-flex items-center h-5 align-middle uppercase tracking-tighter">
                MALL
              </span>
            )}
            {product.name}
          </h1>

          <div className="flex items-center gap-4 mt-2 text-sm">
            <div className="flex items-center text-[#ee4d2d] border-b border-[#ee4d2d] pb-0.5">
              <span className="mr-1">{product.rating}</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={
                      i <= Math.floor(product.rating) ? "currentColor" : "none"
                    }
                  />
                ))}
              </div>
            </div>
            <div className="w-px h-4 bg-gray-300"></div>
            <div className="text-gray-500">
              <span className="text-gray-800 border-b border-gray-800 pb-0.5 mr-1">
                {product.sold}
              </span>{" "}
              Đã bán
            </div>
          </div>

          {/* Pricing Box */}
          <div className="bg-gray-50 p-4 mt-4 space-y-4">
            {/* Normal Price */}
            <div
              className={`flex items-center gap-4 ${product.isGroupBuy && purchaseMode === "group" ? "opacity-50 line-through" : ""}`}
            >
              <span className="text-gray-500 w-24">Giá bán lẻ:</span>
              <span className="text-gray-400 line-through text-lg">
                {formatCurrency(product.originalPrice || product.price)}
              </span>
              <span className="text-xl text-[#ee4d2d] font-medium">
                {formatCurrency(product.price)}
              </span>
            </div>

            {/* Group Buy Price */}
            {product.isGroupBuy && (
              <div
                className={`flex flex-col gap-4 p-4 rounded-xl border-2 transition ${purchaseMode === "group" ? "border-[#ee4d2d] bg-orange-50" : "border-transparent bg-white hover:border-orange-100 cursor-pointer"}`}
                onClick={() => setPurchaseMode("group")}
              >
                <div className="flex items-center justify-between">
                  <div className="text-[#ee4d2d] font-black flex items-center gap-2 font-display uppercase tracking-tight">
                    <Users size={18} strokeWidth={3} /> Mua chung siêu tiết kiệm
                  </div>
                  <div className="text-[10px] bg-[#ee4d2d] text-white px-2 py-0.5 rounded-full font-black animate-pulse uppercase">
                    Đang diễn ra
                  </div>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-3xl md:text-5xl text-[#ee4d2d] font-display font-black tracking-tighter">
                    {formatCurrency(product.groupBuyPrice!)}
                  </span>
                  <div className="text-xs text-orange-600 font-black bg-orange-100 px-2 py-0.5 rounded border border-orange-200">
                    -{(100 - (product.groupBuyPrice! / (product.originalPrice || product.price)) * 100).toFixed(0)}%
                  </div>
                </div>

                {/* Tiered Progress Graph */}
                <div className="mt-2 space-y-4">
                   <div className="relative px-2 py-4">
                      <div className="absolute top-[22px] left-6 right-6 h-[2px] bg-gray-200" />
                      <div className="flex justify-between relative z-10">
                         {product.groupBuyTiers?.map((tier, idx) => {
                           const isReached = (product.groupBuyCurrentUsers || 0) >= tier.minUsers;
                           return (
                             <div key={idx} className="flex flex-col items-center flex-1">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${isReached ? 'bg-[#ee4d2d] text-white scale-125 shadow-md' : 'bg-white text-gray-400 border-2 border-gray-100'}`}>
                                   {tier.minUsers}
                                </div>
                                <div className={`text-[9px] mt-2 font-black ${isReached ? 'text-[#ee4d2d]' : 'text-gray-400'}`}>
                                   {formatCurrency(tier.price).replace(/₫/g, '')}
                                </div>
                             </div>
                           );
                         })}
                      </div>
                   </div>

                   <div className="bg-white/60 backdrop-blur-sm rounded-xl p-3 flex items-center justify-between border border-orange-100">
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                            <TrendingUp size={16} className="text-[#ee4d2d]" />
                         </div>
                         <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase">Tiến độ</p>
                            <p className="text-xs font-black text-gray-800">{product.groupBuyCurrentUsers} người đã tham gia</p>
                         </div>
                      </div>
                      <Link to="/profile/community" className="text-[11px] font-black text-blue-600 hover:underline">
                        Mời bạn bè &gt;
                      </Link>
                   </div>
                </div>
                
                <p className="text-[10px] text-gray-500 italic mt-1">
                  * Đơn hàng sẽ được xử lý với mức giá ưu đãi nhất tại thời điểm chốt đơn.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-6 mt-6 pt-6 border-t border-gray-100 text-sm p-4 bg-blue-50/50">
            <div className="text-gray-500 w-20">Vận chuyển</div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Truck size={16} className="text-teal-600" />
                <span className="font-medium text-gray-800">
                  Miễn phí vận chuyển
                </span>
              </div>
              <div className="text-gray-500 text-xs ml-6">
                Vận chuyển từ {product.shopLocation}
              </div>
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-6 mt-6">
            <div className="text-gray-500 w-20">Số lượng</div>
            <div className="flex items-center border border-gray-300 rounded-sm">
              <button
                className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 border-r border-gray-300"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </button>
              <input
                type="text"
                value={quantity}
                readOnly
                className="w-14 h-10 text-center text-gray-800 outline-none"
              />
              <button
                className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 border-l border-gray-300"
                onClick={() =>
                  setQuantity(Math.min(realTimeStock || 999, quantity + 1))
                }
              >
                +
              </button>
            </div>
            <div className="text-sm text-gray-500 ml-4 hidden md:block">
              {loadingStock
                ? "Đang kiểm tra kho VComm ERP..."
                : `${realTimeStock} sản phẩm có sẵn (Đồng bộ VComm ERP)`}
            </div>
          </div>

          {/* Actions - Desktop */}
          <div className="hidden md:flex gap-4 mt-8 pb-4">
            <button
              onClick={handleAddToCart}
              className="flex-none border border-[#ee4d2d] bg-orange-50 text-[#ee4d2d] px-6 py-3 rounded-sm flex items-center justify-center gap-2 hover:bg-orange-100 transition"
            >
              <ShoppingCart size={20} />
              Thêm Vào Giỏ
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 md:flex-none bg-[#ee4d2d] text-white px-8 py-3 rounded-sm hover:bg-orange-600 transition font-medium"
            >
              Mua Ngay
            </button>
          </div>

          {/* Actions - Mobile Fixed Bottom Bar */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.05)] flex">
            <button onClick={toggleWishlist} className={`flex flex-col items-center justify-center px-4 h-[56px] border-r border-gray-100 ${inWishlist ? 'text-[#ee4d2d]' : 'text-gray-600'}`}>
              <Heart size={20} fill={inWishlist ? "currentColor" : "none"} />
            </button>
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-orange-100 text-[#ee4d2d] flex flex-col items-center justify-center h-[56px] text-sm font-medium"
            >
              Thêm Vào Giỏ
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 bg-[#ee4d2d] text-white flex flex-col items-center justify-center h-[56px] text-sm font-medium"
            >
              Mua Ngay
            </button>
          </div>

          <div className="mt-4 hidden md:flex items-center gap-6 border-t border-gray-100 pt-4 text-sm">
            <button onClick={toggleWishlist} className={`flex items-center gap-2 hover:text-[#ee4d2d] ${inWishlist ? 'text-[#ee4d2d]' : 'text-gray-700'}`}>
              <Heart size={20} fill={inWishlist ? "currentColor" : "none"} /> {inWishlist ? 'Đã yêu thích' : 'Yêu thích'}
            </button>
            <button 
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-2 text-gray-700 hover:text-[#ee4d2d]"
            >
              <Share2 size={20} /> Chia sẻ
            </button>
          </div>
        </div>
      </div>

      {/* Shop Info Section */}
      <div className="bg-white md:mt-4 shadow-sm rounded-sm p-4 flex flex-col md:flex-row items-start md:items-center justify-between mb-4 mt-2">
        <div className="flex items-center gap-4 border-r-0 md:border-r border-gray-100 pr-6 w-full md:w-auto">
          <div className="w-16 h-16 rounded-full bg-gray-200 border border-gray-300 overflow-hidden flex items-center justify-center font-bold text-xl text-gray-500">
            {product.name.charAt(0)}
          </div>
          <div className="flex-1">
            <div className="font-medium text-gray-800 text-lg">
              VComm Official Store
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Online 5 phút trước
            </div>
            <div className="flex gap-2 mt-2">
              <button className="text-[#ee4d2d] border border-[#ee4d2d] bg-orange-50 px-3 py-1 text-xs rounded-sm hover:bg-orange-100">
                Chat Ngay
              </button>
              <button className="text-gray-600 border border-gray-300 px-3 py-1 text-xs rounded-sm hover:bg-gray-50">
                Xem Shop
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4 text-sm mt-4 md:mt-0 px-4 w-full md:w-auto">
          <div>
            <span className="text-gray-500">Đánh Giá</span>{" "}
            <span className="text-[#ee4d2d] font-medium ml-2">15k</span>
          </div>
          <div>
            <span className="text-gray-500">Tỉ Lệ Phản Hồi</span>{" "}
            <span className="text-[#ee4d2d] font-medium ml-2">99%</span>
          </div>
          <div>
            <span className="text-gray-500">Tham Gia</span>{" "}
            <span className="text-[#ee4d2d] font-medium ml-2">4 năm trước</span>
          </div>
          <div>
            <span className="text-gray-500">Sản Phẩm</span>{" "}
            <span className="text-[#ee4d2d] font-medium ml-2">512</span>
          </div>
        </div>
      </div>

      {/* Product Details & Reviews */}
      <div className="bg-white p-4 shadow-sm rounded-sm mb-20 md:mb-4">
        <h2 className="text-lg font-medium text-gray-800 bg-gray-50 p-3 rounded-sm mb-4">
          MÔ TẢ SẢN PHẨM
        </h2>
        <div className="text-gray-700 text-sm whitespace-pre-line leading-relaxed px-3 mb-8">
          {product.description}
          {
            "\n\n- Sản phẩm chính hãng 100%\n- Hỗ trợ đổi trả trong 7 ngày\n- Bảo hành 12 tháng tại các trung tâm uỷ quyền."
          }
        </div>

        <h2 className="text-lg font-medium text-gray-800 bg-gray-50 p-3 rounded-sm mb-4">
          ĐÁNH GIÁ SẢN PHẨM
        </h2>
        <div className="px-3">
          <div className="flex gap-6 p-6 bg-orange-50/50 rounded-xl border border-orange-100 mb-6">
            <div className="text-center">
              <div className="text-3xl text-[#ee4d2d] font-medium">
                {product.rating}{" "}
                <span className="text-lg text-gray-500">/ 5</span>
              </div>
              <div className="flex justify-center mt-2 mb-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={18}
                    fill={i <= Math.floor(product.rating) ? "#ee4d2d" : "none"}
                    className={
                      i <= Math.floor(product.rating)
                        ? "text-[#ee4d2d]"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>
            </div>
            <div className="flex-1 flex flex-wrap gap-2">
              <button 
                onClick={() => setReviewFilter("ALL")}
                className={`px-4 py-1.5 text-sm rounded-sm transition ${reviewFilter === "ALL" ? "border border-[#ee4d2d] bg-orange-50 text-[#ee4d2d]" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}
              >
                Tất Cả ({productReviews.length})
              </button>
              <button 
                onClick={() => setReviewFilter("5_STAR")}
                className={`px-4 py-1.5 text-sm rounded-sm transition ${reviewFilter === "5_STAR" ? "border border-[#ee4d2d] bg-orange-50 text-[#ee4d2d]" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}
              >
                5 Sao ({productReviews.filter(r => r.rating === 5).length})
              </button>
              <button 
                onClick={() => setReviewFilter("4_STAR")}
                className={`px-4 py-1.5 text-sm rounded-sm transition ${reviewFilter === "4_STAR" ? "border border-[#ee4d2d] bg-orange-50 text-[#ee4d2d]" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}
              >
                4 Sao ({productReviews.filter(r => r.rating === 4).length})
              </button>
              <button 
                onClick={() => setReviewFilter("HAS_MEDIA")}
                className={`px-4 py-1.5 text-sm rounded-sm transition ${reviewFilter === "HAS_MEDIA" ? "border border-[#ee4d2d] bg-orange-50 text-[#ee4d2d]" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}
              >
                Có Hình Ảnh / Video ({productReviews.filter(r => r.hasMedia).length})
              </button>
            </div>
          </div>

          {/* Dynamic Reviews */}
          <div className="space-y-6">
            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 pb-6">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-gray-100 border border-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600 uppercase">
                      {review.user.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">
                        {review.user}
                      </div>
                      <div className="flex my-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={12}
                            fill={s <= review.rating ? "#ee4d2d" : "none"}
                            className={s <= review.rating ? "text-[#ee4d2d]" : "text-gray-200"}
                          />
                        ))}
                      </div>
                      <div className="text-xs text-gray-400 mb-2">
                        {review.date} | Phân loại hàng: {review.classification}
                      </div>
                      <div className="text-sm text-gray-800 leading-relaxed">
                        {review.comment}
                      </div>
                      {review.hasMedia && (
                        <div className="flex gap-2 mt-3">
                          <div className="w-16 h-16 bg-gray-150 border border-gray-200 rounded-md overflow-hidden relative group">
                            <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
                            <span className="absolute bottom-0 inset-x-0 text-[9px] bg-black/60 text-white text-center py-0.5 font-bold">Hình ảnh</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-gray-400 text-center py-8 italic">Không có đánh giá nào phù hợp với bộ lọc này.</div>
            )}
          </div>
        </div>
      </div>
      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        product={{
          id: product.id,
          name: product.name,
          image: product.image
        }} 
      />
    </div>
  );
};

export default ProductDetail;
