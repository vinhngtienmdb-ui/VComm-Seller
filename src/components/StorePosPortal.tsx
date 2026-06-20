import React, { useState, useEffect } from 'react';
import { useAppContext, Product } from '../context/AppContext';
import * as Icons from 'lucide-react';

interface POSItem {
  product: Product;
  quantity: number;
}

interface OfflineOrder {
  id: string;
  items: { productName: string; price: number; quantity: number }[];
  total: number;
  date: string;
  synced: boolean;
}

export default function StorePosPortal() {
  const { products } = useAppContext();
  const [posCart, setPosCart] = useState<POSItem[]>([]);
  const [offlineMode, setOfflineMode] = useState(false);
  const [offlineOrders, setOfflineOrders] = useState<OfflineOrder[]>([]);
  const [phoneSync, setPhoneSync] = useState('');
  const [upsellSuggestion, setUpsellSuggestion] = useState<{ product: Product; reason: string } | null>(null);

  // Load offline orders from localStorage (simulating IndexedDB)
  useEffect(() => {
    const saved = localStorage.getItem('vcomm_offline_pos_orders');
    if (saved) {
      setOfflineOrders(JSON.parse(saved));
    }
  }, []);

  const saveOfflineOrders = (updated: OfflineOrder[]) => {
    setOfflineOrders(updated);
    localStorage.setItem('vcomm_offline_pos_orders', JSON.stringify(updated));
  };

  // AI Cashier Copilot Logic
  useEffect(() => {
    if (posCart.length === 0) {
      setUpsellSuggestion(null);
      return;
    }

    // Check if basket has Coffee or Tea (or similar product names)
    const hasBeverage = posCart.some(item => 
      item.product.name.toLowerCase().includes('cà phê') || 
      item.product.name.toLowerCase().includes('trà') ||
      item.product.name.toLowerCase().includes('chan ga') ||
      item.product.name.toLowerCase().includes('gà')
    );

    if (hasBeverage) {
      // Find a baked good or sweet in catalog to suggest
      const sweetProduct = products.find(p => 
        p.name.toLowerCase().includes('bột giặt') || 
        p.name.toLowerCase().includes('rửa chén') ||
        p.name.toLowerCase().includes('lix')
      );
      
      if (sweetProduct) {
        setUpsellSuggestion({
          product: sweetProduct,
          reason: "Khách đang mua đồ uống/đồ ăn liền. Gợi ý thêm sản phẩm vệ sinh/bột giặt Lix khuyến mãi giảm 20% khi mua kèm!"
        });
      } else {
        // Fallback product suggestion
        const fallback = products[0];
        if (fallback) {
          setUpsellSuggestion({
            product: fallback,
            reason: "Khách có giỏ hàng lớn. Gợi ý sản phẩm bán chạy nhất chi nhánh để gia tăng doanh số!"
          });
        }
      }
    } else {
      setUpsellSuggestion(null);
    }
  }, [posCart, products]);

  // Handle Scan QR / Sync Phone O2O Cart
  const handleO2OSync = () => {
    if (!phoneSync) {
      alert("Vui lòng nhập số điện thoại hoặc mã giỏ hàng.");
      return;
    }
    
    // Simulate QR / Phone Cart lookup
    // If phone matches a pattern or is entered, we pull a mock B2C cart
    alert(`Đồng bộ thành công! Đã quét mã giỏ hàng trực tuyến của khách: ${phoneSync}. Tiến hành nạp giỏ hàng vào POS.`);
    
    // Find a couple of products to load
    const item1 = products.find(p => p.name.toLowerCase().includes('cà phê')) || products[0];
    const item2 = products.find(p => p.name.toLowerCase().includes('chân gà')) || products[1];

    const newCart: POSItem[] = [];
    if (item1) newCart.push({ product: item1, quantity: 2 });
    if (item2) newCart.push({ product: item2, quantity: 1 });
    
    setPosCart(newCart);
    setPhoneSync('');
  };

  const addToPOSCart = (product: Product) => {
    setPosCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updatePOSQty = (productId: string, qty: number) => {
    setPosCart(prev => prev.map(item => 
      item.product.id === productId ? { ...item, quantity: Math.max(1, qty) } : item
    ));
  };

  const removeFromPOSCart = (productId: string) => {
    setPosCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const getPOSTotal = () => {
    return posCart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  };

  // POS Checkout (offline resilient)
  const handlePOSCheckout = () => {
    if (posCart.length === 0) return;

    const total = getPOSTotal();
    const newOrder: OfflineOrder = {
      id: `POS-${Date.now().toString().slice(-5)}`,
      items: posCart.map(item => ({
        productName: item.product.name,
        price: item.product.price,
        quantity: item.quantity
      })),
      total,
      date: new Date().toLocaleTimeString(),
      synced: !offlineMode
    };

    const updated = [newOrder, ...offlineOrders];
    saveOfflineOrders(updated);

    if (offlineMode) {
      alert(`[Chế độ Ngoại tuyến] Đơn hàng ${newOrder.id} đã được lưu tạm vào IndexedDB thiết bị. Hóa đơn sẽ tự động đẩy lên Supabase khi online.`);
    } else {
      alert(`[Đã thanh toán] Đơn hàng ${newOrder.id} trị giá ${total.toLocaleString('vi-VN')}₫ đã được đẩy lên Supabase và tự động trừ kho vật lý.`);
    }

    setPosCart([]);
  };

  // Sync Offline bills manually
  const handleSyncBills = () => {
    const unsynced = offlineOrders.filter(o => !o.synced);
    if (unsynced.length === 0) {
      alert("Tất cả hóa đơn đã được đồng bộ lên Supabase.");
      return;
    }

    const updated = offlineOrders.map(o => ({ ...o, synced: true }));
    saveOfflineOrders(updated);
    alert(`Đã đồng bộ thành công ${unsynced.length} hóa đơn ngoại tuyến lên hệ thống điều hành trung tâm ERP.`);
  };

  return (
    <section className="store-pos-portal py-8 px-4 bg-slate-900 text-slate-100 min-h-[600px] rounded-2xl shadow-xl">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
        
        {/* Left Side: Cashier Panel */}
        <div className="flex flex-col gap-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-800 p-4 rounded-xl border border-slate-700">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🖥️</span>
              <div>
                <h2 className="text-base font-bold">Quầy thu ngân VComm (IPOS Mode)</h2>
                <span className="text-[10px] text-slate-400 font-semibold block">Sẵn sàng hoạt động ngoại tuyến (IndexedDB Active)</span>
              </div>
            </div>

            {/* Offline Mode Toggle & Sync Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOfflineMode(!offlineMode)}
                className={`px-3 py-1.5 rounded text-xs font-bold transition flex items-center gap-1.5 ${
                  offlineMode 
                    ? 'bg-amber-600 text-white hover:bg-amber-700 animate-pulse' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                {offlineMode ? (
                  <>⚠️ Ngoại tuyến (Offline)</>
                ) : (
                  <>🟢 Trực tuyến (Online)</>
                )}
              </button>

              <button
                onClick={handleSyncBills}
                className="bg-slate-700 hover:bg-slate-600 text-slate-100 px-3 py-1.5 rounded text-xs font-bold transition flex items-center gap-1"
              >
                🔄 Đồng bộ ({offlineOrders.filter(o => !o.synced).length})
              </button>
            </div>
          </div>

          {/* O2O QR Sync input */}
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Quét mã đồng bộ O2O</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nhập mã QR hoặc Số điện thoại (vcomm-cart:09xxxxxxxx)..."
                value={phoneSync}
                onChange={(e) => setPhoneSync(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none focus:border-orange-500"
              />
              <button
                onClick={handleO2OSync}
                className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 rounded-lg transition"
              >
                Tải Giỏ Hàng
              </button>
            </div>
          </div>

          {/* Product selector for POS */}
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Danh mục sản phẩm tại quầy</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto max-h-[350px] pr-2">
              {products.map(prod => (
                <div
                  key={prod.id}
                  onClick={() => addToPOSCart(prod)}
                  className="bg-slate-900 rounded-lg p-3 border border-slate-700 hover:border-orange-500 transition cursor-pointer flex flex-col justify-between"
                >
                  <div className="aspect-square bg-slate-800 rounded mb-2 overflow-hidden">
                    <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[11px] font-bold text-slate-200 line-clamp-2 leading-tight h-8">{prod.name}</div>
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-800">
                    <span className="text-xs font-black text-orange-400">{prod.price.toLocaleString('vi-VN')}₫</span>
                    <span className="text-[9px] bg-slate-800 text-slate-400 px-1 rounded font-semibold">+</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: POS Basket & Checkout */}
        <div className="flex flex-col gap-6">
          {/* POS Basket */}
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-5 flex flex-col justify-between h-[420px]">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Giỏ hàng thanh toán</h3>
              
              <div className="overflow-y-auto max-h-[260px] flex flex-col gap-3 pr-1">
                {posCart.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 italic text-xs">Giỏ hàng trống. Click vào sản phẩm để thêm.</div>
                ) : (
                  posCart.map(item => (
                    <div key={item.product.id} className="flex justify-between items-center bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex-1 pr-2">
                        <div className="text-[11px] font-bold text-slate-200 truncate">{item.product.name}</div>
                        <div className="text-[10px] text-orange-400 font-semibold mt-0.5">
                          {item.product.price.toLocaleString('vi-VN')}₫
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updatePOSQty(item.product.id, Number(e.target.value))}
                          className="w-10 bg-slate-800 border border-slate-700 text-center text-xs py-0.5 rounded outline-none"
                        />
                        <button
                          onClick={() => removeFromPOSCart(item.product.id)}
                          className="text-red-500 hover:text-red-400 text-xs px-1"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Total and Checkout */}
            <div className="border-t border-slate-700 pt-4 mt-2">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs text-slate-400 font-bold">Tổng thanh toán:</span>
                <span className="text-lg font-black text-orange-400">{getPOSTotal().toLocaleString('vi-VN')}₫</span>
              </div>
              <button
                onClick={handlePOSCheckout}
                disabled={posCart.length === 0}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs py-3 rounded-lg transition"
              >
                In hóa đơn & Thanh toán
              </button>
            </div>
          </div>

          {/* AI Cashier Copilot Panel */}
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <span className="text-purple-400 animate-pulse">✨</span> AI Cashier Copilot
            </h3>
            
            {upsellSuggestion ? (
              <div className="bg-slate-900 border border-slate-700 rounded-lg p-3">
                <p className="text-[11px] text-purple-300 leading-relaxed font-medium mb-3">
                  💡 {upsellSuggestion.reason}
                </p>
                <div className="flex justify-between items-center bg-slate-800 p-2 rounded border border-slate-700">
                  <div className="flex-1 pr-2">
                    <div className="text-[10px] font-bold text-slate-200 truncate">{upsellSuggestion.product.name}</div>
                    <div className="text-[9px] text-slate-400">{upsellSuggestion.product.price.toLocaleString('vi-VN')}₫</div>
                  </div>
                  <button
                    onClick={() => addToPOSCart(upsellSuggestion.product)}
                    className="bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-bold px-2.5 py-1.5 rounded transition"
                  >
                    + Bán chéo
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-slate-500 text-xs italic py-2 text-center">
                Trợ lý đang phân tích giỏ hàng để đưa ra gợi ý bán kèm...
              </div>
            )}
          </div>

          {/* Recent POS orders */}
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Nhật ký hóa đơn POS</h3>
            <div className="flex flex-col gap-2 max-h-[140px] overflow-y-auto">
              {offlineOrders.length === 0 ? (
                <div className="text-center text-slate-600 text-[10px] italic py-2">Chưa có giao dịch nào trong phiên.</div>
              ) : (
                offlineOrders.map(order => (
                  <div key={order.id} className="flex justify-between items-center text-[11px] bg-slate-900 p-2 rounded border border-slate-800">
                    <div>
                      <span className="font-bold text-slate-200">{order.id}</span>
                      <span className="text-[9px] text-slate-500 block">{order.date}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold block">{order.total.toLocaleString('vi-VN')}₫</span>
                      <span className={`text-[8px] font-bold ${order.synced ? 'text-emerald-500' : 'text-amber-500'}`}>
                        {order.synced ? 'Đã đồng bộ' : 'Chưa đồng bộ'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
