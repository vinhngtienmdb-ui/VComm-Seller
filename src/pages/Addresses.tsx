import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  auth, 
  handleFirestoreError, 
  OperationType, 
  db,
  collection,
  query,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  deleteDoc,
  setDoc,
  serverTimestamp
} from "../lib/firebase";
import { MapPin, Plus, Trash2, Edit2, ArrowLeft, CheckCircle } from "lucide-react";
import { getAddressConfigERP, ERPAddressConfig } from "../services/erp";

interface Address {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  isDefault: boolean;
}

const Addresses = () => {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [addressConfig, setAddressConfig] = useState<ERPAddressConfig | null>(null);
  
  const [formState, setFormState] = useState({
     fullName: "",
     phone: "",
     street: "",
     cityId: "",
     wardId: "",
     isDefault: false,
     id: "" as string | undefined
  });

  const user = auth.currentUser;

  useEffect(() => {
     getAddressConfigERP().then(config => setAddressConfig(config));
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const q = query(collection(db, `users/${user.uid}/addresses`));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedAddresses = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Address[];
        // Sort to default first
        fetchedAddresses.sort(
          (a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0),
        );
        setAddresses(fetchedAddresses);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "addresses");
      },
    );

    return () => unsubscribe();
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!user.emailVerified) {
      alert("Bạn cần xác thực Email trước khi thêm địa chỉ. Vui lòng kiểm tra hộp thư của bạn.");
      return;
    }

    if (!formState.fullName.trim()) {
      alert("Họ và tên không được để trống");
      return;
    }

    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(formState.phone)) {
      alert("Số điện thoại không hợp lệ (Bắt đầu bằng 0 hoặc +84 và độ dài 10-11 số)");
      return;
    }

    if (addressConfig && (!formState.cityId || !formState.wardId)) {
      alert("Vui lòng chọn đầy đủ Tỉnh/Thành phố, Phường/Xã");
      return;
    }

    if (!formState.street.trim()) {
      alert("Địa chỉ chi tiết không được để trống");
      return;
    }

    if (!addressConfig) return;

    let fullAddressString = formState.street;
    if (formState.cityId && formState.wardId) {
        const city = addressConfig.cities.find(c => c.id === formState.cityId)?.name || '';
        const ward = addressConfig.wards[formState.cityId]?.find(w => w.id === formState.wardId)?.name || '';
        
        fullAddressString = `${formState.street}, ${ward}, ${city}`;
    }

    try {
      if (formState.id) {
        const addrRef = doc(db, `users/${user.uid}/addresses`, formState.id);
        if (formState.isDefault) {
          addresses.forEach(async (addr) => {
            if (addr.id !== formState.id && addr.isDefault) {
              await updateDoc(doc(db, `users/${user.uid}/addresses`, addr.id), {
                isDefault: false,
                updatedAt: serverTimestamp(),
              });
            }
          });
        }
        await updateDoc(addrRef, {
          fullName: formState.fullName,
          phone: formState.phone,
          address: fullAddressString,
          isDefault: formState.isDefault,
          updatedAt: serverTimestamp(),
        });
      } else {
        if (formState.isDefault) {
          addresses.forEach(async (addr) => {
            if (addr.isDefault) {
              await updateDoc(doc(db, `users/${user.uid}/addresses`, addr.id), {
                isDefault: false,
                updatedAt: serverTimestamp(),
              });
            }
          });
        }

        const newId = `addr-${Date.now()}`;
        const addrRef = doc(db, `users/${user.uid}/addresses`, newId);

        await setDoc(addrRef, {
          id: newId,
          fullName: formState.fullName,
          phone: formState.phone,
          address: fullAddressString,
          isDefault: addresses.length === 0 ? true : formState.isDefault || false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setIsAdding(false);
      setFormState({ fullName: "", phone: "", street: "", cityId: "", wardId: "", isDefault: false, id: undefined });
    } catch (error) {
      handleFirestoreError(
        error,
        formState.id ? OperationType.UPDATE : OperationType.CREATE,
        "addresses",
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!user || !window.confirm("Bạn có chắc muốn xoá địa chỉ này?")) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/addresses`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, "addresses");
    }
  };

  const handleEdit = (addr: Address) => {
    setFormState({
       fullName: addr.fullName,
       phone: addr.phone,
       street: addr.address, // For editing an existing raw string address, we dump it to street
       cityId: "",
       wardId: "",
       isDefault: addr.isDefault,
       id: addr.id
    });
    setIsAdding(true);
  };

  return (
    <div className="bg-gray-50 min-h-[60vh] md:py-4">
      <div className="bg-white sticky top-0 z-30 flex items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-sm border-b border-gray-100 backdrop-blur-md bg-white/90">
          <button onClick={() => navigate(-1)} className="mr-4 text-[#ee4d2d] p-2 -ml-2 rounded-full hover:bg-orange-50 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
              <ArrowLeft size={24} />
          </button>
          <h1 className="text-lg font-display font-bold text-gray-800 flex-1 uppercase tracking-tight">Địa chỉ của tôi</h1>
          {!isAdding && (
            <button
              onClick={() => {
                setFormState({
                  fullName: "",
                  phone: "",
                  street: "",
                  cityId: "",
                  wardId: "",
                  isDefault: false,
                  id: undefined
                });
                setIsAdding(true);
              }}
              className="bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white px-4 py-2 rounded-xl text-xs font-display font-black uppercase tracking-wider hover:shadow-lg transition-all flex items-center gap-2 active:scale-95"
            >
              <Plus size={16} /> Thêm mới
            </button>
          )}
      </div>

      <div className="md:max-w-3xl mx-auto px-2 md:px-0 mt-4">
        {isAdding ? (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
          >
            <h2 className="text-gray-800 font-display font-bold mb-6 uppercase tracking-tight text-sm">Thông tin địa chỉ mới</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">
                  Họ và tên
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nhập họ và tên"
                  value={formState.fullName}
                  onChange={(e) =>
                    setFormState({ ...formState, fullName: e.target.value })
                  }
                  className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm font-sans font-medium focus:border-[#ee4d2d] focus:bg-white focus:ring-1 focus:ring-orange-100 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  required
                  placeholder="09xx xxx xxx"
                  value={formState.phone}
                  onChange={(e) =>
                    setFormState({ ...formState, phone: e.target.value })
                  }
                  className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm font-sans font-medium focus:border-[#ee4d2d] focus:bg-white focus:ring-1 focus:ring-orange-100 outline-none transition-all"
                />
              </div>
              
              {/* ERP Configuration Dropdowns */}
              {addressConfig && (
                 <>
                   <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Tỉnh/Thành phố</label>
                        <select 
                           className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-3 py-3 text-sm font-sans font-medium focus:border-[#ee4d2d] focus:bg-white outline-none transition-all appearance-none cursor-pointer"
                           value={formState.cityId}
                           onChange={e => setFormState({...formState, cityId: e.target.value, wardId: ""})}
                        >
                           <option value="">Chọn Tỉnh/Thành phố</option>
                           {addressConfig.cities.map(city => (
                              <option key={city.id} value={city.id}>{city.name}</option>
                           ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Phường/Xã</label>
                        <select 
                           className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-3 py-3 text-sm font-sans font-medium focus:border-[#ee4d2d] focus:bg-white outline-none transition-all appearance-none cursor-pointer disabled:opacity-50"
                           value={formState.wardId}
                           onChange={e => setFormState({...formState, wardId: e.target.value})}
                           disabled={!formState.cityId}
                        >
                           <option value="">Chọn Phường/Xã</option>
                           {formState.cityId && addressConfig.wards[formState.cityId]?.map(ward => (
                              <option key={ward.id} value={ward.id}>{ward.name}</option>
                           ))}
                        </select>
                      </div>
                   </div>
                 </>
              )}

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">
                  Địa chỉ chi tiết
                </label>
                <textarea
                  required
                  placeholder="Tòa nhà, số nhà, tên đường..."
                  value={formState.street}
                  onChange={(e) =>
                    setFormState({ ...formState, street: e.target.value })
                  }
                  className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm font-sans font-medium focus:border-[#ee4d2d] focus:bg-white focus:ring-1 focus:ring-orange-100 outline-none transition-all"
                  rows={2}
                ></textarea>
              </div>
              <div className="md:col-span-2 flex items-center gap-3 ml-1">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formState.isDefault}
                  onChange={(e) =>
                    setFormState({ ...formState, isDefault: e.target.checked })
                  }
                  className="w-5 h-5 rounded-lg border-2 border-gray-100 text-[#ee4d2d] focus:ring-[#ee4d2d] transition-all cursor-pointer"
                />
                <label
                  htmlFor="isDefault"
                  className="text-sm font-sans font-bold text-gray-600 cursor-pointer select-none"
                >
                  Đặt làm địa chỉ mặc định
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-8 py-3 border border-gray-200 rounded-xl text-gray-500 font-sans font-bold hover:bg-gray-50 transition-all text-xs uppercase tracking-widest"
              >
                Trở lại
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-gradient-to-r from-orange-500 to-[#ee4d2d] text-white rounded-xl font-display font-black hover:shadow-lg transition-all text-xs uppercase tracking-widest active:scale-95"
              >
                Hoàn thành
              </button>
            </div>
          </form>
        ) : (
          <div className="p-2 space-y-4">
            {addresses.length === 0 ? (
              <div className="py-20 text-center bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                   <MapPin size={32} className="text-gray-300" />
                </div>
                <h3 className="text-gray-800 font-display font-bold mb-1">Chưa có địa chỉ nào</h3>
                <p className="text-gray-400 text-xs font-sans">Thêm địa chỉ giao hàng để thuận tiện khi mua sắm</p>
              </div>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-white p-5 rounded-2xl border border-gray-50 shadow-sm flex flex-col md:flex-row md:items-center justify-between hover:shadow-md transition-all relative group"
                >
                  <div className="flex-1 mb-3 md:mb-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-display font-black text-gray-900 border-r border-gray-200 pr-3 leading-none">
                        {addr.fullName}
                      </span>
                      <span className="text-gray-400 text-sm font-sans font-medium">
                        {addr.phone}
                      </span>
                    </div>
                    <div className="text-gray-500 text-xs font-sans leading-relaxed max-w-md">{addr.address}</div>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1.5 bg-orange-50 text-[#ee4d2d] text-[9px] px-2.5 py-1 rounded-full mt-3 font-black uppercase tracking-tighter border border-orange-100">
                        <CheckCircle size={10} /> Mặc định
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs mt-3 md:mt-0 justify-end border-t md:border-t-0 pt-3 md:pt-0 border-gray-50">
                    <button
                      onClick={() => handleEdit(addr)}
                      className="text-blue-600 font-sans font-bold uppercase tracking-tight flex items-center gap-1.5 hover:opacity-70 transition-opacity"
                    >
                      <Edit2 size={13} /> Sửa
                    </button>
                    {!addr.isDefault && (
                      <button
                        onClick={() => handleDelete(addr.id)}
                        className="text-red-500 font-sans font-bold uppercase tracking-tight flex items-center gap-1.5 hover:opacity-70 transition-opacity"
                      >
                        <Trash2 size={13} /> Xoá
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Addresses;
