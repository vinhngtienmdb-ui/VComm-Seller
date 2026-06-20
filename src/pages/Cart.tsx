import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { Trash2, Users } from "lucide-react";
import { checkInventoryERP } from "../services/erp";

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useAppContext();
  const navigate = useNavigate();
  const [checkingStock, setCheckingStock] = useState(false);

  const handleCheckout = async () => {
    setCheckingStock(true);
    try {
      // Validating stock across all cart items directly with ERP Backend
      for (const item of cart) {
        const stock = await checkInventoryERP(item.product.id);
        if (stock < item.quantity) {
          alert(
            `Sản phẩm "${item.product.name}" chỉ còn ${stock} trong kho ERP. Vui lòng giảm số lượng.`,
          );
          setCheckingStock(false);
          return;
        }
      }
      navigate("/checkout");
    } catch (error) {
      console.error(error);
      alert("Có lỗi khi kết nối với VComm ERP để kiểm tra tồn kho.");
    } finally {
      setCheckingStock(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-white rounded-2xl shadow-sm border border-gray-50 mx-4 md:mx-0">
        <div className="w-40 h-40 mb-6 bg-orange-50 rounded-full flex items-center justify-center relative">
          <ShoppingCartIcon className="text-[#ee4d2d]/20" />
          <div className="absolute inset-0 border-2 border-dashed border-[#ee4d2d]/20 rounded-full animate-[spin_10s_linear_infinite]" />
        </div>
        <h2 className="text-xl font-display font-bold text-gray-800 mb-2">Giỏ hàng của bạn đang trống</h2>
        <p className="text-gray-400 mb-8 font-sans text-sm">Hãy lấp đầy nó bằng những deal hời ngay nào!</p>
        <Link
          to="/"
          className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-10 py-3.5 rounded-2xl font-bold hover:shadow-lg transition-all active:scale-95 uppercase tracking-wide text-sm"
        >
          Mua Sắm Ngay
        </Link>
      </div>
    );
  }

  const normalItems = cart.filter((item) => !item.isGroupBuy);
  const groupBuyItems = cart.filter((item) => item.isGroupBuy);

  const renderCartItems = (items: typeof cart, title: string) => {
    if (items.length === 0) return null;
    return (
      <div className="bg-white p-5 mb-4 shadow-sm rounded-xl border border-gray-50">
        <h2 className="text-lg font-display font-bold text-gray-800 mb-4 pb-3 border-b flex items-center gap-2 uppercase tracking-tight">
          {title === "Mua Chung" && (
            <Users className="text-[#ee4d2d]" size={20} />
          )}
          {title}
        </h2>

        <div className="space-y-6">
          {items.map((item) => {
            const price =
              item.isGroupBuy && item.product.groupBuyPrice
                ? item.product.groupBuyPrice
                : item.product.price;
            return (
              <div
                key={`${item.product.id}-${item.isGroupBuy}`}
                className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0 relative group"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex-1">
                  <Link
                    to={`/product/${item.product.id}`}
                    className="text-sm font-medium text-gray-800 hover:text-[#ee4d2d] line-clamp-2 pr-8 leading-relaxed font-sans"
                  >
                    {item.product.isMall && (
                      <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                    )}
                    {item.product.name}
                  </Link>
                  <div className="text-[#ee4d2d] font-display font-bold text-lg mt-1">
                    {formatCurrency(price)}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1 w-min">
                      <button
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-white hover:shadow-sm rounded-lg transition border border-transparent active:scale-90"
                        onClick={() =>
                          updateQuantity(item.product.id, Math.max(1, item.quantity - 1))
                        }
                      >
                        -
                      </button>
                      <input
                        type="text"
                        value={item.quantity}
                        readOnly
                        className="w-10 h-8 text-center text-sm font-bold outline-none bg-transparent font-sans"
                      />
                      <button
                        className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-white hover:shadow-sm rounded-lg transition border border-transparent active:scale-90"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="absolute top-2 right-0 text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="md:py-4">
      {renderCartItems(normalItems, "Sản phẩm thông thường")}
      {renderCartItems(groupBuyItems, "Mua Chung")}

      {/* Checkout Footer */}
      <div className="fixed md:sticky bottom-0 left-0 w-full bg-white border-t border-gray-100 p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] z-40 shadow-[0_-8px_20px_-5px_rgba(0,0,0,0.08)] backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-right flex-1 pr-0 md:pr-6">
            <div className="text-sm font-sans font-medium text-gray-500 mb-1">
              Tổng thanh toán ({cart.length} Sản phẩm)
            </div>
            <div className="text-2xl md:text-3xl text-[#ee4d2d] font-display font-black tracking-tight">
              {formatCurrency(cartTotal)}
            </div>
            <div className="text-[10px] md:text-xs text-orange-600 font-bold uppercase tracking-wider mt-1 flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
              Tiết kiệm tối đa với Mua chung
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={checkingStock}
            className="w-full md:w-auto bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-12 py-4 rounded-2xl hover:shadow-xl transition-all font-display font-black uppercase tracking-widest disabled:opacity-70 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            {checkingStock && (
              <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
            )}
            {checkingStock ? "Đang kiểm tra kho..." : "MUA HÀNG NGAY"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Dummy icon for empty state
const ShoppingCartIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="64"
    height="64"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="8" cy="21" r="1" />
    <circle cx="19" cy="21" r="1" />
    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
  </svg>
);

export default Cart;
