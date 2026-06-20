import React, { useState } from "react";
import { 
  ArrowLeft, 
  QrCode, 
  Link2, 
  Copy, 
  Check, 
  Share2 as ShareIcon,
  Sparkles,
  Info
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { QRCodeCanvas } from "qrcode.react";
import { motion } from "motion/react";

const InviteFriends = () => {
  const { user } = useAppContext();
  const [copied, setCopied] = useState(false);
  
  // referralCode uses phoneNumber if available, else a fallback from email
  const referralCode = (user as any)?.phoneNumber || user?.email?.split('@')[0] || "0987654321";
  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white sticky top-0 z-50 p-4 flex items-center border-b border-gray-100">
        <Link to="/profile" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-700">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="flex-1 text-center font-black text-xl tracking-tight text-gray-800 uppercase">MỜI BẠN BÈ</h1>
        <div className="w-10" />
      </div>

      <div className="max-w-md mx-auto px-4 mt-6 space-y-6">
        {/* Intro Card */}
        <div className="bg-gradient-to-br from-[#ee4d2d] to-orange-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
           <div className="absolute -bottom-6 -right-6 opacity-10">
              <ShareIcon size={120} />
           </div>
           <div className="relative z-10">
              <h2 className="text-2xl font-black mb-2">Chia Sẻ & Nhận Ưu Đãi</h2>
              <p className="text-white/80 text-sm font-medium leading-relaxed">
                 Mời bạn bè gia nhập cộng đồng VComm bằng mã mời cá nhân của bạn để cùng nhau nhận những phần quà hấp dẫn.
              </p>
           </div>
        </div>

        {/* My Code Section */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
           <div className="flex flex-col items-center gap-6">
              <div className="text-center space-y-1">
                 <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest">Mã mời của bạn</p>
                 <div className="text-3xl font-black text-[#ee4d2d] tracking-[0.2em]">{referralCode}</div>
              </div>

              <div className="bg-white p-4 rounded-2xl shadow-xl border border-gray-100">
                 <QRCodeCanvas 
                    value={referralLink} 
                    size={180}
                    level="H"
                    includeMargin={false}
                 />
              </div>

              <div className="w-full space-y-4">
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] uppercase font-black text-gray-400 ml-1">Link giới thiệu của bạn</label>
                    <div className="flex gap-2">
                       <div className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl p-4 text-xs text-gray-500 truncate font-medium flex items-center">
                          {referralLink}
                       </div>
                       <button 
                          onClick={copyToClipboard}
                          className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${copied ? 'bg-green-500 text-white shadow-green-200' : 'bg-[#ee4d2d] text-white shadow-orange-200 hover:bg-orange-600'} shadow-lg`}
                       >
                          {copied ? <Check size={24} /> : <Copy size={24} />}
                       </button>
                    </div>
                 </div>

                 <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-100 flex items-center justify-center gap-2 hover:bg-blue-700 transition-all">
                    <ShareIcon size={18} />
                    CHIA SẺ NGAY
                 </button>
              </div>
           </div>
        </div>

        {/* Rewards Notice */}
        <div className="bg-blue-50/50 rounded-3xl p-6 border border-blue-100">
           <div className="flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                 <Info size={20} />
              </div>
              <div className="space-y-2">
                 <h3 className="font-black text-gray-800 text-sm uppercase">Cơ chế thưởng</h3>
                 <p className="text-xs text-gray-600 leading-relaxed font-medium">
                    Hệ thống đang tích hợp cơ chế thưởng tự động với ERP. <br/>
                    <span className="text-[#ee4d2d] font-bold">Lưu ý:</span> Các quy định về phần thưởng sẽ được cập nhật và thông báo tới bạn ngay khi hoàn tất tích hợp hệ thống.
                 </p>
              </div>
           </div>
        </div>

        {/* Steps */}
        <div className="space-y-4">
           <h3 className="font-black text-gray-800 text-sm uppercase ml-1">Cách thức hoạt động</h3>
           <div className="grid grid-cols-1 gap-3">
              {[
                { step: "1", title: "Gửi lời mời", desc: "Chia sẻ mã mời hoặc link cho bạn bè" },
                { step: "2", title: "Bạn bè tham gia", desc: "Bạn bè sử dụng mã khi đăng ký tài khoản" },
                { step: "3", title: "Nhận ưu đãi", desc: "Cả hai sẽ nhận quà khi bạn bè phát sinh đơn đầu" }
              ].map((item, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
                   <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-black text-[#ee4d2d] text-sm">
                      {item.step}
                   </div>
                   <div>
                      <p className="font-black text-sm text-gray-800">{item.title}</p>
                      <p className="text-[11px] text-gray-500 font-medium">{item.desc}</p>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default InviteFriends;
