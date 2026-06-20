import React from 'react';
import { Link } from 'react-router-dom';
import { COMPANY_INFO } from '../data/mock';
import { Mail, Phone, MapPin, ShieldCheck, CreditCard, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import moitLogo from '../assets/images/regenerated_image_1778122340410.png';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 pt-10 pb-6 md:pb-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Company Info */}
          <div className="space-y-4">
            <h3 className="text-xl font-display font-black tracking-tighter text-[#ee4d2d]">VComm</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p className="flex items-start gap-2">
                <MapPin size={18} className="text-gray-400 mt-0.5 shrink-0" />
                <span>{COMPANY_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone size={18} className="text-gray-400 shrink-0" />
                <span>Hotline: {COMPANY_INFO.hotline}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail size={18} className="text-gray-400 shrink-0" />
                <span>Email: {COMPANY_INFO.email}</span>
              </p>
            </div>
            
            {/* MoIT Logo hidden as requested */}
            {/* 
            <div className="pt-2">
              <a href="http://online.gov.vn/" target="_blank" rel="noreferrer">
                <img 
                  src={moitLogo} 
                  alt="Đã đăng ký Bộ Công Thương" 
                  className="h-10 object-contain"
                  referrerPolicy="no-referrer"
                />
              </a>
            </div>
            */}
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">Chăm sóc khách hàng</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Trung tâm trợ giúp</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">VComm Blog</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Hướng dẫn mua sắm</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Hướng dẫn bán hàng</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Thanh toán</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Vận chuyển</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Trả hàng & Hoàn tiền</a></li>
            </ul>
          </div>

          {/* About VComm */}
          <div>
            <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">Về VComm</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Giới thiệu về VComm</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Tuyển dụng</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Điều khoản VComm</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Chính sách bảo mật</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Chính hãng</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Kênh người bán</a></li>
              <li><a href="#" className="hover:text-[#ee4d2d] transition-colors">Flash Sales</a></li>
            </ul>
          </div>

          {/* Payment & Shipping */}
          <div>
            <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">Thanh toán & Vận chuyển</h4>
            <div className="flex flex-wrap gap-2 mb-6">
              <div className="w-10 h-6 bg-gray-50 border border-gray-100 rounded flex items-center justify-center p-1"><CreditCard size={16} className="text-gray-400" /></div>
              <div className="w-10 h-6 bg-gray-50 border border-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-blue-600">Visa</div>
              <div className="w-10 h-6 bg-gray-50 border border-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-red-600">Master</div>
              <div className="w-10 h-6 bg-gray-50 border border-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-blue-800">MoMo</div>
            </div>
            
            <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest">Theo dõi chúng tôi</h4>
            <div className="flex gap-4">
              <a href="#" className="text-gray-500 hover:text-blue-600 transition-colors"><Facebook size={20} /></a>
              <a href="#" className="text-gray-500 hover:text-pink-600 transition-colors"><Instagram size={20} /></a>
              <a href="#" className="text-gray-500 hover:text-blue-400 transition-colors"><Twitter size={20} /></a>
              <a href="#" className="text-gray-500 hover:text-red-600 transition-colors"><Youtube size={20} /></a>
            </div>
          </div>
        </div>

        {/* Legal Info Section */}
        <div className="pt-8 border-t border-gray-100 text-[11px] text-gray-500 space-y-4">
          <div className="text-center space-y-1">
            <p className="font-bold text-gray-700 uppercase tracking-wider">{COMPANY_INFO.name}</p>
            <p>Địa chỉ: {COMPANY_INFO.address}</p>
            <p>Mã số thuế: {COMPANY_INFO.taxCode} - Đại diện: {COMPANY_INFO.representative}</p>
            <p>{COMPANY_INFO.license}</p>
          </div>
          <div className="text-center pt-2">
            <p>&copy; {new Date().getFullYear()} - Bản quyền thuộc về {COMPANY_INFO.name}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
