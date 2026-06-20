import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { 
  Flame, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  TrendingUp, 
  Package, 
  Users, 
  ShieldCheck,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { auth, db, createUser, doc, setDoc, serverTimestamp } from "../lib/firebase";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginWithEmailPassword, login } = useAppContext();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    let loginEmail = email.trim();
    if (loginEmail.toLowerCase() === "admin") {
      loginEmail = "admin@vcomm.vn";
    }

    try {
      if (loginWithEmailPassword) {
        await loginWithEmailPassword(loginEmail, password);
        navigate("/");
      }
    } catch (error: any) {
      // Auto-create admin account for demo purposes
      if (loginEmail === "admin@vcomm.vn" && password === "admin@1234" && error.code === 'auth/user-not-found') {
        try {
          const res = await createUser(auth, loginEmail, password);
          await setDoc(doc(db, 'users', res.user.uid), {
             userId: res.user.uid,
             displayName: "Admin VComm",
             email: loginEmail,
             role: 'user',
             createdAt: serverTimestamp(),
             updatedAt: serverTimestamp()
          });
          navigate("/");
          return;
        } catch (createError: any) {
          setErrorMsg(createError.message || "Tạo tài khoản admin thất bại.");
        }
      } else if (loginEmail === "admin@vcomm.vn" && password === "admin@1234" && error.code === 'auth/invalid-credential') {
        // sometimes invalid-credential is thrown instead of user-not-found in modern identity platform
        try {
          const res = await createUser(auth, loginEmail, password);
          await setDoc(doc(db, 'users', res.user.uid), {
             userId: res.user.uid,
             displayName: "Admin VComm",
             email: loginEmail,
             role: 'user',
             createdAt: serverTimestamp(),
             updatedAt: serverTimestamp()
          });
          navigate("/");
          return;
        } catch (createError: any) {
          if (createError.code === 'auth/email-already-in-use') {
             setErrorMsg("Mật khẩu không đúng cho tài khoản admin.");
          } else {
             setErrorMsg(createError.message || "Tạo tài khoản admin thất bại.");
          }
        }
      } else {
        setErrorMsg(error.message || "Đăng nhập thất bại.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await login();
      navigate("/");
    } catch (e) {
      setErrorMsg("Đăng nhập Google thất bại");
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
            <span className="text-[10px] bg-orange-500/20 text-orange-400 px-3 py-1 rounded-full font-bold uppercase tracking-widest">Hệ sinh thái thông minh</span>
            <h2 className="text-3xl font-bold font-display leading-tight">Mở Rộng Doanh Số Bán Hàng Không Giới Hạn</h2>
            <p className="text-sm text-gray-300 leading-relaxed">Đăng bán sản phẩm, kết nối khách hàng, tối ưu vận hành và quản lý tài chính tập trung chỉ trong một nền tảng.</p>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                <TrendingUp className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Tăng Trưởng Doanh Số Vượt Bậc</h4>
                <p className="text-xs text-gray-400">Tiếp cận hàng triệu người tiêu dùng năng động trên sàn VComm eCommerce.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                <Package className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Đồng Bộ Kho Hàng Thời Gian Thực</h4>
                <p className="text-xs text-gray-400">Dễ dàng quản lý tồn kho vật lý và trực tuyến qua kết nối trực tiếp ERP.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
                <Users className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Chiến Dịch KOL Affiliate Đỉnh Cao</h4>
                <p className="text-xs text-gray-400">Thiết lập chiến dịch, cấu hình hoa hồng và kết nối KOL/KOC thúc đẩy đơn hàng.</p>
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
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-16 relative">
        {/* Glow effect on mobile/right */}
        <div className="absolute top-[10%] right-[10%] w-[50%] h-[50%] rounded-full bg-orange-500/5 blur-[80px] pointer-events-none" />

        <div className="w-full max-w-[420px] space-y-8 z-10">
          <div className="text-center lg:text-left space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 font-display">Chào mừng trở lại!</h2>
            <p className="text-xs text-slate-500">Đăng nhập tài khoản của bạn để quản trị gian hàng</p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200/60 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-red-600 animate-shake">
              <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <span className="font-semibold block mb-0.5">Lỗi đăng nhập</span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tài khoản</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Mail className="w-4.5 h-4.5" />
                </span>
                <input
                  type="text"
                  placeholder="Nhập email hoặc tên đăng nhập"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder:text-slate-400/80 shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mật khẩu</label>
                <a href="#" className="text-[10px] font-semibold text-orange-600 hover:text-orange-700 hover:underline">Quên mật khẩu?</a>
              </div>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Nhập mật khẩu của bạn"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder:text-slate-400/80 shadow-sm"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#ee4d2d] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-orange-600 shadow-md shadow-orange-500/10 hover:shadow-lg hover:shadow-orange-500/25 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-6 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Đang xác thực...
                </>
              ) : (
                "Đăng nhập hệ thống"
              )}
            </button>
          </form>

          <div className="relative flex py-2 items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <div className="h-px bg-slate-200 flex-grow mr-3"></div>
            <span>Hoặc</span>
            <div className="h-px bg-slate-200 flex-grow ml-3"></div>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full border border-slate-200 bg-white text-slate-700 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-slate-50 shadow-sm transition active:scale-[0.98] flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5 shrink-0"
            />
            Đăng nhập với Google
          </button>

          <div className="text-center text-xs text-slate-500 pt-2">
            Bạn mới đăng ký VComm?{" "}
            <Link to="/register" className="font-semibold text-orange-600 hover:text-[#ee4d2d] hover:underline transition">
              Đăng ký bán hàng
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
