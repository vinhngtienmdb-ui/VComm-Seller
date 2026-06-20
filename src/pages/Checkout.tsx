import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { syncOrderToERP, validateVoucherERP, getPaymentMethodsERP, PaymentMethod } from "../services/erp";
import { auth, db, handleFirestoreError, OperationType, collection, query, where, limit, onSnapshot, getDocs } from "../lib/firebase";
import { toast } from "sonner";
import { useStore } from "../context/StoreContext";
import {
  MapPin,
  CreditCard,
  ChevronRight,
  ShieldCheck,
  Ticket,
  Sparkles,
  Store as StoreIcon,
} from "lucide-react";
import { StorePickupSelector } from "../components/StorePickupSelector";

const PUBLIC_PROMOS = [
  { id: "v_fs50", code: "FREESHIP50", discount: 50000, type: "shipping", minOrder: 100000, expiry: "2026-05-31", desc: "Miễn phí vận chuyển toàn quốc" },
  { id: "v_g100", code: "GIAM100K", discount: 100000, type: "discount", minOrder: 500000, expiry: "2026-05-15", desc: "Giảm trực tiếp 100k cho đơn hàng lớn" },
  { id: "v_vv150", code: "VCOMMVIP", discount: 150000, type: "discount", minOrder: 400000, expiry: "2026-06-30", desc: "Đặc quyền VIP cho thành viên VComm" },
  { id: "v_hot30", code: "HOTDEAL30", discount: 30000, type: "discount", minOrder: 99000, expiry: "2026-05-25", desc: "Ưu đãi mua sắm hè rực rỡ" },
];

