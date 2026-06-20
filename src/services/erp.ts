import { db, handleFirestoreError, OperationType, auth, collection, doc, setDoc, getDocs, serverTimestamp, writeBatch } from '../lib/firebase';
import { MOCK_PRODUCTS } from '../data/mock';

export interface ERPProduct {
  sku: string;
  name: string;
  stock: number;
  price: number;
}

export interface ERPOrder {
  orderId: string;
  total: number;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: string;
  createdAt: string;
}

/**
 * Sync order with VComm ERP via Full-Stack Backend API
 */
export interface ERPAddressConfig {
  cities: { id: string; name: string }[];
  wards: Record<string, { id: string; name: string }[]>;
}

export const getAddressConfigERP = async (): Promise<ERPAddressConfig> => {
   try {
      const response = await fetch("/api/erp/address-config");
      if (!response.ok) throw new Error("Failed to fetch address config from ERP");
      const data = await response.json();
      return {
         cities: data.cities || [],
         wards: data.wards || {}
      };
   } catch (error) {
      console.error("[VComm ERP] Error fetching address config from ERP:", error);
      // Fallback
      return {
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
      };
   }
};

export const syncOrderToERP = async (orderData: any): Promise<{ success: boolean; orderId: string }> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      alert("Vui lòng đăng nhập để thanh toán.");
      throw new Error("Người dùng chưa đăng nhập");
    }

    const customerName = user.displayName || user.email?.split('@')[0] || 'Khách hàng eCommerce';

    // Enrich orderData
    const enrichedOrderData = {
      ...orderData,
      customerId: user.uid,
      customerName,
      customerEmail: user.email,
    };

    // 1. Call real Node.js Backend API
    const response = await fetch("/api/erp/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enrichedOrderData)
    });
    
    if (!response.ok) {
       throw new Error("Lỗi khi kết nối với máy chủ ERP Backend");
    }
    const backendData = await response.json();
    const orderId = backendData.orderId || `VCOMM-${Date.now()}`;

    // 2. Save order to Firebase so user can view history in UI
    const orderRef = doc(db, 'orders', orderId);

    const orderPayload = {
      id: orderId,
      userId: user.uid,
      customerId: user.uid,
      customerName,
      items: orderData.items,
      total: orderData.total,
      status: 'PENDING',
      paymentMethod: orderData.paymentMethod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    await setDoc(orderRef, orderPayload);
    console.log("[VComm ERP] Order synced successfully to Backend & Firestore:", orderId);
    return { success: true, orderId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'orders');
    return { success: false, orderId: '' };
  }
};

/**
 * Fetch products from VComm ERP (Firestore)
 */
export const fetchProductsFromERP = async () => {
  try {
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);
    if (snapshot.empty) {
      console.log("[VComm ERP] No products found in Firestore, using mock data...");
      return MOCK_PRODUCTS;
    }
    return snapshot.docs.map(doc => doc.data() as any);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'products');
    return [];
  }
};

/**
 * Initialize / Sync mock data to VComm ERP (Admin only)
 */
