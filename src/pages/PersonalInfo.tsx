import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, User, Phone, Mail, CheckCircle, MapPin, Calendar } from "lucide-react";
import { useAppContext } from "../context/AppContext";

const PersonalInfo = () => {
    const navigate = useNavigate();
    const { user } = useAppContext();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [gender, setGender] = useState("male");
    const [dob, setDob] = useState("");
    const [address, setAddress] = useState("");

    useEffect(() => {
        if (!user) return;
        const uid = user.userId || user.uid;
        
        fetch(`/api/erp/customer/${uid}`)
            .then((res) => res.json())
            .then((resData) => {
                if (resData.success && resData.customer) {
                    const cust = resData.customer;
                    setName(cust.name || "");
                    setPhone(cust.phone || "");
                    setEmail(cust.email || user.email || "");
                    setGender(cust.gender || "male");
                    setDob(cust.dob || "");
                    setAddress(cust.address || "");
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error("Lỗi khi tải thông tin từ ERP:", err);
                setLoading(false);
            });
    }, [user]);

    const handleSave = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const uid = user.userId || user.uid;
            const res = await fetch("/api/erp/customer/update", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: uid,
                    name,
                    phone,
                    email,
                    gender,
                    dob,
                    address
                })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                alert("Lưu hồ sơ thành công!");
                navigate("/profile");
            } else {
                throw new Error(data.message || "Không thể đồng bộ hồ sơ lên ERP.");
            }
        } catch (e: any) {
            alert(`Lỗi khi lưu hồ sơ: ${e.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-gray-50 min-h-[60vh] flex items-center justify-center">
                <div className="text-center text-gray-500">Đang tải thông tin khách hàng từ ERP...</div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-[60vh] md:py-4">
            <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-lg font-medium text-gray-800 flex-1">Sửa hồ sơ khách hàng</h1>
            </div>

            <div className="bg-white p-6 mt-2 shadow-sm rounded-sm flex flex-col items-center">
                <div className="relative mb-6">
                    <div className="w-24 h-24 rounded-full bg-orange-100 flex items-center justify-center border-2 border-white shadow-md overflow-hidden">
                        {user?.photoURL ? (
                            <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                            <User size={48} className="text-orange-300" />
                        )}
                    </div>
                    <button className="absolute bottom-0 right-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center border border-gray-200 text-gray-600 hover:text-[#ee4d2d] transition">
                        <Camera size={14} />
                    </button>
                </div>

                <div className="w-full max-w-md space-y-4">
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Tên khách hàng</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-[#ee4d2d] focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Số điện thoại</label>
                        <div className="flex gap-2">
                           <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:border-[#ee4d2d] focus:outline-none" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Email liên hệ</label>
                        <div className="flex gap-2 items-center">
                           <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:border-[#ee4d2d] focus:outline-none" />
                           {user?.emailVerified && <CheckCircle size={18} className="text-green-500 text-nowrap" title="Đã xác thực" />}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Địa chỉ giao hàng (ERP)</label>
                        <div className="flex gap-2">
                           <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:border-[#ee4d2d] focus:outline-none" placeholder="Nhập địa chỉ nhà, tên đường, phường/xã..." />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-2">Giới tính</label>
                        <div className="flex gap-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" value="male" checked={gender === "male"} onChange={(e) => setGender(e.target.value)} className="text-[#ee4d2d] focus:ring-[#ee4d2d]" /> Nam
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" value="female" checked={gender === "female"} onChange={(e) => setGender(e.target.value)} className="text-[#ee4d2d] focus:ring-[#ee4d2d]" /> Nữ
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" value="other" checked={gender === "other"} onChange={(e) => setGender(e.target.value)} className="text-[#ee4d2d] focus:ring-[#ee4d2d]" /> Khác
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">Ngày sinh</label>
                        <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-[#ee4d2d] focus:outline-none" />
                    </div>

                    <button 
                        onClick={handleSave} 
                        disabled={saving}
                        className="w-full mt-6 py-3 bg-[#ee4d2d] text-white font-medium rounded-sm hover:bg-orange-600 transition"
                    >
                        {saving ? "Đang lưu và đồng bộ ERP..." : "Lưu và Đồng Bộ ERP"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PersonalInfo;
