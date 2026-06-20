import React from "react";
import { Link } from "react-router-dom";
import { Video, ChevronRight, Eye, PlayCircle } from "lucide-react";

export const HomeVideoSection: React.FC = () => {
  const videos = [
    {
      id: "live-1",
      type: "LIVE",
      title: "Săn deal mỹ phẩm hàn quốc chính hãng",
      views: "3.2k",
      image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=300&q=80",
      active: true
    },
    {
      id: "live-2",
      type: "LIVE",
      title: "Đồ gia dụng siêu rẻ xả kho",
      views: "1.5k",
      image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300&q=80",
      active: true
    },
    {
      id: "video-1",
      type: "VIDEO",
      title: "Review áo khoác thu đông nữ rẻ đẹp",
      views: "12k",
      image: "https://images.unsplash.com/photo-1533681473461-82ea5c23cb82?w=300&q=80",
      active: false
    },
    {
      id: "video-2",
      type: "VIDEO",
      title: "Unboxing tai nghe chống ồn siêu hot",
      views: "8.4k",
      image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300&q=80",
      active: false
    }
  ];

  return (
    <div className="bg-white p-3 md:p-6 shadow-sm md:-mt-2 border-b-8 border-gray-100 md:border-none md:rounded-xl mx-0 md:mx-0">
       <div className="flex items-center justify-between mb-4 mt-1">
           <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-sm shadow-pink-500/30">
                   <Video size={16} />
               </div>
               <h2 className="text-gray-800 text-base md:text-xl font-bold uppercase">
                 Video & Livestream
               </h2>
           </div>
           <Link to="/live" className="text-xs md:text-sm text-pink-500 flex items-center font-medium">
              Xem thêm <ChevronRight size={16} />
           </Link>
       </div>

       <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide snap-x snap-mandatory">
          {videos.map((v) => (
            <Link 
              key={v.id}
              to="/live" 
              className="relative w-[130px] md:w-[160px] flex-shrink-0 aspect-[9/16] rounded-xl overflow-hidden group snap-start block"
            >
                <img src={v.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={v.title} loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>
                <div className="absolute top-2 left-2 flex items-center">
                    {v.type === "LIVE" ? (
                      <span className="bg-[#ee4d2d] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-1 shadow-sm">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div> LIVE
                      </span>
                    ) : (
                      <span className="bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm flex items-center gap-1 shadow-sm">
                        <PlayCircle size={10} /> VIDEO
                      </span>
                    )}
                </div>
                <div className="absolute top-2 right-2">
                    <span className="bg-black/50 backdrop-blur-sm text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
                      <Eye size={10} /> {v.views}
                    </span>
                </div>
                <div className="absolute bottom-2 left-2 right-2">
                    <p className="text-white text-xs font-medium line-clamp-2 leading-tight drop-shadow-md">{v.title}</p>
                </div>
            </Link>
          ))}
       </div>
    </div>
  );
};
