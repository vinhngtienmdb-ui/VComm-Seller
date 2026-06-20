import React, { useState, useEffect } from 'react';
import { useAppContext, Product } from '../context/AppContext';
import { useStore } from '../context/StoreContext';
import * as Icons from 'lucide-react';

interface Branch {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export default function StoreRetailPortal() {
  const { products } = useAppContext();
  const { activeStore, setActiveStore } = useStore();
  const [selectedBranch, setSelectedBranch] = useState<string>('st-001');
  const [searchTerm, setSearchTerm] = useState('');
  const [voiceActive, setVoiceActive] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [loadingRecommend, setLoadingRecommend] = useState(false);

  const branches: Branch[] = [
    { id: 'st-002', name: 'Chi nhánh Hà Nội - Hoàn Kiếm', address: '45 Tràng Tiền, Hoàn Kiếm, Hà Nội', lat: 21.025345, lng: 105.854098 },
    { id: 'st-001', name: 'Chi nhánh TP.HCM - Quận 1', address: '123 Nguyễn Huệ, Quận 1, TP.HCM', lat: 10.7741584, lng: 106.7027588 },
    { id: 'st-003', name: 'Chi nhánh Đà Nẵng - Hải Châu', address: '78 Bạch Đằng, Hải Châu, Đà Nẵng', lat: 16.0678, lng: 108.2235 }
  ];

  useEffect(() => {
    // Sync store context with selected branch
    const matched = branches.find(b => b.id === selectedBranch);
    if (matched) {
      setActiveStore(matched.id);
    }
  }, [selectedBranch]);

  // Load AI vector search recommendations speculatively
  const fetchAIRecommendations = async (keyword: string) => {
    setLoadingRecommend(true);
    try {
      // Connect to the VComm Vector Search endpoint
      const res = await fetch(`/api/gemini/vector-search?query=${encodeURIComponent(keyword)}&limit=4`);
      const data = await res.json();
      if (data.success && data.products && data.products.length > 0) {
        setRecommendedProducts(data.products);
      } else {
        // Fallback recommendations from local list
        const filtered = products.filter(p => 
          p.name.toLowerCase().includes(keyword.toLowerCase()) || 
          p.category.toLowerCase().includes(keyword.toLowerCase())
        ).slice(0, 4);
        setRecommendedProducts(filtered);
      }
    } catch (e) {
      console.error("Lỗi khi tải gợi ý AI vector search:", e);
      // Fallback
      setRecommendedProducts(products.slice(0, 4));
    } finally {
      setLoadingRecommend(false);
    }
  };

  useEffect(() => {
    // Initial fetch for recommendations based on generic retail keyword
    fetchAIRecommendations("lix");
  }, [products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      fetchAIRecommendations(searchTerm);
    }
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Trình duyệt của bạn không hỗ trợ nhận diện giọng nói.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "vi-VN";
    recognition.interimResults = false;

    recognition.onstart = () => {
      setVoiceActive(true);
    };

    recognition.onend = () => {
      setVoiceActive(false);
    };

    recognition.onerror = () => {
      setVoiceActive(false);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setSearchQueryAndFetch(speechToText);
    };

    recognition.start();
  };

  const setSearchQueryAndFetch = (text: string) => {
    setSearchTerm(text);
    fetchAIRecommendations(text);
  };

  return (
    <section className="store-retail-portal py-8 px-4 bg-gradient-to-br from-slate-50 to-slate-100 border-b border-slate-200">
      <div className="max-w-7xl mx-auto">
        
        {/* Banner header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-6 text-white mb-8 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10 scale-150">
            <Icons.Store size={150} />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <span className="bg-white/20 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider backdrop-blur-sm">Chế độ cửa hàng vật lý</span>
              <h2 className="text-xl md:text-3xl font-black mt-2">VComm Store Omnichannel</h2>
              <p className="text-xs text-orange-100 mt-1">Đồng bộ tồn kho tại quầy & Gợi ý sản phẩm thông minh</p>
            </div>
            
            {/* Branch selector */}
            <div className="bg-white/10 backdrop-blur-sm border border-white/25 rounded-xl p-3 flex flex-col gap-1.5 w-full md:w-auto">
              <label className="text-[10px] text-orange-200 font-bold uppercase">Chi nhánh đang xem</label>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="bg-transparent border-none text-sm font-bold text-white outline-none cursor-pointer focus:ring-0 [&>option]:text-slate-800"
              >
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Search with AI vector recommendation inputs */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mb-8">
          <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
            <span className="text-lg">🔍</span> Tìm kiếm sản phẩm tại quầy
          </h3>
          <form onSubmit={handleSearchSubmit} className="flex gap-2 relative">
            <input
              type="text"
              placeholder="Nhập tên sản phẩm cần tìm ở cửa hàng vật lý..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-xs md:text-sm outline-none focus:border-orange-500 pr-10"
            />
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`absolute right-14 top-1.5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors ${
                voiceActive ? 'text-red-500 bg-red-50 animate-pulse' : ''
              }`}
              title="Tìm kiếm bằng giọng nói"
            >
              <Icons.Mic size={18} />
            </button>
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs md:text-sm px-6 rounded-xl transition"
            >
              Tìm
            </button>
          </form>

          {/* AI recommendations widget */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xs md:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <span className="text-purple-600 animate-pulse">✨</span> 
                Gợi ý AI đặc biệt (AI Vector Recommendations)
              </h4>
              <span className="text-[10px] text-purple-600 font-bold bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                Gemini Vector Powered
              </span>
            </div>

            {loadingRecommend ? (
              <div className="text-center py-6 text-slate-400 text-xs">Đang tìm gợi ý thông minh...</div>
            ) : recommendedProducts.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">Chưa có gợi ý nào phù hợp.</div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {recommendedProducts.map((prod) => (
                  <div key={prod.id} className="bg-slate-50 rounded-xl border border-slate-200 p-3 hover:shadow-md transition">
                    <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden mb-2">
                      <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="text-xs font-bold text-slate-800 line-clamp-1">{prod.name}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{prod.category}</div>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs font-black text-orange-600">{prod.price.toLocaleString('vi-VN')}₫</span>
                      <span className="text-[8px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-100">
                        Còn hàng tại quầy
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Current Branch Catalog */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
              <span>📦</span> Hàng bày bán tại quầy ({products.length} sản phẩm)
            </h3>
            <span className="text-xs text-slate-500 font-medium">Bản đồ GPS: {activeStore?.address}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map((prod) => (
              <div key={prod.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="aspect-square bg-slate-100 rounded-lg overflow-hidden mb-3">
                    <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                  </div>
                  <h4 className="text-xs md:text-sm font-bold text-slate-800 line-clamp-2 h-10 mb-1">{prod.name}</h4>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">{prod.category}</span>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs md:text-sm font-black text-slate-800">{prod.price.toLocaleString('vi-VN')}₫</span>
                  <div className="text-[10px] text-right">
                    <span className="text-emerald-600 font-bold block">Sẵn sàng</span>
                    <span className="text-[9px] text-slate-400">Hàng có tại quầy</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