const Checkout = () => {
  const { cart, cartTotal, clearCart, user, claimedVouchers } = useAppContext();
  const { activeStore, setActiveStore } = useStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("vnpay");
  const [deliveryType, setDeliveryType] = useState<"delivery" | "pickup">("delivery");

  const [voucherCode, setVoucherCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [voucherMessage, setVoucherMessage] = useState("");
  const [isValidatingVoucher, setIsValidatingVoucher] = useState(false);
  
  const [defaultAddress, setDefaultAddress] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [vXuBalance, setVXuBalance] = useState(0);
  const [useVXu, setUseVXu] = useState(false);

  useEffect(() => {
    getPaymentMethodsERP().then(methods => {
      setPaymentMethods(methods);
      if (methods.length > 0) {
        setPaymentMethod(methods[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (user?.uid) {
      import("../services/erp").then(m => m.getUserWalletsERP(user.uid).then(w => setVXuBalance(w.vXu || 0)));
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, `users/${user.uid}/addresses`),
      where("isDefault", "==", true),
      limit(1)
    );
    const unsub = onSnapshot(q, (snap) => {
      if (!snap.empty) {
        setDefaultAddress(snap.docs[0].data());
      } else {
        getDocs(query(collection(db, `users/${user.uid}/addresses`), limit(1)))
          .then((s) => {
            if (!s.empty) setDefaultAddress(s.docs[0].data());
            else setDefaultAddress(null);
          })
          .catch((err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}/addresses`));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/addresses`);
    });
    return () => unsub();
  }, [user]);

  if (cart.length === 0 && !isProcessing) {
    navigate("/cart");
    return null;
  }

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    setIsValidatingVoucher(true);
    setVoucherMessage("");
    try {
      const res = await validateVoucherERP(voucherCode, cartTotal);
      if (res.success && res.discountAmount) {
        setDiscountAmount(res.discountAmount);
        setVoucherMessage(
          "Áp dụng thành công! Đã giảm " + formatCurrency(res.discountAmount),
        );
      } else {
        setDiscountAmount(0);
        setVoucherMessage("❌ " + res.message);
      }
    } catch (e: any) {
      setVoucherMessage("❌ Lỗi kiểm tra mã");
    } finally {
      setIsValidatingVoucher(false);
    }
  };

  const vXuDiscount = useVXu ? Math.min(vXuBalance, Math.max(0, cartTotal - discountAmount)) : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount - vXuDiscount);

  const handleCheckout = async () => {
    if (deliveryType === "pickup" && !activeStore) {
      toast.error("Vui lòng chọn cửa hàng", {
        description: "Bạn cần chọn chi nhánh nhận hàng trước khi thanh toán.",
      });
      return;
    }
    setIsProcessing(true);
    try {
      // Simulate API call to VComm ERP and Payment Gateway
      const erpResult = await syncOrderToERP({
        items: cart,
        total: finalTotal,
        paymentMethod,
        discountParam: discountAmount > 0 ? voucherCode : undefined,
        deliveryType,
        pickupStoreId: deliveryType === 'pickup' ? activeStore?.id : undefined,
      });

      if (erpResult.success) {
        // Here we could also call an API to deduct V-Xu
        clearCart();
        toast.success("Thanh toán thành công qua VComm Pay!", {
          description: "Mã đơn hàng đã được đồng bộ hệ thống VComm ERP.",
          duration: 4500,
        });
        navigate("/orders");
      }
    } catch (e) {
      toast.error("Thanh toán không thành công", {
        description: "Có lỗi xảy ra kết nối với cổng thanh toán VComm Pay.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="md:py-4 space-y-4 px-2 md:px-0">
      {/* Address Selection */}
      <div className="bg-white p-5 shadow-sm border-t-4 border-[#ee4d2d] rounded-2xl pt-6 border border-gray-100">
        <div className="flex items-center text-[#ee4d2d] text-lg mb-4 font-display font-bold uppercase tracking-tight">
          <MapPin className="mr-2" size={20} /> Địa Chi Nhận Hàng
        </div>
        <Link to="/addresses" className="flex items-center justify-between cursor-pointer group p-3 bg-gray-50 rounded-xl hover:bg-orange-50 transition-colors">
          <div>
            {defaultAddress ? (
              <>
                <div className="font-bold text-gray-900 font-sans">
                  {defaultAddress.fullName} <span className="text-gray-400 font-normal ml-1">|</span> (+84) {defaultAddress.phone?.replace(/^0+/, '')}
                </div>
                <div className="text-sm text-gray-500 mt-1 font-sans leading-relaxed">
                  {defaultAddress.address}
                </div>
              </>
            ) : (
                <div className="text-gray-400 italic text-sm font-sans">Chưa có địa chỉ giao hàng. Nhấn để thêm.</div>
            )}
          </div>
          <ChevronRight className="text-gray-300 group-hover:text-[#ee4d2d] group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Order Items */}
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-gray-100">
        <h2 className="text-gray-800 font-display font-bold mb-4 uppercase tracking-tight text-base px-1">Sản Phẩm Đã Chọn</h2>
        <div className="space-y-4">
          {cart.map((item) => {
            const price =
              item.isGroupBuy && item.product.groupBuyPrice
                ? item.product.groupBuyPrice
                : item.product.price;
            return (
              <div
                key={`${item.product.id}-${item.isGroupBuy}`}
                className="flex items-center gap-3 bg-white p-2 rounded-xl border border-gray-50 mb-2"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                  <img
                    src={item.product.image}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs md:text-sm font-medium text-gray-800 line-clamp-1 font-sans">
                    {item.product.isMall && (
                      <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                    )}
                    {item.product.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {item.isGroupBuy && (
                      <span className="text-[9px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter border border-blue-100">
                        Mua Chung
                      </span>
                    )}
                    <span className="text-[10px] text-gray-400 font-sans">Số lượng: x{item.quantity}</span>
                  </div>
                </div>
                <div className="text-sm font-display font-black text-gray-900 w-24 text-right pr-2">
                  {formatCurrency(price * item.quantity)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-gray-100">
        <div className="flex items-center text-gray-800 font-display font-bold text-base mb-5 uppercase tracking-tight px-1">
          <CreditCard className="mr-2 text-[#ee4d2d]" size={20} /> Phương thức thanh toán
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {paymentMethods.length > 0 ? paymentMethods.map(method => (
            <label
              key={method.id}
              className={`border rounded-2xl p-4 flex items-center cursor-pointer transition-all ${paymentMethod === method.id ? "border-[#ee4d2d] bg-orange-50 shadow-sm ring-1 ring-[#ee4d2d]" : "border-gray-100 bg-gray-50/50 hover:bg-gray-100"}`}
            >
              <input
                type="radio"
                value={method.id}
                checked={paymentMethod === method.id}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="hidden"
              />
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 shadow-sm border border-white transition-transform ${paymentMethod === method.id ? 'scale-110' : ''}`}>
                {method.icon && method.icon.startsWith("http") ? (
                  <img src={method.icon} alt={method.name} className="w-full h-full object-contain p-2 bg-white rounded-xl" />
                ) : (
                  <div className={`w-full h-full rounded-xl flex items-center justify-center ${method.icon === "qr" ? "bg-blue-50 text-blue-600" : method.icon === "wallet" ? "bg-orange-100 text-[#ee4d2d]" : "bg-green-50 text-green-600"}`}>
                    <CreditCard size={24} />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="font-bold text-sm font-sans">{method.name}</div>
                <div className="text-[10px] text-gray-400 font-sans mt-0.5">{method.description}</div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${paymentMethod === method.id ? 'border-[#ee4d2d] bg-[#ee4d2d]' : 'border-gray-300 bg-white'}`}>
                {paymentMethod === method.id && <ShieldCheck size={12} className="text-white" />}
              </div>
            </label>
          )) : (
            <div className="text-sm text-gray-400 italic p-4 border border-dashed border-gray-200 rounded-2xl text-center">Đang tải phương thức...</div>
          )}
        </div>
      </div>

      {/* Voucher */}
      <div className="bg-white p-5 shadow-sm rounded-2xl border border-gray-100">
        <div className="flex items-center text-gray-800 font-display font-bold mb-4 uppercase tracking-tight text-base px-1">
          <Ticket className="mr-2 text-orange-500" size={20} /> Ưu Đãi & Voucher
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
             <input
              type="text"
              placeholder="VCOMM100, SALE20..."
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#ee4d2d] focus:ring-1 focus:ring-orange-100 uppercase font-bold text-sm font-sans transition-all bg-gray-50/50"
            />
          </div>
          <button
            onClick={handleApplyVoucher}
            disabled={isValidatingVoucher || !voucherCode.trim()}
            className="bg-white border-2 border-[#ee4d2d] text-[#ee4d2d] font-display font-black px-6 py-3 rounded-xl hover:bg-orange-50 transition-all disabled:opacity-50 text-xs uppercase tracking-widest active:scale-95"
          >
            {isValidatingVoucher ? "KT..." : "Sử Dụng"}
          </button>
        </div>
        {voucherMessage && (
          <div
            className={`mt-3 text-xs font-bold px-3 py-2 rounded-lg border ${discountAmount > 0 ? "text-green-600 bg-green-50 border-green-100" : "text-red-500 bg-red-50 border-red-100"}`}
          >
            {voucherMessage}
          </div>
        )}

        {claimedVouchers && claimedVouchers.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-50 flex flex-col">
            <div className="text-xs font-bold text-gray-500 mb-2 font-sans flex items-center gap-1">
              <Ticket size={12} className="text-[#ee4d2d]" /> Chọn nhanh Voucher đã lưu trong Ví của bạn:
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide py-1">
              {PUBLIC_PROMOS.filter(promo => claimedVouchers.includes(promo.id)).map(promo => {
                const isSelected = voucherCode === promo.code;
                return (
                  <button
                    key={promo.id}
                    onClick={() => {
                      setVoucherCode(promo.code);
                      setIsValidatingVoucher(true);
                      setVoucherMessage("");
                      validateVoucherERP(promo.code, cartTotal).then(res => {
                        if (res.success && res.discountAmount) {
                          setDiscountAmount(res.discountAmount);
                          setVoucherMessage("Áp dụng thành công! Đã giảm ₫" + formatCurrency(res.discountAmount));
                        } else {
                          setDiscountAmount(0);
                          setVoucherMessage("❌ " + res.message);
                        }
                      }).catch(() => {
                        setVoucherMessage("❌ Lỗi áp dụng mã");
                      }).finally(() => {
                        setIsValidatingVoucher(false);
                      });
                    }}
                    className={`flex-shrink-0 border rounded-xl px-3 py-2 flex items-center gap-1.5 transition-all text-xs font-bold ${isSelected ? 'border-[#ee4d2d] bg-orange-50 text-[#ee4d2d] shadow-sm' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 active:scale-95'}`}
                  >
                    <span>{promo.code}</span>
                    <span className="text-[10px] text-gray-400 font-normal">(-₫{formatCurrency(promo.discount)})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {vXuBalance > 0 && (
        <div className="bg-white p-5 shadow-sm rounded-2xl border border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center shadow-inner">
              <span className="text-orange-500 font-black text-lg">V</span>
            </div>
            <div>
              <div className="text-sm font-bold text-gray-800 font-sans tracking-tight">Sử dụng V-Xu tiết kiệm</div>
              <div className="text-xs text-gray-400 font-sans">Số dư: {vXuBalance.toLocaleString('vi-VN')} V-Xu</div>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={useVXu} onChange={(e) => setUseVXu(e.target.checked)} />
            <div className="w-12 h-6.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:border-gray-200 after:border after:rounded-full after:h-5.5 after:w-5.5 after:transition-all peer-checked:bg-[#ee4d2d] shadow-inner"></div>
          </label>
        </div>
      )}

      {/* Summary */}
      <div className="bg-white p-6 shadow-sm rounded-2xl border border-gray-100 mb-24 md:mb-0">
        <h2 className="text-gray-800 font-display font-bold mb-4 uppercase tracking-tight text-base px-1">Chi tiết thanh toán</h2>
        <div className="space-y-3 text-sm font-sans font-medium text-gray-500 mb-6 pb-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <span>Tổng tiền hàng</span>
            <span className="text-gray-800">{formatCurrency(cartTotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Phí giao hàng</span>
            <span className="text-green-600 font-bold uppercase text-[11px]">Miễn phí</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between items-center text-green-600">
              <span className="flex items-center gap-1"><Ticket size={14} /> Voucher giảm</span>
              <span className="font-bold">-{formatCurrency(discountAmount)}</span>
            </div>
          )}
          {useVXu && vXuDiscount > 0 && (
            <div className="flex justify-between items-center text-orange-500">
              <span className="flex items-center gap-1"><Sparkles size={14} /> Dùng V-Xu</span>
              <span className="font-bold">-{formatCurrency(vXuDiscount)}</span>
            </div>
          )}
        </div>
        
        <div className="flex justify-between items-end mb-8">
          <span className="font-display font-bold text-gray-900 uppercase text-xs tracking-widest mb-1">Thành tiền:</span>
          <div className="text-right">
             <div className="text-3xl font-display font-black text-[#ee4d2d] tracking-tighter leading-none">
              {formatCurrency(finalTotal)}
            </div>
            <div className="text-[10px] text-gray-400 font-sans mt-1">Đã bao gồm VAT</div>
          </div>
        </div>

        <div className="fixed md:static bottom-0 left-0 right-0 p-4 md:p-0 bg-white/95 backdrop-blur-md md:bg-transparent border-t md:border-t-0 border-gray-100 z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.1)] md:shadow-none pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <button
            onClick={handleCheckout}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white h-[60px] rounded-2xl font-display font-black uppercase tracking-widest hover:shadow-xl hover:shadow-orange-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center shadow-lg active:scale-[0.98]"
          >
            {isProcessing ? "Đang xử lý thanh toán..." : "Xác Nhận Đặt Hàng"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
