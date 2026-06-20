import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart, Star } from 'lucide-react';
import { useAppContext, Product } from '../context/AppContext';
import { formatCurrency } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

interface QuickViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  isOpen,
  onClose,
  product
}) => {
  const { addToCart } = useAppContext();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  if (!isOpen) return null;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    onClose();
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden relative flex flex-col md:flex-row max-h-[90vh]"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center bg-white/80 backdrop-blur-md rounded-full shadow-md text-gray-500 hover:text-gray-800 transition-colors"
          >
            <X size={20} />
          </button>

          {/* Left: Image */}
          <div className="w-full md:w-1/2 bg-gray-50 flex items-center justify-center p-6 relative">
            {product.isMall && (
              <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-wider z-10">
                Mall
              </div>
            )}
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-auto max-h-[300px] md:max-h-full object-contain mix-blend-multiply"
            />
          </div>

          {/* Right: Info */}
          <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col overflow-y-auto">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 leading-tight">
              {product.name}
            </h2>
            
            <div className="flex items-center gap-4 mb-4 text-sm">
              <div className="flex items-center gap-1 text-[#ee4d2d] font-medium">
                <Star size={16} className="fill-current" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <div className="w-px h-4 bg-gray-200"></div>
              <div className="text-gray-500">
                Đã bán <span className="text-gray-800 font-medium">{product.sold}</span>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl mb-6">
              <div className="flex flex-col gap-1">
                {product.originalPrice && product.originalPrice > product.price && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400 line-through">
                      {formatCurrency(product.originalPrice)}
                    </span>
                    <span className="text-xs font-bold text-[#ee4d2d] bg-red-100 px-1.5 py-0.5 rounded">
                      -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                    </span>
                  </div>
                )}
                <div className="text-3xl font-black text-[#ee4d2d]">
                  {formatCurrency(product.price)}
                </div>
              </div>
            </div>

            <div className="mb-6 flex-1">
              <h3 className="font-bold text-gray-800 mb-2">Số lượng</h3>
              <div className="flex items-center w-32 h-10 border border-gray-200 rounded-lg overflow-hidden">
                <button
                  className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors bg-gray-50"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </button>
                <div className="flex-1 h-full flex items-center justify-center font-medium border-x border-gray-200 bg-white">
                  {quantity}
                </div>
                <button
                  className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors bg-gray-50"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-3 mt-auto pt-6 border-t border-gray-100">
              <button
                onClick={handleAddToCart}
                className="flex-1 h-12 flex items-center justify-center gap-2 bg-[#ffede6] text-[#ee4d2d] border border-[#ee4d2d]/30 font-bold rounded-xl hover:bg-[#ffe1d5] transition-colors"
              >
                <ShoppingCart size={18} />
                Thêm Giỏ Hàng
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 h-12 flex items-center justify-center text-white bg-[#ee4d2d] font-bold rounded-xl hover:bg-[#d74324] transition-colors shadow-lg shadow-[#ee4d2d]/20"
              >
                Mua Ngay
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
