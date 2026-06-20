import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Store, Star, ChevronRight } from "lucide-react";

const mockShops = [
    {
        id: "1",
        shopName: "VComm Official Store",
        shopImage: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400",
        followers: "1.2M",
        rating: 4.9,
    },
    {
        id: "2",
        shopName: "Thời Trang T&T",
        shopImage: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400",
        followers: "125k",
        rating: 4.7,
    }
];

const FollowingShops = () => {
    const navigate = useNavigate();

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Shop đang theo dõi</h1>
            </div>

            <div className="md:max-w-3xl mx-auto px-0 md:px-0 mt-2 md:mt-4 space-y-2">
                {mockShops.map(shop => (
                    <div key={shop.id} className="bg-white p-4 shadow-sm rounded-sm flex items-center justify-between hover:bg-gray-50 cursor-pointer">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-200">
                                <img src={shop.shopImage} alt={shop.shopName} className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <h3 className="font-medium text-gray-800 flex items-center gap-1">
                                    {shop.shopName}
                                </h3>
                                <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                                    <span className="flex items-center gap-1"><Store size={12} /> {shop.followers} Follower</span>
                                    <span className="flex items-center gap-1 text-yellow-500"><Star size={12} className="fill-yellow-500" /> {shop.rating}</span>
                                </div>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FollowingShops;
