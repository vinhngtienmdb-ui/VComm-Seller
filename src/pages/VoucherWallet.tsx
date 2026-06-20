import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../lib/utils";
import { useAppContext } from "../context/AppContext";
import { ArrowLeft, Ticket, Clock, CheckCircle } from "lucide-react";
import { getUserWalletsERP } from "../services/erp";

const PUBLIC_PROMOS = [
    { id: "v_fs50", code: "FREESHIP50", discount: 50000, type: "shipping", minOrder: 100000, expiry: "2026-05-31", desc: "Miễn phí vận chuyển toàn quốc" },
    { id: "v_g100", code: "GIAM100K", discount: 100000, type: "discount", minOrder: 500000, expiry: "2026-05-15", desc: "Giảm trực tiếp 100k cho đơn hàng lớn" },
    { id: "v_vv150", code: "VCOMMVIP", discount: 150000, type: "discount", minOrder: 400000, expiry: "2026-06-30", desc: "Đặc quyền VIP cho thành viên VComm" },
    { id: "v_hot30", code: "HOTDEAL30", discount: 30000, type: "discount", minOrder: 99000, expiry: "2026-05-25", desc: "Ưu đãi mua sắm hè rực rỡ" },
];

const VoucherWallet = () => {
    const navigate = useNavigate();
    const { user, claimedVouchers, claimVoucher, isVoucherClaimed } = useAppContext();
    const [balance, setBalance] = useState(150000);
    const [voucherCount, setVoucherCount] = useState(2);

    const [activeTab, setActiveTab] = useState("vouchers");

    useEffect(() => {
        if (user?.uid) {
            getUserWalletsERP(user.uid).then(w => {
                 setBalance(w.voucherBalance || 150000);
            });
        }
    }, [user]);

    // Derived counts
    useEffect(() => {
        setVoucherCount(2 + claimedVouchers.length);
    }, [claimedVouchers]);

    const mockVoucherHistory = [
        { id: "1", type: "earn", date: "2026-05-05T10:00:00Z", title: "Nhận voucher freeship", value: "Freeship" },
        { id: "2", type: "spend", date: "2026-05-04T14:30:00Z", title: "Dùng voucher giảm giá cho đơn hàng #240502", value: "-100.000đ" },
        { id: "3", type: "expired", date: "2026-05-01T00:00:00Z", title: "Voucher hết hạn", value: "Giảm 20k" },
    ];

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Kho Voucher của tôi</h1>
            </div>

            <div className="bg-gradient-to-r from-orange-400 to-[#ee4d2d] text-white p-6 m-4 md:mx-auto md:max-w-2xl rounded-lg shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20">
                    <Ticket size={80} />
                </div>
                <div className="relative z-10">
                    <p className="text-orange-100 text-sm mb-1">Tổng giá trị Voucher tài trợ</p>
                    <h2 className="text-3xl font-bold mb-2">₫{formatCurrency(balance)}</h2>
                    <p className="text-white font-medium mb-6">{voucherCount} voucher khả dụng</p>
                    <button className="bg-white text-[#ee4d2d] font-medium px-4 py-2 rounded shadow-sm hover:bg-orange-50 transition text-sm">Tìm kiếm Voucher mới</button>
                </div>
            </div>

            <div className="md:max-w-2xl mx-auto px-4 pb-10 space-y-4">
                <div className="flex bg-white rounded shadow-sm border border-gray-100 overflow-hidden">
                    <button 
                        onClick={() => setActiveTab("vouchers")} 
                        className={`flex-1 py-3 text-sm font-medium transition ${activeTab === "vouchers" ? "bg-orange-50 text-[#ee4d2d]" : "text-gray-600 hover:bg-gray-50"}`}
                    >
                        Danh sách Voucher
                    </button>
                    <button 
                        onClick={() => setActiveTab("history")} 
                        className={`flex-1 py-3 text-sm font-medium transition ${activeTab === "history" ? "bg-orange-50 text-[#ee4d2d]" : "text-gray-600 hover:bg-gray-50"}`}
                    >
                        Lịch sử giao dịch
                    </button>
                </div>

                {activeTab === "vouchers" ? (
                    <div className="space-y-4 pt-2">
                        {PUBLIC_PROMOS.map(v => {
                            const claimed = isVoucherClaimed(v.id);
                            return (
                                <div key={v.id} className="flex border rounded-2xl shadow-sm overflow-hidden bg-white transition hover:shadow-md border-gray-100">
                                    <div className={`w-24 flex flex-col items-center justify-center text-white p-2 border-r border-dashed border-gray-100 ${v.type === 'shipping' ? 'bg-teal-500' : 'bg-[#ee4d2d]'}`}>
                                        <Ticket size={24} className="mb-1" />
                                        <span className="text-xs font-bold text-center uppercase tracking-wider">{v.type === 'shipping' ? 'Freeship' : 'Giảm giá'}</span>
                                    </div>
                                    <div className="p-4 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between gap-1">
                                                <span className="font-mono text-xs font-bold text-[#ee4d2d] bg-red-100 px-2 py-0.5 rounded border border-red-200">{v.code}</span>
                                                <span className="text-[10px] text-gray-400">Đơn từ ₫{formatCurrency(v.minOrder)}</span>
                                            </div>
                                            <div className="font-bold text-gray-800 text-sm md:text-base mt-2">Giảm ₫{formatCurrency(v.discount)}</div>
                                            <div className="text-xs text-gray-500 mt-1">{v.desc}</div>
                                        </div>
                                        <div className="flex items-center justify-between mt-4 pt-2 border-t border-gray-50">
                                            <div className="text-xs text-red-500 flex items-center gap-1">
                                                <Clock size={12} /> HSD: {v.expiry}
                                            </div>
                                            {claimed ? (
                                                <button 
                                                    disabled 
                                                    className="text-xs bg-gray-100 text-gray-500 px-4 py-1.5 rounded-lg font-bold flex items-center gap-1 cursor-default"
                                                >
                                                    <CheckCircle size={12} className="text-emerald-500" /> Đã Lưu
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={() => claimVoucher(v.id)}
                                                    className="text-xs bg-[#ee4d2d] hover:bg-orange-600 text-white px-4 py-1.5 rounded-lg font-bold transition shadow-sm active:scale-95"
                                                >
                                                    Lưu mã
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white shadow-sm rounded-sm">
                        {mockVoucherHistory.map((history) => (
                            <div key={history.id} className={`flex justify-between items-center p-4 border-b border-gray-50 last:border-0`}>
                                <div className="flex-1 pr-4">
                                    <div className="font-medium text-sm text-gray-800 line-clamp-1">{history.title}</div>
                                    <div className="text-xs text-gray-400 mt-1">{new Date(history.date).toLocaleString('vi-VN')}</div>
                                </div>
                                <div className={`font-bold shrink-0 ${history.type === 'earn' ? 'text-[#ee4d2d]' : 'text-gray-800'}`}>
                                    {history.value}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VoucherWallet;
