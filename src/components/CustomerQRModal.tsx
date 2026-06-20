import React from "react";
import { QrCode, X } from "lucide-react";
import { useAppContext } from "../context/AppContext";

export const CustomerQRModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const { user } = useAppContext();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-md">
            <div className="relative w-full max-w-sm animate-[fadeIn_0.3s_ease-out]">
                {/* Close Button */}
                <button 
                    onClick={onClose}
                    className="absolute -top-12 right-0 text-white p-2 hover:bg-white/10 rounded-full transition z-10"
                >
                    <X size={24} />
                </button>

                <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
                    <div className="bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] p-6 text-center text-white relative h-32">
                        <div className="absolute top-4 left-4 flex gap-1">
                            <div className="w-2 h-2 rounded-full bg-white/30"></div>
                            <div className="w-2 h-2 rounded-full bg-white/30"></div>
                            <div className="w-2 h-2 rounded-full bg-white/30"></div>
                        </div>
                    </div>
                    
                    <div className="px-6 pb-8 pt-0 text-center relative -mt-16">
                        <div className="w-20 h-20 bg-white rounded-full p-1.5 mx-auto mb-4 shadow-lg ring-4 ring-white">
                            <div className="w-full h-full bg-gray-100 rounded-full overflow-hidden flex items-center justify-center text-[#ee4d2d]">
                                {user?.avatar ? (
                                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-2xl font-black">{user?.name?.charAt(0) || "U"}</span>
                                )}
                            </div>
                        </div>
                        
                        <h3 className="font-bold text-gray-800 text-xl mb-1">{user?.name || "Khách Hàng"}</h3>
                        <p className="text-gray-500 text-sm mb-6">Mã thành viên: {user?.id?.substring(0, 8).toUpperCase() || "MB-12345"}</p>
                        
                        <div className="p-4 border-2 border-dashed border-[#ee4d2d]/30 rounded-xl bg-orange-50/50 mb-6 flex flex-col items-center justify-center">
                            {/* Placeholder for actual QR Code from library or static SVG */}
                            <div className="w-48 h-48 bg-white p-2 rounded-lg shadow-sm mb-2 flex items-center justify-center relative">
                                <QrCode size={160} className="text-gray-800" strokeWidth={1} />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="bg-white p-1 rounded-sm shadow-sm ring-1 ring-gray-100">
                                        <div className="w-6 h-6 bg-[#ee4d2d] rounded-sm text-white flex items-center justify-center font-bold text-[10px]">V</div>
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 font-medium tracking-widest bg-gray-100 px-3 py-1 rounded-full uppercase">
                                {user?.id?.substring(0, 12).toUpperCase().match(/.{1,4}/g)?.join(' ') || "XXXX XXXX XXXX"}
                            </p>
                        </div>
                        
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-2">
                             <p className="text-sm text-gray-600">Đưa mã QR này cho thu ngân để tích điểm hoặc thanh toán</p>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
};
