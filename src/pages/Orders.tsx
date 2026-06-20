import React, { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "../lib/utils";
import { Link, useNavigate } from "react-router-dom";
import { Package, Truck, CheckCircle, RefreshCw, ChevronRight, ArrowLeft, Users } from "lucide-react";
import { trackOrderStatusERP, cancelOrderERP } from "../services/erp";

const OrderItemView = ({ order, statusText, statusColor, statusIcon }: any) => {
  const [erpStatus, setErpStatus] = useState<string>("Đang đồng bộ ERP...");
  const [cancelling, setCancelling] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    trackOrderStatusERP(order.id).then((status) => {
      if (isMounted) setErpStatus(status);
    });
    return () => {
      isMounted = false;
    };
  }, [order.id]);

  const handleCancelOrder = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?")) return;
    setCancelling(true);
    const success = await cancelOrderERP(order.id, "Khách hàng đổi ý");
    if (success) {
      alert("Hủy đơn hàng thành công!");
      setErpStatus("Đã hủy");
    } else {
      alert("Hủy đơn hàng thất bại. Vui lòng thử lại sau.");
    }
    setCancelling(false);
  };

  return (
    <div className="bg-white shadow-sm rounded-sm overflow-hidden border border-gray-100">
      <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-white">
        <div className="font-display font-bold text-gray-800 flex flex-wrap items-center gap-2">
          <span className="bg-[#ee4d2d] text-white text-[9px] px-2 py-0.5 rounded-full font-sans font-black tracking-tight uppercase">
            VComm ERP
          </span>
          <span className="text-sm">ID: {order.id}</span>
          <span className="text-[10px] bg-orange-50 text-orange-600 px-2 py-1 rounded-lg border border-orange-100 inline-flex items-center gap-1.5 font-bold ml-1 uppercase">
            <RefreshCw
              size={10}
              className={
                erpStatus === "Đang đồng bộ ERP..." ? "animate-spin" : ""
              }
            />
            {erpStatus}
          </span>
        </div>
        <div
          className={`font-sans font-bold flex items-center gap-1.5 ${statusColor} text-[11px] md:text-xs uppercase tracking-tight whitespace-nowrap ml-2 cursor-pointer hover:text-[#ee4d2d] group flex-shrink-0 transition-all`}
          onClick={() => navigate(`/order/${order.id}`)}
        >
          {statusIcon} <span className="hidden md:inline">{statusText}</span> <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      <div className="p-4 space-y-5 cursor-pointer hover:bg-gray-50/50 transition-colors" onClick={() => navigate(`/order/${order.id}`)}>
        {order.items.map((item: any) => {
          const price =
            item.isGroupBuy && item.product.groupBuyPrice
              ? item.product.groupBuyPrice
              : item.product.price;
          return (
            <div
              key={`${item.product.id}-${item.isGroupBuy}`}
              className="flex items-center gap-4"
            >
              <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-800 line-clamp-1 leading-tight font-sans">
                  {item.product.isMall && (
                    <span className="bg-[#d0011b] text-white text-[9px] px-1 rounded-sm mr-1 font-black leading-none inline-flex items-center h-4 align-middle">MALL</span>
                  )}
                  {item.product.name}
                </div>
                <div className="text-gray-400 mt-1 text-[11px] font-sans">
                  Phân loại: Mặc định
                </div>
                <div className="text-gray-600 font-bold mt-1 text-xs font-sans">
                  Số lượng: x{item.quantity}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-[#ee4d2d] text-base font-display font-black tracking-tight">
                  {formatCurrency(price)}
                </div>
                {item.isGroupBuy && (
                  <div className="text-[9px] text-[#ee4d2d] bg-orange-50 px-1.5 py-0.5 mt-1 rounded-full border border-orange-100 inline-flex items-center gap-1 font-black uppercase tracking-tighter shadow-sm">
                    <Users size={10} /> Mua Chung
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-100 bg-gray-50/20 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div className="text-gray-400 text-[10px] font-sans font-medium uppercase tracking-wider">
          Ngày đặt: {new Date(order.date || order.createdAt).toLocaleDateString("vi-VN")}
        </div>
        <div className="text-right flex items-center justify-end gap-2">
          <span className="text-gray-400 text-xs font-sans font-medium">Tổng tiền:</span>
          <span className="text-xl md:text-2xl font-display font-black text-[#ee4d2d] tracking-tighter">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>

      <div className="p-4 border-t border-gray-100 flex justify-end gap-3 text-sm bg-white">
        {(order.status === "PENDING" || erpStatus === "Đang xử lý") && erpStatus !== "Đã hủy" && (
            <button 
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="px-6 py-2.5 border border-gray-200 text-gray-500 rounded-xl hover:bg-gray-50 transition-all font-bold text-xs uppercase tracking-tight active:scale-95"
            >
                {cancelling ? 'Đang hủy...' : 'Hủy đơn'}
            </button>
        )}
        <button className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white rounded-xl shadow-lg shadow-orange-200/50 hover:shadow-orange-200/80 transition-all font-display font-black text-xs uppercase tracking-widest active:scale-95">
          Mua Lại
        </button>
      </div>
    </div>
  );
};

const Orders = () => {
  const { orders } = useAppContext();
  const navigate = useNavigate();

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white shadow-sm mt-4">
        <div className="w-24 h-24 mb-4 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
          <Package size={48} />
        </div>
        <p className="text-gray-500 mb-6">Chưa có đơn hàng nào</p>
      </div>
    );
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return {
          text: "Chờ thanh toán",
          color: "text-orange-500",
          icon: <Package size={16} />,
        };
      case "PAID":
        return {
          text: "Đã thanh toán / Chờ giao hàng",
          color: "text-blue-500",
          icon: <Truck size={16} />,
        };
      case "SHIPPED":
        return {
          text: "Đang giao hàng",
          color: "text-blue-500",
          icon: <Truck size={16} />,
        };
      case "DELIVERED":
        return {
          text: "Đã giao",
          color: "text-green-500",
          icon: <CheckCircle size={16} />,
        };
      default:
        return {
          text: status,
          color: "text-gray-500",
          icon: <Package size={16} />,
        };
    }
  };

  return (
    <div className="bg-gray-50 min-h-[60vh] md:py-4">
      <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100 backdrop-blur-md bg-white/90">
          <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-orange-50 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
              <ArrowLeft size={24} />
          </button>
          <h1 className="text-lg font-display font-bold text-gray-800 flex-1 uppercase tracking-tight">Đơn mua của tôi</h1>
      </div>

      <div className="md:max-w-3xl mx-auto px-2 md:px-0 space-y-4 text-sm mt-4">
        {/* Tabs */}
        <div className="bg-white flex shadow-sm rounded-xl sticky top-[68px] md:top-14 z-30 overflow-x-auto whitespace-nowrap p-1 border border-gray-100">
        {[
          "Tất cả",
          "Chờ thanh toán",
          "Vận chuyển",
          "Chờ giao hàng",
          "Hoàn thành",
        ].map((tab, i) => (
          <div
            key={tab}
            className={`flex-1 py-2.5 px-4 text-center cursor-pointer min-w-[100px] rounded-lg transition-all font-sans text-xs font-bold uppercase tracking-tighter ${i === 0 ? "bg-[#ee4d2d] text-white shadow-md shadow-orange-100" : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"}`}
          >
            {tab}
          </div>
        ))}
      </div>

      {orders.map((order: any) => {
        const { text, color, icon } = getStatusText(order.status);
        return (
          <OrderItemView
            key={order.id}
            order={order}
            statusText={text}
            statusColor={color}
            statusIcon={icon}
          />
        );
      })}
      </div>
    </div>
  );
};

export default Orders;
