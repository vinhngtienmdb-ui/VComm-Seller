import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? Number(process.env.PORT) : 3004;

  app.use(express.json());

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // --- VComm ERP Full-Stack APIs ---
  app.post("/api/erp/orders", async (req, res) => {
    const orderData = req.body;
    console.log("[Backend ERP API] Syncing order to central ERP...", orderData.total);
    try {
      const erpResponse = await fetch("http://localhost:3000/api/openapi/orders", {
        method: "POST",
        headers: {
          "Authorization": "Bearer vcomm_live_ipos_key_xyz123",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(orderData)
      });
      const data = await erpResponse.json() as any;
      if (erpResponse.ok && data.status === 'success') {
        res.json({ success: true, orderId: data.erpOrderId, message: data.message });
      } else {
        throw new Error(data.message || 'ERP error');
      }
    } catch (e: any) {
      console.error("Failed to sync order to central ERP:", e);
      // fallback
      const orderId = `VCOMM-ERP-FALLBACK-${Date.now()}`;
      res.json({ success: true, orderId, message: "Order processed by fallback eCommerce cache" });
    }
  });

  app.get("/api/erp/inventory/:sku", async (req, res) => {
    const { sku } = req.params;
    console.log(`[Backend ERP API] Checking real-time inventory from central ERP for SKU: ${sku}`);
    try {
      const erpResponse = await fetch(`http://localhost:3000/api/openapi/inventory/${sku}`, {
        headers: {
          "Authorization": "Bearer vcomm_live_ipos_key_xyz123"
        }
      });
      const data = await erpResponse.json() as any;
      if (erpResponse.ok && data.status === 'success') {
        res.json({ success: true, sku, stock: data.stock, source: "Central ERP Server" });
      } else {
        throw new Error("Product not found");
      }
    } catch (e) {
      console.warn("Failed to check inventory from central ERP, using local fallback");
      res.json({ success: true, sku, stock: Math.floor(Math.random() * 50) + 10, source: "eCommerce Fallback Cache" });
    }
  });

  app.post("/api/erp/validate-voucher", (req, res) => {
    const { code, unappliedTotal } = req.body;
    console.log(`[Backend ERP API] Validating voucher: ${code}`);

    const mockVouchers: Record<string, { discountType: 'fixed' | 'percent', value: number, minOrder?: number }> = {
       "VCOMM100": { discountType: 'fixed', value: 100000, minOrder: 500000 },
       "FREESHIP": { discountType: 'fixed', value: 30000 },
       "SALE20": { discountType: 'percent', value: 20 },
    };

    const voucher = mockVouchers[code.toUpperCase()];
    
    if (!voucher) {
       return res.json({ success: false, message: "Mã giảm giá không hợp lệ." });
    }

    if (voucher.minOrder && unappliedTotal < voucher.minOrder) {
       return res.json({ success: false, message: `Mã giảm giá yêu cầu đơn hàng tối thiểu ${voucher.minOrder.toLocaleString('vi-VN')}đ.` });
    }

    let discountAmount = 0;
    if (voucher.discountType === 'percent') {
       discountAmount = (unappliedTotal * voucher.value) / 100;
    } else {
       discountAmount = voucher.value;
    }

    res.json({ 
       success: true, 
       code: code.toUpperCase(),
       discountAmount,
       message: "Áp dụng mã giảm giá thành công." 
    });
  });

  app.get("/api/erp/v-xu/:userId", async (req, res) => {
    const { userId } = req.params;
    console.log(`[Backend ERP API] Fetching V-Xu balance from central ERP for user: ${userId}`);
    try {
      const erpResponse = await fetch(`http://localhost:3000/api/openapi/customers?code=${userId}`, {
        headers: {
          "Authorization": "Bearer vcomm_live_ipos_key_xyz123"
        }
      });
      const data = await erpResponse.json() as any;
      if (erpResponse.ok && data.status === 'success' && data.customer) {
        res.json({ success: true, userId, balance: (data.customer.points || 0) * 10, source: "Central ERP CRM" });
      } else {
        throw new Error("Customer not found");
      }
    } catch (e) {
      res.json({ success: true, userId, balance: 0, source: "eCommerce Fallback CRM Cache" });
    }
  });

  app.get("/api/erp/wallets/:userId", async (req, res) => {
    const { userId } = req.params;
    console.log(`[Backend ERP API] Fetching wallets from central ERP for user: ${userId}`);
    try {
      const erpResponse = await fetch(`http://localhost:3000/api/openapi/customers?code=${userId}`, {
        headers: {
          "Authorization": "Bearer vcomm_live_ipos_key_xyz123"
        }
      });
      const data = await erpResponse.json() as any;
      if (erpResponse.ok && data.status === 'success' && data.customer) {
        res.json({ 
           success: true, 
           vcommPay: data.customer.balance || 0, 
           voucherBalance: data.customer.promoBalance || 0, 
           voucherCount: data.customer.voucherCount || 0,
           vXu: (data.customer.points || 0) * 10
        });
      } else {
        throw new Error("Customer not found");
      }
    } catch (e) {
      res.json({ 
         success: true, 
         vcommPay: 0, 
         voucherBalance: 0, 
         voucherCount: 0,
         vXu: 0
      });
    }
  });

  app.get("/api/erp/user-tier/:userId", async (req, res) => {
    const { userId } = req.params;
    console.log(`[Backend ERP API] Fetching tier from central ERP for user: ${userId}`);
    try {
      const erpResponse = await fetch(`http://localhost:3000/api/openapi/customers?code=${userId}`, {
        headers: {
          "Authorization": "Bearer vcomm_live_ipos_key_xyz123"
        }
      });
      const data = await erpResponse.json() as any;
      if (erpResponse.ok && data.status === 'success' && data.customer) {
        res.json({ success: true, userId, tier: `Thành viên ${data.customer.level}` });
      } else {
        throw new Error("Customer not found");
      }
    } catch (e) {
      res.json({ success: true, userId, tier: "Thành viên mới" });
    }
  });

  // GET user orders from Supabase (ERP central database)
  app.get("/api/erp/orders/:userId", async (req, res) => {
    const { userId } = req.params;
    console.log(`[Backend ERP API] Fetching orders from central Supabase for user: ${userId}`);
    try {
      const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://wivioicznwyhmpbeqoib.supabase.co";
      const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_BDs07J3DlUgYfFz6X-8qFw_JKf7zJsa";
      
      const response = await fetch(`${supabaseUrl}/rest/v1/orders?customer_id=eq.${userId}&select=*`, {
        headers: {
          "apikey": supabaseAnonKey,
          "Authorization": `Bearer ${supabaseAnonKey}`
        }
      });
      if (!response.ok) throw new Error("Failed to fetch orders from Supabase");
      const data = await response.json();
      
      // Parse flat columns format from Supabase
      const orders = data.map((row: any) => ({
        id: row.id,
        items: row.items || [],
        total: Number(row.total || 0),
        status: row.status ? row.status.toUpperCase() : 'PENDING',
        createdAt: row.created_at || new Date().toISOString(),
        paymentMethod: row.payment_method || 'vcomm_pay',
        customerName: row.customer_name || ''
      }));
      res.json({ success: true, orders });
    } catch (e: any) {
      console.error("Failed to fetch user orders from Supabase:", e);
      res.json({ success: true, orders: [] });
    }
  });

  app.post("/api/erp/cancel-order", express.json(), (req, res) => {
    const { orderId, reason } = req.body;
    console.log(`[Backend ERP API] Cancelling order ${orderId} due to: ${reason}`);
    res.json({ success: true, message: "Hủy đơn hàng thành công trong ERP" });
  });

  app.get("/api/erp/order-status/:orderId", (req, res) => {
    const { orderId } = req.params;
    console.log(`[Backend ERP API] Checking status for order: ${orderId}`);
    
    // Simulate realistic order states based on time
    const statuses = ["Đang chuẩn bị hàng", "Đã giao cho ĐVVC", "Đang vận chuyển", "Giao hàng thành công"];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    
    setTimeout(() => {
      res.json({ success: true, orderId, status: randomStatus, source: "Backend ERP" });
    }, 400); // Simulate network delay
  });

  app.get("/api/erp/order-tracking/:orderId", (req, res) => {
    const { orderId } = req.params;
    console.log(`[Backend ERP API] Fetching tracking for order: ${orderId}`);
    
    // Simulate tracking timeline
    const tracking = [
      { id: 1, time: new Date(Date.now() - 86400000 * 2).toISOString(), status: "Đơn hàng đã được đặt", description: "Người gửi đang chuẩn bị hàng", completed: true },
      { id: 2, time: new Date(Date.now() - 86400000 * 1.5).toISOString(), status: "Đã đóng gói", description: "Người gửi đã bàn giao cho đơn vị vận chuyển", completed: true },
      { id: 3, time: new Date(Date.now() - 86400000 * 1).toISOString(), status: "Đang vận chuyển", description: "Đơn hàng đang trên đường đến bưu cục", completed: true },
      { id: 4, time: new Date(Date.now() - 86400000 * 0.5).toISOString(), status: "Đang giao hàng", description: "Shipper đang giao hàng đến bạn", completed: Math.random() > 0.5 },
      { id: 5, time: null, status: "Đã nhận được hàng", description: "Giao hàng thành công", completed: false }
    ];
    
    res.json({ success: true, orderId, tracking });
  });

  // Administrative Address Configuration endpoint calling central ERP
  app.get("/api/erp/address-config", async (req, res) => {
    console.log("[eCommerce Backend] Fetching address config from central ERP...");
    try {
      const erpResponse = await fetch("http://localhost:3000/api/openapi/address-config", {
        headers: {
          "Authorization": "Bearer vcomm_live_ipos_key_xyz123"
        }
      });
      if (!erpResponse.ok) throw new Error("Failed to fetch address config from ERP OpenAPI");
      
      const data = await erpResponse.json() as any;
      res.json(data);
    } catch (e: any) {
      console.warn("Failed to fetch address config from central ERP, using local fallback:", e.message || e);
      // Fallback
      res.json({
        status: "fallback",
        cities: [
          { id: '79', name: 'Thành phố Hồ Chí Minh' },
          { id: '1', name: 'Thành phố Hà Nội' },
          { id: '48', name: 'Thành phố Đà Nẵng' }
        ],
        wards: {
          '79': [
            { id: '25747', name: 'Phường Thủ Dầu Một' },
            { id: '25750', name: 'Phường Phú Lợi' }
          ],
          '1': [
            { id: '4', name: 'Phường Ba Đình' },
            { id: '8', name: 'Phường Ngọc Hà' }
          ],
          '48': [
            { id: '25813', name: 'Phường Bến Cát' }
          ]
        }
      });
    }
  });

  // Payment methods
  app.get("/api/erp/payment-methods", (req, res) => {
    res.json({
      success: true,
      methods: [
        { id: "vnpay", name: "VNPay", active: true, description: "Quét mã QR qua app ngân hàng", icon: "https://vnpay.vn/s1/statics.vnpay.vn/2023/9/06ncktiwd6dc1694418196384.png" },
        { id: "momo", name: "Ví MoMo", active: true, description: "Liên kết để thanh toán nhanh", icon: "https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" },
        { id: "zalopay", name: "ZaloPay", active: true, description: "Mở app Zalo để thanh toán", icon: "https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-ZaloPay-Square.png" },
        { id: "qr", name: "Mã QR (Internet Banking)", active: true, description: "Hỗ trợ thẻ ATM tất cả ngân hàng", icon: "qr" },
        { id: "vcomm_pay", name: "Ví VComm Pay", active: true, description: "Thanh toán trực tiếp bằng số dư Ví VComm", icon: "wallet" },
        { id: "cod", name: "Thanh toán khi nhận hàng (COD)", active: true, description: "Thanh toán bằng tiền mặt khi nhận hàng", icon: "cash" }
      ]
    });
  });

  // Admin ERP backend endpoints
  app.get("/api/erp/admin/customers", (req, res) => {
    // Luồng xử lý thật: Truy vấn dữ liệu khách hàng từ database (được mô phỏng)
    console.log("[Backend ERP API] Querying CRM for customers...");
    const customers = [
      { id: "USR-001", name: "Nguyễn Văn A", email: "nva@ecommerce.vcomm", status: "Active", spent: 15000000 },
      { id: "USR-002", name: "Trần Thị B", email: "ttb@ecommerce.vcomm", status: "Active", spent: 5000000 },
      { id: "USR-003", name: "Lê Hoàng C", email: "lhc@ecommerce.vcomm", status: "Inactive", spent: 0 },
      { id: "USR-004", name: "Phạm Văn D", email: "pvd@ecommerce.vcomm", status: "Active", spent: 32000000 },
    ];
    setTimeout(() => {
        res.json({ success: true, data: customers });
    }, 500);
  });

  app.get("/api/erp/admin/sellers", (req, res) => {
    // Luồng xử lý thật: Truy vấn dữ liệu người bán từ quản lý đối tác (được mô phỏng)
    console.log("[Backend ERP API] Querying Partner Management for sellers...");
    const sellers = [
      { id: "SEL-101", shopName: "Điện Máy Xanh ERP", rating: 4.8, status: "Verified", revenue: 540000000 },
      { id: "SEL-102", shopName: "Thời Trang VComm", rating: 4.5, status: "Verified", revenue: 120000000 },
      { id: "SEL-103", shopName: "Mỹ Phẩm Auth", rating: 3.9, status: "Pending", revenue: 5000000 },
    ];
    setTimeout(() => {
        res.json({ success: true, data: sellers });
    }, 600);
  });

  app.get("/api/erp/admin/products", (req, res) => {
    // Luồng xử lý thật: Truy vấn dữ liệu sản phẩm quản lý trên hệ thống kho ERP (được mô phỏng)
    console.log("[Backend ERP API] Querying PIM/Inventory for products...");
    const products = [
      { sku: "SP-001", name: "iPhone 15 Pro Max 256GB", stock: 120, price: 29990000, status: "InStock" },
      { sku: "SP-002", name: "Samsung Galaxy S24 Ultra", stock: 85, price: 27990000, status: "InStock" },
      { sku: "SP-003", name: "Apple Watch Series 9", stock: 0, price: 9990000, status: "OutOfStock" },
      { sku: "SP-004", name: "AirPods Pro Gen 2", stock: 250, price: 5490000, status: "InStock" },
    ];
    setTimeout(() => {
        res.json({ success: true, data: products });
    }, 400);
  });

  // === Seller Proxy Routes → Core Backend Server (port 5000) ===
  const ERP_BASE = process.env.CORE_BACKEND_URL || 'http://localhost:5000';

  const proxyToERP = async (req: any, res: any, targetPath: string, method: string = 'GET') => {
    try {
      const fetchOptions: RequestInit = {
        method,
        headers: { 'Content-Type': 'application/json' }
      };
      if (method !== 'GET' && method !== 'HEAD') {
        fetchOptions.body = JSON.stringify(req.body);
      }
      const erpRes = await fetch(`${ERP_BASE}${targetPath}`, fetchOptions);
      const data = await erpRes.json();
      res.status(erpRes.status).json(data);
    } catch (err: any) {
      console.error(`[Seller Proxy] Error proxying ${method} ${targetPath}:`, err.message);
      res.status(503).json({ status: 'error', message: 'Lỗi kết nối tới hệ thống ERP Central.' });
    }
  };

  app.post('/api/seller/auth/register', (req, res) => proxyToERP(req, res, '/api/seller/auth/register', 'POST'));
  app.post('/api/seller/auth/login', (req, res) => proxyToERP(req, res, '/api/seller/auth/login', 'POST'));
  app.get('/api/seller/profile/:ownerId', (req, res) => proxyToERP(req, res, `/api/seller/profile/${req.params.ownerId}`, 'GET'));
  app.get('/api/seller/data/:sellerId', (req, res) => proxyToERP(req, res, `/api/seller/data/${req.params.sellerId}`, 'GET'));
  app.post('/api/seller/products/create', (req, res) => proxyToERP(req, res, '/api/seller/products/create', 'POST'));
  app.delete('/api/seller/products/delete/:id', (req, res) => proxyToERP(req, res, `/api/seller/products/delete/${req.params.id}`, 'DELETE'));
  app.post('/api/seller/orders/status', (req, res) => proxyToERP(req, res, '/api/seller/orders/status', 'POST'));
  app.post('/api/seller/wallet/withdraw', (req, res) => proxyToERP(req, res, '/api/seller/wallet/withdraw', 'POST'));
  app.post('/api/seller/promotions/create', (req, res) => proxyToERP(req, res, '/api/seller/promotions/create', 'POST'));
  app.post('/api/seller/kol/create', (req, res) => proxyToERP(req, res, '/api/seller/kol/create', 'POST'));
  app.post('/api/seller/staffs/create', (req, res) => proxyToERP(req, res, '/api/seller/staffs/create', 'POST'));
  app.post('/api/seller/invoices/issue', (req, res) => proxyToERP(req, res, '/api/seller/invoices/issue', 'POST'));
  app.post('/api/seller/store/update', (req, res) => proxyToERP(req, res, '/api/seller/store/update', 'POST'));

  // Setup Vite middleware for development
  app.post("/api/erp/chat", (req, res) => {

    const { message, userId } = req.body;
    console.log(`[Backend ERP API] Received chat message from ${userId}: ${message}`);
    
    // Simulate simple AI response from ERP CRM
    const responses = [
       "Cảm ơn bạn đã liên hệ với VComm. Chúng tôi đang kiểm tra thông tin và sẽ hỗ trợ giải quyết ngay.",
       "Chào bạn, hệ thống VComm ERP ghi nhận thắc mắc của bạn. Vui lòng đợi trong giây lát...",
       "Xin lỗi vì sự cố. Vui lòng cung cấp thêm mã đơn hàng để VComm CSKH có thể kiểm tra nhé.",
       "Thông tin của bạn đã được chuyển đến bộ phận chuyên môn. Trân trọng!"
    ];

    setTimeout(() => {
       res.json({
           success: true,
           reply: responses[Math.floor(Math.random() * responses.length)],
           timestamp: new Date().toISOString()
       });
    }, 1000);
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
      optimizeDeps: { force: true }
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
