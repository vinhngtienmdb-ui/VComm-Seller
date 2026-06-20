import React, { useEffect, useState } from "react";
import { ArrowLeft, Package, PackageOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../lib/utils";
import { getAdminProductsERP } from "../services/erp";

const AdminProducts = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            const data = await getAdminProductsERP();
            setProducts(data);
            setLoading(false);
        };
        fetchProducts();
    }, []);

    return (
        <div className="bg-gray-50 min-h-screen md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Quản lý Sản phẩm ERP</h1>
            </div>

            <div className="md:max-w-4xl mx-auto px-2 md:px-0 mt-4 space-y-4">
                <div className="bg-white rounded-sm shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100">
                        <h2 className="font-bold text-gray-800 flex items-center gap-2">
                            <Package size={18} className="text-[#ee4d2d]"/> Kho Hàng (PIM/Inventory)
                        </h2>
                    </div>
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Đang đồng bộ dữ liệu sản phẩm từ ERP...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-100">
                                        <th className="p-3 font-medium">SKU</th>
                                        <th className="p-3 font-medium">Tên Sản phẩm</th>
                                        <th className="p-3 font-medium text-right">Đơn giá</th>
                                        <th className="p-3 font-medium text-right">Tồn kho</th>
                                        <th className="p-3 font-medium text-center">Trạng thái kho</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p, i) => (
                                        <tr key={i} className="border-b border-gray-50 hover:bg-orange-50/30 transition text-sm">
                                            <td className="p-3 text-gray-500 font-mono text-xs">{p.sku}</td>
                                            <td className="p-3 font-medium text-gray-800">{p.name}</td>
                                            <td className="p-3 text-right text-[#ee4d2d]">{formatCurrency(p.price)}</td>
                                            <td className="p-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <PackageOpen size={14} className="text-gray-400"/>
                                                    <span className={p.stock === 0 ? 'text-red-500 font-bold' : 'text-gray-700'}>{p.stock}</span>
                                                </div>
                                            </td>
                                            <td className="p-3 text-center">
                                                <span className={`px-2 py-1 rounded-sm text-[10px] uppercase font-bold ${p.status === 'InStock' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
                                                    {p.status}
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

export default AdminProducts;
