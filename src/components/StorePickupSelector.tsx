import React, { useState, useEffect } from 'react';
import { db, collection, getDocs } from '../lib/firebase';
import { MapPin, Phone, Clock, Store as StoreIcon, CheckCircle2, AlertTriangle, Compass, Navigation } from 'lucide-react';
import { checkInventoryERP } from '../services/erp';
import { DirectionsButton } from './DirectionsButton';
import { formatCurrency } from '../lib/utils';
import { Store } from '../data/mock';

interface StorePickupSelectorProps {
  cart: any[];
  activeStore: Store | null;
  onSelectStore: (store: Store | null) => void;
}

interface IposStore {
  id: string;
  name: string;
  address: string;
  phone?: string;
  companyName: string;
  tenantId?: string;
}

const FALLBACK_STORES: IposStore[] = [
  { 
    id: 'STORE_001', 
    name: 'Chi nhánh Quận 1', 
    address: '123 Lê Lợi, Quận 1, TP. Hồ Chí Minh', 
    phone: '028 3821 1234',
    companyName: 'Công ty Cổ phần Công nghệ VComm', 
  },
  { 
    id: 'STORE_002', 
    name: 'Chi nhánh Cầu Giấy', 
    address: '45 Xuân Thủy, Cầu Giấy, Hà Nội', 
    phone: '024 3934 5678',
    companyName: 'Công ty Cổ phần Công nghệ VComm', 
  },
  { 
    id: 'STORE_003', 
    name: 'Chi nhánh Hải Châu', 
    address: '99 Bạch Đằng, Hải Châu, Đà Nẵng', 
    phone: '0236 382 8888',
    companyName: 'Hộ kinh doanh Thời trang Bách Hóa', 
  },
  { 
    id: 'STORE_004', 
    name: 'Chi nhánh Thủ Đức', 
    address: '12 Võ Văn Ngân, Thủ Đức, TP. Hồ Chí Minh', 
    phone: '028 3896 9999',
    companyName: 'Hộ kinh doanh Thời trang Bách Hóa', 
  },
  { 
    id: 'STORE_005', 
    name: 'Chi nhánh Hoàn Kiếm', 
    address: '15 Hàng Đào, Hoàn Kiếm, Hà Nội', 
    phone: '024 3828 8888',
    companyName: 'Công ty TNHH Giải pháp Bán lẻ NexHub', 
  }
];

const getCoords = (address: string) => {
  const addr = address.toLowerCase();
  if (addr.includes("quận 1") || addr.includes("lê lợi")) {
    return { lat: 10.7741584, lng: 106.7027588, city: "HCM" };
  }
  if (addr.includes("thủ đức") || addr.includes("võ văn ngân")) {
    return { lat: 10.849405, lng: 106.753705, city: "HCM" };
  }
  if (addr.includes("cầu giấy") || addr.includes("xuân thủy")) {
    return { lat: 21.0333, lng: 105.8000, city: "HN" };
  }
  if (addr.includes("hoàn kiếm") || addr.includes("hàng đào")) {
    return { lat: 21.0285, lng: 105.8542, city: "HN" };
  }
  if (addr.includes("hải châu") || addr.includes("bạch đằng")) {
    return { lat: 16.0678, lng: 108.2235, city: "DN" };
  }
  return { lat: 10.7741584, lng: 106.7027588, city: "HCM" }; // default to Q1
};

