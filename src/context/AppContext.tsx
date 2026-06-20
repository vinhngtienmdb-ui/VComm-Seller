import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, MOCK_PRODUCTS } from '../data/mock';
export type { Product };
import { 
  auth, 
  loginWithGoogle, 
  logout, 
  db, 
  handleFirestoreError, 
  OperationType, 
  onAuthStateChanged, 
  User, 
  signIn, 
  createUser, 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp, 
  writeBatch, 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy 
} from '../lib/firebase';
import { fetchProductsFromERP } from '../services/erp';

import { toast } from 'sonner';

export interface CartItem {
  product: Product;
  quantity: number;
  isGroupBuy: boolean;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  date: Date;
}

export interface AppContextType {
  user: User | null;
  userRole: string;
  setUserRole: React.Dispatch<React.SetStateAction<string>>;
  loadingAuth: boolean;
  login: () => Promise<void>;
  logoutUser: () => Promise<void>;
  loginWithEmailPassword?: (email: string, pass: string) => Promise<void>;
  registerWithEmailPassword?: (email: string, pass: string, username?: string, phone?: string) => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, quantity: number, isGroupBuy?: boolean) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  cartTotal: number;
  orders: Order[];
  addOrder: (order: Order) => void;
  clearCart: () => void;
  products: Product[];
  loadingProducts: boolean;
  wishlist: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  recentViews: Product[];
  addRecentView: (product: Product) => void;
  claimedVouchers: string[];
  claimVoucher: (voucherId: string) => void;
  isVoucherClaimed: (voucherId: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string>('user');
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [recentViews, setRecentViews] = useState<Product[]>([]);
  const [claimedVouchers, setClaimedVouchers] = useState<string[]>([]);

  const claimVoucher = (voucherId: string) => {
    if (!claimedVouchers.includes(voucherId)) {
      setClaimedVouchers(prev => [...prev, voucherId]);
      toast.success('Mã giảm giá đã được lưu vào Kho!', {
        description: 'Bạn đã có thể áp dụng mã này khi thanh toán.',
        duration: 2500,
      });
    }
  };

  const isVoucherClaimed = (voucherId: string) => {
    return claimedVouchers.includes(voucherId);
  };

  useEffect(() => {
    const fetchProds = async () => {
      try {
        const erpProducts = await fetchProductsFromERP();
        if (erpProducts && erpProducts.length > 0) {
          setProducts(erpProducts);
        } else {
          setProducts(MOCK_PRODUCTS);
        }
      } catch (error) {
        console.error("Failed to load products from ERP:", error);
        setProducts(MOCK_PRODUCTS); 
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProds();
  }, []);

  const registerWithEmailPassword = async (email: string, pass: string, username?: string, phone?: string) => {
    // 1. Check if username exists
    let usernameRef: any;
    if (username) {
        usernameRef = doc(db, 'usernames', username.toLowerCase());
        const usernameDoc = await getDoc(usernameRef);
        if (usernameDoc.exists()) {
          throw new Error("Tên đăng nhập đã tồn tại! Vui lòng chọn tên khác.");
        }
    }

    // 2. Register User in Firebase Auth
    const res = await createUser(auth, email, pass);
    
    // 3. Write to firestore in a batch
    const batch = writeBatch(db);
    
    // Create initial user doc
    const userRef = doc(db, 'users', res.user.uid);
    const userData: any = {
       userId: res.user.uid,
       displayName: email.split('@')[0], // default display name
       email: email,
       role: 'user',
       createdAt: serverTimestamp(),
       updatedAt: serverTimestamp()
    };
    if (username) userData.username = username.toLowerCase();
    if (phone) userData.phone = phone;

    batch.set(userRef, userData);

    if (username) {
       batch.set(usernameRef, { 
         uid: res.user.uid,
         createdAt: serverTimestamp()
       });
    }

    await batch.commit();

    try {
      const { supabase } = await import('../lib/supabase');
      const supabaseUserData = {
        id: res.user.uid,
        tenant_id: 'tenant-vcomm-prod-01',
        data: {
          userId: res.user.uid,
          displayName: email.split('@')[0],
          email: email,
          role: 'user',
          phone: phone || '',
          username: username ? username.toLowerCase() : '',
          status: 'active',
          points: 0,
          walletBalance: 0
        },
        updated_at: new Date().toISOString()
      };
      
      const { error: sbError } = await supabase
        .from('users')
        .insert(supabaseUserData);
        
      if (sbError) {
        console.error("Failed to replicate user registration to Supabase:", sbError.message || sbError);
      } else {
        console.log("Successfully replicated user registration to Supabase public.users");
      }
    } catch (sbErr) {
      console.error("Error replicating registration to Supabase:", sbErr);
    }
  };

  useEffect(() => {
    let isSubscribed = true;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            if (isSubscribed) {
              setUserRole(data.role || 'user');
            }
          } else {
            if (isSubscribed) {
              setUserRole('user');
            }
          }

          // Check and sync user to Supabase on-the-fly if missing
          import('../lib/supabase').then(async ({ supabase }) => {
            const { data: sbUser, error: sbErr } = await supabase
              .from('users')
              .select('id')
              .eq('id', currentUser.uid)
              .maybeSingle();

            if (!sbUser && !sbErr) {
              console.log("[Supabase Sync] User missing in Supabase. Replicating on the fly...", currentUser.uid);
              const email = currentUser.email || "";
              
              let displayName = email.split('@')[0];
              let phone = "";
              let role = "user";
              let username = "";

              if (userDoc.exists()) {
                const fData = userDoc.data();
                displayName = fData.displayName || displayName;
                phone = fData.phone || phone;
                role = fData.role || role;
                username = fData.username || username;
              }

              const supabaseUserData = {
                id: currentUser.uid,
                tenant_id: 'tenant-vcomm-prod-01',
                data: {
                  userId: currentUser.uid,
                  displayName: displayName,
                  email: email,
                  role: role,
                  phone: phone,
                  username: username,
                  status: 'active',
                  points: 0,
                  walletBalance: 0
                },
                updated_at: new Date().toISOString()
              };

              await supabase
                .from('users')
                .upsert(supabaseUserData);
              console.log("[Supabase Sync] Replicated user successfully to Supabase:", currentUser.uid);
            }
          }).catch(err => {
            console.error("[Supabase Sync] Error during on-the-fly sync check:", err);
          });

          // Sync orders from ERP to local Firestore
          import('../services/erp').then(async ({ syncOrdersFromERP }) => {
            console.log("[ERP Sync] Syncing user orders from ERP central database...", currentUser.uid);
            const erpOrders = await syncOrdersFromERP(currentUser.uid);
            if (erpOrders && erpOrders.length > 0) {
              const batch = writeBatch(db);
              for (const order of erpOrders) {
                const orderRef = doc(db, 'orders', order.id);
                const orderPayload = {
                  id: order.id,
                  userId: currentUser.uid,
                  customerId: currentUser.uid,
                  items: order.items || [],
                  total: Number(order.total || 0),
                  status: order.status || 'PENDING',
                  paymentMethod: order.paymentMethod || 'vcomm_pay',
                  createdAt: order.createdAt ? new Date(order.createdAt) : new Date(),
                  updatedAt: new Date()
                };
                batch.set(orderRef, orderPayload);
              }
              await batch.commit();
              console.log(`[ERP Sync] Successfully synced ${erpOrders.length} orders from ERP to Firestore.`);
            }
          }).catch(err => {
            console.error("[ERP Sync] Error syncing orders from ERP:", err);
          });

        } catch (e) {
          console.error("Lỗi khi tải profile từ Firestore:", e);
          if (isSubscribed) {
            setUserRole('user');
          }
        }
      } else {
        if (isSubscribed) {
          setUserRole('user');
        }
      }
      if (isSubscribed) {
        setUser(currentUser);
        setLoadingAuth(false);
      }
    });
    return () => {
       isSubscribed = false;
       unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    const q = query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot: any) => {
      const fetchedOrders = snapshot.docs.map((doc: any) => ({
        ...doc.data(),
        date: doc.data().createdAt?.toDate() || new Date()
      }));
      setOrders(fetchedOrders);
    }, (error: any) => {
      console.error("Lỗi khi tải đơn hàng", error);
      handleFirestoreError(error, OperationType.LIST, 'orders');
    });

    return () => unsubscribe();
  }, [user]);

  const login = async () => {
    await loginWithGoogle();
  };

  const logoutUser = async () => {
    await logout();
  };

  const loginWithEmailPassword = async (email: string, pass: string) => {
    await signIn(auth, email, pass);
  };



  const addToCart = (product: Product, quantity: number, isGroupBuy = false) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.isGroupBuy === isGroupBuy);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id && item.isGroupBuy === isGroupBuy 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { product, quantity, isGroupBuy }];
    });
    toast.success('Đã thêm vào giỏ hàng', {
      description: `${product.name} (x${quantity})`,
      duration: 3000,
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setCart(prev => prev.map(item => 
      item.product.id === productId 
        ? { ...item, quantity: Math.max(1, quantity) } 
        : item
    ));
  };

  const clearCart = () => setCart([]);

  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
  };

  const cartTotal = cart.reduce((total, item) => {
    const price = item.isGroupBuy && item.product.groupBuyPrice ? item.product.groupBuyPrice : item.product.price;
    return total + price * item.quantity;
  }, 0);

  const addToWishlist = (product: Product) => {
    if (!wishlist.find(p => p.id === product.id)) {
      setWishlist(prev => [...prev, product]);
      toast.success('Đã thêm vào yêu thích', {
        description: product.name,
        duration: 2000,
      });
    }
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist(prev => prev.filter(p => p.id !== productId));
    toast.info('Đã bỏ yêu thích', {
      duration: 2000,
    });
  };

  const isInWishlist = (productId: string) => {
    return !!wishlist.find(p => p.id === productId);
  };

  const addRecentView = (product: Product) => {
    setRecentViews(prev => {
      const filtered = prev.filter(p => p.id !== product.id);
      return [product, ...filtered].slice(0, 10); // Keep last 10
    });
  };

  return (
    <AppContext.Provider value={{
      user, userRole, setUserRole, loadingAuth, login, logoutUser,
      loginWithEmailPassword, registerWithEmailPassword,
      cart, addToCart, removeFromCart, updateQuantity, cartTotal, clearCart,
      orders, addOrder, products, loadingProducts,
      wishlist, addToWishlist, removeFromWishlist, isInWishlist,
      recentViews, addRecentView,
      claimedVouchers, claimVoucher, isVoucherClaimed
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
