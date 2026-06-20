import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { getOrderTrackingERP, TrackingEvent } from "../services/erp";
import { ArrowLeft, Package, Truck, CheckCircle, MapPin } from "lucide-react";

const OrderDetail = () => {
   const { id } = useParams<{ id: string }>();
   const navigate = useNavigate();
   const { orders } = useAppContext();
   const [tracking, setTracking] = useState<TrackingEvent[]>([]);
   const [loading, setLoading] = useState(true);

   const order = orders.find(o => o.id === id);

   useEffect(() => {
      if (id) {
         getOrderTrackingERP(id).then(data => {
            setTracking(data);
            setLoading(false);
         });
      }
   }, [id]);

   if (!order) {
      return (
         <div className="text-center py-20 text-gray-500 bg-white">
            <p>Không tìm thấy đơn hàng</p>
            <button onClick={() => navigate("/profile")} className="mt-4 text-[#ee4d2d] underline">Quay lại</button>
         </div>
      );
   }

   return (
      <div className="bg-gray-50 min-h-screen text-sm md:py-4">
         <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100">
            <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center">
               <ArrowLeft size={24} />
            </button>
            <h1 className="text-lg font-medium text-gray-800 flex-1">Thông tin đơn hàng</h1>
         </div>

         {/* Tracking Timeline */}
         <div className="bg-white p-4 mt-2 shadow-sm rounded-sm">
            <h2 className="font-medium text-gray-800 flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
               <Truck size={20} className="text-[#ee4d2d]" /> Cập nhật giao hàng (Dữ liệu từ ERP)
            </h2>
            {loading ? (
               <div className="text-gray-500 py-4 text-center">Đang tải thông tin vận chuyển...</div>
            ) : (
               <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent pt-2">
                  {tracking.map((event, index) => (
                     <div key={event.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className={`flex items-center justify-center w-6 h-6 rounded-full border-4 border-white shrink-0 md:order-1 relative z-10 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${event.completed ? 'bg-[#ee4d2d]' : 'bg-gray-300'}`}>
                           {event.completed && <CheckCircle size={10} className="text-white" />}
                        </div>
                        <div className={`w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded-sm border ${event.completed ? 'border-orange-200 bg-orange-50/30' : 'border-gray-100 bg-gray-50/50'}`}>
                           <div className="flex items-center justify-between mb-1">
                              <div className={`font-medium text-sm ${event.completed ? 'text-[#ee4d2d]' : 'text-gray-500'}`}>{event.status}</div>
                              {event.time && <div className="text-xs text-gray-400">{new Date(event.time).toLocaleString('vi-VN')}</div>}
                           </div>
                           <div className="text-gray-600 text-xs">{event.description}</div>
                        </div>
                     </div>
                  ))}
               </div>
            )}
         </div>

         <div className="bg-white p-4 mt-2 shadow-sm rounded-sm">
            <h2 className="font-medium text-gray-800 flex items-center gap-2 mb-4 border-b border-gray-100 pb-2">
               <MapPin size={20} className="text-[#ee4d2d]" /> Địa chỉ nhận hàng
            </h2>
            <div className="text-gray-800 font-medium">Nguyễn Văn A</div>
            <div className="text-gray-500 text-sm mt-1">(+84) 901234567</div>
            <div className="text-gray-500 text-sm mt-1">123 Đường Nhận Hàng</div>
         </div>

         <div className="bg-white p-4 mt-2 shadow-sm rounded-sm space-y-4">
            <h2 className="font-medium text-gray-800 flex items-center gap-2 mb-2 border-b border-gray-100 pb-2">
               <Package size={20} className="text-[#ee4d2d]" /> Sản phẩm
            </h2>
            {order.items.map((item: any) => (
               <div key={`${item.product.id}-${item.isGroupBuy}`} className="flex items-start">
                  <img src={item.product.image} className="w-16 h-16 object-cover bg-gray-100 border border-gray-50 rounded-sm" />
                  <div className="ml-3 flex-1">
                     <div className="text-gray-800 line-clamp-2">
                        {item.product.isMall && (
                          <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                        )}
                        {item.product.name}
                     </div>
                     <div className="text-gray-500 text-xs mt-1">Phân loại: Mặc định</div>
                     <div className="text-gray-800 text-sm font-medium mt-2">x{item.quantity}</div>
                  </div>
                  <div className="text-[#ee4d2d] font-medium">{formatCurrency(item.product.price)}</div>
               </div>
            ))}
         </div>
         
         <div className="bg-white p-4 mt-2 shadow-sm rounded-sm flex items-center justify-between text-base">
            <div className="text-gray-600">Thành tiền</div>
            <div className="text-[#ee4d2d] text-lg font-bold">{formatCurrency(order.total)}</div>
         </div>
      </div>
   );
};

export default OrderDetail;
