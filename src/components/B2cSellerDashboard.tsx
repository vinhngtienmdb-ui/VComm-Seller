import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { db, collection, addDoc, getDocs, query, where, doc, updateDoc, serverTimestamp } from '../lib/firebase';
import { toast } from 'sonner';
import {
  Store,
  Package,
  FileText,
  DollarSign,
  Receipt,
  Tag,
  Users,
  LayoutTemplate,
  UserCheck,
  Warehouse,
  FileCheck,
  TrendingUp,
  AlertTriangle,
  Send,
  Upload,
  CheckCircle,
  Clock,
  Ban,
  ArrowRight,
  UserPlus,
  Printer,
  Truck,
  Zap,
  ShieldCheck,
  Building,
  User
} from 'lucide-react';
import { WaybillPrintModal } from './WaybillPrintModal';
import { dispatchShipment, SHIPPING_CARRIERS } from '../services/shippingService';

interface SellerProfile {
  id: string;
  shop_name: string;
  logo_url: string;
  banner_url: string;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'SUSPENDED';
  rating: number;
  revenue: number;
}

interface Wallet {
  balance: number;
  escrow_balance: number;
}

interface Staff {
  id: string;
  user_id: string;
  role: string;
  status: string;
  email?: string;
}

export default function B2cSellerDashboard() {
  const { user, logoutUser } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  
  // Registration form states
  const [registerForm, setRegisterForm] = useState({
    shopName: '',
    legalType: 'INDIVIDUAL' as 'INDIVIDUAL' | 'HOUSEHOLD' | 'ENTERPRISE',
    repName: '',
    citizenId: '',
    vneidVerified: false,
    taxId: '',
    phone: '',
    businessAddress: '',
    description: '',
    logoUrl: 'https://cdn.hstatic.net/products/200001108779/no_image.jpg',
    bannerUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0',
    agreeContract: false
  });
  const [isVerifyingVneid, setIsVerifyingVneid] = useState(false);
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);

  // Tabs state
  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'orders' | 'finance' | 'invoices' | 'promotions' | 'kol' | 'store' | 'staffs' | 'warehouse' | 'contracts' | 'taxes'
  >('overview');

  // Business metrics
  const [wallet, setWallet] = useState<Wallet>({ balance: 0, escrow_balance: 0 });
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [invoiceRequests, setInvoiceRequests] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [kolCampaigns, setKolCampaigns] = useState<any[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [staffs, setStaffs] = useState<Staff[]>([]);
  const [taxProfile, setTaxProfile] = useState<any>(null);

  // Product Add/Edit Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    category: 'Dầu gội / Sữa tắm',
    image: 'https://cdn.hstatic.net/products/200001108779/no_image.jpg',
    description: '',
    inventory: '100',
    sku: ''
  });

  // Payout request modal
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');

  // Promotion modal
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoForm, setPromoForm] = useState({
    code: '',
    name: '',
    type: 'VOUCHER',
    discountValue: '',
    minSpend: '0'
  });

  // KOL Modal
  const [showKOLModal, setShowKOLModal] = useState(false);
  const [kolForm, setKolForm] = useState({
    name: '',
    commission: '5'
  });

  // Staff Modal
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState('SALES_STAFF');

  // Waybill Print & 3PL Dispatch State
  const [selectedPrintOrder, setSelectedPrintOrder] = useState<any>(null);
  const [isDispatching, setIsDispatching] = useState<string | null>(null);

  // Load seller data and related information
  const loadSellerData = async (ownerId: string) => {
    try {
      // 1. Fetch Seller profile
      const { data: sellerData, error: sErr } = await supabase
        .from('sellers')
        .select('*')
        .eq('owner_id', ownerId)
        .maybeSingle();

      if (sErr) throw sErr;

      if (sellerData) {
        setSeller(sellerData);

        // 2. Fetch Wallet
        const { data: wData } = await supabase
          .from('seller_wallets')
          .select('*')
          .eq('seller_id', sellerData.id)
          .maybeSingle();
        if (wData) setWallet(wData);

        // 3. Fetch Transactions
        const { data: tData } = await supabase
          .from('seller_transactions')
          .select('*')
          .eq('seller_id', sellerData.id)
          .order('created_at', { ascending: false });
        if (tData) setTransactions(tData);

        // 4. Fetch Invoice Requests
        const { data: invData } = await supabase
          .from('invoice_requests')
          .select('*')
          .eq('seller_id', sellerData.id)
          .order('created_at', { ascending: false });
        if (invData) setInvoiceRequests(invData);

        // 5. Fetch Promotions
        const { data: promData } = await supabase
          .from('seller_promotions')
          .select('*')
          .eq('seller_id', sellerData.id);
        if (promData) setPromotions(promData);

        // 6. Fetch KOL Campaigns
        const { data: kolData } = await supabase
          .from('kol_campaigns')
          .select('*')
          .eq('seller_id', sellerData.id);
        if (kolData) setKolCampaigns(kolData);

        // 7. Fetch Inventory Logs
        const { data: invLogs } = await supabase
          .from('inventory_logs')
          .select('*')
          .eq('seller_id', sellerData.id)
          .order('created_at', { ascending: false });
        if (invLogs) setInventoryLogs(invLogs);

        // 8. Fetch Contracts
        const { data: cData } = await supabase
          .from('seller_contracts')
          .select('*')
          .eq('seller_id', sellerData.id);
        if (cData) setContracts(cData);

        // 9. Fetch Staffs
        const { data: staffData } = await supabase
          .from('seller_staffs')
          .select('*')
          .eq('seller_id', sellerData.id);
        if (staffData) setStaffs(staffData);

        // 10. Fetch Tax Profile
        const { data: taxData } = await supabase
          .from('seller_taxes')
          .select('*')
          .eq('seller_id', sellerData.id)
          .maybeSingle();
        if (taxData) setTaxProfile(taxData);

        // 11. Fetch Products from Firestore belonging to this seller
        const qProds = query(collection(db, 'products'), where('sellerId', '==', sellerData.id));
        const pSnap = await getDocs(qProds);
        const prodList = pSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(prodList);
        
        // 12. Fetch Orders from Firestore belonging to this seller's products
        const qOrders = query(collection(db, 'orders'));
        const oSnap = await getDocs(qOrders);
        const sellerOrders: any[] = [];
        oSnap.docs.forEach(doc => {
          const ord = doc.data();
          const hasSellerItems = ord.items && ord.items.some((item: any) => item.product.sellerId === sellerData.id);
          if (hasSellerItems) {
            sellerOrders.push({ id: doc.id, ...ord });
          }
        });
        setOrders(sellerOrders);
      }
    } catch (e: any) {
      console.error("Error loading seller info:", e);
      toast.error("Lỗi khi tải thông tin cửa hàng.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.uid) {
      loadSellerData(user.uid);
    } else {
      setLoading(false);
    }
  }, [user]);

  // Handle seller registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!registerForm.agreeContract) {
      toast.error("Bạn phải đồng ý với Hợp đồng Người bán để tiếp tục.");
      return;
    }

    setIsSubmittingReg(true);
    try {
      const sellerId = `SEL-${Date.now().toString().slice(-4)}`;

      // 1. Create Seller Record in Supabase
      const { error: sErr } = await supabase.from('sellers').insert({
        id: sellerId,
        owner_id: user.uid,
        shop_name: registerForm.shopName,
        business_type: registerForm.legalType,
        vneid_identifier: registerForm.citizenId,
        vneid_level: registerForm.vneidVerified ? 2 : 1,
        vneid_verified_at: registerForm.vneidVerified ? new Date().toISOString() : null,
        logo_url: registerForm.logoUrl,
        banner_url: registerForm.bannerUrl,
        description: registerForm.description,
        business_address: registerForm.businessAddress,
        status: 'PENDING'
      });
      if (sErr) throw sErr;

      // 2. Create Staff role
      await supabase.from('seller_staffs').insert({
        seller_id: sellerId,
        user_id: user.uid,
        role: 'OWNER',
        status: 'ACTIVE'
      });

      // 3. Create Wallet
      await supabase.from('seller_wallets').insert({
        seller_id: sellerId,
        balance: 0.0,
        escrow_balance: 0.0
      });

      // 4. Create Contract Record
      await supabase.from('seller_contracts').insert({
        seller_id: sellerId,
        contract_code: `VCOMM-CTR-${Date.now()}`,
        document_url: 'https://vcomm.vn/legal/seller-agreement.pdf',
        status: 'SIGNED',
        signed_at: new Date().toISOString()
      });

      // 5. Create Tax Profile
      await supabase.from('seller_taxes').insert({
        seller_id: sellerId,
        tax_id_number: registerForm.taxId,
        representative_name: registerForm.repName,
        tax_status: 'PENDING',
        tax_rate_vat: registerForm.legalType === 'ENTERPRISE' ? 10.0 : 1.0,
        tax_rate_pit: registerForm.legalType === 'ENTERPRISE' ? 0.0 : 0.5,
        invoice_type: registerForm.legalType === 'ENTERPRISE' ? 'SELLER_ISSUES_INVOICE' : 'PLATFORM_WITHHOLDING'
      });

      toast.success("Đăng ký thành công! Cửa hàng đang chờ Admin phê duyệt.");
      await loadSellerData(user.uid);
    } catch (err: any) {
      console.error(err);
      toast.error("Đăng ký thất bại. Vui lòng thử lại.");
    } finally {
      setIsSubmittingReg(false);
    }
  };

  // Submit product for approval
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;

    try {
      const skuCode = productForm.sku || `SKU-${Date.now().toString().slice(-6)}`;
      const prodPayload = {
        name: productForm.name,
        price: Number(productForm.price),
        category: productForm.category,
        image: productForm.image,
        description: productForm.description,
        inventory: Number(productForm.inventory),
        sku: skuCode,
        sellerId: seller.id,
        shopLocation: 'Hồ Chí Minh',
        rating: 5.0,
        sold: 0,
        approval_status: 'PENDING_APPROVAL', // Chờ Admin ERP duyệt
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'products'), prodPayload);
      toast.success("Đăng bán sản phẩm thành công! Đã gửi thông tin lên ERP chờ duyệt.");
      
      // Reset form
      setProductForm({
        name: '',
        price: '',
        category: 'Dầu gội / Sữa tắm',
        image: 'https://cdn.hstatic.net/products/200001108779/no_image.jpg',
        description: '',
        inventory: '100',
        sku: ''
      });
      setShowProductModal(false);
      loadSellerData(user!.uid);
    } catch (err) {
      console.error(err);
      toast.error("Thêm sản phẩm thất bại.");
    }
  };

  // Confirm and ship order (Update shipping status via GHN/GHTK Mock)
  const handleConfirmOrder = async (orderId: string) => {
    if (!seller) return;
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: 'SHIPPED',
        updatedAt: serverTimestamp()
      });

      // Insert Escrow Transaction
      const orderTotal = orders.find(o => o.id === orderId)?.total || 0;
      await supabase.from('seller_transactions').insert({
        seller_id: seller.id,
        type: 'SALE',
        amount: orderTotal,
        reference_id: orderId,
        status: 'PENDING'
      });

      // Update escrow wallet
      await supabase.from('seller_wallets').update({
        escrow_balance: Number(wallet.escrow_balance) + Number(orderTotal)
      }).eq('seller_id', seller.id);

      toast.success(`Xác nhận đơn ${orderId} thành công! Đã chuyển thông tin giao hàng cho đối tác vận chuyển.`);
      loadSellerData(user!.uid);
    } catch (e) {
      toast.error("Xử lý đơn hàng thất bại.");
    }
  };

  // Dispatch 3PL and auto get Tracking Number & Waybill
  const handleDispatch3PL = async (order: any, carrierId: 'ghn' | 'ghtk' | 'viettel_post' | 'jt_express' = 'ghn') => {
    if (!seller) return;
    setIsDispatching(order.id);
    try {
      const waybillResult = await dispatchShipment({
        orderId: order.id,
        carrierId,
        orderSource: '3P_SELLER',
        sender: {
          name: seller.shop_name,
          phone: '0988795908',
          address: 'Kho hàng ' + seller.shop_name,
          province: 'TP. Hồ Chí Minh'
        },
        recipient: {
          name: order.customerName || order.shippingAddress?.fullName || 'Khách hàng VComm',
          phone: order.customerPhone || order.shippingAddress?.phone || '0912345678',
          address: order.shippingAddress?.addressLine || order.address || 'TP. Hồ Chí Minh',
          province: order.shippingAddress?.city || 'TP. Hồ Chí Minh'
        },
        items: (order.items || []).map((it: any) => ({
          name: it.product?.name || it.name || 'Sản phẩm TMĐT',
          quantity: it.quantity || 1,
          weightGram: 300,
          price: it.price || 0
        })),
        codAmount: order.paymentMethod === 'cod' ? (order.total || 0) : 0
      });

      // Update Order with 3PL tracking number in Firestore
      const orderRef = doc(db, 'orders', order.id);
      await updateDoc(orderRef, {
        trackingNumber: waybillResult.trackingNumber,
        carrierId: waybillResult.carrierId,
        carrierName: waybillResult.carrierName,
        sortCode: waybillResult.sortCode,
        shippingCarrier: waybillResult.carrierId,
        status: 'SHIPPED',
        updatedAt: serverTimestamp()
      });

      const updatedOrder = {
        ...order,
        trackingNumber: waybillResult.trackingNumber,
        carrierId: waybillResult.carrierId,
        carrierName: waybillResult.carrierName,
        sortCode: waybillResult.sortCode,
        shippingCarrier: waybillResult.carrierId,
        status: 'SHIPPED'
      };

      setOrders(prev => prev.map(o => o.id === order.id ? updatedOrder : o));
      toast.success(`Đã cấp mã vận đơn ${waybillResult.trackingNumber} qua ${waybillResult.carrierName}!`);
      // Auto open print modal for 1-click convenience
      setSelectedPrintOrder(updatedOrder);
    } catch (err) {
      console.error(err);
      toast.error('Có lỗi khi tạo vận đơn 3PL.');
    } finally {
      setIsDispatching(null);
    }
  };

  // Mock deliver order (completing transaction, releasing money & deducting fee)
  const handleMockDeliverOrder = async (orderId: string) => {
    if (!seller) return;
    try {
      // 1. Get order total
      const order = orders.find(o => o.id === orderId);
      const orderTotal = order?.total || 0;

      // 2. Fetch fee config from tenant_settings
      const { data: tenantSetting } = await supabase
        .from('tenant_settings')
        .select('data')
        .eq('id', 'config')
        .single();
      const feeConfig = tenantSetting?.data?.feeConfig || { commissionRate: 3.5 };
      
      // Calculate fee
      const rate = feeConfig.commissionRate;
      const commissionFee = (orderTotal * rate) / 100;
      const payoutAmount = orderTotal - commissionFee;

      // 3. Update Order status to DELIVERED
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: 'DELIVERED',
        updatedAt: serverTimestamp()
      });

      // 4. Update transaction status
      await supabase
        .from('seller_transactions')
        .update({ status: 'SUCCESS' })
        .eq('seller_id', seller.id)
        .eq('reference_id', orderId);

      // 5. Insert Fee transaction
      await supabase.from('seller_transactions').insert({
        seller_id: seller.id,
        type: 'FEE',
        amount: -commissionFee,
        reference_id: orderId,
        status: 'SUCCESS'
      });

      // 6. Update Wallets: release escrow to balance
      const newEscrow = Math.max(0, Number(wallet.escrow_balance) - Number(orderTotal));
      const newBalance = Number(wallet.balance) + Number(payoutAmount);
      await supabase.from('seller_wallets').update({
        balance: newBalance,
        escrow_balance: newEscrow
      }).eq('seller_id', seller.id);

      toast.success(`Đơn hàng ${orderId} giao thành công! Số dư khả dụng khả dụng đã giải ngân (+${payoutAmount.toLocaleString()}đ, đã khấu trừ phí sàn ${rate}%).`);
      loadSellerData(user!.uid);
    } catch (e) {
      toast.error("Hoàn tất giao hàng thất bại.");
    }
  };

  // Request payout
  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;
    const amount = Number(payoutAmount);
    if (!amount || amount <= 0 || amount > wallet.balance) {
      toast.error("Số tiền rút không hợp lệ hoặc vượt quá số dư khả dụng.");
      return;
    }

    try {
      // 1. Insert withdrawal transaction
      const transId = `WD-${Date.now().toString().slice(-6)}`;
      await supabase.from('seller_transactions').insert({
        seller_id: seller.id,
        type: 'WITHDRAW',
        amount: -amount,
        reference_id: transId,
        status: 'PENDING'
      });

      // 2. Subtract wallet balance
      await supabase.from('seller_wallets').update({
        balance: Number(wallet.balance) - amount
      }).eq('seller_id', seller.id);

      toast.success("Yêu cầu rút tiền đã được gửi lên ERP. Vui lòng chờ đối soát.");
      setShowPayoutModal(false);
      setPayoutAmount('');
      loadSellerData(user!.uid);
    } catch (err) {
      toast.error("Rút tiền thất bại.");
    }
  };

  // Add Promotion
  const handleAddPromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;
    try {
      await supabase.from('seller_promotions').insert({
        seller_id: seller.id,
        code: promoForm.code.toUpperCase(),
        name: promoForm.name,
        type: promoForm.type,
        discount_value: Number(promoForm.discountValue),
        min_spend: Number(promoForm.minSpend),
        start_time: new Date().toISOString(),
        end_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days expiration
      });

      toast.success("Tạo khuyến mại mới thành công!");
      setShowPromoModal(false);
      loadSellerData(user!.uid);
    } catch (err) {
      toast.error("Lỗi khi tạo khuyến mại.");
    }
  };

  // Add KOL
  const handleAddKOL = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;
    try {
      await supabase.from('kol_campaigns').insert({
        seller_id: seller.id,
        campaign_name: kolForm.name,
        commission_rate: Number(kolForm.commission)
      });
      toast.success("Tạo chiến dịch tiếp thị KOL thành công!");
      setShowKOLModal(false);
      loadSellerData(user!.uid);
    } catch (err) {
      toast.error("Tạo chiến dịch thất bại.");
    }
  };

  // Add Staff
  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;
    try {
      // Find user by email in Supabase users table
      const { data: uData } = await supabase
        .from('users')
        .select('id')
        .eq('data->>email', staffEmail.trim())
        .maybeSingle();

      if (!uData) {
        toast.error("Không tìm thấy tài khoản người dùng với email này trên hệ thống.");
        return;
      }

      await supabase.from('seller_staffs').insert({
        seller_id: seller.id,
        user_id: uData.id,
        role: staffRole,
        status: 'ACTIVE'
      });

      toast.success("Thêm nhân viên thành công!");
      setShowStaffModal(false);
      setStaffEmail('');
      loadSellerData(user!.uid);
    } catch (e) {
      toast.error("Không thể thêm nhân viên.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#ee4d2d] border-t-transparent" />
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans">
        {/* Glow Effects */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-orange-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-600/10 blur-[100px] pointer-events-none" />

        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8 text-center space-y-6 relative z-10">
          <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto text-orange-500">
            <Store className="w-8 h-8" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-800 font-display">Yêu Cầu Đăng Nhập</h3>
            <p className="text-xs text-slate-500 leading-relaxed">Bạn cần đăng nhập tài khoản đối tác hoặc người dùng VComm trước khi có thể quản trị hoặc đăng ký Cửa hàng người bán.</p>
          </div>

          <div className="pt-2">
            <Link
              to="/login"
              className="w-full bg-[#ee4d2d] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-orange-600 shadow-md shadow-orange-500/10 hover:shadow-lg hover:shadow-orange-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // User is not a seller -> SHOW REGISTRATION
  if (!seller) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden font-sans">
        {/* Glow Effects */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-orange-500/5 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-600/5 blur-[100px] pointer-events-none" />

        <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100/60 overflow-hidden relative z-10">
          <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-orange-900 p-8 text-white text-center relative">
            <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-orange-500/20">
              <Store className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold tracking-tight font-display uppercase">Đăng Ký Nhà Bán Hàng VComm</h2>
            <p className="text-xs text-orange-200/80 mt-1 max-w-md mx-auto">Thiết lập hồ sơ doanh nghiệp của bạn, ký hợp đồng số điện tử và bắt đầu bán hàng trực tuyến cùng VComm.</p>
          </div>

          <form onSubmit={handleRegister} className="p-8 space-y-6">
            {/* Legal Business Type Selection */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                Mô hình pháp lý đăng ký kinh doanh
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'INDIVIDUAL', label: 'Cá nhân kinh doanh', desc: 'Bán lẻ, Dropship', icon: User },
                  { id: 'HOUSEHOLD', label: 'Hộ kinh doanh', desc: 'Có giấy phép HKD', icon: Store },
                  { id: 'ENTERPRISE', label: 'Doanh nghiệp', desc: 'Công ty TNHH/CP', icon: Building }
                ].map(type => {
                  const Icon = type.icon;
                  const isSelected = registerForm.legalType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setRegisterForm({ ...registerForm, legalType: type.id as any })}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-orange-500 bg-orange-50/50 shadow-xs' 
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 mb-1.5 ${isSelected ? 'text-orange-600' : 'text-slate-500'}`} />
                      <div className="text-xs font-bold text-slate-800">{type.label}</div>
                      <div className="text-[10px] text-slate-500">{type.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* VNeID Level 2 Authentication Box */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white border border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">Xác Thực Danh Tính Qua VNeID (Mức 2)</h4>
                    <p className="text-[10px] text-slate-400">Kết nối cơ sở dữ liệu định danh Bộ Công An</p>
                  </div>
                </div>

                {registerForm.vneidVerified ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> ĐÃ XÁC THỰC
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isVerifyingVneid}
                    onClick={() => {
                      setIsVerifyingVneid(true);
                      setTimeout(() => {
                        setIsVerifyingVneid(false);
                        setRegisterForm(prev => ({
                          ...prev,
                          repName: 'NGUYỄN VĂN AN',
                          citizenId: '001092018899',
                          taxId: prev.taxId || '8492019283',
                          businessAddress: '123 Phố Huế, Quận Hai Bà Trưng, Hà Nội',
                          vneidVerified: true
                        }));
                        toast.success('Xác thực danh tính VNeID Mức 2 thành công!');
                      }, 900);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    {isVerifyingVneid ? 'Đang kết nối...' : 'Xác thực VNeID'}
                  </button>
                )}
              </div>

              {registerForm.vneidVerified && (
                <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-[11px] grid grid-cols-2 gap-2 text-slate-300">
                  <div>Số định danh: <b className="text-white font-mono">{registerForm.citizenId}</b></div>
                  <div>Họ tên: <b className="text-emerald-300">{registerForm.repName}</b></div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tên Cửa hàng (Shop)</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: An Nhiên Organic Store"
                  value={registerForm.shopName}
                  onChange={e => setRegisterForm({ ...registerForm, shopName: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Họ & Tên Người đại diện</label>
                <input
                  type="text"
                  required
                  placeholder="Họ tên đại diện pháp luật"
                  value={registerForm.repName}
                  onChange={e => setRegisterForm({ ...registerForm, repName: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Số CCCD / Định danh VNeID</label>
                <input
                  type="text"
                  required
                  placeholder="12 chữ số CCCD gắn chip"
                  value={registerForm.citizenId}
                  onChange={e => setRegisterForm({ ...registerForm, citizenId: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mã số thuế (MST)</label>
                <input
                  type="text"
                  required
                  placeholder="MST cá nhân / HKD / Doanh nghiệp"
                  value={registerForm.taxId}
                  onChange={e => setRegisterForm({ ...registerForm, taxId: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition font-mono"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Địa chỉ đăng ký kinh doanh / Trụ sở</label>
                <input
                  type="text"
                  required
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  value={registerForm.businessAddress}
                  onChange={e => setRegisterForm({ ...registerForm, businessAddress: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Đường dẫn Logo Shop</label>
                <input
                  type="text"
                  value={registerForm.logoUrl}
                  onChange={e => setRegisterForm({ ...registerForm, logoUrl: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Giới thiệu cửa hàng</label>
              <textarea
                rows={3}
                placeholder="Mô tả tóm tắt về các sản phẩm và dịch vụ shop cung cấp..."
                value={registerForm.description}
                onChange={e => setRegisterForm({ ...registerForm, description: e.target.value })}
                className="w-full border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition resize-none"
              />
            </div>

            {/* Electronic Contract / Agreement */}
            <div className="border border-slate-100 bg-slate-50/50 rounded-2xl p-5 space-y-4">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck size={16} className="text-orange-500" /> Hợp Đồng Hợp Tác Số VComm
              </h4>
              <div className="h-28 overflow-y-auto text-[11px] text-slate-500 bg-white p-4 border border-slate-200/50 rounded-xl leading-relaxed space-y-2 scrollbar-hide">
                <p className="font-bold text-slate-700">ĐIỀU KHOẢN DỊCH VỤ NHÀ BÁN HÀNG VCOMM</p>
                <p>1. Nhà bán hàng cam kết cung cấp hàng hóa chính hãng, đầy đủ giấy phép kinh doanh, hóa đơn chứng từ liên quan.</p>
                <p>2. Phí dịch vụ sàn (phí commission) sẽ được tự động tính toán và khấu trừ trực tiếp vào số dư đơn hàng khi giao hàng thành công dựa trên cấu hình phí ngành hàng do Admin ERP thiết lập.</p>
                <p>3. Dòng tiền thanh toán từ người mua sẽ được giữ tạm khóa (Escrow) trong ví trung gian và tự động giải phóng vào số dư khả dụng khi người mua nhấn nhận hàng hoặc sau thời gian đối soát mặc định.</p>
              </div>
              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={registerForm.agreeContract}
                  onChange={e => setRegisterForm({ ...registerForm, agreeContract: e.target.checked })}
                  className="mt-0.5 accent-orange-600"
                />
                <span>Tôi đã đọc, hiểu rõ và hoàn toàn đồng ý ký số Hợp đồng Hợp tác Nhà bán hàng VComm.</span>
              </label>
            </div>

            <div className="space-y-4 pt-2">
              <button
                type="submit"
                disabled={isSubmittingReg}
                className="w-full bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmittingReg ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Đang xử lý hồ sơ...
                  </>
                ) : (
                  <>
                    Ký Hợp Đồng & Gửi Đăng Ký <Send size={12} />
                  </>
                )}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={logoutUser}
                  className="text-[11px] font-semibold text-slate-400 hover:text-orange-600 transition cursor-pointer"
                >
                  Đăng xuất tài khoản hiện tại ({user.email})
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Status PENDING approval
  if (seller.status === 'PENDING') {
    return (
      <div className="max-w-md mx-auto my-16 text-center p-8 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <Clock size={64} className="mx-auto text-amber-500 mb-4 animate-pulse" />
        <h3 className="text-lg font-bold text-gray-800 mb-2">Hồ sơ Cửa hàng Chờ duyệt</h3>
        <p className="text-sm text-gray-500 mb-4">
          Tài khoản Shop **{seller.shop_name}** đã được đăng ký và ký số hợp đồng thành công.
        </p>
        <div className="bg-amber-50 text-amber-800 text-xs p-3 rounded-lg border border-amber-100 mb-6 font-medium">
          Trạng thái: Chờ Ban quản trị ERP phê duyệt
        </div>
        <p className="text-xs text-gray-400">Vui lòng liên hệ hotline VComm nếu cần phê duyệt khẩn cấp.</p>
      </div>
    );
  }

  // Status SUSPENDED
  if (seller.status === 'SUSPENDED') {
    return (
      <div className="max-w-md mx-auto my-16 text-center p-8 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <Ban size={64} className="mx-auto text-red-500 mb-4" />
        <h3 className="text-lg font-bold text-gray-800 mb-2">Cửa hàng tạm ngưng</h3>
        <p className="text-sm text-gray-500 mb-6">
          Shop **{seller.shop_name}** đang bị khóa hoặc ngưng kích hoạt do vi phạm chính sách của sàn.
        </p>
        <button onClick={() => loadSellerData(user.uid)} className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-6 py-2 rounded-xl text-xs font-bold transition">Tải lại</button>
      </div>
    );
  }

  // STATUS APPROVED -> FULL SELLER CENTRE PORTAL
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-100 flex flex-col">
        <div className="p-5 border-b border-gray-50 flex items-center gap-3">
          <img src={seller.logo_url} className="w-10 h-10 rounded-full border" />
          <div>
            <h4 className="font-bold text-sm text-gray-800 line-clamp-1">{seller.shop_name}</h4>
            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-black uppercase">Active Seller</span>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          {[
            { id: 'overview', label: 'Trang tổng quan', icon: TrendingUp },
            { id: 'products', label: 'Quản lý sản phẩm', icon: Package },
            { id: 'orders', label: 'Quản lý đơn hàng', icon: FileText },
            { id: 'finance', label: 'Tài chính & Ví', icon: DollarSign },
            { id: 'invoices', label: 'Hóa đơn VAT', icon: Receipt },
            { id: 'promotions', label: 'Mã khuyến mại', icon: Tag },
            { id: 'kol', label: 'KOL & Affiliate', icon: UserCheck },
            { id: 'store', label: 'Trang trí Shop', icon: LayoutTemplate },
            { id: 'staffs', label: 'Nhân viên Shop', icon: Users },
            { id: 'warehouse', label: 'Tồn kho & Log', icon: Warehouse },
            { id: 'contracts', label: 'Hợp đồng số', icon: FileCheck },
            { id: 'taxes', label: 'Khai báo thuế', icon: Receipt }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-bold transition-all ${
                  active
                    ? 'bg-orange-50 text-[#ee4d2d] shadow-sm'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                }`}
              >
                <Icon size={16} /> {tab.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* MAIN WORKSPACE AREA */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-6xl">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="text-[#ee4d2d]" /> Hiệu Suất Cửa Hàng
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Doanh thu khả dụng</span>
                <h3 className="text-xl font-black text-gray-900 mt-1">{wallet.balance.toLocaleString('vi-VN')}₫</h3>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Đang giao (Tạm khóa)</span>
                <h3 className="text-xl font-black text-orange-500 mt-1">{wallet.escrow_balance.toLocaleString('vi-VN')}₫</h3>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tổng Đơn mua</span>
                <h3 className="text-xl font-black text-gray-900 mt-1">{orders.length} đơn</h3>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tổng sản phẩm</span>
                <h3 className="text-xl font-black text-gray-900 mt-1">{products.length} mã</h3>
              </div>
            </div>

            {/* Quick Actions / Alerts */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-800 mb-4">Việc Cần Làm Ngay</h3>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'PENDING').map(ord => (
                  <div key={ord.id} className="flex justify-between items-center bg-orange-50/50 p-4 rounded-xl border border-orange-100/50 text-xs">
                    <span className="font-semibold text-gray-800">Đơn hàng mới **{ord.id}** chờ xác nhận đóng gói và chuyển giao cho GHN/GHTK</span>
                    <button
                      onClick={() => handleConfirmOrder(ord.id)}
                      className="bg-[#ee4d2d] text-white px-4 py-2 rounded-lg font-bold hover:shadow-md transition flex items-center gap-1"
                    >
                      Chuẩn bị hàng <ArrowRight size={12} />
                    </button>
                  </div>
                ))}
                {orders.filter(o => o.status === 'SHIPPED').map(ord => (
                  <div key={ord.id} className="flex justify-between items-center bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 text-xs">
                    <span className="font-semibold text-gray-800">Đơn **{ord.id}** đang được giao bởi Giao Hàng Nhanh (Mô phỏng khách nhận hàng thành công để nhận tiền ví)</span>
                    <button
                      onClick={() => handleMockDeliverOrder(ord.id)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:shadow-md transition flex items-center gap-1"
                    >
                      Nhận hàng thành công <CheckCircle size={12} />
                    </button>
                  </div>
                ))}
                {orders.length === 0 && (
                  <div className="text-center py-6 text-xs text-gray-400 italic">Không có việc cần làm khẩn cấp.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Package className="text-[#ee4d2d]" /> Quản Lý Sản Phẩm
              </h2>
              <button
                onClick={() => setShowProductModal(true)}
                className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-lg transition flex items-center gap-1"
              >
                + Đăng bán sản phẩm
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold border-b border-gray-100">
                    <th className="p-4">SKU</th>
                    <th className="p-4">Ảnh</th>
                    <th className="p-4">Tên sản phẩm</th>
                    <th className="p-4 text-right">Đơn giá</th>
                    <th className="p-4 text-center">Tồn kho</th>
                    <th className="p-4 text-center">Trạng thái duyệt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs md:text-sm">
                  {products.map((p, i) => (
                    <tr key={i} className="hover:bg-gray-50/20 transition">
                      <td className="p-4 font-mono text-gray-500">{p.sku}</td>
                      <td className="p-4"><img src={p.image} className="w-10 h-10 object-cover rounded border" /></td>
                      <td className="p-4 font-bold text-gray-800">{p.name}</td>
                      <td className="p-4 text-right text-orange-600 font-bold">{Number(p.price).toLocaleString()}đ</td>
                      <td className="p-4 text-center font-semibold text-gray-600">{p.inventory}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-1 rounded text-[10px] uppercase font-black ${
                          p.approval_status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                          p.approval_status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {p.approval_status === 'APPROVED' ? 'Đã duyệt' :
                           p.approval_status === 'REJECTED' ? 'Bị từ chối' : 'Chờ duyệt'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-400 italic">Chưa đăng bán sản phẩm nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <FileText className="text-[#ee4d2d]" /> Danh Sách Đơn Mua
            </h2>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold border-b border-gray-100">
                    <th className="p-4">Mã đơn & Vận đơn 3PL</th>
                    <th className="p-4">Khách hàng</th>
                    <th className="p-4">Chi tiết hàng hóa</th>
                    <th className="p-4 text-right">Tổng thanh toán</th>
                    <th className="p-4 text-center">Trạng thái vận chuyển</th>
                    <th className="p-4 text-center">In Tem & Giao vận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs md:text-sm">
                  {orders.map((o, i) => (
                    <tr key={i} className="hover:bg-gray-50/20 transition">
                      <td className="p-4">
                        <div className="font-mono font-bold text-gray-800">#{o.id}</div>
                        {o.trackingNumber ? (
                          <div className="mt-1 flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                              <Truck size={12} className="text-indigo-600" /> {o.trackingNumber}
                            </span>
                            {o.sortCode && (
                              <span className="text-[10px] font-semibold text-slate-500">Mã tuyến: {o.sortCode}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-amber-600 italic bg-amber-50 px-1.5 py-0.5 rounded">Chưa lấy mã 3PL</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="font-semibold">{o.customerName}</div>
                        <div className="text-[10px] text-gray-400">{o.customerEmail || o.customerPhone}</div>
                      </td>
                      <td className="p-4 max-w-[200px] truncate">
                        {o.items?.map((it: any) => `${it.product?.name || it.name} (x${it.quantity})`).join(', ')}
                      </td>
                      <td className="p-4 text-right">
                        <div className="text-orange-600 font-bold">{o.total?.toLocaleString()}đ</div>
                        <div className="text-[10px] text-gray-400">{o.paymentMethod === 'cod' ? 'Thu hộ COD' : 'Đã thanh toán online'}</div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          o.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                          o.status === 'SHIPPED' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {o.status === 'PENDING' ? 'Chờ xác nhận' :
                           o.status === 'SHIPPED' ? 'Đang giao (3PL)' : 'Đã giao thành công'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex flex-col gap-1.5 items-center justify-center">
                          {/* Nút in tem A6 - In ngay 1-click */}
                          {o.trackingNumber && (
                            <button
                              onClick={() => setSelectedPrintOrder(o)}
                              className="w-full bg-slate-900 hover:bg-black text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center justify-center gap-1.5 transition"
                            >
                              <Printer size={13} className="text-amber-400" />
                              <span>In Vận Đơn A6</span>
                            </button>
                          )}

                          {/* Nút điều phối 3PL lấy mã vận đơn */}
                          {!o.trackingNumber && (
                            <button
                              onClick={() => handleDispatch3PL(o, 'ghn')}
                              disabled={isDispatching === o.id}
                              className="w-full bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                            >
                              <Zap size={13} className="text-yellow-300" />
                              <span>{isDispatching === o.id ? 'Đang cấp mã...' : '⚡ Đẩy 3PL Lấy Mã'}</span>
                            </button>
                          )}

                          {o.status === 'SHIPPED' && (
                            <button
                              onClick={() => handleMockDeliverOrder(o.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-md transition"
                            >
                              Đã giao (Mock)
                            </button>
                          )}
                          {o.status === 'DELIVERED' && <span className="text-[11px] text-emerald-600 font-bold">✓ Hoàn tất</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-400 italic">Chưa phát sinh đơn hàng nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: FINANCE */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <DollarSign className="text-[#ee4d2d]" /> Quản Lý Dòng Tiền & Ví
              </h2>
              <button
                onClick={() => setShowPayoutModal(true)}
                disabled={wallet.balance <= 0}
                className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-lg transition disabled:opacity-50"
              >
                Yêu cầu rút tiền
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Số dư khả dụng có thể rút</span>
                  <h3 className="text-3xl font-black text-gray-900 mt-2">{wallet.balance.toLocaleString('vi-VN')}₫</h3>
                </div>
                <p className="text-[10px] text-gray-400 mt-4 leading-relaxed">Ví liên kết: Techcombank - 1902xxxxxx888 - CN Hà Nội.</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tiền tạm khóa ký quỹ (Escrow)</span>
                  <h3 className="text-3xl font-black text-orange-500 mt-2">{wallet.escrow_balance.toLocaleString('vi-VN')}₫</h3>
                </div>
                <p className="text-[10px] text-gray-400 mt-4 leading-relaxed">Tiền tạm giữ phục vụ chính sách đổi trả hàng hóa, sẽ giải phóng khi khách hàng nhận được đơn hàng.</p>
              </div>
            </div>

            {/* Transactions History */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-800 mb-4">Lịch Sử Giao Dịch Ví</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold border-b border-gray-100">
                      <th className="p-3">Thời gian</th>
                      <th className="p-3">Loại giao dịch</th>
                      <th className="p-3 text-right">Số tiền</th>
                      <th className="p-3">Tham chiếu</th>
                      <th className="p-3 text-center">Trạng thái đối soát</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs font-medium">
                    {transactions.map((t, i) => (
                      <tr key={i}>
                        <td className="p-3 text-gray-400">{new Date(t.created_at).toLocaleString('vi-VN')}</td>
                        <td className="p-3 font-bold text-gray-700">
                          {t.type === 'SALE' ? 'Doanh thu bán hàng' :
                           t.type === 'WITHDRAW' ? 'Rút tiền ví' :
                           t.type === 'FEE' ? 'Khấu trừ phí sàn VComm' : 'Hoàn trả khách'}
                        </td>
                        <td className={`p-3 text-right font-black ${Number(t.amount) > 0 ? 'text-green-600' : 'text-red-500'}`}>
                          {Number(t.amount) > 0 ? '+' : ''}{Number(t.amount).toLocaleString()}₫
                        </td>
                        <td className="p-3 font-mono text-gray-500">{t.reference_id}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                            t.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {t.status === 'SUCCESS' ? 'Đã thanh toán' : 'Chờ xử lý'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-gray-400 italic">Chưa có lịch sử giao dịch.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: INVOICES */}
        {activeTab === 'invoices' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Receipt className="text-[#ee4d2d]" /> Hóa Đơn Giá Trị Gia Tăng (VAT)
            </h2>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold border-b border-gray-100">
                    <th className="p-4">Mã đơn hàng</th>
                    <th className="p-4">Thông tin Doanh nghiệp</th>
                    <th className="p-4">Mã số thuế</th>
                    <th className="p-4">Email nhận HĐ</th>
                    <th className="p-4 text-center">Trạng thái xuất</th>
                    <th className="p-4 text-center">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs md:text-sm">
                  {invoiceRequests.map((inv, i) => (
                    <tr key={i}>
                      <td className="p-4 font-mono font-bold text-gray-700">{inv.order_id}</td>
                      <td className="p-4">
                        <div className="font-bold text-gray-800">{inv.company_name}</div>
                        <div className="text-[10px] text-gray-400">{inv.company_address}</div>
                      </td>
                      <td className="p-4 font-mono">{inv.tax_code}</td>
                      <td className="p-4">{inv.email}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inv.status === 'ISSUED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {inv.status === 'ISSUED' ? 'Đã xuất hóa đơn' : 'Chờ xuất'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {inv.status === 'PENDING' ? (
                          <button
                            onClick={async () => {
                              try {
                                await supabase
                                  .from('invoice_requests')
                                  .update({ status: 'ISSUED', invoice_pdf_url: 'https://vcomm.vn/invoices/demo.pdf' })
                                  .eq('id', inv.id);
                                toast.success("Đã xuất và gửi hóa đơn VAT điện tử cho khách hàng!");
                                loadSellerData(user!.uid);
                              } catch (e) {
                                toast.error("Xuất hóa đơn thất bại.");
                              }
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                          >
                            Xác nhận xuất HĐ
                          </button>
                        ) : (
                          <a href={inv.invoice_pdf_url} target="_blank" className="text-xs text-blue-600 font-bold hover:underline">Xem PDF</a>
                        )}
                      </td>
                    </tr>
                  ))}
                  {invoiceRequests.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-400 italic">Chưa có yêu cầu xuất hóa đơn VAT nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: PROMOTIONS */}
        {activeTab === 'promotions' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Tag className="text-[#ee4d2d]" /> Chương Trình Khuyến Mại
              </h2>
              <button
                onClick={() => setShowPromoModal(true)}
                className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-lg transition"
              >
                + Tạo khuyến mại mới
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold border-b border-gray-100">
                    <th className="p-4">Mã Voucher</th>
                    <th className="p-4">Tên chương trình</th>
                    <th className="p-4">Loại hình</th>
                    <th className="p-4 text-right">Giá trị giảm</th>
                    <th className="p-4 text-right">Đơn hàng tối thiểu</th>
                    <th className="p-4 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs md:text-sm">
                  {promotions.map((pr, i) => (
                    <tr key={i}>
                      <td className="p-4 font-mono font-bold text-orange-600">{pr.code}</td>
                      <td className="p-4 font-semibold">{pr.name}</td>
                      <td className="p-4">{pr.type === 'VOUCHER' ? 'Voucher giảm giá shop' : 'Flash Sale'}</td>
                      <td className="p-4 text-right font-black text-gray-900">{pr.discount_value.toLocaleString()}đ</td>
                      <td className="p-4 text-right">{pr.min_spend.toLocaleString()}đ</td>
                      <td className="p-4 text-center">
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold">Đang chạy</span>
                      </td>
                    </tr>
                  ))}
                  {promotions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-gray-400 italic">Chưa tạo chương trình khuyến mại nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: KOL & AFFILIATE */}
        {activeTab === 'kol' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <UserCheck className="text-[#ee4d2d]" /> KOL & Tiếp Thị Liên Kết (Affiliate)
              </h2>
              <button
                onClick={() => setShowKOLModal(true)}
                className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-lg transition"
              >
                + Tạo chiến dịch mới
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {kolCampaigns.map((camp, i) => (
                <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                  <div className="absolute right-0 top-0 bg-green-500 text-white text-[9px] font-black uppercase px-3 py-1 rounded-bl-lg">Active</div>
                  <h3 className="font-bold text-sm text-gray-800 mt-2">{camp.campaign_name}</h3>
                  <div className="flex justify-between items-center mt-6">
                    <span className="text-xs text-gray-400">Tỷ lệ hoa hồng chia sẻ</span>
                    <span className="text-lg font-black text-orange-600">{camp.commission_rate}%</span>
                  </div>
                </div>
              ))}
              {kolCampaigns.length === 0 && (
                <div className="md:col-span-3 text-center py-12 text-gray-400 bg-white rounded-2xl border border-gray-100 italic">Chưa cấu hình chiến dịch tiếp thị KOL nào.</div>
              )}
            </div>
          </div>
        )}

        {/* TAB 8: STORE DECORATION */}
        {activeTab === 'store' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <LayoutTemplate className="text-[#ee4d2d]" /> Cửa Hàng & Trang Trí Shop
            </h2>

            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                await supabase.from('sellers').update({
                  shop_name: seller.shop_name,
                  logo_url: seller.logo_url,
                  banner_url: seller.banner_url,
                  description: seller.description
                }).eq('id', seller.id);
                toast.success("Cập nhật thông tin và giao diện Shop thành công!");
                loadSellerData(user!.uid);
              } catch (e) {
                toast.error("Cập nhật thất bại.");
              }
            }} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Tên Shop hiển thị</label>
                <input
                  type="text"
                  required
                  value={seller.shop_name}
                  onChange={e => setSeller({ ...seller, shop_name: e.target.value })}
                  className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm focus:border-[#ee4d2d] focus:bg-white outline-none transition"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Logo URL</label>
                  <input
                    type="text"
                    value={seller.logo_url}
                    onChange={e => setSeller({ ...seller, logo_url: e.target.value })}
                    className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm focus:border-[#ee4d2d] focus:bg-white outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Cover Banner URL</label>
                  <input
                    type="text"
                    value={seller.banner_url}
                    onChange={e => setSeller({ ...seller, banner_url: e.target.value })}
                    className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm focus:border-[#ee4d2d] focus:bg-white outline-none transition"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Mô tả Shop</label>
                <textarea
                  rows={4}
                  value={seller.description}
                  onChange={e => setSeller({ ...seller, description: e.target.value })}
                  className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm focus:border-[#ee4d2d] focus:bg-white outline-none transition resize-none"
                />
              </div>

              <button
                type="submit"
                className="bg-[#ee4d2d] text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:shadow-lg transition"
              >
                Lưu thay đổi giao diện
              </button>
            </form>
          </div>
        )}

        {/* TAB 9: STAFFS */}
        {activeTab === 'staffs' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Users className="text-[#ee4d2d]" /> Phân Quyền & Nhân Viên Shop
              </h2>
              <button
                onClick={() => setShowStaffModal(true)}
                className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:shadow-lg transition"
              >
                + Thêm nhân viên mới
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold border-b border-gray-100">
                    <th className="p-4">ID Tài khoản</th>
                    <th className="p-4">Vai trò (Role)</th>
                    <th className="p-4 text-center">Trạng thái hoạt động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs md:text-sm">
                  {staffs.map((st, i) => (
                    <tr key={i}>
                      <td className="p-4 font-mono text-gray-500">{st.user_id}</td>
                      <td className="p-4">
                        <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded font-black text-[10px]">
                          {st.role === 'OWNER' ? 'Chủ sở hữu Shop' :
                           st.role === 'MANAGER' ? 'Quản lý vận hành' :
                           st.role === 'FINANCE' ? 'Kế toán ví' : 'Nhân viên bán hàng'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold">Kích hoạt</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 10: WAREHOUSE */}
        {activeTab === 'warehouse' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Warehouse className="text-[#ee4d2d]" /> Nhật Ký Kho Hàng & Nhập Xuất Tồn
            </h2>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-800 mb-4">Lịch Sử Nhập Xuất Kho</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 text-gray-500 text-xs font-bold border-b border-gray-100">
                      <th className="p-3">Thời gian</th>
                      <th className="p-3">Sản phẩm (Product ID)</th>
                      <th className="p-3">Loại điều chỉnh</th>
                      <th className="p-3 text-right">Số lượng</th>
                      <th className="p-3">Lý do</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-xs">
                    {inventoryLogs.map((log, i) => (
                      <tr key={i}>
                        <td className="p-3 text-gray-400">{new Date(log.created_at).toLocaleString('vi-VN')}</td>
                        <td className="p-3 font-bold">{log.product_id}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.type === 'IMPORT' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {log.type === 'IMPORT' ? 'Nhập kho (+)' : 'Xuất kho (-)'}
                          </span>
                        </td>
                        <td className="p-3 text-right font-black">{log.quantity}</td>
                        <td className="p-3 text-gray-500">{log.reason}</td>
                      </tr>
                    ))}
                    {inventoryLogs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-gray-400 italic">Chưa phát sinh hoạt động nhập xuất kho.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 11: CONTRACTS */}
        {activeTab === 'contracts' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <FileCheck className="text-[#ee4d2d]" /> Hợp Đồng Hợp Tác Điện Tử
            </h2>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              {contracts.map((ctr, i) => (
                <div key={i} className="flex justify-between items-center bg-gray-50 p-5 rounded-2xl border border-gray-100 text-xs">
                  <div>
                    <div className="font-bold text-sm text-gray-800">Mã hợp đồng: {ctr.contract_code}</div>
                    <div className="text-gray-400 mt-1">Trạng thái: Đã ký số điện tử ngày {new Date(ctr.signed_at).toLocaleDateString('vi-VN')}</div>
                  </div>
                  <a href={ctr.document_url} target="_blank" className="bg-[#ee4d2d] text-white px-5 py-2.5 rounded-xl font-bold uppercase hover:shadow-lg transition">Xem file PDF</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 12: TAXES */}
        {activeTab === 'taxes' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Receipt className="text-[#ee4d2d]" /> Khai Báo Thuế Người Bán
            </h2>

            {taxProfile ? (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 text-xs font-semibold">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <span className="text-gray-400">Người đại diện</span>
                    <div className="text-sm font-bold text-gray-800 mt-1">{taxProfile.representative_name}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <span className="text-gray-400">Mã số thuế</span>
                    <div className="text-sm font-bold text-gray-800 mt-1">{taxProfile.tax_id_number}</div>
                  </div>
                </div>
                <div className="bg-green-50 text-green-800 p-3 rounded-lg border border-green-100 font-medium">
                  Thông tin thuế của shop đã được xác minh trên hệ thống Tổng cục Thuế.
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center py-12 text-gray-400 italic">
                Chưa có thông tin thuế. Vui lòng cập nhật.
              </div>
            )}
          </div>
        )}
      </main>

      {/* --- ALL MODALS --- */}

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative shadow-2xl">
            <button onClick={() => setShowProductModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold">✕</button>
            <h3 className="text-sm font-bold text-slate-800 mb-6">Đăng bán sản phẩm mới lên VComm B2C</h3>

            <form onSubmit={handleAddProduct} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-700">Tên sản phẩm</label>
                <input
                  type="text"
                  required
                  placeholder="Dầu Gội Lix Hương Bưởi Sạch Gàu 500ml"
                  value={productForm.name}
                  onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-700">Đơn giá bán lẻ (VND)</label>
                  <input
                    type="number"
                    required
                    placeholder="85000"
                    value={productForm.price}
                    onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:border-orange-500"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-700">Danh mục ngành hàng</label>
                  <select
                    value={productForm.category}
                    onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:border-orange-500 bg-white"
                  >
                    <option value="Dầu gội / Sữa tắm">Dầu gội / Sữa tắm</option>
                    <option value="Tẩy rửa / Vệ sinh">Tẩy rửa / Vệ sinh</option>
                    <option value="Ăn vặt / Tiêu dùng">Ăn vặt / Tiêu dùng</option>
                    <option value="Gia vị / Đồ khô">Gia vị / Đồ khô</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-700">Tồn kho ban đầu</label>
                  <input
                    type="number"
                    required
                    value={productForm.inventory}
                    onChange={e => setProductForm({ ...productForm, inventory: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:border-orange-500"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-slate-700">Mã SKU (Tự sinh nếu bỏ trống)</label>
                  <input
                    type="text"
                    placeholder="LIX-DG-500"
                    value={productForm.sku}
                    onChange={e => setProductForm({ ...productForm, sku: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-700">Link ảnh sản phẩm</label>
                <input
                  type="text"
                  value={productForm.image}
                  onChange={e => setProductForm({ ...productForm, image: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-bold text-slate-700">Mô tả sản phẩm</label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={e => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:border-orange-500 resize-none"
                />
              </div>

              <button type="submit" className="mt-2 bg-[#ee4d2d] text-white font-bold py-3 rounded-lg hover:shadow-lg transition">Đăng bán sản phẩm</button>
            </form>
          </div>
        </div>
      )}

      {/* Payout Modal */}
      {showPayoutModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 relative shadow-2xl">
            <button onClick={() => setShowPayoutModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold">✕</button>
            <h3 className="text-sm font-bold text-slate-800 mb-6">Yêu cầu rút tiền về Ngân hàng</h3>
            <form onSubmit={handleRequestPayout} className="flex flex-col gap-4 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Số tiền muốn rút (VND)</label>
                <input
                  type="number"
                  required
                  placeholder="Ví dụ: 1000000"
                  value={payoutAmount}
                  onChange={e => setPayoutAmount(e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-lg outline-none focus:border-orange-500 font-black text-sm"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">Tối đa có thể rút: {wallet.balance.toLocaleString()}₫</span>
              </div>
              <button type="submit" className="bg-[#ee4d2d] text-white font-bold py-2.5 rounded-lg">Gửi yêu cầu rút tiền</button>
            </form>
          </div>
        </div>
      )}

      {/* Promo Modal */}
      {showPromoModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 relative shadow-2xl">
            <button onClick={() => setShowPromoModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold">✕</button>
            <h3 className="text-sm font-bold text-slate-800 mb-6">Tạo chương trình khuyến mại</h3>
            <form onSubmit={handleAddPromotion} className="flex flex-col gap-4 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Mã Voucher</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: APPLE10K"
                  value={promoForm.code}
                  onChange={e => setPromoForm({ ...promoForm, code: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg uppercase"
                />
              </div>
              <div>
                <label className="block text-gray-500 mb-1">Tên chương trình</label>
                <input
                  type="text"
                  required
                  placeholder="Giảm giá tri ân khách hàng"
                  value={promoForm.name}
                  onChange={e => setPromoForm({ ...promoForm, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 mb-1">Số tiền giảm (đ)</label>
                  <input
                    type="number"
                    required
                    placeholder="10000"
                    value={promoForm.discountValue}
                    onChange={e => setPromoForm({ ...promoForm, discountValue: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Đơn tối thiểu (đ)</label>
                  <input
                    type="number"
                    required
                    placeholder="150000"
                    value={promoForm.minSpend}
                    onChange={e => setPromoForm({ ...promoForm, minSpend: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>
              <button type="submit" className="bg-[#ee4d2d] text-white font-bold py-2.5 rounded-lg mt-2">Kích hoạt chương trình</button>
            </form>
          </div>
        </div>
      )}

      {/* KOL Modal */}
      {showKOLModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 relative shadow-2xl">
            <button onClick={() => setShowKOLModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold">✕</button>
            <h3 className="text-sm font-bold text-slate-800 mb-6">Liên kết tiếp thị KOL / KOC</h3>
            <form onSubmit={handleAddKOL} className="flex flex-col gap-4 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Tên Chiến dịch</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Chiến dịch Tiktok Hè 2026"
                  value={kolForm.name}
                  onChange={e => setKolForm({ ...kolForm, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-gray-500 mb-1">Tỷ lệ % hoa hồng chi trả</label>
                <input
                  type="number"
                  required
                  placeholder="5"
                  value={kolForm.commission}
                  onChange={e => setKolForm({ ...kolForm, commission: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <button type="submit" className="bg-[#ee4d2d] text-white font-bold py-2.5 rounded-lg mt-2">Bắt đầu chiến dịch</button>
            </form>
          </div>
        </div>
      )}

      {/* Staff Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 relative shadow-2xl">
            <button onClick={() => setShowStaffModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold">✕</button>
            <h3 className="text-sm font-bold text-slate-800 mb-6">Thêm nhân viên cửa hàng</h3>
            <form onSubmit={handleAddStaff} className="flex flex-col gap-4 text-xs">
              <div>
                <label className="block text-gray-500 mb-1">Email nhân viên (Đã đăng ký tài khoản VComm)</label>
                <input
                  type="email"
                  required
                  placeholder="nhanvien@gmail.com"
                  value={staffEmail}
                  onChange={e => setStaffEmail(e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-500 mb-1">Vai trò phân quyền</label>
                <select
                  value={staffRole}
                  onChange={e => setStaffRole(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="SALES_STAFF">Nhân viên bán hàng (Sản phẩm, đơn hàng, kho)</option>
                  <option value="FINANCE">Nhân viên kế toán (Dòng tiền, hóa đơn, rút tiền)</option>
                  <option value="MANAGER">Quản lý cửa hàng (Quản lý toàn diện)</option>
                </select>
              </div>
              <button type="submit" className="bg-[#ee4d2d] text-white font-bold py-2.5 rounded-lg mt-2 flex items-center justify-center gap-1">
                <UserPlus size={16} /> Thêm nhân viên
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Waybill Print Modal (A6/K80 1-Click Thermal Label) */}
      {selectedPrintOrder && (
        <WaybillPrintModal 
          order={selectedPrintOrder} 
          onClose={() => setSelectedPrintOrder(null)} 
        />
      )}
    </div>
  );
}
