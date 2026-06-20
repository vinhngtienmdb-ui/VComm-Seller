import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../lib/utils";
import { useAppContext } from "../context/AppContext";
import { ArrowLeft, Coins, Clock, ChevronDown } from "lucide-react";
import { getUserWalletsERP } from "../services/erp";

const mockVXuHistory = [
    { id: "1", type: "earn", amount: 1500, date: "2026-05-05T10:00:00Z", title: "Thưởng đơn hàng 240505XXXX" },
    { id: "2", type: "spend", amount: -500, date: "2026-05-04T14:30:00Z", title: "Dùng V-Xu giảm giá đơn hàng" },
    { id: "3", type: "earn", amount: 200, date: "2026-05-03T09:15:00Z", title: "Đánh giá sản phẩm" },
    { id: "4", type: "expired", amount: -100, date: "2026-05-01T00:00:00Z", title: "V-Xu hết hạn" },
];

const VXuHistory = () => {
    const navigate = useNavigate();
    const { user } = useAppContext();
    const [balance, setBalance] = useState(0);

    useEffect(() => {
        if (user?.uid) {
            getUserWalletsERP(user.uid).then(w => setBalance(w.vXu));
        }
    }, [user]);

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">V-Xu của tôi</h1>
            </div>

            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white p-6 m-4 md:mx-auto md:max-w-2xl rounded-lg shadow-md relative overflow-hidden flex flex-col items-center text-center">
                <div className="absolute -top-4 -right-4 p-4 opacity-30 text-yellow-100">
                    <Coins size={100} />
                </div>
                <div className="relative z-10 w-full">
                    <div className="flex items-center justify-center gap-2 mb-2">
                         <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                           <span className="text-orange-500 font-bold">V</span>
                         </div>
                         <h2 className="text-4xl font-bold">{balance.toLocaleString('vi-VN')}</h2>
                    </div>
                    <p className="text-orange-50 text-sm mb-6">1 V-Xu = 1 VNĐ</p>
                    <div className="flex justify-center gap-4">
                        <button className="bg-white/20 hover:bg-white/30 text-white font-medium px-4 py-2 rounded-full shadow-sm transition text-sm backdrop-blur-sm border border-white/30">Nhận thêm V-Xu</button>
                    </div>
                </div>
            </div>

            <div className="md:max-w-2xl mx-auto px-4 pb-10 space-y-4 pt-2">
                <div className="flex items-center justify-between bg-white p-3 rounded shadow-sm">
                   <h3 className="font-medium text-gray-800 flex items-center gap-2"><Clock size={18} className="text-orange-500" /> Lịch sử V-Xu</h3>
                   <button className="text-xs flex items-center gap-1 text-gray-500">Tất cả <ChevronDown size={14}/></button>
                </div>
                
                <div className="bg-white shadow-sm rounded-sm">
                    {mockVXuHistory.map((history, idx) => (
                        <div key={history.id} className={`flex justify-between items-center p-4 border-b border-gray-50 last:border-0`}>
                            <div className="flex-1 pr-4">
                                <div className="font-medium text-sm text-gray-800 line-clamp-1">{history.title}</div>
                                <div className="text-xs text-gray-400 mt-1">{new Date(history.date).toLocaleString('vi-VN')}</div>
                            </div>
                            <div className={`font-bold shrink-0 ${history.amount > 0 ? 'text-[#ee4d2d]' : 'text-gray-800'}`}>
                                {history.amount > 0 ? '+' : ''}{history.amount.toLocaleString('vi-VN')}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VXuHistory;
