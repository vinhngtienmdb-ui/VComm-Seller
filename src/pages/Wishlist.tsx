import React from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { formatCurrency } from '../lib/utils';
import { Trash2, Heart, ShoppingCart } from 'lucide-react';

const Wishlist = () => {
   const { wishlist, removeFromWishlist, addToCart } = useAppContext();

   if (wishlist.length === 0) {
      return (
         <div className="flex flex-col items-center justify-center py-32 bg-white rounded-2xl shadow-sm border border-gray-50 mx-4 md:mx-0">
            <div className="w-40 h-40 mb-6 bg-orange-50 rounded-full flex items-center justify-center relative">
               <Heart className="text-[#ee4d2d]/20 w-20 h-20" />
               <div className="absolute inset-0 border-2 border-dashed border-[#ee4d2d]/20 rounded-full animate-[spin_10s_linear_infinite]" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-800 mb-2">Chưa có sản phẩm yêu thích</h2>
            <p className="text-gray-400 mb-8 font-sans text-sm">Thêm sản phẩm vào danh sách yêu thích để theo dõi nhé!</p>
            <Link to="/" className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-10 py-3.5 rounded-2xl font-bold hover:shadow-lg transition-all active:scale-95 uppercase tracking-wide text-sm">
               Thêm Sản Phẩm Ngay
            </Link>
         </div>
      );
   }

   return (
      <div className="bg-white md:mt-2 shadow-sm rounded-sm p-4 min-h-[50vh]">
         <h1 className="text-xl font-medium text-gray-800 mb-6 pb-2 border-b border-gray-100 flex items-center gap-2">
            <Heart className="text-[#ee4d2d]" fill="currentColor" /> Sản phẩm yêu thích ({wishlist.length})
         </h1>

         <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {wishlist.map(product => (
               <div key={product.id} className="border border-gray-100 rounded-sm overflow-hidden flex flex-col group relative">
                  <Link to={`/product/${product.id}`} className="block relative bg-gray-100 pb-[100%]">
                     <img src={product.image} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
                  </Link>

                  <button 
                     onClick={() => removeFromWishlist(product.id)}
                     className="absolute top-2 right-2 w-8 h-8 bg-white/80 backdrop-blur rounded-full flex items-center justify-center text-gray-500 hover:text-[#ee4d2d] hover:bg-white transition shadow-sm z-10"
                     title="Xóa khỏi danh sách"
                  >
                     <Trash2 size={16} />
                  </button>

                  <div className="p-2 flex-1 flex flex-col">
                     <Link to={`/product/${product.id}`} className="text-sm text-gray-800 line-clamp-2 min-h-[40px] hover:text-[#ee4d2d]">
                        {product.isMall && (
                          <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                        )}
                        {product.name}
                     </Link>
                     <div className="mt-auto pt-2">
                        <div className="text-[#ee4d2d] font-bold">
                           {formatCurrency(product.price)}
                        </div>
                        <button 
                           onClick={() => {
                              addToCart(product, 1);
                              alert('Đã thêm vào giỏ hàng!');
                           }}
                           className="w-full mt-2 py-1.5 border border-[#ee4d2d] text-[#ee4d2d] text-xs font-medium rounded-sm hover:bg-orange-50 transition flex items-center justify-center gap-1"
                        >
                           <ShoppingCart size={14} /> Thêm vào giỏ
                        </button>
                     </div>
                  </div>
               </div>
            ))}
         </div>
      </div>
   )
}

export default Wishlist;
