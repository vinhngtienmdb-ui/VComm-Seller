import React, { useState, useEffect } from "react";
import { CheckCircle, ScanLine, Wallet as WalletIcon, Coins, Building } from "lucide-react";
import { formatCurrency } from "../lib/utils";
import { useAppContext } from "../context/AppContext";
import { getUserWalletsERP } from "../services/erp";
import { db, handleFirestoreError, OperationType, collection, query, onSnapshot } from "../lib/firebase";

interface BankAccount {
    id: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
    isDefault?: boolean;
}

export const QRScannerModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const { user } = useAppContext();
    const [balance, setBalance] = useState(0);
    const [vXuData, setVXuData] = useState(0);
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
    
    const [qrStatus, setQrStatus] = useState<"scanning" | "detected" | "paying" | "success">("scanning");
    const [paymentSource, setPaymentSource] = useState<"vcomm" | "vxu" | string>("vcomm");
    const [isFlashlightOn, setIsFlashlightOn] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setQrStatus("scanning"); // Reset state when closed
            setIsFlashlightOn(false);
            return;
        }

        let scanTimer: NodeJS.Timeout;
        if (qrStatus === "scanning") {
            scanTimer = setTimeout(() => {
                setQrStatus("detected");
            }, 2500); // Simulate 2.5s scan
        }
        return () => clearTimeout(scanTimer);
    }, [isOpen, qrStatus]);

    useEffect(() => {
        if (user?.uid && isOpen) {
            getUserWalletsERP(user.uid).then(w => {
                setBalance(w.vcommPay);
                setVXuData(w.vXu);
            });
            
            const q = query(collection(db, `users/${user.uid}/bank_accounts`));
            const unsub = onSnapshot(q, (snap) => {
                const accounts: BankAccount[] = [];
                snap.forEach(document => {
                    accounts.push({ id: document.id, ...document.data() } as BankAccount);
                });
                setBankAccounts(accounts);
            }, (error) => {
                handleFirestoreError(error, OperationType.GET, `users/${user.uid}/bank_accounts`);
            });
            return () => unsub();
        }
    }, [user, isOpen]);

    const handleQRPay = () => {
        setQrStatus("paying");
        setTimeout(() => {
            setQrStatus("success");
            // Also deduct balance here in a real app
        }, 2000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
            <div className="w-full max-w-sm relative">
                {/* Close Button */}
                <button 
                    onClick={onClose}
                    className="absolute -top-12 right-0 text-white p-2 hover:bg-white/10 rounded-full transition z-10"
                >
                    ✕
                </button>

                <div className="flex-1 flex flex-col items-center justify-center relative">
                    {qrStatus === "scanning" && (
                        <div className="animate-[fadeIn_0.3s_ease-out]">
                            <div className="absolute -top-10 text-white/90 text-sm text-center w-full">Di chuyển QR Code vào trung tâm khung hình</div>
                            <div className="w-64 h-64 border-2 border-[#ee4d2d]/50 relative rounded-2xl overflow-hidden shadow-[0_0_0_2000px_rgba(0,0,0,0.6)]">
                                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#ee4d2d] rounded-tl-xl -translate-x-0.5 -translate-y-0.5" />
                                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#ee4d2d] rounded-tr-xl translate-x-0.5 -translate-y-0.5" />
                                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#ee4d2d] rounded-bl-xl -translate-x-0.5 translate-y-0.5" />
                                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#ee4d2d] rounded-br-xl translate-x-0.5 translate-y-0.5" />
                                <div className="w-full h-0.5 bg-[#ee4d2d] absolute animate-[scan_2s_linear_infinite]" style={{ boxShadow: "0 0 10px 2px rgba(238, 77, 45, 0.5)" }} />
                            </div>
                            <div className="mt-8 flex justify-center gap-12">
                                <label className="text-center space-y-3 cursor-pointer group">
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                                        if (e.target.files && e.target.files.length > 0) {
                                            setQrStatus("detected");
                                        }
                                    }} />
                                    <div className="mx-auto w-14 h-14 bg-white/20 rounded-full flex flex-col items-center justify-center text-white backdrop-blur-md border border-white/30 group-hover:bg-white/30 transition">
                                        <div className="w-6 h-6 border-2 border-white rounded flex items-center justify-center">
                                            <div className="w-4 h-4 bg-white/50 rounded-sm"></div>
                                        </div>
                                    </div>
                                    <span className="text-white/90 text-[13px] block font-medium">Thư viện</span>
                                </label>
                                
                                <button 
                                    className="text-center space-y-3 cursor-pointer group"
                                    onClick={() => setIsFlashlightOn(!isFlashlightOn)}
                                >
                                    <div className={`mx-auto w-14 h-14 rounded-full flex flex-col items-center justify-center text-white backdrop-blur-md transition ${isFlashlightOn ? 'bg-orange-500/80 border border-orange-400' : 'bg-white/20 border border-white/30 group-hover:bg-white/30'}`}>
                                        <div className={`w-1 h-5 rounded-full ${isFlashlightOn ? 'bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.8)]' : 'bg-white'}`}></div>
                                        <div className={`w-3 h-2 mt-0.5 rounded-t-sm ${isFlashlightOn ? 'bg-white' : 'bg-white'}`}></div>
                                    </div>
                                    <span className="text-white/90 text-[13px] block font-medium">Đèn pin</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {(qrStatus === "detected" || qrStatus === "paying") && (
                        <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] relative animate-[fadeIn_0.3s_ease-out]">
                             <div className="bg-gradient-to-b from-gray-50 to-white px-6 pt-8 pb-6 text-center relative border-b border-gray-100 border-dashed">
                                 {/* Decorative cutouts for ticket effect */}
                                 <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-black/80 rounded-full"></div>
                                 <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-black/80 rounded-full"></div>
                                 
                                <div className="bg-white w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm ring-4 ring-gray-50 border border-gray-100">
                                    <ScanLine size={40} className="text-[#ee4d2d]" strokeWidth={1.5} />
                                </div>
                                <h3 className="font-bold text-gray-900 text-xl mb-1 tracking-tight">The Coffee House</h3>
                                <p className="text-gray-500 text-xs font-medium uppercase tracking-widest">TCH-9824</p>
                                
                                <div className="mt-6">
                                    <p className="text-gray-500 text-sm font-medium mb-1">Số Tiền Cần Thanh Toán</p>
                                    <div className="text-4xl font-black text-[#ee4d2d] tracking-tight">₫85.000</div>
                                </div>
                            </div>

                            <div className="p-6 bg-white">
                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Chọn nguồn thanh toán</p>
                                <div className="space-y-2.5 max-h-[30vh] overflow-y-auto pr-2 custom-scrollbar">
                                    <label className={`flex items-center p-3.5 border-2 rounded-2xl cursor-pointer transition-all ${paymentSource === "vcomm" ? "border-[#ee4d2d] bg-orange-50/30" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"}`}>
                                        <input type="radio" value="vcomm" checked={paymentSource === "vcomm"} onChange={() => setPaymentSource("vcomm")} className="hidden" />
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3.5 ${paymentSource === "vcomm" ? "bg-[#ee4d2d] text-white" : "bg-gray-100 text-gray-500"}`}>
                                           <WalletIcon size={20} />
                                        </div>
                                        <div className="flex-1">
                                            <div className={`font-bold text-sm ${paymentSource === "vcomm" ? "text-gray-900" : "text-gray-700"}`}>Ví VComm Pay</div>
                                            <div className="text-[11px] text-gray-500 font-medium">Số dư: ₫{formatCurrency(balance)}</div>
                                        </div>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentSource === "vcomm" ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                                            {paymentSource === "vcomm" && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                                        </div>
                                    </label>

                                    <label className={`flex items-center p-3.5 border-2 rounded-2xl cursor-pointer transition-all ${paymentSource === "vxu" ? "border-[#ee4d2d] bg-orange-50/30" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"}`}>
                                        <input type="radio" value="vxu" checked={paymentSource === "vxu"} onChange={() => setPaymentSource("vxu")} className="hidden" />
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3.5 ${paymentSource === "vxu" ? "bg-yellow-500 text-white" : "bg-gray-100 text-gray-500"}`}>
                                           <Coins size={20} />
                                        </div>
                                        <div className="flex-1">
                                            <div className={`font-bold text-sm ${paymentSource === "vxu" ? "text-gray-900" : "text-gray-700"}`}>V-Xu</div>
                                            <div className="text-[11px] text-gray-500 font-medium">Khả dụng: {vXuData.toLocaleString("vi-VN")} xu</div>
                                        </div>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentSource === "vxu" ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                                            {paymentSource === "vxu" && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                                        </div>
                                    </label>

                                    {bankAccounts.map(bank => (
                                        <label key={bank.id} className={`flex items-center p-3.5 border-2 rounded-2xl cursor-pointer transition-all ${paymentSource === bank.id ? "border-[#ee4d2d] bg-orange-50/30" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"}`}>
                                            <input type="radio" value={bank.id} checked={paymentSource === bank.id} onChange={() => setPaymentSource(bank.id)} className="hidden" />
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3.5 ${paymentSource === bank.id ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"}`}>
                                                <Building size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <div className={`font-bold text-sm ${paymentSource === bank.id ? "text-gray-900" : "text-gray-700"}`}>{bank.bankName}</div>
                                                <div className="text-[11px] text-gray-500 font-medium">***{bank.accountNumber.slice(-4)}</div>
                                            </div>
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentSource === bank.id ? "border-[#ee4d2d]" : "border-gray-300"}`}>
                                                {paymentSource === bank.id && <div className="w-2.5 h-2.5 bg-[#ee4d2d] rounded-full" />}
                                            </div>
                                        </label>
                                    ))}
                                </div>
                                
                                <div className="mt-6">
                                    <button 
                                        className="w-full bg-[#ee4d2d] text-white py-4 rounded-xl font-bold flex justify-center items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 hover:bg-orange-600 transition-all active:scale-[0.98] active:translate-y-0 text-base"
                                        onClick={handleQRPay}
                                        disabled={qrStatus === "paying"}
                                    >
                                        {qrStatus === "paying" ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                ĐANG XỬ LÝ...
                                            </>
                                        ) : "XÁC NHẬN THANH TOÁN"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {qrStatus === "success" && (
                        <div className="bg-white rounded-xl w-full max-w-sm p-8 text-center shadow-2xl animate-[zoomIn_0.3s_ease-out]">
                            <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle size={40} />
                            </div>
                            <h3 className="text-2xl font-black text-gray-800 mb-2">Thành Công!</h3>
                            <p className="text-gray-500 mb-6">Đã thanh toán ₫85.000 cho The Coffee House</p>
                            
                            <div className="bg-gray-50 rounded p-4 mb-8 border border-dashed border-gray-200">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-500">Mã giao dịch</span>
                                    <span className="font-medium">TX-{Math.random().toString(36).substring(2, 9).toUpperCase()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Thời gian</span>
                                    <span className="font-medium">{new Date().toLocaleString("vi-VN")}</span>
                                </div>
                            </div>

                            <button 
                                className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-bold hover:bg-gray-50 transition"
                                onClick={onClose}
                            >
                                Đóng
                            </button>
                        </div>
                    )}
                </div>
                
                <style>{`
                    @keyframes scan {
                        0% { top: 0%; opacity: 0; }
                        10% { opacity: 1; }
                        90% { opacity: 1; }
                        100% { top: 100%; opacity: 0; }
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    @keyframes zoomIn {
                        from { opacity: 0; transform: scale(0.9); }
                        to { opacity: 1; transform: scale(1); }
                    }
                    .custom-scrollbar::-webkit-scrollbar {
                        width: 4px;
                    }
                    .custom-scrollbar::-webkit-scrollbar-track {
                        background: transparent;
                    }
                    .custom-scrollbar::-webkit-scrollbar-thumb {
                        background-color: #cbd5e1;
                        border-radius: 20px;
                    }
                `}</style>
            </div>
        </div>
    );
};
