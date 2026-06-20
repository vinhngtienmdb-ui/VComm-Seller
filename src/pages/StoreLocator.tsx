import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Search, Coffee, Compass, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOCK_STORES, Store } from '../data/mock';
import { DirectionsButton } from '../components/DirectionsButton';
import { useStore } from '../context/StoreContext';

const StoreLocator: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  
  // Use global store context
  const { activeStoreId, setActiveStore } = useStore();
  const [localActiveStoreId, setLocalActiveStoreId] = useState<string | null>(activeStoreId || MOCK_STORES[0]?.id || null);

  const filteredStores = MOCK_STORES.filter((store) => {
    const matchesSearch =
      store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesCity = true;
    if (selectedCity === 'HCM') {
      matchesCity = store.address.includes('Hồ Chí Minh') || store.address.includes('Quận 1');
    } else if (selectedCity === 'HN') {
      matchesCity = store.address.includes('Hà Nội') || store.address.includes('Hoàn Kiếm');
    } else if (selectedCity === 'DN') {
      matchesCity = store.address.includes('Đà Nẵng');
    }

    return matchesSearch && matchesCity;
  });

  const activeStore = MOCK_STORES.find(s => s.id === localActiveStoreId) || MOCK_STORES[0];
  const isGlobalSelected = activeStoreId === activeStore.id;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100/50 pb-16 font-sans">
      {/* Premium Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-gray-900 via-orange-950 to-red-950 text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute inset-0 bg-[radial-gradient(#ee4d2d_1px,transparent_1px)] [background-size:16px_16px]"></div>
        </div>
        <div className="relative max-w-7xl mx-auto text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-orange-400 text-xs font-semibold uppercase tracking-wider"
          >
            <Compass size={14} className="animate-spin-slow" />
            Hệ thống cửa hàng Vcomm
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black tracking-tight"
          >
            Định Vị Cửa Hàng & Dẫn Đường
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 max-w-2xl mx-auto text-sm sm:text-base font-light"
          >
            Tìm kiếm đại lý, chi nhánh VComm gần nhất để được tư vấn mua sắm, nhận hàng trực tiếp và trải nghiệm dịch vụ chăm sóc khách hàng offline chuẩn ERP.
          </motion.p>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Search & List */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Search & Filter Card */}
            <div className="bg-white rounded-3xl p-5 shadow-xl shadow-gray-200/50 border border-gray-100 space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Nhập tên cửa hàng hoặc địa chỉ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#ee4d2d] focus:ring-2 focus:ring-[#ee4d2d]/10 rounded-2xl text-sm focus:outline-none transition-all placeholder-gray-400"
                />
                <Search className="absolute left-4 top-3.5 text-gray-400" size={18} />
              </div>

              {/* City Selection Tabs */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'All', name: 'Tất cả' },
                  { id: 'HCM', name: 'TP. HCM' },
                  { id: 'HN', name: 'Hà Nội' },
                  { id: 'DN', name: 'Đà Nẵng' }
                ].map((city) => (
                  <button
                    key={city.id}
                    onClick={() => setSelectedCity(city.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                      selectedCity === city.id
                        ? 'bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white shadow-md shadow-orange-500/25'
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-150'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Stores List */}
            <div className="space-y-4 max-h-[60vh] lg:max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {filteredStores.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-3xl p-8 text-center text-gray-500 border border-dashed border-gray-200"
                  >
                    <MapPin className="mx-auto text-gray-300 mb-3" size={32} />
                    <p className="font-semibold text-sm">Không tìm thấy cửa hàng phù hợp</p>
                    <p className="text-xs text-gray-400 mt-1">Vui lòng thử từ khóa khác hoặc thay đổi bộ lọc thành phố.</p>
                  </motion.div>
                ) : (
                  filteredStores.map((store) => (
                    <motion.div
                      key={store.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{ y: -4 }}
                      onClick={() => setLocalActiveStoreId(store.id)}
                      className={`cursor-pointer rounded-3xl p-5 border transition-all duration-300 ${
                        localActiveStoreId === store.id
                          ? 'bg-white border-[#ee4d2d] shadow-xl shadow-orange-500/5 ring-1 ring-[#ee4d2d]/30'
                          : 'bg-white/80 backdrop-blur-md border-gray-150 hover:border-gray-300 shadow-lg shadow-gray-100/50'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-2xl ${localActiveStoreId === store.id ? 'bg-orange-50 text-[#ee4d2d]' : 'bg-gray-50 text-gray-400'}`}>
                          <Coffee size={20} />
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-gray-800 text-base flex items-center gap-1.5">
                              {store.name}
                              {activeStoreId === store.id && (
                                <span className="text-[10px] bg-emerald-50 text-emerald-600 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold uppercase">Cửa hàng của tôi</span>
                              )}
                            </h3>
                            {localActiveStoreId === store.id && (
                              <CheckCircle2 size={16} className="text-[#ee4d2d]" />
                            )}
                          </div>
                          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">{store.address}</p>
                          
                          <div className="flex items-center gap-4 text-xs text-gray-400 pt-1">
                            <span className="flex items-center gap-1">
                              <Phone size={12} />
                              {store.phone}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {store.openHours}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* Right Column: Premium Active Store Details & Styled Map */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-gray-200/50 border border-gray-100 h-full flex flex-col justify-between space-y-8">
              
              {/* Store Details Section */}
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">Chi tiết chi nhánh</h2>
                    <p className="text-xs text-gray-400 mt-1">Thông tin chi tiết và định vị bản đồ vệ tinh</p>
                  </div>
                  
                  <Link 
                    to={`/stores/${activeStore.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-50 hover:bg-orange-100 text-[#ee4d2d] rounded-xl text-xs font-bold transition-all"
                  >
                    <span>Xem thực đơn / sản phẩm</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="bg-orange-50/50 border border-orange-500/10 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                      <Coffee className="text-[#ee4d2d]" size={20} />
                      {activeStore.name}
                    </h3>
                    
                    {isGlobalSelected ? (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-500/20 px-3 py-1 rounded-xl flex items-center gap-1">
                        <CheckCircle2 size={14} />
                        Đang chọn mua sắm
                      </span>
                    ) : (
                      <button 
                        onClick={() => setActiveStore(activeStore.id)}
                        className="text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-[#ee4d2d] px-3 py-1 rounded-xl shadow-sm hover:shadow active:scale-95 transition-all"
                      >
                        Đặt mua sắm tại đây
                      </button>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm font-light leading-relaxed">
                    {activeStore.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <MapPin className="text-[#ee4d2d] shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="font-semibold text-gray-700 text-xs uppercase tracking-wider">Địa chỉ</p>
                      <p className="mt-0.5 text-xs sm:text-sm">{activeStore.address}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <Phone className="text-green-500 shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="font-semibold text-gray-700 text-xs uppercase tracking-wider">Hotline hỗ trợ</p>
                      <p className="mt-0.5 text-xs sm:text-sm">{activeStore.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <Clock className="text-blue-500 shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="font-semibold text-gray-700 text-xs uppercase tracking-wider">Giờ hoạt động</p>
                      <p className="mt-0.5 text-xs sm:text-sm">{activeStore.openHours}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <CheckCircle2 className="text-[#ee4d2d] shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="font-semibold text-gray-700 text-xs uppercase tracking-wider">Số lượng sản phẩm</p>
                      <p className="mt-0.5 text-xs sm:text-sm">{activeStore.productCount} sản phẩm trực tuyến</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Styled Interactive Map Visualization */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex-1 min-h-[250px] flex items-center justify-center">
                
                {/* Map Grid */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                </div>

                {/* Styled Map Graphics representing Vietnam Outline */}
                <div className="relative w-full h-full max-w-[200px] max-h-[300px] opacity-40 flex items-center justify-center">
                  <svg viewBox="0 0 100 150" className="w-full h-full fill-none stroke-orange-500/20 stroke-2">
                    {/* S-shape representation of Vietnam */}
                    <path d="M45,10 C43,15 35,20 38,30 C40,40 50,45 53,55 C55,65 48,70 45,80 C40,95 62,110 58,125 C55,135 45,140 48,145" />
                    {/* Islands */}
                    <circle cx="75" cy="115" r="2" fill="currentColor" className="text-orange-500/50" />
                    <circle cx="80" cy="120" r="1" fill="currentColor" className="text-orange-500/50" />
                  </svg>
                </div>

                {/* Animated Markers for City Locations */}
                <div className="absolute inset-0">
                  {/* Ha Noi Marker */}
                  <div className="absolute top-[20%] left-[45%] flex flex-col items-center">
                    <span className={`relative flex h-3 w-3`}>
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 ${activeStore.address.includes('Hà Nội') ? 'bg-orange-500 scale-150' : ''}`}></span>
                      <span className={`relative inline-flex rounded-full h-3 w-3 ${activeStore.address.includes('Hà Nội') ? 'bg-orange-500 ring-4 ring-orange-500/30' : 'bg-gray-600'}`}></span>
                    </span>
                    <span className="text-[9px] text-gray-400 mt-1 font-bold">Hà Nội</span>
                  </div>

                  {/* Da Nang Marker */}
                  <div className="absolute top-[55%] left-[55%] flex flex-col items-center">
                    <span className="relative flex h-3 w-3">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 ${activeStore.address.includes('Đà Nẵng') ? 'bg-orange-500 scale-150' : ''}`}></span>
                      <span className={`relative inline-flex rounded-full h-3 w-3 ${activeStore.address.includes('Đà Nẵng') ? 'bg-orange-500 ring-4 ring-orange-500/30' : 'bg-gray-600'}`}></span>
                    </span>
                    <span className="text-[9px] text-gray-400 mt-1 font-bold">Đà Nẵng</span>
                  </div>

                  {/* Ho Chi Minh Marker */}
                  <div className="absolute top-[82%] left-[48%] flex flex-col items-center">
                    <span className="relative flex h-3 w-3">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 ${activeStore.address.includes('Hồ Chí Minh') ? 'bg-orange-500 scale-150' : ''}`}></span>
                      <span className={`relative inline-flex rounded-full h-3 w-3 ${activeStore.address.includes('Hồ Chí Minh') ? 'bg-orange-500 ring-4 ring-orange-500/30' : 'bg-gray-600'}`}></span>
                    </span>
                    <span className="text-[9px] text-gray-400 mt-1 font-bold">Hồ Chí Minh</span>
                  </div>
                </div>

                {/* Map Floating Box info */}
                <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="text-[#ee4d2d]" size={16} />
                    <span className="text-[11px] font-bold text-gray-300 truncate max-w-[150px] sm:max-w-xs">{activeStore.name}</span>
                  </div>
                  <span className="text-[10px] text-green-500 font-semibold px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">Online</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
                <a
                  href={`tel:${activeStore.phone.replace(/\s+/g, '')}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-300 active:scale-95 text-center"
                >
                  <Phone size={16} />
                  Gọi điện thoại
                </a>
                <DirectionsButton
                  latitude={activeStore.latitude}
                  longitude={activeStore.longitude}
                  address={activeStore.address}
                  storeName={activeStore.name}
                  className="flex-1"
                />
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StoreLocator;
