import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { 
  Flame, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Award, 
  TrendingUp, 
  Sparkles,
  HelpCircle,
  CheckCircle
} from "lucide-react";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const { registerWithEmailPassword } = useAppContext();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Mật khẩu không khớp.");
      return;
    }

    if (username.length < 3 || username.length > 20) {
      setErrorMsg("Tên đăng nhập phải từ 3 đến 20 ký tự.");
      return;
    }

    if (!/^[a-zA-Z0-9_\-]+$/.test(username)) {
      setErrorMsg(
        "Tên đăng nhập chỉ được chứa chữ cái, số, gạch ngang và gạch dưới.",
      );
      return;
    }

    setLoading(true);
    try {
      if (registerWithEmailPassword) {
        await registerWithEmailPassword(email, password, username, phone);
        setMsg(
          "Đăng ký tài khoản thành công! Bạn đang được chuyển hướng sang trang đăng nhập...",
        );
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Đăng ký thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50/50 font-sans">
      {/* Left Column: Visual Showcase (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-orange-950 to-orange-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] rounded-full bg-orange-500/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-orange-600/15 blur-[100px] pointer-events-none" />

        {/* Brand/Header */}
        <div className="flex items-center gap-2.5 z-10">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Flame className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight font-display">VComm <span className="text-orange-500">Seller Centre</span></h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Kênh Người Bán Hàng Đầu</p>
          </div>
        </div>

        {/* Benefit Highlight Slider/List */}
        <div className="my-auto max-w-md z-10 space-y-8">
          <div className="space-y-3">
            <span className="text-[10px] bg-orange-500/20 text-orange-400 px-3 py-1 rounded-full font-bold uppercase tracking-widest">Gia nhập hôm nay</span>
            <h2 className="text-3xl font-bold font-display leading-tight">Đăng Ký Tài Khoản Người Bán Mới</h2>
            <p className="text-sm text-gray-300 leading-relaxed">Chỉ mất 3 phút để khởi tạo gian hàng của bạn và tiếp cận tập khách hàng tiềm năng khổng lồ trên VComm.</p>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                <Sparkles className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Tạo Gian Hàng Miễn Phí</h4>
                <p className="text-xs text-gray-400">Không phí đăng ký ban đầu, tối ưu hóa lợi nhuận đầu tư của bạn.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                <Award className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Hợp Đồng Số Điện Tử Nhanh Chóng</h4>
                <p className="text-xs text-gray-400">Đăng ký và ký kết trực tuyến hợp đồng đối tác minh bạch, an toàn.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                <ShieldCheck className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Thanh Toán & Escrow An Toàn</h4>
                <p className="text-xs text-gray-400">Đảm bảo dòng tiền thông suốt với cơ chế ví tạm khóa và đối soát tự động từ ERP.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-gray-500 z-10 flex justify-between border-t border-white/5 pt-6">
          <span>&copy; {new Date().getFullYear()} VComm JSC. All rights reserved.</span>
          <a href="#" className="hover:text-white transition flex items-center gap-1"><HelpCircle className="w-3.5 h-3.5" /> Trợ giúp</a>
        </div>
      </div>

      {/* Right Column: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-16 relative overflow-y-auto">
        <div className="absolute top-[10%] right-[10%] w-[50%] h-[50%] rounded-full bg-orange-500/5 blur-[80px] pointer-events-none" />

        <div className="w-full max-w-[420px] space-y-7 z-10 my-8">
          <div className="text-center lg:text-left space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 font-display">Tạo tài khoản mới</h2>
            <p className="text-xs text-slate-500">Bắt đầu hành trình kinh doanh trực tuyến của bạn cùng VComm</p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200/60 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-red-600 animate-shake">
              <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <span className="font-semibold block mb-0.5">Lỗi đăng ký</span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          {msg && (
            <div className="bg-green-50 border border-green-200/60 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-green-700 animate-fade-in">
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-green-600" />
              <div>
                <span className="font-semibold block mb-0.5">Thành công</span>
                <span>{msg}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tên đăng nhập</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <User className="w-4.5 h-4.5" />
                </span>
                <input
                  type="text"
                  placeholder="Ví dụ: store_hanoi"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder:text-slate-400/80 shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Địa chỉ Email</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Mail className="w-4.5 h-4.5" />
                </span>
                <input
                  type="email"
                  placeholder="store@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder:text-slate-400/80 shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Số điện thoại</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Phone className="w-4.5 h-4.5" />
                </span>
                <input
                  type="tel"
                  placeholder="Ví dụ: 0912345678"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder:text-slate-400/80 shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mật khẩu</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Tối thiểu 6 ký tự"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder:text-slate-400/80 shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Xác nhận mật khẩu</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Nhập lại mật khẩu phía trên"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder:text-slate-400/80 shadow-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#ee4d2d] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-orange-600 shadow-md shadow-orange-500/10 hover:shadow-lg hover:shadow-orange-500/25 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-6 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Đang đăng ký tài khoản...
                </>
              ) : (
                "Đăng ký ngay"
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2">
            Bạn đã có tài khoản VComm?{" "}
            <Link to="/login" className="font-semibold text-orange-600 hover:text-[#ee4d2d] hover:underline transition">
              Đăng nhập tại đây
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
