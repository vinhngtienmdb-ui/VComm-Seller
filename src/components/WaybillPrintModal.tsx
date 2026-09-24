import React, { useRef } from 'react';
import { X, Printer, Truck, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { SHIPPING_CARRIERS, maskPhoneNumber } from '../services/shippingService';

interface WaybillPrintModalProps {
  order: any;
  onClose: () => void;
}

export function WaybillPrintModal({ order, onClose }: WaybillPrintModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  if (!order) return null;

  const carrier = SHIPPING_CARRIERS[order.shippingCarrier || order.carrierId || 'ghn'] || SHIPPING_CARRIERS.ghn;
  const trackingNumber = order.trackingNumber || `VC${order.id?.slice(-8) || '883921'}`;
  const sortCode = order.sortCode || 'HN-CG-102B';
  const orderSource = '3P_SELLER';

  const senderInfo = {
    name: order.sellerName || 'Gian hàng VComm Seller Center',
    phone: order.sellerPhone || '0988 795 908',
    address: order.sellerAddress || 'Tổng kho Phân phối VComm Partner'
  };

  const recipientInfo = {
    name: order.customerName || order.customer || 'Khách hàng VComm',
    phone: order.customerPhone || order.phone || '0912 345 678',
    address: order.shippingAddress?.addressLine 
      ? `${order.shippingAddress.addressLine}, ${order.shippingAddress.district || ''}, ${order.shippingAddress.city || ''}`
      : (order.shippingAddress || order.address || 'Địa chỉ nhận hàng VComm')
  };

  const items = order.items && order.items.length > 0
    ? order.items
    : [
        {
          name: order.productName || 'Sản phẩm TMĐT VComm',
          quantity: order.quantity || 1,
          weightGram: 350
        }
      ];

  const totalWeight = order.weightGram || items.reduce((acc: number, it: any) => acc + (it.weightGram || 300) * (it.quantity || 1), 0);
  const codAmount = order.paymentMethod === 'cod' ? (order.total || 0) : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-lg shadow-sm">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                In Vận Đơn TMĐT Tiêu Chuẩn (A6)
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                  Chuẩn 3PL
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Mã vận đơn: <span className="font-mono font-bold text-indigo-600">{trackingNumber}</span> • Hãng: {carrier.name}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Area */}
        <div className="p-6 overflow-y-auto max-h-[70vh] bg-slate-100 flex justify-center">
          <div 
            ref={printRef} 
            className="w-full max-w-[420px] bg-white border-2 border-slate-900 p-4 text-slate-900 font-sans shadow-md print:m-0 print:border-none print:shadow-none print:w-full"
            style={{ minHeight: '580px' }}
          >
            {/* Top Bar: Carrier Logo & Sort Code */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{carrier.logo}</span>
                <div>
                  <h4 className="font-black text-base uppercase tracking-tight" style={{ color: carrier.color }}>
                    {carrier.name}
                  </h4>
                  <p className="text-[10px] font-semibold text-slate-500">Hotline: {carrier.hotline}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Mã phân loại</span>
                <span className="inline-block bg-slate-900 text-white font-mono font-black text-sm px-2 py-0.5 rounded">
                  {sortCode}
                </span>
              </div>
            </div>

            {/* Barcode & Tracking Number */}
            <div className="py-3 text-center border-b-2 border-dashed border-slate-400">
              <div className="inline-flex flex-col items-center justify-center">
                <div className="h-14 flex items-center justify-center gap-[2px] px-2 bg-slate-50 border border-slate-200 rounded">
                  {[...Array(38)].map((_, i) => (
                    <div 
                      key={i} 
                      className="bg-slate-900" 
                      style={{ 
                        width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1)}px`, 
                        height: `${(i % 5 === 0 ? 44 : 36)}px` 
                      }} 
                    />
                  ))}
                </div>
                <div className="font-mono font-black text-sm tracking-widest mt-1 text-slate-800">
                  *{trackingNumber}*
                </div>
              </div>
              <div className="mt-1 flex items-center justify-center gap-2 text-[11px] text-slate-600 font-semibold">
                <span>Mã đơn hàng: <strong className="text-slate-900">#{order.id}</strong></span>
                <span>•</span>
                <span className="text-emerald-700 font-bold">3P Seller Dispatch</span>
              </div>
            </div>

            {/* Sender & Recipient Box */}
            <div className="grid grid-cols-2 gap-2 py-3 border-b-2 border-slate-900 text-[11px] leading-tight">
              <div className="pr-2 border-r border-dashed border-slate-300">
                <p className="font-bold text-slate-500 uppercase text-[9px] mb-0.5">Người gửi (From):</p>
                <p className="font-bold text-slate-900 truncate">{senderInfo.name}</p>
                <p className="font-mono text-slate-700">{maskPhoneNumber(senderInfo.phone)}</p>
                <p className="text-slate-600 mt-1 line-clamp-2">{senderInfo.address}</p>
              </div>
              <div className="pl-2">
                <p className="font-bold text-slate-500 uppercase text-[9px] mb-0.5">Người nhận (To):</p>
                <p className="font-bold text-slate-900 text-xs truncate">{recipientInfo.name}</p>
                <p className="font-mono font-bold text-indigo-700">{maskPhoneNumber(recipientInfo.phone)}</p>
                <p className="text-slate-800 font-medium mt-1 line-clamp-3">{recipientInfo.address}</p>
              </div>
            </div>

            {/* Items Summary & COD */}
            <div className="py-2 border-b-2 border-slate-900 text-xs">
              <div className="flex justify-between items-center mb-1 text-[11px] font-bold text-slate-600">
                <span>Nội dung hàng hóa ({items.length} món)</span>
                <span>Khối lượng: {totalWeight}g</span>
              </div>
              <div className="space-y-1 bg-slate-50 p-2 rounded border border-slate-200 text-[11px]">
                {items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="truncate pr-2">{idx + 1}. {item.name || item.productName || item.product?.name}</span>
                    <span className="font-mono font-bold text-slate-800 whitespace-nowrap">x{item.quantity || 1}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* COD & Payment Block */}
            <div className="py-3 border-b-2 border-slate-900 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Tiền thu người nhận (COD):</span>
                <span className={`text-xl font-black ${codAmount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {codAmount > 0 ? formatCurrency(codAmount) : 'KHÔNG THU COD (0đ)'}
                </span>
                <p className="text-[10px] text-slate-500 font-medium">
                  {codAmount > 0 ? 'Thu đủ số tiền trước khi bàn giao hàng' : 'Đơn hàng đã thanh toán trực tuyến'}
                </p>
              </div>
              <div className="w-16 h-16 border-2 border-slate-900 p-1 rounded flex flex-col items-center justify-center bg-white">
                <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white text-[8px] font-mono font-bold text-center leading-tight">
                  QR<br/>3PL
                </div>
              </div>
            </div>

            {/* Instructions & Signature */}
            <div className="pt-2 text-[10px] text-slate-600 leading-normal">
              <div className="flex items-center gap-1 font-bold text-slate-800 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Chỉ dẫn giao hàng: CHO XEM HÀNG, KHÔNG CHO THỬ</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-dashed border-slate-300 text-center">
                <div>
                  <span className="font-bold text-slate-500 block">Chữ ký người gửi</span>
                  <div className="h-10"></div>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block">Chữ ký người nhận</span>
                  <div className="h-10"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Chuẩn khổ giấy: Decal nhiệt A6 (100x150mm) / K80
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Đóng
            </button>
            <button 
              onClick={handlePrint}
              className="px-5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-lg shadow-orange-600/20 flex items-center gap-2 transition-all"
            >
              <Printer className="w-4 h-4" />
              In Vận Đơn Ngay (1-Click)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
