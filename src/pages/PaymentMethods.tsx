import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CreditCard, Wallet, Plus, ChevronRight, QrCode } from "lucide-react";

const PaymentMethods = () => {
    const navigate = useNavigate();

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Phương thức thanh toán</h1>
            </div>

            <div className="md:max-w-2xl mx-auto px-2 md:px-0 mt-4 space-y-4">
                
                <div className="bg-white shadow-sm rounded-sm p-4">
                    <h2 className="text-sm font-bold text-gray-500 mb-4 uppercase">Ví điện tử & QR Code</h2>
                    <div className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 text-[#ee4d2d] rounded-sm flex items-center justify-center">
                                <Wallet size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-gray-800">Ví VComm Pay</div>
                                <div className="text-xs text-green-600 mt-0.5">Đã liên kết</div>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-sm flex items-center justify-center bg-gray-50 border border-gray-200 overflow-hidden">
                                <img src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" alt="Momo" className="w-8 h-8 object-contain" />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-gray-800">Ví Momo</div>
                                <div className="text-xs text-gray-500 mt-0.5">Liên kết để thanh toán nhanh</div>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-sm flex items-center justify-center bg-gray-50 border border-gray-200 overflow-hidden">
                                <img src="https://vnpay.vn/s1/statics.vnpay.vn/2023/9/06ncktiwd6dc1694418196384.png" alt="VNPay" className="w-8 h-6 object-contain" />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-gray-800">VNPay</div>
                                <div className="text-xs text-gray-500 mt-0.5">Quét mã QR qua app ngân hàng</div>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </div>

                    <div className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-sm flex items-center justify-center bg-gray-50 border border-gray-200 overflow-hidden p-1">
                                <img src="https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-ZaloPay-Square.png" alt="Zalopay" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-gray-800">ZaloPay</div>
                                <div className="text-xs text-gray-500 mt-0.5">Mở app Zalo để thanh toán</div>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </div>

                    <div className="flex items-center justify-between py-3 cursor-pointer hover:bg-gray-50 transition">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-sm flex items-center justify-center bg-blue-50 text-blue-600 border border-blue-100">
                                <QrCode size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-gray-800">Mã QR (Internet Banking)</div>
                                <div className="text-xs text-gray-500 mt-0.5">Hỗ trợ thẻ ATM tất cả ngân hàng</div>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </div>
                </div>

                <div className="bg-white shadow-sm rounded-sm p-4">
                    <h2 className="text-sm font-bold text-gray-500 mb-4 uppercase">Thẻ tín dụng/Ghi nợ</h2>
                    <div className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 text-gray-600 rounded-sm flex items-center justify-center font-bold italic">
                                VISA
                            </div>
                            <div>
                                <div className="text-sm font-medium text-gray-800">**** **** **** 1234</div>
                                <div className="text-xs text-gray-500 mt-0.5">Mặc định</div>
                            </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </div>
                    <button className="w-full flex items-center justify-center gap-2 py-3 mt-2 text-[#ee4d2d] text-sm font-medium hover:bg-orange-50 transition rounded-sm border border-dashed border-[#ee4d2d]">
                        <Plus size={18} /> Thêm thẻ mới
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentMethods;
