import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CATEGORIES } from "../data/mock";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import * as Icons from "lucide-react";
import { ArrowLeft, Search, Share2 } from "lucide-react";
import ShareModal from "../components/ShareModal";

const Mall = () => {
    const { products } = useAppContext();
    const navigate = useNavigate();
    const location = useLocation();

    const [selectedProductForShare, setSelectedProductForShare] = useState<any>(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

    const openShareModal = (product: any) => {
        setSelectedProductForShare(product);
        setIsShareModalOpen(true);
    };

    const searchParams = new URLSearchParams(location.search);
    const categoryFilter = searchParams.get("cat") || CATEGORIES[0].id;
    const [sortOption, setSortOption] = useState("relevant");
    
    // Desktop layout selection state
    const [selectedCategory, setSelectedCategory] = useState(categoryFilter);

    // Filter products
    let displayProducts = products.filter(p => p.isMall && p.categoryId === selectedCategory);

    if (sortOption === "price_asc") {
        displayProducts.sort((a, b) => a.price - b.price);
    } else if (sortOption === "price_desc") {
        displayProducts.sort((a, b) => b.price - a.price);
    } else if (sortOption === "top_sales") {
        displayProducts.sort((a, b) => b.sold - a.sold);
    }

    return (
        <div className="bg-gray-50 min-h-screen pb-20 md:pb-0">
            {/* Header */}
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-[#d0011b]">VComm Mall</h1>
                </div>
            </div>

            <div className="flex bg-white h-[calc(100vh-60px)] md:h-[calc(100vh-64px)] md:max-w-6xl md:mx-auto md:my-4 md:shadow-sm md:rounded-lg overflow-hidden border-t md:border border-gray-200">
                {/* Sidebar Categories */}
                <div className="w-24 md:w-64 bg-gray-50 flex-shrink-0 overflow-y-auto border-r border-gray-200">
                    {CATEGORIES.map(cat => {
                        const IconName = cat.icon as keyof typeof Icons;
                        const Icon = (Icons[IconName] as React.ElementType) || Icons.Box;
                        const isSelected = selectedCategory === cat.id;

                        return (
                            <button
                                key={cat.id}
                                onClick={() => {
                                    setSelectedCategory(cat.id);
                                    navigate(`/explore?cat=${cat.id}`, { replace: true });
                                }}
                                className={`w-full flex flex-col md:flex-row items-center md:justify-start justify-center p-3 md:px-4 md:py-4 transition-colors border-l-4 ${
                                    isSelected 
                                    ? "bg-white text-[#ee4d2d] border-[#ee4d2d] font-medium" 
                                    : "text-gray-600 border-transparent hover:bg-gray-100"
                                }`}
                            >
                                <Icon size={20} className={isSelected ? "text-[#ee4d2d] md:mr-3 mb-1 md:mb-0" : "text-gray-500 md:mr-3 mb-1 md:mb-0"} strokeWidth={isSelected ? 2 : 1.5} />
                                <span className={`text-[10px] md:text-sm text-center md:text-left ${isSelected ? "font-bold" : "font-medium"}`}>
                                    {cat.name}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col overflow-y-auto bg-gray-100">
                    <div className="bg-white p-3 md:p-4 border-b border-gray-200 sticky top-0 z-10 flex justify-between items-center shadow-sm">
                        <h2 className="font-bold text-gray-800 hidden md:block">
                            {CATEGORIES.find(c => c.id === selectedCategory)?.name}
                        </h2>
                        <div className="w-full md:w-auto flex justify-between items-center gap-2">
                             <span className="text-gray-600 text-xs md:hidden font-bold">
                                {CATEGORIES.find(c => c.id === selectedCategory)?.name}
                             </span>
                             <select 
                                className="text-xs md:text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-[#ee4d2d] bg-white w-full md:w-auto"
                                value={sortOption}
                                onChange={e => setSortOption(e.target.value)}
                             >
                                <option value="relevant">Liên Quan</option>
                                <option value="top_sales">Bán Chạy</option>
                                <option value="price_asc">Giá Thấp - Cao</option>
                                <option value="price_desc">Giá Cao - Thấp</option>
                             </select>
                        </div>
                    </div>

                    <div className="p-2 md:p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
                        {displayProducts.map(product => (
                            <Link
                                key={product.id}
                                to={`/product/${product.id}`}
                                className="bg-white hover:border-[#ee4d2d] transition border border-gray-200 rounded overflow-hidden flex flex-col group hover:shadow-md"
                            >
                                <div className="relative pb-[100%] bg-gray-50">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    {product.sold > 1000 && (
                                        <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] px-1.5 py-0.5 m-1 rounded font-bold shadow-sm">
                                            HOT
                                        </div>
                                    )}
                                    <button 
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            openShareModal(product);
                                        }}
                                        className="absolute bottom-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:text-[#ee4d2d] shadow-sm transition-colors z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100"
                                    >
                                        <Share2 size={12} />
                                    </button>
                                </div>
                                <div className="p-2 flex-1 flex flex-col">
                                    <h3 className="text-xs md:text-sm text-gray-800 line-clamp-2 md:min-h-[40px] leading-snug group-hover:text-[#ee4d2d] transition-colors">
                                        {product.isMall && (
                                          <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                                        )}
                                        {product.name}
                                    </h3>
                                    <div className="mt-auto pt-2 flex flex-col xl:flex-row xl:items-end justify-between">
                                        <span className="text-[#ee4d2d] font-bold text-sm md:text-base">
                                            {formatCurrency(product.price)}
                                        </span>
                                        <span className="text-[10px] mt-1 xl:mt-0 text-gray-500">
                                            Đã bán {product.sold > 1000 ? `${(product.sold / 1000).toFixed(1)}k` : product.sold}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                        
                        {displayProducts.length === 0 && (
                            <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-500">
                                <Search size={48} className="text-gray-300 mb-4" />
                                <p>Đang cập nhật sản phẩm cho danh mục này</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {selectedProductForShare && (
                <ShareModal 
                    isOpen={isShareModalOpen} 
                    onClose={() => setIsShareModalOpen(false)} 
                    product={{
                        id: selectedProductForShare.id,
                        name: selectedProductForShare.name,
                        image: selectedProductForShare.image
                    }} 
                />
            )}
        </div>
    );
};

export default Mall;