export const StorePickupSelector: React.FC<StorePickupSelectorProps> = ({
  cart,
  activeStore,
  onSelectStore
}) => {
  const [stores, setStores] = useState<IposStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingStock, setCheckingStock] = useState(false);
  const [stockStatus, setStockStatus] = useState<Record<string, { isAvailable: boolean; stockLeft: number }>>({});
  const [isCartAvailable, setIsCartAvailable] = useState<boolean>(true);

  // Load stores from Firestore ipos_stores
  useEffect(() => {
    const fetchStores = async () => {
      try {
        const snap = await getDocs(collection(db, 'ipos_stores'));
        if (!snap.empty) {
          const list = snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as IposStore));
          setStores(list);
        } else {
          setStores(FALLBACK_STORES);
        }
      } catch (err) {
        console.error('Failed to load stores from Firestore:', err);
        setStores(FALLBACK_STORES);
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, []);

  // Run stock check whenever selected store or cart changes
  useEffect(() => {
    if (!activeStore || cart.length === 0) return;

    const runStockCheck = async () => {
      setCheckingStock(true);
      const statuses: Record<string, { isAvailable: boolean; stockLeft: number }> = {};
      let allAvailable = true;

      try {
        for (const item of cart) {
          const sku = item.product.id || item.product.sku;
          const actualStock = await checkInventoryERP(sku);
          const isAvailable = actualStock >= item.quantity;
          
          statuses[item.product.id] = {
            isAvailable,
            stockLeft: actualStock
          };

          if (!isAvailable) {
            allAvailable = false;
          }
        }
        setStockStatus(statuses);
        setIsCartAvailable(allAvailable);
      } catch (err) {
        console.error('Error verifying stock availability:', err);
      } finally {
        setCheckingStock(false);
      }
    };

    runStockCheck();
  }, [activeStore, cart]);

  const handleSelectStoreNode = (st: IposStore) => {
    const coords = getCoords(st.address);
    const mappedStore: Store = {
      id: st.id,
      slug: st.id.toLowerCase().replace('_', '-'),
      name: st.name,
      address: st.address,
      phone: st.phone || "1900 1234",
      description: st.companyName || "Chi nhánh VComm chính hãng",
      openHours: "08:00 - 22:00",
      latitude: coords.lat,
      longitude: coords.lng,
      productCount: 50
    };
    onSelectStore(mappedStore);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8 space-y-2">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-gray-500 font-sans">Đang tải danh sách cửa hàng...</p>
      </div>
    );
  }

  const selectedStoreCoords = activeStore ? { lat: activeStore.latitude, lng: activeStore.longitude } : null;

  return (
    <div className="space-y-5">
      {/* Stores List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
          {stores.map((st) => {
            const isSelected = activeStore?.id === st.id;
            return (
              <div
                key={st.id}
                onClick={() => handleSelectStoreNode(st)}
                className={`cursor-pointer rounded-2xl p-4 border transition-all ${
                  isSelected
                    ? 'border-[#ee4d2d] bg-orange-50/50 shadow-sm ring-1 ring-[#ee4d2d]/30'
                    : 'bg-gray-50 hover:bg-gray-100/70 border-gray-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl mt-0.5 ${isSelected ? 'bg-orange-100 text-[#ee4d2d]' : 'bg-gray-200 text-gray-500'}`}>
                    <StoreIcon size={18} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-gray-800 text-sm">{st.name}</h4>
                      {isSelected && <CheckCircle2 size={16} className="text-[#ee4d2d]" />}
                    </div>
                    <p className="text-gray-500 text-xs leading-relaxed">{st.address}</p>
                    <div className="flex items-center gap-4 text-[10px] text-gray-400 pt-1">
                      <span>SDT: {st.phone || 'N/A'}</span>
                      <span>Mở: 08:00 - 22:00</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Map & Directions Panel */}
        <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 flex flex-col justify-between min-h-[300px] relative overflow-hidden">
          {/* Map grid lines overlay */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:20px_20px]"></div>
          </div>

          <div className="relative z-10 flex-1 flex items-center justify-center">
            {/* Vietnam S-Shape SVG representation */}
            <svg viewBox="0 0 100 150" className="w-[100px] h-[150px] opacity-40 fill-none stroke-orange-500/20 stroke-2">
              <path d="M45,10 C43,15 35,20 38,30 C40,40 50,45 53,55 C55,65 48,70 45,80 C40,95 62,110 58,125 C55,135 45,140 48,145" />
              <circle cx="75" cy="115" r="2" fill="currentColor" className="text-orange-500/50" />
              <circle cx="80" cy="120" r="1" fill="currentColor" className="text-orange-500/50" />
            </svg>

            {/* Markers */}
            <div className="absolute inset-0">
              {/* HN Marker */}
              <div className="absolute top-[20%] left-[45%] flex flex-col items-center">
                <span className="relative flex h-2.5 w-2.5">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75 ${activeStore?.address.includes('Hà Nội') ? 'scale-150' : 'hidden'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${activeStore?.address.includes('Hà Nội') ? 'bg-orange-500 ring-2 ring-orange-500/30' : 'bg-gray-600'}`}></span>
                </span>
                <span className="text-[8px] text-gray-500 mt-0.5 font-bold">Hà Nội</span>
              </div>

              {/* Da Nang Marker */}
              <div className="absolute top-[55%] left-[55%] flex flex-col items-center">
                <span className="relative flex h-2.5 w-2.5">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75 ${activeStore?.address.includes('Đà Nẵng') ? 'scale-150' : 'hidden'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${activeStore?.address.includes('Đà Nẵng') ? 'bg-orange-500 ring-2 ring-orange-500/30' : 'bg-gray-600'}`}></span>
                </span>
                <span className="text-[8px] text-gray-500 mt-0.5 font-bold">Đà Nẵng</span>
              </div>

              {/* HCM Marker */}
              <div className="absolute top-[82%] left-[48%] flex flex-col items-center">
                <span className="relative flex h-2.5 w-2.5">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75 ${activeStore?.address.includes('Hồ Chí Minh') ? 'scale-150' : 'hidden'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${activeStore?.address.includes('Hồ Chí Minh') ? 'bg-orange-500 ring-2 ring-orange-500/30' : 'bg-gray-600'}`}></span>
                </span>
                <span className="text-[8px] text-gray-500 mt-0.5 font-bold">TP. HCM</span>
              </div>
            </div>
          </div>

          {activeStore && (
            <div className="relative z-10 bg-slate-950/80 backdrop-blur border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-3 mt-2">
              <div className="min-w-0">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Đang chọn chỉ đường</p>
                <h5 className="text-white text-xs font-bold truncate mt-0.5">{activeStore.name}</h5>
              </div>
              <DirectionsButton
                latitude={activeStore.latitude}
                longitude={activeStore.longitude}
                address={activeStore.address}
                storeName={activeStore.name}
                label="Đường đi"
                className="px-3.5 py-1.5 rounded-lg text-xs"
              />
            </div>
          )}
        </div>
      </div>

      {/* Stock Verification Panel */}
      {activeStore && (
        <div className={`p-4 rounded-2xl border transition-all ${
          checkingStock
            ? 'bg-slate-50 border-slate-200'
            : isCartAvailable
              ? 'bg-emerald-50/50 border-emerald-150 text-emerald-800'
              : 'bg-rose-50/50 border-rose-150 text-rose-800'
        }`}>
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              {checkingStock ? (
                <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              ) : isCartAvailable ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 animate-pulse" />
              )}
            </div>
            <div className="flex-1 space-y-1">
              <h5 className="font-bold text-sm font-sans">
                {checkingStock
                  ? 'Đang đối soát tồn kho chi nhánh...'
                  : isCartAvailable
                    ? `Đủ hàng nhận tại ${activeStore.name}`
                    : `Hết hàng hoặc thiếu tồn kho tại ${activeStore.name}`}
              </h5>
              {!checkingStock && (
                <div className="text-xs space-y-1.5 pt-1">
                  {cart.map((item) => {
                    const status = stockStatus[item.product.id];
                    const itemAvailable = status?.isAvailable ?? true;
                    const stockLeft = status?.stockLeft ?? 0;
                    return (
                      <div key={item.product.id} className="flex justify-between items-center opacity-85">
                        <span className="truncate max-w-[250px] sm:max-w-md font-medium text-gray-700">{item.product.name} (x{item.quantity})</span>
                        <span className={`font-bold font-mono px-2 py-0.5 rounded text-[10px] ${
                          itemAvailable 
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                            : 'bg-rose-100 text-rose-800 border border-rose-200'
                        }`}>
                          {itemAvailable ? `Sẵn có (Két: ${stockLeft})` : `Thiếu hàng (Két: ${stockLeft})`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
