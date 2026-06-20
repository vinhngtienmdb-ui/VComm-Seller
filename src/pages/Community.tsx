import React from "react";
import { ArrowLeft, Users, TrendingUp, Award, DollarSign, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../lib/utils";

// Mock data items
const COMMUNITY_MEMBERS = [
  { id: 1, name: "Nguyễn Văn A", level: "VIP 2", spent: 15000000, commission: 450000, joined: "12/04/2026", avatar: "A" },
  { id: 2, name: "Trần Thị B", level: "VIP 1", spent: 5000000, commission: 150000, joined: "20/04/2026", avatar: "B" },
  { id: 3, name: "Lê Hoàng C", level: "Member", spent: 1200000, commission: 36000, joined: "01/05/2026", avatar: "C" },
  { id: 4, name: "Phạm Văn D", level: "VIP 3", spent: 32000000, commission: 960000, joined: "05/01/2026", avatar: "D" },
  { id: 5, name: "Hoàng Ngân", level: "VIP 1", spent: 8500000, commission: 255000, joined: "15/03/2026", avatar: "H" },
];

const Community = () => {
    const navigate = useNavigate();

    const totalCommission = COMMUNITY_MEMBERS.reduce((sum, member) => sum + member.commission, 0);
    const totalMembers = COMMUNITY_MEMBERS.length;
    const totalSpent = COMMUNITY_MEMBERS.reduce((sum, member) => sum + member.spent, 0);

    return (
        <div className="bg-gray-50 min-h-screen md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Quản lý Cộng đồng</h1>
            </div>

            <div className="md:max-w-3xl mx-auto px-2 md:px-0 mt-3 space-y-4">
                
                {/* Stats Overview */}
                <div className="grid grid-cols-2 bg-white rounded-sm shadow-sm p-4 gap-4">
                    <div className="col-span-2 bg-gradient-to-r from-orange-500 to-[#ee4d2d] rounded-xl p-4 text-white shadow-md">
                        <div className="text-sm opacity-90 mb-1">Tổng hoa hồng nhận được</div>
                        <div className="text-3xl font-bold flex items-center gap-2">
                            {formatCurrency(totalCommission)}
                        </div>
                        <div className="text-xs opacity-80 mt-2">Dựa trên tiêu dùng của cộng đồng</div>
                    </div>

                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-100 flex flex-col justify-center items-center text-center">
                        <Users className="text-orange-500 mb-1" size={24} />
                        <div className="text-xs text-gray-500">Thành viên</div>
                        <div className="font-bold text-gray-800 text-lg">{totalMembers}</div>
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex flex-col justify-center items-center text-center">
                        <TrendingUp className="text-blue-500 mb-1" size={24} />
                        <div className="text-xs text-gray-500">Tổng mua doanh thu</div>
                        <div className="font-bold text-gray-800 text-lg">{formatCurrency(totalSpent)}</div>
                    </div>
                </div>

                {/* Team Members */}
                <div className="bg-white rounded-sm shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="font-bold text-gray-800 flex items-center gap-2">
                            <Users size={18} className="text-[#ee4d2d]"/> Danh sách cấp dưới
                        </h2>
                    </div>
                    <div className="p-3 bg-gray-50 border-b border-gray-100">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input 
                                type="text" 
                                placeholder="Tìm kiếm thành viên..." 
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full text-sm outline-none focus:border-[#ee4d2d]"
                            />
                        </div>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {COMMUNITY_MEMBERS.map((member) => (
                            <div key={member.id} className="p-4 flex items-center gap-3 hover:bg-gray-50 transition">
                                <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center text-gray-600 font-bold text-lg flex-shrink-0">
                                    {member.avatar}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-bold text-sm text-gray-800">{member.name}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                            member.level === 'VIP 3' ? 'bg-purple-100 text-purple-700' :
                                            member.level === 'VIP 2' ? 'bg-blue-100 text-blue-700' :
                                            member.level === 'VIP 1' ? 'bg-orange-100 text-orange-700' :
                                            'bg-gray-100 text-gray-600'
                                        }`}>
                                            {member.level}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500 mb-1">Tham gia: {member.joined}</div>
                                    <div className="flex items-center gap-4 text-sm mt-2">
                                        <div className="flex items-center gap-1">
                                            <span className="text-gray-500 text-xs">Doanh số:</span>
                                            <span className="font-medium text-gray-700">{formatCurrency(member.spent)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-gray-500 mb-1">Hoa hồng</div>
                                    <div className="font-bold text-[#ee4d2d]">{formatCurrency(member.commission)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Community;
