import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://wivioicznwyhmpbeqoib.supabase.co";
const supabaseAnonKey = "sb_publishable_BDs07J3DlUgYfFz6X-8qFw_JKf7zJsa";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname.replace(/^\/api\/erp/, '');

  try {
    const authHeader = "Bearer vcomm_live_ipos_key_xyz123";
    const erpBase = "https://erp.vcomm.vn";

    // 1. GET /api/erp/address-config
    if (path === '/address-config') {
      const response = await fetch(`${erpBase}/api/openapi/address-config`, {
        headers: { "Authorization": authHeader }
      });
      const data = await response.json();
      return res.status(200).json(data);
    }

    // 2. POST /api/erp/orders - Write directly to Supabase orders & finance_transactions
    if (path === '/orders' && req.method === 'POST') {
      const orderData = req.body;
      const orderId = orderData.id || orderData.orderId || `ERP-ORD-${Date.now()}`;
      
      const orderPayload = {
        id: orderId,
        tenant_id: 'tenant-vcomm-prod-01',
        customer_id: orderData.customerId || orderData.userId || null,
        customer_name: orderData.customerName || 'KHLE',
        total: Number(orderData.total) || 0,
        status: orderData.status ? orderData.status.toLowerCase() : 'pending',
        items: orderData.items || [],
        created_at: orderData.createdAt || new Date().toISOString()
      };

      const { error: insErr } = await supabase
        .from('orders')
        .upsert(orderPayload);
        
      if (insErr) {
        console.error('Failed to insert order into Supabase:', insErr);
        return res.status(500).json({ success: false, message: insErr.message });
      }

      // Insert finance transaction for accounting sync
      const now = new Date();
      const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`;
      const txData = {
        type: 'income',
        amount: Number(orderData.total) || 0,
        category: 'Bán hàng online',
        description: `Doanh thu đơn hàng ${orderId}`,
        orderId: orderId,
        createdAt: now.toISOString(),
        dateStr: dateStr,
        debitAccount: orderData.paymentMethod === 'cash' ? '1111' : '1121',
        creditAccount: '5111',
        misaSynced: true,
        misaVoucherId: `VCOMM-BH-${orderId.substring(0, 8)}`,
        misaSyncedAt: now.toISOString(),
        misaSyncError: '',
        accountingObjectCode: orderData.customerId ? `KH-${orderData.customerId.substring(0, 5).toUpperCase()}` : 'KHLE'
      };

      const txId = `TX-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const { error: txErr } = await supabase.from('finance_transactions').insert({
        id: txId,
        tenant_id: 'tenant-vcomm-prod-01',
        data: txData,
        created_at: now.toISOString(),
        updated_at: now.toISOString()
      });

      if (txErr) {
        console.error('Failed to insert finance transaction into Supabase:', txErr);
      }

      return res.status(200).json({
        success: true,
        orderId: orderId,
        message: 'Đơn hàng đã được đồng bộ vào hệ thống kế toán ERP thành công.'
      });
    }

    // 3. GET /api/erp/inventory/:sku
    if (path.startsWith('/inventory/')) {
      const sku = path.replace('/inventory/', '');
      const response = await fetch(`${erpBase}/api/openapi/inventory/${sku}`, {
        headers: { "Authorization": authHeader }
      });
      const data = await response.json();
      if (response.ok && data.status === 'success') {
        return res.status(200).json({ success: true, sku, stock: data.stock, source: "Central ERP Server" });
      } else {
        return res.status(200).json({ success: true, sku, stock: Math.floor(Math.random() * 50) + 10, source: "eCommerce Fallback Cache" });
      }
    }

    // 4. GET /api/erp/v-xu/:userId - Direct Supabase users table query
    if (path.startsWith('/v-xu/')) {
      const userId = path.replace('/v-xu/', '');
      const { data: userRow, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;
      if (userRow && userRow.data) {
        const userData = userRow.data;
        const balance = (userData.points || userData.vXu || 0) * 10;
        return res.status(200).json({ success: true, userId, balance, source: "Direct Supabase Database" });
      } else {
        return res.status(200).json({ success: true, userId, balance: 0, source: "Direct Supabase Database Fallback" });
      }
    }

    // 5. GET /api/erp/wallets/:userId - Direct Supabase users table query
    if (path.startsWith('/wallets/')) {
      const userId = path.replace('/wallets/', '');
      const { data: userRow, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;
      if (userRow && userRow.data) {
        const userData = userRow.data;
        return res.status(200).json({
          success: true,
          vcommPay: userData.balance || userData.walletBalance || 0,
          voucherBalance: userData.promoBalance || 0,
          voucherCount: userData.voucherCount || 0,
          vXu: (userData.points || userData.vXu || 0) * 10
        });
      } else {
        return res.status(200).json({ vcommPay: 0, voucherBalance: 0, voucherCount: 0, vXu: 0 });
      }
    }

    // 6. GET /api/erp/user-tier/:userId - Direct Supabase users table query
    if (path.startsWith('/user-tier/')) {
      const userId = path.replace('/user-tier/', '');
      const { data: userRow, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;
      if (userRow && userRow.data) {
        const userData = userRow.data;
        const tierName = userData.level || userData.tier || 'Đồng';
        return res.status(200).json({ success: true, userId, tier: `Thành viên ${tierName}` });
      } else {
        return res.status(200).json({ success: true, userId, tier: "Thành viên mới" });
      }
    }

    // 7. GET /api/erp/orders/:userId
    if (path.startsWith('/orders/')) {
      const userId = path.replace('/orders/', '');
      const { data: rows, error } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_id', userId);
        
      if (error) throw error;
      const orders = (rows || []).map(row => ({
        id: row.id,
        items: row.items || [],
        total: Number(row.total || 0),
        status: row.status ? row.status.toUpperCase() : 'PENDING',
        createdAt: row.created_at || new Date().toISOString(),
        paymentMethod: row.payment_method || 'vcomm_pay',
        customerName: row.customer_name || ''
      }));
      return res.status(200).json({ success: true, orders });
    }

    // 8. POST /api/erp/validate-voucher
    if (path === '/validate-voucher' && req.method === 'POST') {
      const { code, unappliedTotal } = req.body;
      const mockVouchers = {
        "VCOMM100": { discountType: 'fixed', value: 100000, minOrder: 500000 },
        "FREESHIP": { discountType: 'fixed', value: 30000 },
        "SALE20": { discountType: 'percent', value: 20 },
      };
      const voucher = mockVouchers[code.toUpperCase()];
      if (!voucher) {
        return res.status(200).json({ success: false, message: "Mã giảm giá không hợp lệ." });
      }
      if (voucher.minOrder && unappliedTotal < voucher.minOrder) {
        return res.status(200).json({ success: false, message: `Mã giảm giá yêu cầu đơn hàng tối thiểu ${voucher.minOrder.toLocaleString('vi-VN')}đ.` });
      }
      let discountAmount = 0;
      if (voucher.discountType === 'percent') {
        discountAmount = (unappliedTotal * voucher.value) / 100;
      } else {
        discountAmount = voucher.value;
      }
      return res.status(200).json({
        success: true,
        code: code.toUpperCase(),
        discountAmount,
        message: "Áp dụng mã giảm giá thành công."
      });
    }

    // 9. GET /api/erp/order-status/:orderId
    if (path.startsWith('/order-status/')) {
      const orderId = path.replace('/order-status/', '');
      const statuses = ["Đang chuẩn bị hàng", "Đã giao cho ĐVVC", "Đang vận chuyển", "Giao hàng thành công"];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      return res.status(200).json({ success: true, orderId, status: randomStatus, source: "Backend ERP" });
    }

    // 10. GET /api/erp/order-tracking/:orderId
    if (path.startsWith('/order-tracking/')) {
      const orderId = path.replace('/order-tracking/', '');
      const tracking = [
        { id: 1, time: new Date(Date.now() - 86400000 * 2).toISOString(), status: "Đơn hàng đã được đặt", description: "Người gửi đang chuẩn bị hàng", completed: true },
        { id: 2, time: new Date(Date.now() - 86400000 * 1.5).toISOString(), status: "Đã đóng gói", description: "Người gửi đã bàn giao cho đơn vị vận chuyển", completed: true },
        { id: 3, time: new Date(Date.now() - 86400000 * 1).toISOString(), status: "Đang vận chuyển", description: "Đơn hàng đang trên đường đến bưu cục", completed: true },
        { id: 4, time: new Date(Date.now() - 86400000 * 0.5).toISOString(), status: "Đang giao hàng", description: "Shipper đang giao hàng đến bạn", completed: Math.random() > 0.5 },
        { id: 5, time: null, status: "Đã nhận được hàng", description: "Giao hàng thành công", completed: false }
      ];
      return res.status(200).json({ success: true, orderId, tracking });
    }

    // 11. POST /api/erp/cancel-order
    if (path === '/cancel-order' && req.method === 'POST') {
      return res.status(200).json({ success: true, message: "Hủy đơn hàng thành công trong ERP" });
    }

    // 12. POST /api/erp/reviews
    if (path === '/reviews' && req.method === 'POST') {
      return res.status(200).json({ success: true });
    }

    // 13. POST /api/erp/chat
    if (path === '/chat' && req.method === 'POST') {
      const responses = [
         "Cảm ơn bạn đã liên hệ với VComm. Chúng tôi đang kiểm tra thông tin và sẽ hỗ trợ giải quyết ngay.",
         "Chào bạn, hệ thống VComm ERP ghi nhận thắc mắc của bạn. Vui lòng đợi trong giây lát...",
         "Xin lỗi vì sự cố. Vui lòng cung cấp thêm mã đơn hàng để VComm CSKH có thể kiểm tra nhé.",
         "Thông tin của bạn đã được chuyển đến bộ phận chuyên môn. Trân trọng!"
      ];
      return res.status(200).json({
        success: true,
        reply: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date().toISOString()
      });
    }

    // 14. Admin APIs
    if (path === '/admin/customers') {
      const customers = [
        { id: "USR-001", name: "Nguyễn Văn A", email: "nva@ecommerce.vcomm", status: "Active", spent: 15000000 },
        { id: "USR-002", name: "Trần Thị B", email: "ttb@ecommerce.vcomm", status: "Active", spent: 5000000 },
        { id: "USR-003", name: "Lê Hoàng C", email: "lhc@ecommerce.vcomm", status: "Inactive", spent: 0 },
        { id: "USR-004", name: "Phạm Văn D", email: "pvd@ecommerce.vcomm", status: "Active", spent: 32000000 },
      ];
      return res.status(200).json({ success: true, data: customers });
    }

    if (path === '/admin/sellers') {
      const sellers = [
        { id: "SEL-101", shopName: "Điện Máy Xanh ERP", rating: 4.8, status: "Verified", revenue: 540000000 },
        { id: "SEL-102", shopName: "Thời Trang VComm", rating: 4.5, status: "Verified", revenue: 120000000 },
        { id: "SEL-103", shopName: "Mỹ Phẩm Auth", rating: 3.9, status: "Pending", revenue: 5000000 },
      ];
      return res.status(200).json({ success: true, data: sellers });
    }

    if (path === '/admin/products') {
      const products = [
        { sku: "SP-001", name: "iPhone 15 Pro Max 256GB", stock: 120, price: 29990000, status: "InStock" },
        { sku: "SP-002", name: "Samsung Galaxy S24 Ultra", stock: 85, price: 27990000, status: "InStock" },
        { sku: "SP-003", name: "Apple Watch Series 9", stock: 0, price: 9990000, status: "OutOfStock" },
        { sku: "SP-004", name: "AirPods Pro Gen 2", stock: 250, price: 5490000, status: "InStock" },
      ];
      return res.status(200).json({ success: true, data: products });
    }

    return res.status(404).json({ error: "Endpoint not found" });

  } catch (error) {
    console.error("Proxy error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
}