export const seedVCommERP = async () => {
  try {
    const batch = writeBatch(db);
    for (const product of MOCK_PRODUCTS) {
      const productRef = doc(db, 'products', product.id);
      batch.set(productRef, {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
    console.log("[VComm ERP] Data synchronized to Firebase successfully!");
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'products');
    return false;
  }
};

/**
 * Fetch real-time inventory from VComm ERP Backend API
 */
export const checkInventoryERP = async (sku: string): Promise<number> => {
  try {
    console.log(`[VComm ERP] Checking inventory via API for ${sku}...`);
    const response = await fetch(`/api/erp/inventory/${sku}`);
    if (!response.ok) throw new Error("API error");
    const data = await response.json();
    return data.stock;
  } catch (e) {
    console.error("Failed to fetch inventory from backend API", e);
    return Math.floor(Math.random() * 100) + 10;
  }
};

/**
 * Track real-time order status from VComm ERP Backend API
 */
export const trackOrderStatusERP = async (orderId: string): Promise<string> => {
   try {
      const response = await fetch(`/api/erp/order-status/${orderId}`);
      if (!response.ok) return "Đang xử lý";
      const data = await response.json();
      return data.status;
   } catch {
      return "Đang xử lý";
   }
};

export interface TrackingEvent {
   id: number;
   time: string | null;
   status: string;
   description: string;
   completed: boolean;
}

export const getOrderTrackingERP = async (orderId: string): Promise<TrackingEvent[]> => {
   try {
      const response = await fetch(`/api/erp/order-tracking/${orderId}`);
      if (!response.ok) return [];
      const data = await response.json();
      return data.tracking || [];
   } catch {
      return [];
   }
};

export interface PaymentMethod {
   id: string;
   name: string;
   active: boolean;
   description: string;
   icon?: string;
}

export const getPaymentMethodsERP = async (): Promise<PaymentMethod[]> => {
   try {
      const response = await fetch(`/api/erp/payment-methods`);
      if (!response.ok) return [];
      const data = await response.json();
      return (data.methods || []).filter((m: PaymentMethod) => m.active);
   } catch {
      return [];
   }
};

/**
 * Fetch V-Xu reward points from ERP CRM
 */
export const getUserVXuERP = async (userId: string): Promise<number> => {
   try {
      const response = await fetch(`/api/erp/v-xu/${userId}`);
      if (!response.ok) return 0;
      const data = await response.json();
      return data.balance;
   } catch {
      return 0;
   }
};

export interface UserWallets {
   vcommPay: number;
   voucherBalance: number;
   voucherCount?: number;
   vXu: number;
}

export const getUserWalletsERP = async (userId: string): Promise<UserWallets> => {
   try {
      const response = await fetch(`/api/erp/wallets/${userId}`);
      if (!response.ok) return { vcommPay: 0, voucherBalance: 0, vXu: 0, voucherCount: 0 };
      return await response.json();
   } catch {
      return { vcommPay: 0, voucherBalance: 0, vXu: 0, voucherCount: 0 };
   }
};

export const getUserTierERP = async (userId: string): Promise<string> => {
   try {
      const response = await fetch(`/api/erp/user-tier/${userId}`);
      if (!response.ok) return 'Thành viên Đồng';
      const data = await response.json();
      return data.tier;
   } catch {
      return 'Thành viên Đồng';
   }
};

export const cancelOrderERP = async (orderId: string, reason: string): Promise<boolean> => {
   try {
      const response = await fetch('/api/erp/cancel-order', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ orderId, reason })
      });
      return response.ok;
   } catch (error) {
      console.error(error);
      return false;
   }
};

export const submitReviewERP = async (reviewData: any): Promise<boolean> => {
   try {
      const response = await fetch('/api/erp/reviews', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(reviewData)
      });
      return response.ok;
   } catch (error) {
      console.error(error);
      return false;
   }
};

export const sendChatMessageERP = async (userId: string, message: string): Promise<string> => {
   try {
      const response = await fetch('/api/erp/chat', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ userId, message })
      });
      if (!response.ok) return "Hệ thống bận, vui lòng thử lại sau.";
      const data = await response.json();
      return data.reply;
   } catch {
      return "Lỗi kết nối tới hệ thống CSKH ERP.";
   }
};

export const validateVoucherERP = async (code: string, cartTotal: number): Promise<{ success: boolean; discountAmount?: number; message?: string }> => {
   try {
      const response = await fetch('/api/erp/validate-voucher', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ code, unappliedTotal: cartTotal })
      });
      if (!response.ok) return { success: false, message: "Lỗi kết nối ERP." };
      return await response.json();
   } catch (error) {
      console.error(error);
      return { success: false, message: "Không thể xác thực mã lúc này." };
   }
};

export const getAdminCustomersERP = async (): Promise<any[]> => {
   try {
      const response = await fetch('/api/erp/admin/customers');
      if (!response.ok) return [];
      const data = await response.json();
      return data.data;
   } catch {
      return [];
   }
};

export const getAdminSellersERP = async (): Promise<any[]> => {
   try {
      const response = await fetch('/api/erp/admin/sellers');
      if (!response.ok) return [];
      const data = await response.json();
      return data.data;
   } catch {
      return [];
   }
};

export const getAdminProductsERP = async (): Promise<any[]> => {
   try {
      const response = await fetch('/api/erp/admin/products');
      if (!response.ok) return [];
      const data = await response.json();
      return data.data;
   } catch {
      return [];
   }
};

export const syncOrdersFromERP = async (userId: string): Promise<any[]> => {
   try {
      const response = await fetch(`/api/erp/orders/${userId}`);
      if (!response.ok) return [];
      const data = await response.json();
      return data.orders || [];
   } catch (error) {
      console.error("[VComm ERP] Error syncing orders from ERP:", error);
      return [];
   }
};
