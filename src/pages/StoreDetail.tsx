import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, Clock, ArrowLeft, ShoppingBag, ShoppingCart, Info, Star, ShieldCheck } from 'lucide-react';
import { MOCK_STORES, MOCK_PRODUCTS } from '../data/mock';
import { useStore } from '../context/StoreContext';
import { useAppContext } from '../context/AppContext';
import { DirectionsButton } from '../components/DirectionsButton';

const StoreDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { activeStoreId, setActiveStore } = useStore();
  const { addToCart, cart } = useAppContext();
  
  const [selectedCategory, setSelectedCategory] = useState('all');

  const store = useMemo(() => {
    return MOCK_STORES.find(s => s.slug === slug) || MOCK_STORES[0];
  }, [slug]);

  const isSelected = activeStoreId === store.id;

  // Filter products to show on the store's menu
  const storeProducts = useMemo(() => {
    // If category is selected, filter by it
    if (selectedCategory === 'all') return MOCK_PRODUCTS;
    return MOCK_PRODUCTS.filter(p => p.categoryId === selectedCategory);
  }, [selectedCategory]);

  const categories = [
    { id: 'all', name: 'Tất cả sản phẩm' },
    { id: 'c_lix', name: 'Lix' },
    { id: 'c_on1', name: 'On1' },
    { id: 'c_colorkey', name: 'Colorkey' },
    { id: 'c_ongchava', name: 'Ông Chà Và' },
    { id: 'c_okenki', name: 'Ăn vặt & Rong biển' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-gray-900 via-orange-950 to-red-950 text-white py-12 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(#ee4d2d_1px,transparent_1px)] [background-size:20px_20px]"></div>
        </div>
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-4">
            <Link to="/stores" className="inline-flex items-center gap-1.5 text-xs text-orange-400 hover:text-orange-300 font-bold uppercase tracking-wider">
              <ArrowLeft size={14} />
              Quay lại danh sách
            </Link>
            
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-black tracking-tight">{store.name}</h1>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Mở cửa</span>
              </div>
              <p className="text-gray-300 text-sm max-w-xl font-light">{store.description}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {isSelected ? (
              <span className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-600/20">
                <ShieldCheck size={18} />
                Cửa hàng mua sắm chính
              </span>
            ) : (
              <button
                onClick={() => setActiveStore(store.id)}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl bg-white hover:bg-orange-50 text-gray-800 font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-95"
              >
                Chọn làm cửa hàng chính
              </button>
            )}
            
            <DirectionsButton
              latitude={store.latitude}
              longitude={store.longitude}
              address={store.address}
              storeName={store.name}
              label="Chỉ đường Google Maps"
              className="px-5 py-3 rounded-2xl text-sm"
            />
          </div>
        </div>
      </div>

      {/* Info strip */}
      <div className="bg-white border-b border-gray-200 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <MapPin className="text-[#ee4d2d]" size={16} />
            <span className="font-medium">{store.address}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Phone size={14} className="text-green-500" />
              Hotline: {store.phone}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} className="text-blue-500" />
              Giờ: {store.openHours}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Categories & Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Categories Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-3xl p-5 shadow-lg shadow-gray-100 border border-gray-100">
              <h3 className="font-extrabold text-gray-800 text-sm uppercase tracking-wider mb-4">Danh mục thực đơn</h3>
              <ul className="space-y-1">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                        selectedCategory === cat.id
                          ? 'bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white shadow-md shadow-orange-500/25'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Store Note Card */}
            <div className="bg-orange-50/50 border border-orange-500/10 rounded-3xl p-5 space-y-3">
              <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Info size={14} className="text-[#ee4d2d]" />
                Lưu ý đơn hàng chi nhánh
              </h4>
              <p className="text-gray-500 text-xs leading-relaxed font-light">
                Các sản phẩm đặt mua từ chi nhánh này sẽ được gom đơn và chuẩn bị trực tiếp tại kho vật lý quận để đảm bảo giao nhanh hoặc sẵn sàng cho bạn đến tự nhận sau 30 phút.
              </p>
            </div>
          </div>

          {/* Products Catalog Grid */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">
                  {categories.find(c => c.id === selectedCategory)?.name}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">Tìm thấy {storeProducts.length} sản phẩm tại kho chi nhánh này</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {storeProducts.map((product) => {
                // Check if in cart
                const cartItem = cart.find(item => item.product.id === product.id);
                const quantityInCart = cartItem?.quantity || 0;

                return (
                  <div 
                    key={product.id}
                    className="bg-white rounded-3xl overflow-hidden border border-gray-150 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-gray-50 flex items-center justify-center p-4">
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="max-h-full max-w-full object-contain transform hover:scale-105 transition-transform duration-500" 
                        onError={(e) => {
                          // Fallback
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=300';
                        }}
                      />
                      {product.originalPrice && (
                        <span className="absolute top-3 left-3 bg-[#ee4d2d] text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                          Giảm giá
                        </span>
                      )}
                    </div>

                    {/* Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          {product.shopName || 'Chi nhánh VComm'}
                        </span>
                        <h4 className="font-extrabold text-gray-800 text-sm leading-snug line-clamp-2 hover:text-[#ee4d2d] transition-colors">
                          {product.name}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs text-yellow-500">
                          <Star size={12} fill="currentColor" />
                          <span className="font-bold">{product.rating}</span>
                          <span className="text-gray-400">({product.sold} đã bán)</span>
                        </div>
                      </div>

                      {/* Bottom row: Price & Cart Action */}
                      <div className="pt-3 border-t border-gray-50 flex items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-base font-black text-[#ee4d2d]">
                            {product.price.toLocaleString('vi-VN')}đ
                          </p>
                          {product.originalPrice && (
                            <p className="text-xs text-gray-400 line-through">
                              {product.originalPrice.toLocaleString('vi-VN')}đ
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => addToCart(product, 1)}
                          className="p-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-[#ee4d2d] hover:from-orange-600 hover:to-[#d83f20] text-white shadow-md shadow-orange-500/20 hover:shadow-lg active:scale-95 transition-all flex items-center gap-1.5"
                        >
                          <ShoppingCart size={16} />
                          {quantityInCart > 0 && (
                            <span className="bg-white text-[#ee4d2d] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                              {quantityInCart}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StoreDetail;
