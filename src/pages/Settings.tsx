import React, { useState } from "react";
import { ArrowLeft, User, Lock, Bell, Heart, Shield, HelpCircle, ChevronRight, Check } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";

const Settings = () => {
    const navigate = useNavigate();
    const { logoutUser } = useAppContext();
    const [showAbout, setShowAbout] = useState(false);
    
    // Notification states
    const [pushNotif, setPushNotif] = useState(true);
    const [emailNotif, setEmailNotif] = useState(false);
    
    // Privacy states
    const [privateProfile, setPrivateProfile] = useState(false);

    return (
        <div className="bg-gray-50 min-h-screen md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Thiết lập tài khoản</h1>
            </div>

            <div className="md:max-w-2xl mx-auto space-y-3 mt-3 px-2 md:px-0">
                <div className="bg-white p-4 shadow-sm rounded-sm">
                    <h2 className="text-sm font-bold text-gray-500 uppercase mb-3 px-2">Tài khoản & Bảo mật</h2>
                    <div className="space-y-1">
                        <Link to="/profile/info" className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm">
                            <div className="flex items-center gap-3">
                                <User size={18} className="text-[#ee4d2d]" /> Hồ sơ của tôi
                            </div>
                            <ChevronRight size={16} className="text-gray-400" />
                        </Link>
                        <button onClick={() => alert("Tính năng đổi mật khẩu đang được phát triển")} className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm">
                            <div className="flex items-center gap-3">
                                <Lock size={18} className="text-[#ee4d2d]" /> Đổi mật khẩu
                            </div>
                            <ChevronRight size={16} className="text-gray-400" />
                        </button>
                    </div>
                </div>

                <div className="bg-white p-4 shadow-sm rounded-sm">
                    <h2 className="text-sm font-bold text-gray-500 uppercase mb-3 px-2">Cài đặt</h2>
                    <div className="space-y-4 px-3 py-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-sm text-gray-700">
                                <Bell size={18} className="text-[#ee4d2d]" /> Nhận thông báo Push
                            </div>
                            <button 
                                onClick={() => setPushNotif(!pushNotif)}
                                className={`w-11 h-6 rounded-full flex items-center transition-colors px-1 ${pushNotif ? 'bg-green-500' : 'bg-gray-300'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${pushNotif ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-sm text-gray-700">
                                <Bell size={18} className="text-gray-400" /> Nhận thông báo Email
                            </div>
                            <button 
                                onClick={() => setEmailNotif(!emailNotif)}
                                className={`w-11 h-6 rounded-full flex items-center transition-colors px-1 ${emailNotif ? 'bg-green-500' : 'bg-gray-300'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${emailNotif ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                        
                        <div className="h-px bg-gray-100 my-2"></div>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-sm text-gray-700">
                                <Shield size={18} className="text-[#ee4d2d]" /> Hồ sơ riêng tư (ẩn với người lạ)
                            </div>
                            <button 
                                onClick={() => setPrivateProfile(!privateProfile)}
                                className={`w-11 h-6 rounded-full flex items-center transition-colors px-1 ${privateProfile ? 'bg-green-500' : 'bg-gray-300'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${privateProfile ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 shadow-sm rounded-sm">
                    <h2 className="text-sm font-bold text-gray-500 uppercase mb-3 px-2">Hỗ trợ</h2>
                    <div className="space-y-1">
                        <Link to="/profile/support" className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm">
                            <div className="flex items-center gap-3">
                                <HelpCircle size={18} className="text-[#ee4d2d]" /> Trung tâm trợ giúp
                            </div>
                            <ChevronRight size={16} className="text-gray-400" />
                        </Link>
                        <button onClick={() => setShowAbout(true)} className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition rounded-sm text-gray-700 text-sm">
                            <div className="flex items-center gap-3">
                                <Heart size={18} className="text-[#ee4d2d]" /> Giới thiệu về VComm
                            </div>
                            <ChevronRight size={16} className="text-gray-400" />
                        </button>
                    </div>
                </div>
                
                <div className="mt-6 px-4">
                    <button
                        onClick={async () => {
                            await logoutUser();
                            navigate("/");
                        }}
                        className="w-full bg-white border border-gray-300 text-gray-800 p-3 rounded-sm font-medium hover:bg-gray-50 transition"
                    >
                        Đăng xuất
                    </button>
                    <div className="text-center text-xs text-gray-400 mt-4 pb-8">
                        VComm v1.0.0
                    </div>
                </div>
            </div>

            {/* About Modal */}
            {showAbout && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-sm max-w-sm w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 bg-[#ee4d2d] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <span className="text-white font-bold text-2xl">V</span>
                        </div>
                        <h2 className="text-xl font-bold text-center text-gray-800 mb-2">VComm</h2>
                        <p className="text-center text-sm text-gray-500 mb-6">
                            Phiên bản 1.0.0<br/>
                            Ứng dụng thương mại điện tử hàng đầu
                        </p>
                        
                        <div className="space-y-3 mb-6">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Kiểm tra cập nhật</span>
                                <span className="text-green-600 font-medium">Đã cập nhật</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Điều khoản dịch vụ</span>
                                <ChevronRight size={16} className="text-gray-400" />
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Chính sách bảo mật</span>
                                <ChevronRight size={16} className="text-gray-400" />
                            </div>
                        </div>

                        <button 
                            onClick={() => setShowAbout(false)}
                            className="w-full bg-[#ee4d2d] text-white py-3 rounded-sm font-medium hover:bg-[#d74226] transition"
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Settings;
