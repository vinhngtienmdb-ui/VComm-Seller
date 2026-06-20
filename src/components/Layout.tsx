import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Home, User, Bell, ArrowLeft, X, Mic } from 'lucide-react';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { QRScannerModal } from './QRScannerModal';
import { CustomerQRModal } from './CustomerQRModal';
import { GeminiAssistant } from './GeminiAssistant';
import { Footer } from './Footer';
import { useStore } from '../context/StoreContext';

const Layout = () => {
  const { cart, userRole } = useAppContext();
  const { activeStore } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Trình duyệt của bạn không hỗ trợ nhận diện giọng nói.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "vi-VN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error(event);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setSearchQuery(speechToText);
      // Automatically trigger search
      navigate(`/?search=${encodeURIComponent(speechToText.trim())}`);
    };

    recognition.start();
  };
  
  const [showQRSelect, setShowQRSelect] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showCustomerQR, setShowCustomerQR] = useState(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.has('search')) {
      setSearchQuery(searchParams.get('search') || '');
    }
  }, [location.search]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate(`/`);
    }
  };

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const bottomNavItems = [
    { name: 'Trang chủ', path: '/', icon: Home, color: 'text-blue-500', bgSelected: 'bg-blue-100', activeColor: 'text-blue-600' },
    { name: 'Quét QR', path: '#qr', icon: Icons.ScanLine, color: 'text-green-500', bgSelected: 'bg-green-100', activeColor: 'text-green-600' },
    { name: 'Flash Sale', path: '/flash-sale', icon: Icons.Zap, isCenter: true },
    { name: 'Thông báo', path: '/notifications', icon: Bell, color: 'text-purple-500', bgSelected: 'bg-purple-100', activeColor: 'text-purple-600' },
    { name: 'Tôi', path: '/profile', icon: User, color: 'text-pink-500', bgSelected: 'bg-pink-100', activeColor: 'text-pink-600' },
  ];

  // Hide bottom nav on specific routes
  const hideBottomNav = location.pathname.includes('/product/') || 
                        location.pathname.includes('/cart') || 
                        location.pathname.includes('/checkout') ||
                        location.pathname.includes('/order/') ||
                        location.pathname.includes('/profile/support');

  return (
    <div className={`flex flex-col min-h-screen bg-gray-50 ${!hideBottomNav ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))]' : 'pb-0'} md:pb-0`}>
      {/* Header */}
      {/* Top Bar - Hệ sinh thái VComm */}
      <div className="bg-[#d13a1a] text-white/90 text-[11px] py-1.5 px-3 sm:px-6 lg:px-8 border-b border-white/10 hidden md:block z-[70] relative">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex gap-4 items-center">
            <span className="font-semibold text-white/70">Hệ sinh thái VComm:</span>
            <Link to="/seller/dashboard" className="hover:text-white font-bold transition">🛍️ Cổng Nhà Bán</Link>
            <span className="text-white/20">|</span>
            <Link to="/store/pos" className="hover:text-white font-bold transition">📟 Hệ thống iPOS</Link>
            <span className="text-white/20">|</span>
            <Link to="/supplier/hub" className="hover:text-white font-bold transition">🤝 Nhà Cung Cấp</Link>
            <span className="text-white/20">|</span>
            <a href="http://localhost:3000" target="_blank" rel="noreferrer" className="hover:text-white font-bold transition">⚙️ Quản trị ERP</a>
          </div>
          <div>
            <span className="text-white/70">Hỗ trợ đối tác: 1900 1234</span>
          </div>
        </div>
      </div>

      <header className={`sticky top-0 z-[60] transition-all duration-300 pt-[env(safe-area-inset-top,0px)] ${isScrolled ? 'bg-white shadow-md' : 'bg-[#ee4d2d]'}`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 md:py-3">
          <div className="flex items-center justify-between gap-3 md:gap-4">
            
            {/* Left Actions & Logo */}
            <div className="flex items-center gap-2">
              {location.pathname !== '/' && (
                <button onClick={() => navigate(-1)} className={`p-2 rounded-full transition hover:bg-black/5 min-w-[44px] min-h-[44px] flex items-center justify-center md:hidden ${isScrolled ? 'text-gray-700' : 'text-white'}`}>
                  <ArrowLeft size={24} />
                </button>
              )}
              <Link to="/" className={`text-2xl font-display font-black tracking-tighter transition-colors ${location.pathname === '/' ? 'block' : 'hidden md:block'} ${isScrolled ? 'text-[#ee4d2d]' : 'text-white'}`}>
                VComm
              </Link>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-3xl">
              <form onSubmit={handleSearch} className="relative flex items-center group">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm cảm hứng mua sắm..."
                  className={`w-full rounded-2xl py-2 pl-10 pr-10 text-sm md:text-base font-sans focus:outline-none transition-all ${
                    isScrolled 
                      ? 'bg-gray-100 placeholder-gray-400 focus:bg-white focus:ring-1 focus:ring-[#ee4d2d]' 
                      : 'bg-white/90 placeholder-gray-500 focus:bg-white border-transparent'
                  }`}
                />
                <button type="submit" className={`absolute left-3 ${isScrolled ? 'text-gray-500' : 'text-[#ee4d2d]'}`}>
                  <Search size={18} />
                </button>
                <button
                  type="button"
                  onClick={startListening}
                  className={`absolute right-3 w-6 h-6 flex items-center justify-center rounded-full hover:bg-black/5 text-gray-500 transition-colors ${
                    isListening ? 'text-red-500 bg-red-100 dark:bg-red-950/50 animate-pulse' : ''
                  }`}
                  title="Tìm kiếm bằng giọng nói"
                >
                  <Mic size={16} />
                </button>
              </form>
            </div>

            {/* Cart & Profile links */}
            <div className="flex items-center gap-2 md:gap-6">
              
              <Link to="/notifications" className={`hidden md:flex relative transition p-2 rounded-full hover:bg-black/5 min-w-[44px] min-h-[44px] items-center justify-center ${isScrolled ? 'text-gray-700' : 'text-white hover:text-white/80'}`}>
                 <Bell size={24} />
                 <span className={`absolute top-1 right-1 text-[10px] font-bold w-[12px] h-[12px] flex items-center justify-center rounded-full border-2 ${isScrolled ? 'bg-[#ee4d2d] border-white' : 'bg-[#ee4d2d] border-[#ee4d2d] ring-2 ring-white'}`}></span>
              </Link>
              <Link to="/cart" className={`relative transition p-2 rounded-full hover:bg-black/5 min-w-[44px] min-h-[44px] flex items-center justify-center ${isScrolled ? 'text-gray-700' : 'text-white hover:text-white/80'}`}>
                <ShoppingCart size={24} />
                {cartItemCount > 0 && (
                  <motion.span 
                    key={cartItemCount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 10 }}
                    className={`absolute top-0 right-[-4px] text-[10px] font-bold w-[18px] h-[18px] flex items-center justify-center rounded-full border-2 ${isScrolled ? 'bg-[#ee4d2d] text-white border-white' : 'bg-white text-[#ee4d2d] border-[#ee4d2d]'}`}>
                    {cartItemCount}
                  </motion.span>
                )}
              </Link>
              
              <Link to="/profile" className={`hidden md:flex items-center gap-2 transition ${isScrolled ? 'text-gray-700 hover:text-[#ee4d2d]' : 'text-white hover:text-white/80'}`}>
                <User size={24} />
                <span className="text-sm font-medium">Tài khoản</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with Route Transitions */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-0 lg:px-4 md:py-6 relative z-0 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full h-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      
      <Footer />

      {/* Mobile Bottom Navigation */}
      {!hideBottomNav && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 z-[70] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
          <div className="flex justify-around items-center h-[64px]">
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path !== '/' && !item.isCenter && location.pathname.startsWith(item.path));
              
              if (item.isCenter) {
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className="relative flex flex-col items-center justify-center w-full h-full group -mt-6"
                  >
                    <div className="flex flex-col items-center justify-center p-3.5 rounded-full bg-gradient-to-r from-orange-400 to-[#ee4d2d] text-white shadow-lg shadow-orange-500/40 group-hover:scale-105 group-active:scale-95 transition-transform">
                      <Icon size={28} strokeWidth={2.5} fill="currentColor" />
                    </div>
                    <span className="text-[10px] font-bold text-[#ee4d2d] mt-1.5 px-2 py-0.5 bg-orange-100 rounded-full uppercase tracking-tighter">
                      {item.name}
                    </span>
                  </Link>
                );
              }

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    if (item.path === '#qr') {
                      setShowQRSelect(true);
                    } else {
                      navigate(item.path);
                    }
                  }}
                  className="relative flex flex-col items-center justify-center w-full h-full group"
                >
                  <div className={`flex flex-col items-center justify-center transition-transform duration-300 ${isActive ? '-translate-y-1' : ''}`}>
                    <div className={`p-1.5 rounded-xl transition-colors duration-300 ${isActive ? item.bgSelected + ' ' + item.activeColor : item.color + ' group-hover:bg-gray-100'}`}>
                      <Icon size={22} strokeWidth={isActive ? 2.5 : 2} fill={isActive ? 'currentColor' : 'none'} className={isActive ? 'opacity-80' : ''} />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-tighter transition-colors duration-300 ${isActive ? item.activeColor : 'text-gray-500'}`}>
                      {item.name}
                    </span>
                  </div>
                  {isActive && (
                    <div className={`absolute bottom-1 w-1 h-1 rounded-full ${item.bgSelected && item.bgSelected.replace('bg-', 'bg-').split('-')[0] + '-' + item.bgSelected.split('-')[1].replace('100', '500')}`} />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* QR Code Selection Bottom Sheet */}
      {showQRSelect && (
        <div className="fixed inset-0 z-[100] flex animate-[fadeIn_0.2s_ease-out]">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowQRSelect(false)}></div>
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 shadow-2xl transform transition-transform animate-[slideUp_0.3s_ease-out]">
                <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-6"></div>
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-black tracking-tighter uppercase text-[#ee4d2d]">QR Services</h3>
                    <button onClick={() => setShowQRSelect(false)} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <button 
                        onClick={() => { setShowQRSelect(false); setShowQRScanner(true); }}
                        className="bg-orange-50 border border-[#ee4d2d]/30 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 active:scale-95 transition"
                    >
                        <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-[#ee4d2d] rounded-full flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
                            <Icons.ScanLine size={28} />
                        </div>
                        <span className="font-bold text-gray-800 uppercase text-xs">Quét mã QR</span>
                        <span className="text-[10px] text-gray-500 text-center leading-tight">Thanh toán tại quầy</span>
                    </button>

                    <button 
                        onClick={() => { setShowQRSelect(false); setShowCustomerQR(true); }}
                         className="bg-blue-50 border border-blue-500/30 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 active:scale-95 transition"
                    >
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                            <Icons.QrCode size={28} />
                        </div>
                        <span className="font-bold text-gray-800 uppercase text-xs">Mã của tôi</span>
                        <span className="text-[10px] text-gray-500 text-center leading-tight">Xác nhận đơn hàng</span>
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes slideUp {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }
            `}</style>
        </div>
      )}

      <QRScannerModal isOpen={showQRScanner} onClose={() => setShowQRScanner(false)} />
      <CustomerQRModal isOpen={showCustomerQR} onClose={() => setShowCustomerQR(false)} />
      
      {/* AI Assistant */}
      <GeminiAssistant />

      {/* Floating Cart Button for Mobile (Shows when scrolling or on product pages) */}
      <AnimatePresence>
        {(isScrolled || hideBottomNav) && location.pathname !== '/cart' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, x: -20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.5, x: -20 }}
            className="fixed bottom-24 left-4 md:hidden z-50 flex flex-col gap-3"
          >
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-100 text-gray-500 hover:text-[#ee4d2d] transition-colors"
            >
              <Icons.ArrowUp size={24} />
            </button>
            <Link 
              to="/cart"
              className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-xl border border-gray-100 text-[#ee4d2d] relative"
            >
              <ShoppingCart size={28} />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#ee4d2d] text-white text-[10px] font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white">
                   {cartItemCount}
                </span>
              )}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back to top for desktop */}
      <AnimatePresence>
        {isScrolled && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            className="fixed bottom-8 right-8 hidden md:block z-50"
          >
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-100 text-gray-500 hover:text-[#ee4d2d] hover:shadow-xl transition-all"
            >
              <Icons.ArrowUp size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
