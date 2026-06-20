import React from "react";
import { X, Copy, Facebook, Twitter, Mail, MessageCircle, Link2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    image: string;
  };
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, product }) => {
  const shareUrl = `${window.location.origin}/product/${product.id}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert("Đã sao chép liên kết vào bộ nhớ tạm!");
    });
  };

  const shareOptions = [
    {
      name: "Facebook",
      icon: <Facebook size={24} className="text-blue-600" />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: "Twitter",
      icon: <Twitter size={24} className="text-sky-500" />,
      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Xem sản phẩm ${product.name} trên VComm!`)}`,
    },
    {
      name: "Zalo",
      icon: <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center text-white text-[10px] font-bold">Z</div>,
      url: `https://social-plugins.itv.com.vn/share?url=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: "Email",
      icon: <Mail size={24} className="text-gray-600" />,
      url: `mailto:?subject=${encodeURIComponent(product.name)}&body=${encodeURIComponent(`Xem sản phẩm này trên VComm: ${shareUrl}`)}`,
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-white rounded-3xl shadow-2xl z-[101] overflow-hidden"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Chia sẻ sản phẩm</h3>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl mb-6">
                <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded-xl" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{product.name}</h4>
                  <p className="text-xs text-gray-500 truncate">{shareUrl}</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-8">
                {shareOptions.map((option) => (
                  <a
                    key={option.name}
                    href={option.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center transition-all group-hover:bg-gray-100 group-hover:scale-110 shadow-sm border border-gray-100">
                      {option.icon}
                    </div>
                    <span className="text-xs font-semibold text-gray-600">{option.name}</span>
                  </a>
                ))}
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Hoặc sao chép liên kết</p>
                <div className="flex gap-2 p-1.5 bg-gray-50 rounded-2xl border border-gray-100 items-center">
                  <div className="flex-1 px-3 py-1.5 text-sm text-gray-500 truncate font-medium">
                    {shareUrl}
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#ee4d2d] text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition shadow-lg shadow-orange-500/20 active:scale-95"
                  >
                    <Copy size={16} /> Sao chép
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ShareModal;
