import React, { useMemo, useCallback, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { Sparkles } from "lucide-react";

import { QRScannerModal } from "../components/QRScannerModal";
import { CustomerQRModal } from "../components/CustomerQRModal";
import ShareModal from "../components/ShareModal";

import { HomeBanner } from "../components/home/HomeBanner";
import { HomeCategories } from "../components/home/HomeCategories";
import { HomeVideoSection } from "../components/home/HomeVideoSection";
import { HomeMallSection } from "../components/home/HomeMallSection";
import { HomeDealsSection } from "../components/home/HomeDealsSection";
import { ProductGrid } from "../components/home/ProductGrid";
import { QuickViewModal } from "../components/QuickViewModal";

const Home = () => {
  const { products } = useAppContext();
  const location = useLocation();

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const searchQuery = useMemo(() => searchParams.get("search")?.toLowerCase() || "", [searchParams]);
  const categoryFilter = useMemo(() => searchParams.get("cat") || "", [searchParams]);
  const [sortOption, setSortOption] = useState("relevant");

  const [semanticResults, setSemanticResults] = useState<any[] | null>(null);
  const [loadingSemantic, setLoadingSemantic] = useState(false);

  useEffect(() => {
    if (searchQuery.trim()) {
      setLoadingSemantic(true);
      fetch("http://localhost:3000/api/gemini/vector-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery })
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success && Array.isArray(data.products)) {
            setSemanticResults(data.products);
          } else {
            setSemanticResults([]);
          }
        })
        .catch((err) => {
          console.error("Semantic search failed, falling back to keyword search:", err);
          setSemanticResults(null);
        })
        .finally(() => setLoadingSemantic(false));
    } else {
      setSemanticResults(null);
    }
  }, [searchQuery]);

  const [selectedProductForShare, setSelectedProductForShare] = useState<any>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const [selectedProductForQuickView, setSelectedProductForQuickView] = useState<any>(null);
  const [isQuickViewModalOpen, setIsQuickViewModalOpen] = useState(false);

  const openShareModal = useCallback((product: any) => {
    setSelectedProductForShare(product);
    setIsShareModalOpen(true);
  }, []);

  const displayProducts = useMemo(() => {
    if (semanticResults !== null) {
      const mapped = semanticResults.map((sr) => {
        const localProd = products.find((p) => p.id === sr.id || p.sku === sr.sku || p.name === sr.name);
        if (localProd) return localProd;
        return {
          id: sr.id,
          sku: sr.sku || sr.id,
          name: sr.name,
          description: sr.description || "",
          price: typeof sr.price === "string" ? parseFloat(sr.price) : sr.price,
          category: sr.category || "General",
          image: sr.image_url || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
          rating: 4.5,
          reviews: 12,
          sold: 100,
          stock: 50,
          isMall: false,
          isFlashSale: false,
          isGroupBuy: false
        };
      });

      const sorted = [...mapped];
      if (sortOption === "price_asc") {
        sorted.sort((a, b) => a.price - b.price);
      } else if (sortOption === "price_desc") {
        sorted.sort((a, b) => b.price - a.price);
      } else if (sortOption === "top_sales") {
        sorted.sort((a, b) => b.sold - a.sold);
      }
      return sorted;
    }

    let filtered = products.filter((p) => {
      const matchesSearch = !searchQuery || 
        p.name.toLowerCase().includes(searchQuery) ||
        p.description.toLowerCase().includes(searchQuery);
      
      const matchesCat = !categoryFilter || p.category === categoryFilter;
      
      return matchesSearch && matchesCat;
    });

    const sorted = [...filtered];
    if (sortOption === "price_asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortOption === "price_desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortOption === "top_sales") {
      sorted.sort((a, b) => b.sold - a.sold);
    }
    
    return sorted;
  }, [products, searchQuery, categoryFilter, sortOption, semanticResults]);

  const groupBuyProducts = useMemo(() => products.filter((p) => p.isGroupBuy), [products]);
  const mallProducts = useMemo(() => products.filter((p) => p.isMall), [products]);

  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showCustomerQR, setShowCustomerQR] = useState(false);
  const [activeDealTab, setActiveDealTab] = useState<"flash" | "group">("flash");

  const slides = useMemo(() => [
    { title: "VComm Siêu Hội", subtitle: "Giảm ngay 50% khi mua cùng bạn bè!", bg: "from-orange-400 to-[#ee4d2d]", image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1200&h=400&fit=crop" },
    { title: "Săn Deal Chớp Nhoáng", subtitle: "Flash Sale Mỗi Ngày Lúc 12h & 20h", bg: "from-purple-500 to-indigo-600", image: "https://images.unsplash.com/photo-1555529771-835f59fc5efe?q=80&w=1200&h=400&fit=crop" },
    { title: "Freeship Đơn Từ 0đ", subtitle: "Nhận Ngay Hàng Ngàn Voucher Miễn Phí", bg: "from-teal-400 to-emerald-600", image: "https://images.unsplash.com/photo-1607082349566-187342175e2f?q=80&w=1200&h=400&fit=crop" }
  ], []);

  return (
    <div className="space-y-4 md:space-y-6 overflow-x-hidden relative">
      <HomeBanner slides={slides} />
      
      {/* Hidden QR Scanner for now, but keeping functionality in background if needed */}
      <div className="hidden">
        <QRScannerModal isOpen={showQRScanner} onClose={() => setShowQRScanner(false)} />
        <CustomerQRModal isOpen={showCustomerQR} onClose={() => setShowCustomerQR(false)} />
      </div>

      <HomeCategories categoryFilter={categoryFilter} />
      
      <HomeVideoSection />

      <HomeMallSection 
        mallProducts={mallProducts} 
        openShareModal={openShareModal} 
      />

      <HomeDealsSection 
        products={products}
        groupBuyProducts={groupBuyProducts}
        activeDealTab={activeDealTab}
        setActiveDealTab={setActiveDealTab}
        openShareModal={openShareModal}
      />

      {searchQuery && !loadingSemantic && (
        <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 rounded-xl p-4 text-white shadow-lg flex items-center justify-between mb-2 animate-in fade-in duration-300">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm animate-pulse">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm md:text-base">
                Tìm kiếm thông minh bằng AI
              </h3>
              <p className="text-xs text-white/80">
                Đã tối ưu hóa kết quả tìm kiếm ngữ nghĩa cho: "{searchQuery}"
              </p>
            </div>
          </div>
          <div className="text-xs bg-white/25 px-2.5 py-1 rounded-full font-semibold backdrop-blur-sm shrink-0">
            Gemini API
          </div>
        </div>
      )}

      {loadingSemantic && (
        <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent mr-2.5"></div>
          AI đang phân tích từ khóa tìm kiếm...
        </div>
      )}

      {!loadingSemantic && (
        <ProductGrid 
          products={displayProducts}
          sortOption={sortOption}
          setSortOption={setSortOption}
          openShareModal={openShareModal}
          openQuickView={(product) => {
            setSelectedProductForQuickView(product);
            setIsQuickViewModalOpen(true);
          }}
        />
      )}

      {selectedProductForShare && (
        <ShareModal 
          isOpen={isShareModalOpen} 
          onClose={() => setIsShareModalOpen(false)}
          product={selectedProductForShare}
        />
      )}

      {selectedProductForQuickView && (
        <QuickViewModal
          isOpen={isQuickViewModalOpen}
          onClose={() => setIsQuickViewModalOpen(false)}
          product={selectedProductForQuickView}
        />
      )}
    </div>
  );
};

export default Home;
