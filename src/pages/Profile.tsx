import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Package,
  Settings,
  Database,
  Server,
  CreditCard,
  Heart,
  MapPin,
  ChevronRight,
  LogOut,
  ShieldAlert,
  LogIn,
  AlertCircle,
  RefreshCw,
  Star,
  Store,
  Clock,
  HelpCircle,
  Award,
  Crown,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { useAppContext } from "../context/AppContext";
import { auth, sendEmailVerification } from "../lib/firebase";
import { trackOrderStatusERP, getUserVXuERP } from "../services/erp";
import { formatCurrency } from "../lib/utils";
import * as Icons from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
// import { QRCodeCanvas } from "qrcode.react";

const Profile = () => {
  const { user, login, logoutUser, loadingAuth, orders, recentViews, userRole, setUserRole } = useAppContext();
  const navigate = useNavigate();
  const [sendingEmail, setSendingEmail] = useState(false);
  const [latestOrderStatus, setLatestOrderStatus] =
    useState<string>("Đang tải...");
  const [wallets, setWallets] = useState({ vcommPay: 0, voucherBalance: 0, vXu: 0 });
  const [userTier, setUserTier] = useState<string>('Thành viên Đồng');
  const latestOrder = orders.length > 0 ? orders[0] : null;

  useEffect(() => {
    if (user?.userId || user?.uid) {
      const uid = user.userId || user.uid;
      import("../services/erp").then(m => {
          m.getUserTierERP(uid).then(t => setUserTier(t));
          m.getUserWalletsERP(uid).then(w => setWallets(w));
      });
    }
  }, [user]);

  useEffect(() => {
    if (latestOrder) {
      setLatestOrderStatus("Đang đồng bộ ERP...");
      trackOrderStatusERP(latestOrder.id).then((status) => {
        setLatestOrderStatus(status);
      });
    }
  }, [latestOrder]);

  if (loadingAuth) {
    return <div className="p-8 text-center text-gray-500">Đang tải...</div>;
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white">
        <div className="w-24 h-24 mb-6 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
          <User size={48} />
        </div>
        <p className="text-gray-600 mb-6 font-medium text-lg">
          Đăng nhập để tiếp tục
        </p>
        <button
          onClick={() => navigate("/login")}
          className="bg-[#ee4d2d] text-white px-8 py-3 rounded-sm hover:bg-orange-600 transition flex items-center gap-2"
        >
          <LogIn size={20} /> ĐĂNG NHẬP / ĐĂNG KÝ
        </button>
      </div>
    );
  }

  const handleSendVerification = async () => {
    setSendingEmail(true);
    try {
      await sendEmailVerification(user);
      alert("Đã gửi email xác thực. Vui lòng kiểm tra hộp thư của bạn.");
    } catch (e) {
      alert("Gửi email xác thực thất bại. Vui lòng thử lại sau.");
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="md:py-4 space-y-4 px-2 md:px-0">
      {/* Verify email prompt */}
      {!user.emailVerified && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-sm flex items-start gap-3 shadow-sm">
          <AlertCircle
            size={20}
            className="mt-0.5 flex-shrink-0 text-yellow-600"
          />
          <div className="flex-1">
            <h3 className="font-semibold text-sm">Tài khoản chưa xác thực</h3>
            <p className="text-xs mt-1">
              Vui lòng xác thực email để sử dụng tính năng thêm địa chỉ và mua
              hàng an toàn.
            </p>
            <button
              onClick={handleSendVerification}
              disabled={sendingEmail}
              className="mt-2 text-sm bg-yellow-100 hover:bg-yellow-200 text-yellow-800 border border-yellow-300 px-3 py-1.5 rounded-sm transition"
            >
              {sendingEmail ? "Đang gửi..." : "Gửi email xác thực"}
            </button>
          </div>
        </div>
      )}

      {/* User Header */}
      <div className="bg-gradient-to-r from-orange-400 to-[#ee4d2d] p-5 md:p-6 shadow-sm rounded-xl md:rounded-sm flex items-center gap-4 text-white mx-0 md:mx-0 mt-0 md:mt-0 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 transform translate-x-4 -translate-y-4">
          <User size={120} />
        </div>
        <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white text-white overflow-hidden z-10">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || ""}
              className="w-full h-full object-cover"
            />
          ) : (
            <User size={36} />
          )}
        </div>
        <div className="flex-1 z-10">
          <h1 className="text-xl md:text-2xl font-display font-bold">
            {user.displayName || user.email || "Khách hàng"}
          </h1>
          <div className="flex flex-col md:flex-row md:items-center gap-2 mt-1">
            <span className="text-[10px] md:text-xs bg-black/20 text-white w-max px-2 py-0.5 rounded-full font-medium backdrop-blur-sm">
              {userTier}
            </span>
            <span className="text-[10px] md:text-xs bg-orange-100 text-[#ee4d2d] w-max px-2 py-0.5 rounded-full font-medium shadow-sm">
              💰 V-Xu: {wallets.vXu.toLocaleString("vi-VN")}
            </span>
            <span className="text-[10px] md:text-xs text-orange-100 hidden md:inline-block md:ml-1">
              Email: {user.email}{" "}
              {user.emailVerified ? "(Đã xác thực)" : "(Chưa xác thực)"}
            </span>
          </div>
        </div>
      </div>

      {/* Loyalty System Progress */}
      <div className="bg-gradient-to-br from-[#2d3436] to-black rounded-2xl p-4 text-white relative overflow-hidden shadow-xl mx-0 md:mx-0">
         <div className="absolute top-0 right-0 p-4 opacity-10">
            <Crown size={80} />
         </div>
         <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
               <div className="flex items-center gap-2">
                  <Award className="text-yellow-400" size={18} />
                  <span className="text-sm font-black tracking-widest uppercase">Hạng Vàng</span>
               </div>
               <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">2.450 / 5.000 điểm</span>
            </div>

            <div className="space-y-2">
               <div className="w-full bg-white/10 rounded-full h-2 border border-white/10 overflow-hidden">
                  <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: "49%" }}
                     transition={{ duration: 1, ease: "easeOut" }}
                     className="h-full bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-200"
                  />
               </div>
               <div className="flex justify-between items-center text-[10px] font-medium opacity-70">
                  <span>Hạng Bạc</span>
                  <span>Đến Hạng Kim Cương còn 2.550đ</span>
               </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-2">
               <div className="text-center">
                  <p className="text-xs font-black text-yellow-400">10%</p>
                  <p className="text-[8px] opacity-60 uppercase">Hoàn xu</p>
               </div>
               <div className="text-center border-x border-white/10 px-2">
                  <p className="text-xs font-black text-yellow-400">Free</p>
                  <p className="text-[8px] opacity-60 uppercase">Vận chuyển</p>
               </div>
               <div className="text-center">
                  <p className="text-xs font-black text-yellow-400">Gift</p>
                  <p className="text-[8px] opacity-60 uppercase">Sinh nhật</p>
               </div>
            </div>
         </div>
      </div>

      <div className="px-1 md:px-0 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Left col - Customer stuff */}
        <div className="md:col-span-2 space-y-4">
          {/* Orders Section */}
          <div className="bg-white p-4 md:p-5 shadow-sm rounded-xl md:rounded-sm">
            <div className="flex items-center justify-between pb-3 border-b border-gray-50 mb-3">
              <h2 className="text-base md:text-lg font-display font-bold flex items-center gap-2 text-gray-800 uppercase tracking-tight">
                <Package size={20} className="text-[#ee4d2d]" /> Đơn Mua Của Tôi
              </h2>
              <Link
                to="/orders"
                className="text-sm text-gray-500 flex items-center hover:text-[#ee4d2d]"
              >
                Xem lịch sử <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center text-gray-600">
              <Link
                to="/orders?tab=pending"
                className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group"
              >
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                  <CreditCard size={20} />
                </div>
                <span className="text-xs">Chờ thanh toán</span>
              </Link>
              <Link
                to="/orders?tab=shipping"
                className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group relative"
              >
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                  <Package size={20} />
                </div>
                <span className="text-xs">Chờ lấy hàng</span>
              </Link>
              <Link
                to="/orders?tab=delivering"
                className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group"
              >
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                  <Package size={20} />
                </div>
                <span className="text-xs">Đang giao</span>
              </Link>
              <Link
                to="/orders?tab=review"
                className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group"
              >
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                  <Heart size={20} />
                </div>
                <span className="text-xs">Đánh giá</span>
              </Link>
            </div>

            {latestOrder && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-800 mb-2">
                  Đơn hàng mới nhất của bạn (Theo dõi từ VComm ERP)
                </h3>
                <div className="bg-orange-50/50 p-3 rounded-sm border border-orange-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Package size={24} className="text-[#ee4d2d]" />
                    <div>
                      <div className="text-sm font-medium text-gray-800">
                        Mã đơn: {latestOrder.id}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(latestOrder.createdAt).toLocaleString(
                          "vi-VN",
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-orange-600 bg-orange-100 px-2 py-1 rounded inline-flex items-center gap-1">
                      <RefreshCw
                        size={12}
                        className={
                          latestOrderStatus === "Đang đồng bộ ERP..."
                            ? "animate-spin"
                            : ""
                        }
                      />
                      {latestOrderStatus}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Check-in Gamification */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 shadow-sm rounded-sm border border-orange-100 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-yellow-500">
                   <Star size={24} className="fill-current" />
                </div>
                <div>
                   <h3 className="text-sm font-bold text-gray-800">Nhận V-Xu mỗi ngày!</h3>
                   <p className="text-xs text-gray-600 mt-0.5">Điểm danh để nhận thêm 100 V-Xu</p>
                </div>
             </div>
             <button 
                onClick={async () => {
                   if (!user?.uid) return;
                   const uid = user.userId || user.uid;
                   try {
                      const { supabase } = await import("../lib/supabase");
                      
                      // 1. Fetch current user row from Supabase
                      const { data: userRow, error: fetchError } = await supabase
                         .from('users')
                         .select('*')
                         .eq('id', uid)
                         .maybeSingle();
                         
                      if (fetchError) throw fetchError;
                      if (!userRow) {
                         alert("Không tìm thấy thông tin tài khoản trên hệ thống ERP.");
                         return;
                      }
                      
                      const userData = userRow.data || {};
                      const currentPoints = Number(userData.points || 0);
                      const updatedData = { 
                         ...userData, 
                         points: currentPoints + 10 // 10 points = 100 V-Xu
                      };
                      
                      // 2. Update points in Supabase users table
                      const { error: updateError } = await supabase
                         .from('users')
                         .update({ 
                            data: updatedData, 
                            updated_at: new Date().toISOString() 
                         })
                         .eq('id', uid);
                         
                      if (updateError) throw updateError;
                      
                      // 3. Update local wallets state to reflect in UI
                      setWallets(prev => ({ ...prev, vXu: (currentPoints + 10) * 10 }));
                      alert("Điểm danh thành công! Nhận thành công 100 V-Xu.");
                   } catch (err: any) {
                      console.error("Lỗi điểm danh:", err);
                      alert("Điểm danh thất bại. Vui lòng thử lại sau.");
                   }
                }}
                className="bg-[#ee4d2d] text-white px-4 py-2 rounded-sm text-sm font-bold shadow-sm hover:bg-orange-600 transition"
             >
                Điểm danh
             </button>
          </div>

          {/* Wallets Section */}
          <div className="bg-white p-4 shadow-sm rounded-sm">
            <h2 className="text-lg font-display font-bold flex items-center gap-2 text-gray-800 pb-3 border-b border-gray-100 mb-4 px-1 uppercase tracking-tight">
              <CreditCard size={20} className="text-[#ee4d2d]" /> Ví Điện Tử VComm
            </h2>
            <div className="grid grid-cols-3 gap-2">
               <Link to="/profile/wallet" className="flex flex-col items-center justify-center p-3 border border-gray-100 rounded-sm hover:border-[#ee4d2d] transition group cursor-pointer text-center">
                  <div className="text-xs text-gray-500 mb-1">Ví VComm</div>
                  <div className="text-sm font-bold text-[#ee4d2d]">₫{formatCurrency(wallets.vcommPay)}</div>
                  <div className="text-[10px] text-gray-400 mt-1">Đã liên kết</div>
               </Link>
               <Link to="/profile/voucher-wallet" className="flex flex-col items-center justify-center p-3 border border-gray-100 rounded-sm hover:border-[#ee4d2d] transition group cursor-pointer text-center">
                  <div className="text-xs text-gray-500 mb-1">Ví Voucher</div>
                  <div className="text-sm font-bold text-[#ee4d2d]">₫{formatCurrency(wallets.voucherBalance)}</div>
                  <div className="text-[10px] text-gray-400 mt-1">{wallets.voucherCount || 0} voucher khả dụng</div>
               </Link>
               <Link to="/profile/v-xu" className="flex flex-col items-center justify-center p-3 border border-gray-100 rounded-sm hover:border-[#ee4d2d] transition group cursor-pointer text-center">
                  <div className="text-xs text-gray-500 mb-1">V-Xu</div>
                  <div className="text-sm font-bold text-[#ee4d2d]">{wallets.vXu.toLocaleString('vi-VN')}</div>
                  <div className="text-[10px] text-gray-400 mt-1">Hết hạn trong 30 ngày</div>
               </Link>
            </div>
            
            <h3 className="text-sm font-bold text-gray-800 mt-4 mb-2">Dịch vụ tài chính</h3>
            <div className="grid grid-cols-4 gap-2 text-center">
                <button onClick={() => alert("Tính năng Nạp tiền điện thoại đang được phát triển")} className="flex flex-col items-center gap-2 p-2 hover:bg-gray-50 rounded-sm transition">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                        <Icons.Smartphone size={20} />
                    </div>
                    <span className="text-[10px] sm:text-xs">Nạp điện thoại</span>
                </button>
                <button onClick={() => alert("Tính năng Thanh toán hóa đơn đang được phát triển")} className="flex flex-col items-center gap-2 p-2 hover:bg-gray-50 rounded-sm transition">
                    <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
                        <Icons.Receipt size={20} />
                    </div>
                    <span className="text-[10px] sm:text-xs">Hóa đơn</span>
                </button>
                <button onClick={() => alert("Tính năng Mua bảo hiểm đang được phát triển")} className="flex flex-col items-center gap-2 p-2 hover:bg-gray-50 rounded-sm transition">
                    <div className="w-10 h-10 rounded-full bg-green-50 text-green-500 flex items-center justify-center">
                        <Icons.Shield size={20} />
                    </div>
                    <span className="text-[10px] sm:text-xs">Bảo hiểm</span>
                </button>
                <button onClick={() => alert("Tính năng Mua vé xem phim đang được phát triển")} className="flex flex-col items-center gap-2 p-2 hover:bg-gray-50 rounded-sm transition">
                    <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center">
                    <Icons.Film size={20} />
                </div>
                <span className="text-[10px] sm:text-xs">Phim/Vé</span>
            </button>
        </div>
      </div>
      
      <div className="bg-white p-4 shadow-sm rounded-sm">
          <h2 className="text-lg font-medium flex items-center gap-2 text-gray-800 pb-3 border-b border-gray-100 mb-4 uppercase tracking-tighter">
            <Icons.LayoutGrid size={20} className="text-[#ee4d2d]" /> Tiện Ích Của Tôi
          </h2>
          <div className="grid grid-cols-4 gap-y-4 gap-x-2 text-center text-gray-700">
              <button onClick={() => alert("Chức năng đang được phát triển")} className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Crown size={20} className="text-yellow-500" />
                 </div>
                 <span className="text-xs">VIP</span>
              </button>
              <button onClick={() => alert("Chức năng đang được phát triển")} className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Award size={20} className="text-orange-500" />
                 </div>
                 <span className="text-xs">Thân thiết</span>
              </button>
              
              {/* B2C Seller Dashboard Link */}
              <Link to="/seller/dashboard" className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Store size={20} className="text-blue-500" />
                 </div>
                 <span className="text-xs font-bold text-center">Cổng Nhà Bán</span>
              </Link>

              {/* B2B Supplier Hub Link */}
              <Link to="/supplier/hub" className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Handshake size={20} className="text-orange-500" />
                 </div>
                 <span className="text-xs font-bold text-center">Cổng B2B</span>
              </Link>

              {/* POS Cashier Link */}
              <Link to="/store/pos" className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Monitor size={20} className="text-purple-500" />
                 </div>
                 <span className="text-xs font-bold text-center">Hệ thống iPOS</span>
              </Link>

              {/* ERP Admin Link */}
              {userRole === 'admin' && (
                <a href="http://localhost:3000" target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                   <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                       <Icons.Settings size={20} className="text-gray-600" />
                   </div>
                   <span className="text-xs font-bold text-center">Quản trị ERP</span>
                </a>
              )}
              <Link to="/profile/community" className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Users size={20} className="text-purple-500" />
                 </div>
                 <span className="text-xs">Cộng đồng</span>
              </Link>
              <Link to="/wishlist" className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Heart size={20} className="text-red-500" />
                 </div>
                 <span className="text-xs">Đã thích</span>
              </Link>
              <button onClick={() => alert("Vui lòng xem sản phẩm bên dưới")} className="flex flex-col items-center gap-2 hover:text-[#ee4d2d] transition group">
                 <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-orange-50">
                     <Icons.Clock size={20} className="text-gray-500" />
                 </div>
                 <span className="text-xs">Vừa xem</span>
              </button>
          </div>
        </div>

        {/* General Settings */}
          <div className="bg-white p-4 shadow-sm rounded-sm">
            <h2 className="text-lg font-medium flex items-center gap-2 text-gray-800 pb-3 border-b border-gray-100 mb-2">
              <User size={20} className="text-green-500" /> Tài Khoản Khách Hàng
            </h2>
            <div className="space-y-1">
              <Link
                to="/profile/info"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <User size={18} className="text-gray-400" /> Hồ sơ cá nhân
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </Link>
              <Link
                to="/profile/invite"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <Icons.Share2 size={18} className="text-orange-500" /> Mời bạn bè
                </div>
                <div className="flex items-center gap-2">
                   <div className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-black animate-pulse">NHẬN QUÀ</div>
                   <ChevronRight size={16} className="text-gray-400" />
                </div>
              </Link>
              <Link
                to="/profile/addresses"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <MapPin size={18} className="text-gray-400" /> Địa chỉ nhận
                  hàng
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </Link>
              <Link
                to="/wishlist"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <Heart size={18} className="text-[#ee4d2d]" /> Sản phẩm yêu thích
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </Link>
              <Link
                to="/profile/reviews"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <Star size={18} className="text-blue-500" /> Đánh giá của tôi
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </Link>
              <Link
                to="/profile/following-shops"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <Store size={18} className="text-green-500" /> Shop đang theo dõi
                </div>
                <div className="flex items-center gap-2">
                   <span className="text-xs text-gray-400">2 Shop</span>
                   <ChevronRight size={16} className="text-gray-400" />
                </div>
              </Link>
              <Link
                to="/profile/support"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle size={18} className="text-orange-500" /> Trung tâm hỗ trợ
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </Link>
              <Link
                to="/profile/payment-methods"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm"
              >
                <div className="flex items-center gap-3">
                  <CreditCard size={18} className="text-gray-400" /> Phương thức
                  thanh toán
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </Link>
              <Link
                to="/profile/settings"
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm border-t border-gray-100"
              >
                <div className="flex items-center gap-3">
                  <Settings size={18} className="text-gray-400" /> Cài đặt
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </Link>
            </div>
          </div>

          {/* Recently Viewed */}
          {recentViews.length > 0 && (
          <div className="bg-white p-4 shadow-sm rounded-sm">
            <h2 className="text-lg font-medium text-gray-800 pb-3 border-b border-gray-100 mb-3">Sản Phẩm Vừa Xem</h2>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
               {recentViews.map(product => (
                  <Link key={product.id} to={`/product/${product.id}`} className="min-w-[100px] w-[100px] flex-shrink-0 group snap-start">
                     <div className="w-full aspect-square bg-gray-100 mb-2 rounded-sm overflow-hidden">
                        <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                     </div>
                     <div className="text-xs text-gray-800 line-clamp-2">{product.name}</div>
                     <div className="text-xs text-[#ee4d2d] font-bold mt-1">{formatCurrency(product.price)}</div>
                  </Link>
               ))}
            </div>
          </div>
          )}
        </div>

        {/* Right col - Admin / ERP stuff */}
        <div className="space-y-4">
          {user?.email && (user.email === 'admin@vcomm.com' || user.email === 'admin@vcomm.vn' || user.email === 'vinh.ngtienmdb@gmail.com') && (
          <div className="bg-white p-4 shadow-sm rounded-sm border border-orange-200 bg-orange-50/30">
            <div className="flex items-center gap-2 text-orange-700 font-bold border-b border-orange-200 pb-2 mb-3">
              <ShieldAlert size={20} />
              QUẢN TRỊ HỆ THỐNG
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Các chức năng quản lý hệ thống yêu cầu quyền Admin VComm ERP.
            </p>

            <div className="space-y-2">
              <button
                onClick={() => navigate('/admin/customers')}
                className="w-full flex items-center justify-between p-3 bg-white hover:border-[#ee4d2d] transition rounded-sm text-gray-700 text-sm border border-gray-200 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Icons.Users size={18} className="text-indigo-600" /> Quản lý Khách hàng
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
              <button
                onClick={() => navigate('/admin/sellers')}
                className="w-full flex items-center justify-between p-3 bg-white hover:border-[#ee4d2d] transition rounded-sm text-gray-700 text-sm border border-gray-200 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Icons.Store size={18} className="text-orange-600" /> Quản lý Seller
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
              <button
                onClick={() => navigate('/admin/products')}
                className="w-full flex items-center justify-between p-3 bg-white hover:border-[#ee4d2d] transition rounded-sm text-gray-700 text-sm border border-gray-200 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Icons.Package size={18} className="text-green-600" /> Quản lý Sản phẩm
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
            </div>
          </div>
          )}


          <button
            onClick={async () => {
              await logoutUser();
              navigate("/");
            }}
            className="w-full bg-white border border-gray-300 text-gray-700 p-3 rounded-sm flex items-center justify-center gap-2 hover:bg-gray-50 transition shadow-sm font-medium"
          >
            <LogOut size={18} /> Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
