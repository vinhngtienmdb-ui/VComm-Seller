import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle, Share2, MoreHorizontal, UserPlus, ShoppingBag, X } from "lucide-react";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import ShareModal from "../components/ShareModal";

// Mock videos as we don't have a real video backend
const MOCK_VIDEOS = [
    {
        id: "v1",
        url: "https://ia800300.us.archive.org/17/items/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4",
        shopName: "VComm Official",
        description: "🔥 Deal cực sốc - Giảm 50% toàn bộ gian hàng!!!",
        likes: 12400,
        comments: 342,
        shares: 123,
        productId: "p1"
    },
    {
        id: "v2",
        url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        shopName: "Thời Trang Uniseks",
        description: "Bộ sưu tập Hè mới nhất, săn ngay kẻo lỡ!",
        likes: 8520,
        comments: 110,
        shares: 45,
        productId: "p2"
    },
    {
        id: "v3",
        url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        shopName: "Gia Dụng Thông Minh",
        description: "Nồi chiên không dầu đang sale mạnh nha cả nhà 😍",
        likes: 4500,
        comments: 89,
        shares: 12,
        productId: "p3"
    }
];

const Live = () => {
    const { products } = useAppContext();
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

    const [selectedProductForShare, setSelectedProductForShare] = React.useState<any>(null);
    const [isShareModalOpen, setIsShareModalOpen] = React.useState(false);

    const openShareModal = (product: any) => {
        setSelectedProductForShare(product);
        setIsShareModalOpen(true);
    };

    useEffect(() => {
        const _container = containerRef.current;
        if (!_container) return;

        const handleScroll = () => {
            const index = Math.round(_container.scrollTop / _container.clientHeight);
            if (index !== currentVideoIndex && index >= 0 && index < MOCK_VIDEOS.length) {
                setCurrentVideoIndex(index);
            }
        };

        _container.addEventListener("scroll", handleScroll, { passive: true });
        return () => _container.removeEventListener("scroll", handleScroll);
    }, [currentVideoIndex]);

    useEffect(() => {
        videoRefs.current.forEach((video, index) => {
            if (!video) return;
            if (index === currentVideoIndex) {
                video.play().catch(e => console.log('Auto-play prevented:', e));
            } else {
                video.pause();
                video.currentTime = 0;
            }
        });
    }, [currentVideoIndex]);

    const togglePlay = (index: number) => {
        const video = videoRefs.current[index];
        if (!video) return;
        if (video.paused) {
            video.play();
        } else {
            video.pause();
        }
    };

    return (
        <div className="bg-black w-full h-dynamic-screen md:h-[800px] relative overflow-hidden md:mx-auto md:max-w-md md:rounded-lg md:my-4">
             {/* Header */}
             <div className="absolute top-0 left-0 right-0 z-10 p-4 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent">
                  <div className="text-white text-lg font-bold">VComm Video</div>
                  <div className="flex gap-4">
                       <span className="text-white font-medium border-b-2 border-white pb-1">Dành cho bạn</span>
                       <span className="text-white/70 font-medium">Đang Follow</span>
                  </div>
             </div>

             {/* Video Feed Container */}
             <div 
                 ref={containerRef}
                 className="w-full h-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
             >
                 {MOCK_VIDEOS.map((video, index) => {
                     const linkedProduct = products.find(p => p.id === video.productId);

                     return (
                         <div key={video.id} className="w-full h-full snap-start relative flex-shrink-0">
                              <video
                                  ref={el => videoRefs.current[index] = el}
                                  src={video.url}
                                  className="w-full h-full object-cover"
                                  loop
                                  playsInline
                                  onClick={() => togglePlay(index)}
                                  muted={false}
                              />
                              
                              {/* Sidebar Actions */}
                              <div className="absolute right-2 bottom-32 flex flex-col items-center gap-6 z-10">
                                   <div className="relative group cursor-pointer">
                                        <div className="w-12 h-12 bg-white rounded-full overflow-hidden border border-gray-200">
                                            <img src="https://ui-avatars.com/api/?name=Shop&background=random" alt="Shop" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 bg-[#ee4d2d] rounded-full flex items-center justify-center text-white p-0.5">
                                             <UserPlus size={12} />
                                        </div>
                                   </div>

                                   <div className="flex flex-col items-center gap-1 cursor-pointer">
                                        <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white">
                                            <Heart size={24} className={index === 0 ? "fill-[#ee4d2d] text-[#ee4d2d]" : ""} />
                                        </div>
                                        <span className="text-white text-xs font-semibold">{video.likes}</span>
                                   </div>

                                   <div className="flex flex-col items-center gap-1 cursor-pointer">
                                        <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white">
                                            <MessageCircle size={24} />
                                        </div>
                                        <span className="text-white text-xs font-semibold">{video.comments}</span>
                                   </div>

                                   <div className="flex flex-col items-center gap-1 cursor-pointer"
                                        onClick={() => linkedProduct && openShareModal(linkedProduct)}
                                   >
                                        <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white">
                                            <Share2 size={24} />
                                        </div>
                                        <span className="text-white text-xs font-semibold">{video.shares}</span>
                                   </div>
                                   
                                   <div className="flex flex-col items-center gap-1 cursor-pointer">
                                        <div className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white">
                                            <MoreHorizontal size={24} />
                                        </div>
                                   </div>
                              </div>

                              {/* Bottom Info */}
                              <div className="absolute bottom-4 left-4 right-16 z-10">
                                   <h3 className="text-white font-bold text-[15px] mb-2">{video.shopName}</h3>
                                   <p className="text-white/90 text-sm mb-4 line-clamp-2">{video.description}</p>
                                   
                                   {/* Linked Product Card */}
                                   {linkedProduct && (
                                       <Link to={`/product/${linkedProduct.id}`} className="block bg-white/10 backdrop-blur-md rounded-lg p-2 flex border border-white/20 items-center gap-3">
                                           <img src={linkedProduct.image} alt={linkedProduct.name} className="w-12 h-12 object-cover rounded bg-white" />
                                           <div className="flex-1 overflow-hidden">
                                                <div className="text-white text-xs whitespace-nowrap overflow-hidden text-ellipsis mb-1">
                                                     {linkedProduct.name}
                                                </div>
                                                <div className="text-[#ee4d2d] font-bold text-sm">
                                                     {formatCurrency(linkedProduct.price)}
                                                </div>
                                           </div>
                                           <div className="w-8 h-8 rounded-full bg-[#ee4d2d] flex items-center justify-center text-white">
                                               <ShoppingBag size={14} />
                                           </div>
                                       </Link>
                                   )}
                              </div>
                         </div>
                     );
                 })}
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

export default Live;
