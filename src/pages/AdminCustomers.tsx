import React, { useEffect, useState } from "react";
import { ArrowLeft, Users, Mail, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../lib/utils";
import { getAdminCustomersERP } from "../services/erp";

const AdminCustomers = () => {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomers = async () => {
            const data = await getAdminCustomersERP();
            setCustomers(data);
            setLoading(false);
        };
        fetchCustomers();
    }, []);

    return (
        <div className="bg-gray-50 min-h-screen md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Quản lý Khách hàng ERP</h1>
            </div>

            <div className="md:max-w-4xl mx-auto px-2 md:px-0 mt-4 space-y-4">
                <div className="bg-white rounded-sm shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100">
                        <h2 className="font-bold text-gray-800 flex items-center gap-2">
                            <Users size={18} className="text-[#ee4d2d]"/> Danh sách khách hàng (CRM)
                        </h2>
                    </div>
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Đang đồng bộ dữ liệu từ ERP...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-100">
                                        <th className="p-3 font-medium">Mã KH</th>
                                        <th className="p-3 font-medium">Tên Khách hàng</th>
                                        <th className="p-3 font-medium">Email</th>
                                        <th className="p-3 font-medium text-right">Tổng chi tiêu</th>
                                        <th className="p-3 font-medium text-center">Trạng thái</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customers.map((c, i) => (
                                        <tr key={i} className="border-b border-gray-50 hover:bg-orange-50/30 transition text-sm">
                                            <td className="p-3 text-gray-500">{c.id}</td>
                                            <td className="p-3 font-medium text-gray-800">{c.name}</td>
                                            <td className="p-3 text-gray-600 flex items-center gap-1"><Mail size={14} className="text-gray-400"/> {c.email}</td>
                                            <td className="p-3 text-right text-[#ee4d2d] font-medium">{formatCurrency(c.spent)}</td>
                                            <td className="p-3 text-center">
                                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${c.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {c.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminCustomers;
