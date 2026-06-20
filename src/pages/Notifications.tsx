import React, { useState } from 'react';
import { Bell, Package, Tag, MessageCircle, Info, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

interface Notification {
  id: string;
  type: 'order' | 'promotion' | 'system' | 'chat';
  title: string;
  content: string;
  date: string;
  read: boolean;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'order',
    title: 'Giao hàng thành công',
    content: 'Đơn hàng 240506XXXX đã được giao thành công. Vui lòng xác nhận và đánh giá sản phẩm.',
    date: '10 phút trước',
    read: false,
    icon: <Package size={20} />,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600'
  },
  {
    id: '2',
    type: 'promotion',
    title: 'Mã giảm giá 50K cho bạn',
    content: 'Tặng bạn mã GIAM50K áp dụng cho đơn từ 200K. Han sử dụng đến hết hôm nay!',
    date: '1 giờ trước',
    read: true,
    icon: <Ticket size={20} />,
    iconBg: 'bg-orange-100',
    iconColor: 'text-[#ee4d2d]'
  },
  {
    id: '3',
    type: 'order',
    title: 'Đơn hàng đang trên đường giao',
    content: 'Shipper đang lấy hàng cho đơn hàng 240505XXXX. Hãy chuẩn bị tiền mặt nhé!',
    date: '2 giờ trước',
    read: true,
    icon: <Package size={20} />,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    id: '4',
    type: 'system',
    title: 'Chào mừng đến với VComm',
    content: 'Cảm ơn bạn đã tham gia cộng đồng mua sắm VComm. Khám phá ngay hàng ngàn ưu đãi!',
    date: '1 ngày trước',
    read: true,
    icon: <Info size={20} />,
    iconBg: 'bg-gray-100',
    iconColor: 'text-gray-600'
  }
];

const Notifications = () => {
  const { user } = useAppContext();
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState<'all' | 'order' | 'promotion'>('all');

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true;
    return n.type === filter;
  });

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({...n, read: true})));
  };

  if (!user) {
    return (
      <div className="bg-white min-h-[60vh] flex flex-col items-center justify-center p-4 shadow-sm md:mt-2 rounded-sm text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
           <Bell size={40} className="text-gray-300" />
        </div>
        <p className="text-gray-500 mb-6">Đăng nhập để xem thông báo</p>
        <Link to="/login" className="px-6 py-2 bg-[#ee4d2d] text-white rounded-sm">Đăng nhập ngay</Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[60vh] shadow-sm rounded-sm md:mt-2">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <h1 className="text-xl font-medium text-gray-800">Thông báo</h1>
        <button 
           onClick={markAllAsRead}
           className="text-sm text-gray-500 hover:text-[#ee4d2d]"
        >
          Đánh dấu đã đọc tất cả
        </button>
      </div>

      <div className="flex items-center p-4 border-b border-gray-100 gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory">
         <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition snap-start ${filter === 'all' ? 'bg-orange-50 text-[#ee4d2d] border border-orange-200' : 'bg-gray-50 text-gray-600 border border-transparent hover:bg-gray-100'}`}
         >
            Tất cả
         </button>
         <button 
            onClick={() => setFilter('order')}
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition border snap-start ${filter === 'order' ? 'bg-orange-50 text-[#ee4d2d] border-orange-200' : 'bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100'}`}
         >
            Cập nhật đơn hàng
         </button>
         <button 
            onClick={() => setFilter('promotion')}
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition border snap-start ${filter === 'promotion' ? 'bg-orange-50 text-[#ee4d2d] border-orange-200' : 'bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100'}`}
         >
            Khuyến mãi
         </button>
      </div>

      <div className="divide-y divide-gray-100">
        {filteredNotifications.length === 0 ? (
           <div className="py-20 text-center text-gray-500">Chưa có thông báo nào</div>
        ) : (
           filteredNotifications.map(notification => (
              <div key={notification.id} className={`flex gap-4 p-4 hover:bg-gray-50 transition cursor-pointer ${notification.read ? 'opacity-70' : 'bg-orange-50/30'}`}>
                 <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center ${notification.iconBg} ${notification.iconColor}`}>
                    {notification.icon}
                 </div>
                 <div className="flex-1">
                    <h3 className={`text-sm ${notification.read ? 'font-medium text-gray-800' : 'font-bold text-gray-900'}`}>{notification.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{notification.content}</p>
                    <div className="text-xs text-gray-400 mt-2">{notification.date}</div>
                 </div>
              </div>
           ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
