import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../lib/utils";
import { useAppContext } from "../context/AppContext";
import { ArrowLeft, Plus, CreditCard, Building, CheckCircle, Clock, QrCode, ScanLine, Wallet as WalletIcon, Coins } from "lucide-react";
import { getUserWalletsERP } from "../services/erp";
import { db, handleFirestoreError, OperationType, collection, query, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc, updateDoc } from "../lib/firebase";

interface BankAccount {
    id: string;
    bankName: string;
    accountNumber: string;
    accountName: string;
    isDefault?: boolean;
}

const mockTransactions = [
    { id: "1", type: "deposit", amount: 500000, date: "2026-05-01T10:00:00Z", title: "Nạp tiền từ VPBank", status: "Thành công" },
    { id: "2", type: "payment", amount: -150000, date: "2026-05-02T14:30:00Z", title: "Thanh toán đơn hàng 240502XXXX", status: "Thành công" },
    { id: "3", type: "withdrawal", amount: -200000, date: "2026-05-04T09:15:00Z", title: "Rút tiền về Vietcombank", status: "Đang xử lý" },
    { id: "4", type: "refund", amount: 75000, date: "2026-05-05T16:20:00Z", title: "Hoàn tiền đơn hàng 240503XXXX", status: "Thành công" },
];

const Wallet = () => {
    const navigate = useNavigate();
    const { user } = useAppContext();
    const [balance, setBalance] = useState(0);
    const [vXuData, setVXuData] = useState(0);
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
    
    // Modal states
    const [showAddBank, setShowAddBank] = useState(false);
    const [newBankName, setNewBankName] = useState("");
    const [newAccountNumber, setNewAccountNumber] = useState("");
    const [newAccountName, setNewAccountName] = useState("");
    
    const [showWithdraw, setShowWithdraw] = useState(false);
    const [withdrawAmount, setWithdrawAmount] = useState("");

    useEffect(() => {
        if (user?.uid) {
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
    }, [user]);

    const handleAddBankAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.uid) return;
        
        try {
            await addDoc(collection(db, `users/${user.uid}/bank_accounts`), {
                bankName: newBankName,
                accountNumber: newAccountNumber,
                accountName: newAccountName.toUpperCase(),
                createdAt: serverTimestamp(),
                isDefault: bankAccounts.length === 0
            });
            setShowAddBank(false);
            setNewBankName("");
            setNewAccountNumber("");
            setNewAccountName("");
        } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/bank_accounts`);
            alert("Lỗi khi thêm thẻ ngân hàng");
        }
    };

    const handleSetDefaultBank = async (id: string) => {
        if (!user?.uid) return;
        try {
            bankAccounts.forEach(async (ba) => {
                await updateDoc(doc(db, `users/${user.uid}/bank_accounts`, ba.id), {
                    isDefault: ba.id === id
                });
            });
        } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/bank_accounts`);
        }
    }

    const handleRemoveBank = async (id: string) => {
        if (!user?.uid) return;
        if (confirm("Chắc chắn xóa ngân hàng này?")) {
            try {
                await deleteDoc(doc(db, `users/${user.uid}/bank_accounts`, id));
            } catch (err) {
                handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/bank_accounts`);
            }
        }
    }

    const handleWithdraw = () => {
        const amount = parseInt(withdrawAmount.replace(/\D/g, ''));
        if (isNaN(amount) || amount <= 0) {
            alert("Vui lòng nhập số tiền hợp lệ");
            return;
        }
        if (amount > balance) {
            alert("Số dư không đủ");
            return;
        }
        if (bankAccounts.length === 0) {
            alert("Vui lòng thêm tài khoản ngân hàng trước khi rút tiền");
            return;
        }
        
        // Simulating withdrawal
        alert(`Yêu cầu rút ${formatCurrency(amount)} về ngân hàng đang được xử lý.`);
        setShowWithdraw(false);
        setWithdrawAmount("");
    }

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Ví VComm</h1>
            </div>

            <div className="bg-[#ee4d2d] text-white p-6 m-4 md:mx-auto md:max-w-2xl rounded-lg shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20">
                    <CreditCard size={80} />
                </div>
                <div className="relative z-10">
                    <p className="text-orange-100 text-sm mb-1">Số dư khả dụng</p>
                    <h2 className="text-3xl font-bold mb-6">₫{formatCurrency(balance)}</h2>
                    <div className="flex gap-2 w-2/3">
                        <button className="flex-1 bg-white items-center justify-center text-[#ee4d2d] font-medium px-4 py-2 rounded shadow-sm hover:bg-orange-50 transition flex gap-1 text-sm" onClick={() => alert("Chức năng nạp tiền đang bảo trì")}>Nạp</button>
                        <button className="flex-1 bg-orange-600 items-center justify-center text-white border border-orange-400 font-medium px-4 py-2 rounded shadow-sm hover:bg-orange-700 transition flex gap-1 text-sm" onClick={() => setShowWithdraw(true)}>Rút</button>
                    </div>
                </div>
            </div>

            <div className="md:max-w-2xl mx-auto space-y-4 px-4 pb-10">
                {/* Bank Accounts */}
                <div className="bg-white p-4 shadow-sm rounded-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium flex items-center gap-2"><Building size={18} className="text-[#ee4d2d]" /> Tài khoản ngân hàng</h3>
                        <button onClick={() => setShowAddBank(true)} className="text-[#ee4d2d] text-sm font-medium flex items-center gap-1 hover:underline"><Plus size={16} /> Thêm</button>
                    </div>
                    
                    <div className="space-y-3">
                        {bankAccounts.length === 0 ? (
                            <p className="text-sm text-gray-500 italic text-center py-4">Chưa có ngân hàng nào được liên kết.</p>
                        ) : (
                            bankAccounts.map(bank => (
                                <div key={bank.id} className={`border rounded p-3 flex ${bank.isDefault ? 'border-[#ee4d2d] bg-orange-50' : 'border-gray-200'}`}>
                                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mr-3 font-bold text-gray-600 text-xs">
                                        {bank.bankName.slice(0, 4).toUpperCase()}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-medium text-sm flex items-center gap-2">
                                            {bank.bankName} 
                                            {bank.isDefault && <span className="bg-[#ee4d2d] text-white text-[10px] px-1.5 py-0.5 rounded">Mặc định</span>}
                                        </div>
                                        <div className="text-gray-600 text-xs mt-1">{bank.accountNumber} - {bank.accountName}</div>
                                        
                                        <div className="flex gap-4 mt-2 text-xs">
                                            {!bank.isDefault && (
                                                <button onClick={() => handleSetDefaultBank(bank.id)} className="text-blue-600 hover:underline">Đặt mặc định</button>
                                            )}
                                            <button onClick={() => handleRemoveBank(bank.id)} className="text-red-500 hover:underline">Xóa</button>
                                        </div>
                                    </div>
                                    {bank.isDefault && <CheckCircle className="text-[#ee4d2d] shrink-0" size={20} />}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Transaction history */}
                <div className="bg-white p-4 shadow-sm rounded-sm">
                    <h3 className="font-medium flex items-center gap-2 border-b border-gray-100 pb-3 mb-3"><Clock size={18} className="text-[#ee4d2d]" /> Lịch sử giao dịch</h3>
                    <div className="space-y-4">
                        {mockTransactions.map(tx => (
                            <div key={tx.id} className="flex justify-between items-center border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                                <div>
                                    <div className="font-medium text-sm text-gray-800">{tx.title}</div>
                                    <div className="text-xs text-gray-500 mt-1">{new Date(tx.date).toLocaleString('vi-VN')}</div>
                                    <div className="text-xs text-gray-400 mt-1">Trạng thái: <span className={tx.status === "Thành công" ? "text-green-600" : "text-orange-500"}>{tx.status}</span></div>
                                </div>
                                <div className={`font-bold ${tx.amount > 0 ? 'text-green-600' : 'text-gray-800'}`}>
                                    {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Modals */}
            {showAddBank && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg p-5 w-full max-w-sm">
                        <h3 className="text-lg font-medium mb-4">Thêm ngân hàng</h3>
                        <form onSubmit={handleAddBankAccount}>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs text-gray-600 mb-1">Tên ngân hàng (VD: Vietcombank, TPBank)</label>
                                    <input required type="text" value={newBankName} onChange={e => setNewBankName(e.target.value)} className="w-full border rounded p-2 text-sm focus:border-[#ee4d2d] focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-600 mb-1">Số tài khoản</label>
                                    <input required type="text" value={newAccountNumber} onChange={e => setNewAccountNumber(e.target.value.replace(/\D/g, ''))} className="w-full border rounded p-2 text-sm focus:border-[#ee4d2d] focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-600 mb-1">Tên chủ tài khoản (Không dấu)</label>
                                    <input required type="text" value={newAccountName} onChange={e => setNewAccountName(e.target.value)} className="w-full border rounded p-2 text-sm focus:border-[#ee4d2d] focus:outline-none uppercase" />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="button" onClick={() => setShowAddBank(false)} className="flex-1 py-2 border rounded font-medium text-gray-600">Hủy</button>
                                <button type="submit" className="flex-1 py-2 bg-[#ee4d2d] text-white rounded font-medium">Lưu</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showWithdraw && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg p-5 w-full max-w-sm">
                        <h3 className="text-lg font-medium mb-4">Rút tiền về ngân hàng</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Ngân hàng nhận</label>
                                {bankAccounts.length > 0 ? (
                                    <div className="p-3 border rounded text-sm bg-gray-50 flex justify-between items-center">
                                        <div>
                                            <div className="font-medium">{bankAccounts.find(b => b.isDefault)?.bankName || bankAccounts[0].bankName}</div>
                                            <div className="text-gray-500 text-xs">{bankAccounts.find(b => b.isDefault)?.accountNumber || bankAccounts[0].accountNumber}</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-3 border border-red-200 bg-red-50 text-red-600 text-sm rounded">Bạn chưa có ngân hàng để rút. Vui lòng thêm trước.</div>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs text-gray-600 mb-1">Số tiền rút (Tối đa: {formatCurrency(balance)})</label>
                                <input 
                                    type="text" 
                                    placeholder="₫ 0"
                                    value={withdrawAmount} 
                                    onChange={e => {
                                        const num = e.target.value.replace(/\D/g, '');
                                        setWithdrawAmount(num ? new Intl.NumberFormat('vi-VN').format(Number(num)) : "");
                                    }} 
                                    className="w-full border rounded p-3 text-lg font-medium focus:border-[#ee4d2d] focus:outline-none" 
                                />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => setShowWithdraw(false)} className="flex-1 py-2 border rounded font-medium text-gray-600">Đóng</button>
                                <button onClick={handleWithdraw} disabled={bankAccounts.length === 0} className="flex-1 py-2 bg-[#ee4d2d] text-white rounded font-medium disabled:opacity-50">Rút Tiền</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Wallet;
