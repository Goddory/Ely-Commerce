"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/utils/api";
import { Loader2, ArrowLeft, ShieldCheck, Truck, CreditCard, Tag, Sparkles, Plus, Check, Wallet, Landmark } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import Image from "next/image";

interface Province {
  code: number;
  name: string;
}

interface District {
  code: number;
  name: string;
}

interface Ward {
  code: number;
  name: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  stock: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, cartTotal, clearCart, addToCart } = useCart();
  const { user, setUser } = useAuth();

  // Basic Details
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [selectedAddressType, setSelectedAddressType] = useState<"primary" | "secondary" | "custom">("custom");
  const [saveToProfile, setSaveToProfile] = useState(false);

  // Address Cascading dropdown states
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<number | "">("");
  const [selectedDistrict, setSelectedDistrict] = useState<number | "">("");
  const [selectedWard, setSelectedWard] = useState<number | "">("");
  const [specificAddress, setSpecificAddress] = useState("");

  // Voucher state
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [voucherSuccess, setVoucherSuccess] = useState("");

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "CreditCard" | "EWallet" | "BankTransfer" | "VNPAY" | "MOMO" | "ZALOPAY">("COD");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Cross-selling recommended products
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);
  const [addingToCartId, setAddingToCartId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load provinces on mount
  useEffect(() => {
    fetch("https://provinces.open-api.vn/api/p/")
      .then((res) => {
        if (!res.ok) throw new Error("Can't load provinces");
        return res.json();
      })
      .then((data) => setProvinces(data))
      .catch((err) => console.error("Error loading provinces:", err));
  }, []);

  // Load districts when province changes
  useEffect(() => {
    if (!selectedProvince) {
      setDistricts([]);
      setSelectedDistrict("");
      setWards([]);
      setSelectedWard("");
      return;
    }
    fetch(`https://provinces.open-api.vn/api/p/${selectedProvince}?depth=2`)
      .then((res) => {
        if (!res.ok) throw new Error("Can't load districts");
        return res.json();
      })
      .then((data) => {
        setDistricts(data.districts || []);
        setSelectedDistrict("");
        setWards([]);
        setSelectedWard("");
      })
      .catch((err) => console.error("Error loading districts:", err));
  }, [selectedProvince]);

  // Load wards when district changes
  useEffect(() => {
    if (!selectedDistrict) {
      setWards([]);
      setSelectedWard("");
      return;
    }
    fetch(`https://provinces.open-api.vn/api/d/${selectedDistrict}?depth=2`)
      .then((res) => {
        if (!res.ok) throw new Error("Can't load wards");
        return res.json();
      })
      .then((data) => {
        setWards(data.wards || []);
        setSelectedWard("");
      })
      .catch((err) => console.error("Error loading wards:", err));
  }, [selectedDistrict]);

  // Sync cascading selections to the flat shipping address text box
  useEffect(() => {
    if (selectedAddressType === "custom") {
      const pName = provinces.find((p) => p.code === Number(selectedProvince))?.name || "";
      const dName = districts.find((d) => d.code === Number(selectedDistrict))?.name || "";
      const wName = wards.find((w) => w.code === Number(selectedWard))?.name || "";

      const addressParts = [specificAddress.trim(), wName, dName, pName].filter(Boolean);
      setShippingAddress(addressParts.join(", "));
    }
  }, [selectedProvince, selectedDistrict, selectedWard, specificAddress, provinces, districts, wards, selectedAddressType]);

  // Load cross-selling products
  useEffect(() => {
    setLoadingRecommendations(true);
    apiFetch<{ products: Product[] }>("/products?limit=8")
      .then((res) => {
        // Exclude products that are already in the cart
        const cartProductIds = cartItems.map((item) => item.productId);
        const filtered = res.products.filter((prod) => !cartProductIds.includes(prod.id) && prod.stock > 0);
        // Show at most 3
        setRecommendations(filtered.slice(0, 3));
      })
      .catch((err) => console.error("Error loading recommendations:", err))
      .finally(() => setLoadingRecommendations(false));
  }, [cartItems]);

  // Prefill details if logged in
  useEffect(() => {
    if (user) {
      Promise.resolve().then(() => {
        setCustomerName(user.username);
        if (user.primaryPhone && user.primaryAddress) {
          setCustomerPhone(user.primaryPhone);
          setShippingAddress(user.primaryAddress);
          setSelectedAddressType("primary");
        } else {
          setSelectedAddressType("custom");
        }
      });
    }
  }, [user]);

  const handleAddressTypeChange = (type: "primary" | "secondary" | "custom") => {
    setSelectedAddressType(type);
    if (!user) return;

    if (type === "primary") {
      setCustomerPhone(user.primaryPhone || "");
      setShippingAddress(user.primaryAddress || "");
    } else if (type === "secondary") {
      setCustomerPhone(user.secondaryPhone || "");
      setShippingAddress(user.secondaryAddress || "");
    } else {
      setShippingAddress("");
      setSpecificAddress("");
      setSelectedProvince("");
      setSelectedDistrict("");
      setSelectedWard("");
    }
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    setVoucherError("");
    setVoucherSuccess("");
    setVoucherLoading(true);

    try {
      const res = await apiFetch<{ discountAmount: number; message: string }>(
        `/vouchers/${voucherCode.trim().toUpperCase()}/validate?subtotal=${cartTotal}`
      );
      setDiscountAmount(res.discountAmount);
      setAppliedVoucher(voucherCode.trim().toUpperCase());
      setVoucherSuccess(res.message);
    } catch (err) {
      setVoucherError(err instanceof Error ? err.message : "Áp dụng mã giảm giá thất bại.");
      setDiscountAmount(0);
      setAppliedVoucher(null);
    } finally {
      setVoucherLoading(false);
    }
  };

  const handleAddRecommendToCart = async (prod: Product) => {
    setAddingToCartId(prod.id);
    try {
      await addToCart({
        id: prod.id,
        name: prod.name,
        price: prod.price,
        image: prod.imageUrl
      }, 1);
    } finally {
      setAddingToCartId(null);
    }
  };

  const shippingCost = cartTotal >= 500000 ? 0 : 30000;
  const finalTotal = cartTotal - discountAmount + shippingCost;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setError("Vui lòng nhập đầy đủ thông tin giao hàng.");
      return;
    }

    if (selectedAddressType === "custom" && (!selectedProvince || !selectedDistrict || !selectedWard || !specificAddress.trim())) {
      setError("Vui lòng nhập đầy đủ thông tin Tỉnh/Thành, Quận/Huyện, Phường/Xã và địa chỉ cụ thể.");
      return;
    }

    if (paymentMethod === "CreditCard" && (!cardNumber || !cardExpiry || !cardCvv)) {
      setError("Vui lòng nhập đầy đủ thông tin thẻ tín dụng.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Giỏ hàng của bạn đang trống.");
      return;
    }

    setLoading(true);
    try {
      const orderItemsPayload = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        color: item.color,
        size: item.size,
      }));

      const response = await apiFetch<{ message: string; orderId: string; totalAmount: number }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          customerName,
          customerPhone,
          shippingAddress,
          couponCode: appliedVoucher,
          paymentMethod,
          saveToProfile: user ? saveToProfile : false,
          items: orderItemsPayload,
        }),
      });

      // Update local User auth state if Save to profile is checked
      if (user && saveToProfile) {
        const updatedUser = {
          ...user,
          primaryAddress: shippingAddress.trim(),
          primaryPhone: customerPhone.trim()
        };
        setUser(updatedUser);
        if (localStorage.getItem("ely_user")) {
          localStorage.setItem("ely_user", JSON.stringify(updatedUser));
        } else if (sessionStorage.getItem("ely_user")) {
          sessionStorage.setItem("ely_user", JSON.stringify(updatedUser));
        }
      }

      // If online payment method, request redirect URL and navigate
      if (paymentMethod === "VNPAY" || paymentMethod === "MOMO" || paymentMethod === "ZALOPAY") {
        const paymentRes = await apiFetch<{ paymentUrl: string }>("/payment/create", {
          method: "POST",
          body: JSON.stringify({
            orderId: response.orderId,
            paymentMethod: paymentMethod
          })
        });
        window.location.href = paymentRes.paymentUrl;
      } else {
        // Direct redirect to success page for COD/BankTransfer
        router.push(`/checkout/success?orderId=${response.orderId}&total=${response.totalAmount}&paymentMethod=${paymentMethod}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Đặt hàng thất bại. Vui lòng thử lại sau.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="flex-1 max-w-2xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold text-brand-dark mb-4">Giỏ hàng của bạn đang trống</h2>
        <p className="text-brand-text-secondary mb-8">Vui lòng chọn sản phẩm vào giỏ hàng trước khi thực hiện thanh toán.</p>
        <Link href="/products" className="bg-brand-dark hover:bg-brand-accent text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-md active:scale-95">
          Quay lại cửa hàng
        </Link>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 w-full">
      <div className="mb-8">
        <Link href="/products" className="inline-flex items-center text-sm font-semibold text-brand-text-secondary hover:text-brand-accent transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại xem sản phẩm
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
        {/* Left Column: Checkout Details Form */}
        <div className="lg:col-span-7 space-y-8">
          <FadeIn direction="up">
            <h1 className="text-3xl font-extrabold text-brand-dark mb-8">Thông tin thanh toán</h1>
            
            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium border border-red-100 mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handlePlaceOrder} className="space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-brand-accent/5 space-y-6">
                <h3 className="text-lg font-bold text-brand-dark border-b border-gray-100 pb-3 flex items-center">
                  <Truck className="w-5 h-5 mr-2 text-brand-accent" /> Địa chỉ giao hàng
                </h3>

                {/* Saved Address Selector */}
                {user && (user.primaryAddress || user.secondaryAddress) && (
                  <div className="bg-brand-bg/50 p-4 rounded-[20px] border border-brand-accent/5 space-y-3">
                    <span className="block text-xs font-bold text-brand-dark">Chọn địa chỉ đã lưu:</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {user.primaryAddress && (
                        <label className={`flex items-start p-3 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedAddressType === "primary"
                            ? "border-brand-dark bg-white"
                            : "border-gray-100 bg-white/50 hover:bg-white"
                        }`}>
                          <input
                            type="radio"
                            name="addressSelection"
                            checked={selectedAddressType === "primary"}
                            onChange={() => handleAddressTypeChange("primary")}
                            className="h-4 w-4 text-brand-dark focus:ring-brand-dark border-gray-300 mt-0.5 cursor-pointer"
                          />
                          <div className="ml-2.5 text-[11px] leading-tight">
                            <span className="font-bold text-brand-dark block">Địa chỉ chính</span>
                            <span className="text-brand-text-secondary mt-1 block">{user.primaryPhone}</span>
                            <span className="text-brand-dark truncate block max-w-[200px] mt-0.5" title={user.primaryAddress}>
                              {user.primaryAddress}
                            </span>
                          </div>
                        </label>
                      )}

                      {user.secondaryAddress && (
                        <label className={`flex items-start p-3 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedAddressType === "secondary"
                            ? "border-brand-dark bg-white"
                            : "border-gray-100 bg-white/50 hover:bg-white"
                        }`}>
                          <input
                            type="radio"
                            name="addressSelection"
                            checked={selectedAddressType === "secondary"}
                            onChange={() => handleAddressTypeChange("secondary")}
                            className="h-4 w-4 text-brand-dark focus:ring-brand-dark border-gray-300 mt-0.5 cursor-pointer"
                          />
                          <div className="ml-2.5 text-[11px] leading-tight">
                            <span className="font-bold text-brand-dark block">Địa chỉ phụ</span>
                            <span className="text-brand-text-secondary mt-1 block">{user.secondaryPhone}</span>
                            <span className="text-brand-dark truncate block max-w-[200px] mt-0.5" title={user.secondaryAddress}>
                              {user.secondaryAddress}
                            </span>
                          </div>
                        </label>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddressTypeChange("custom")}
                      className={`text-xs font-bold underline mt-2 block ${
                        selectedAddressType === "custom" ? "text-brand-accent" : "text-brand-dark"
                      }`}
                    >
                      Sử dụng địa chỉ khác
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-brand-dark mb-1">
                      Họ tên người nhận
                    </label>
                    <input
                      type="text"
                      id="name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-semibold text-brand-dark mb-1">
                      Số điện thoại nhận hàng
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      required
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (selectedAddressType !== "custom") setSelectedAddressType("custom");
                      }}
                      placeholder="0987654321"
                      className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Administrative dropdown cascading for custom addresses */}
                {selectedAddressType === "custom" ? (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Province Select */}
                      <div>
                        <label className="block text-xs font-bold text-brand-text-secondary uppercase mb-1">
                          Tỉnh / Thành phố
                        </label>
                        <select
                          required
                          value={selectedProvince}
                          onChange={(e) => setSelectedProvince(e.target.value ? Number(e.target.value) : "")}
                          className="block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark bg-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm cursor-pointer"
                        >
                          <option value="">Chọn Tỉnh / Thành</option>
                          {provinces.map((prov) => (
                            <option key={prov.code} value={prov.code}>
                              {prov.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* District Select */}
                      <div>
                        <label className="block text-xs font-bold text-brand-text-secondary uppercase mb-1">
                          Quận / Huyện
                        </label>
                        <select
                          required
                          disabled={!selectedProvince}
                          value={selectedDistrict}
                          onChange={(e) => setSelectedDistrict(e.target.value ? Number(e.target.value) : "")}
                          className="block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark bg-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm cursor-pointer disabled:bg-gray-50 disabled:opacity-50"
                        >
                          <option value="">Chọn Quận / Huyện</option>
                          {districts.map((dist) => (
                            <option key={dist.code} value={dist.code}>
                              {dist.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Ward Select */}
                      <div>
                        <label className="block text-xs font-bold text-brand-text-secondary uppercase mb-1">
                          Phường / Xã
                        </label>
                        <select
                          required
                          disabled={!selectedDistrict}
                          value={selectedWard}
                          onChange={(e) => setSelectedWard(e.target.value ? Number(e.target.value) : "")}
                          className="block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark bg-white focus:outline-none focus:ring-2 focus:ring-brand-accent text-sm cursor-pointer disabled:bg-gray-50 disabled:opacity-50"
                        >
                          <option value="">Chọn Phường / Xã</option>
                          {wards.map((wd) => (
                            <option key={wd.code} value={wd.code}>
                              {wd.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="specificAddress" className="block text-sm font-semibold text-brand-dark mb-1">
                        Địa chỉ cụ thể (Số nhà, tên đường...)
                      </label>
                      <input
                        type="text"
                        id="specificAddress"
                        required
                        value={specificAddress}
                        onChange={(e) => setSpecificAddress(e.target.value)}
                        placeholder="Số 123, Đường Nguyễn Huệ"
                        className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-semibold text-brand-dark mb-1">
                      Địa chỉ nhận hàng (Đã lưu)
                    </label>
                    <div className="bg-gray-50 p-4 rounded-2xl text-sm text-brand-dark border border-gray-100 font-medium">
                      {shippingAddress}
                    </div>
                  </div>
                )}

                {/* Profile Synchronization Checkbox */}
                {user && selectedAddressType === "custom" && (
                  <div className="flex items-center pt-2">
                    <input
                      type="checkbox"
                      id="syncProfile"
                      checked={saveToProfile}
                      onChange={(e) => setSaveToProfile(e.target.checked)}
                      className="h-4 w-4 text-brand-dark border-gray-300 rounded focus:ring-brand-dark cursor-pointer"
                    />
                    <label htmlFor="syncProfile" className="ml-2.5 block text-xs font-semibold text-brand-dark cursor-pointer leading-tight">
                      Lưu thông tin giao hàng này làm địa chỉ mặc định trong thiết lập hồ sơ
                    </label>
                  </div>
                )}
                
                {user && selectedAddressType !== "custom" && (
                  <p className="text-[10px] text-brand-text-secondary leading-relaxed pl-1">
                    Bạn có thể cập nhật hoặc sửa đổi các địa chỉ cố định tại trang{" "}
                    <Link href="/profile" className="underline text-brand-dark font-bold hover:text-brand-accent">
                      Thiết lập tài khoản
                    </Link>.
                  </p>
                )}
              </div>

              {/* Payment Methods Section */}
              <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-brand-accent/5 space-y-6">
                <h3 className="text-lg font-bold text-brand-dark border-b border-gray-100 pb-3 flex items-center">
                  <CreditCard className="w-5 h-5 mr-2 text-brand-accent" /> Phương thức thanh toán
                </h3>
                
                <div className="grid grid-cols-1 gap-3">
                  {/* COD Option */}
                  <label className={`flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === "COD" ? "border-brand-dark bg-brand-bg/10" : "border-gray-100 hover:bg-gray-50"
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="h-4 w-4 text-brand-dark focus:ring-brand-dark border-gray-300 cursor-pointer"
                    />
                    <Truck className="w-4 h-4 ml-3 text-brand-text-secondary" />
                    <span className="ml-2 block font-semibold text-brand-dark text-sm cursor-pointer">
                      Thanh toán khi nhận hàng (COD)
                    </span>
                  </label>

                  {/* VNPAY Option */}
                  <label className={`flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === "VNPAY" ? "border-brand-dark bg-brand-bg/10" : "border-gray-100 hover:bg-gray-50"
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "VNPAY"}
                      onChange={() => setPaymentMethod("VNPAY")}
                      className="h-4 w-4 text-brand-dark focus:ring-brand-dark border-gray-300 cursor-pointer"
                    />
                    <CreditCard className="w-4 h-4 ml-3 text-brand-text-secondary" />
                    <span className="ml-2 block font-semibold text-brand-dark text-sm cursor-pointer flex-1">
                      Thanh toán qua cổng VNPAY (Thẻ ATM, Visa/Master, QR)
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-brand-accent/20 text-brand-accent rounded-md font-bold uppercase">Mở cổng riêng</span>
                  </label>

                  {/* MoMo Option */}
                  <label className={`flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === "MOMO" ? "border-brand-dark bg-brand-bg/10" : "border-gray-100 hover:bg-gray-50"
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "MOMO"}
                      onChange={() => setPaymentMethod("MOMO")}
                      className="h-4 w-4 text-brand-dark focus:ring-brand-dark border-gray-300 cursor-pointer"
                    />
                    <Wallet className="w-4 h-4 ml-3 text-brand-text-secondary" />
                    <span className="ml-2 block font-semibold text-brand-dark text-sm cursor-pointer flex-1">
                      Ví điện tử MoMo
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-brand-accent/20 text-brand-accent rounded-md font-bold uppercase">Mở cổng riêng</span>
                  </label>

                  {/* ZaloPay Option */}
                  <label className={`flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === "ZALOPAY" ? "border-brand-dark bg-brand-bg/10" : "border-gray-100 hover:bg-gray-50"
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "ZALOPAY"}
                      onChange={() => setPaymentMethod("ZALOPAY")}
                      className="h-4 w-4 text-brand-dark focus:ring-brand-dark border-gray-300 cursor-pointer"
                    />
                    <Wallet className="w-4 h-4 ml-3 text-brand-text-secondary" />
                    <span className="ml-2 block font-semibold text-brand-dark text-sm cursor-pointer flex-1">
                      Ví điện tử ZaloPay
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-brand-accent/20 text-brand-accent rounded-md font-bold uppercase">Mở cổng riêng</span>
                  </label>

                  {/* Bank Transfer Option */}
                  <label className={`flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === "BankTransfer" ? "border-brand-dark bg-brand-bg/10" : "border-gray-100 hover:bg-gray-50"
                  }`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "BankTransfer"}
                      onChange={() => setPaymentMethod("BankTransfer")}
                      className="h-4 w-4 text-brand-dark focus:ring-brand-dark border-gray-300 cursor-pointer"
                    />
                    <Landmark className="w-4 h-4 ml-3 text-brand-text-secondary" />
                    <span className="ml-2 block font-semibold text-brand-dark text-sm cursor-pointer">
                      Chuyển khoản Ngân hàng (Quét mã VietQR)
                    </span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-4 px-4 border border-transparent font-bold rounded-2xl text-white bg-brand-dark hover:bg-brand-accent focus:outline-none transition-colors shadow-lg active:scale-[0.98] disabled:opacity-50 text-sm cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="animate-spin h-5 w-5 text-white" />
                ) : (
                  `Đặt hàng • ${finalTotal.toLocaleString("vi-VN")}₫`
                )}
              </button>
            </form>
          </FadeIn>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <FadeIn direction="up" delay={0.1} className="sticky top-28 bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-brand-accent/5">
            <h2 className="text-xl font-bold text-brand-dark border-b border-gray-100 pb-4 mb-6">Đơn hàng của bạn</h2>
            
            <div className="max-h-[260px] overflow-y-auto pr-2 mb-6 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-4 items-center">
                  <div className="relative w-16 h-20 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-brand-dark truncate">{item.name}</h4>
                    <p className="text-xs text-brand-text-secondary mt-1">
                      {item.color && `Màu: ${item.color}`} {item.size && `| Size: ${item.size}`}
                    </p>
                    <p className="text-xs text-brand-text-secondary mt-1">Số lượng: {item.quantity}</p>
                  </div>
                  <div className="text-sm font-bold text-brand-dark text-right">
                    {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                  </div>
                </div>
              ))}
            </div>

            {/* Voucher apply box */}
            <div className="border-t border-b border-gray-100 py-4 mb-6 space-y-3">
              <span className="block text-xs font-bold text-brand-dark uppercase tracking-wider">Mã khuyến mãi (Voucher)</span>
              
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                    placeholder="Nhập mã ví dụ: ELYNEW"
                    disabled={!!appliedVoucher}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent text-xs disabled:bg-gray-50"
                  />
                </div>
                
                {appliedVoucher ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedVoucher(null);
                      setDiscountAmount(0);
                      setVoucherSuccess("");
                      setVoucherCode("");
                    }}
                    className="px-4 py-2.5 border border-red-200 hover:border-red-500 text-red-500 hover:bg-red-50 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    disabled={voucherLoading || !voucherCode}
                    className="px-5 py-2.5 bg-brand-dark hover:bg-brand-accent text-white text-xs font-bold rounded-xl transition-colors disabled:opacity-50 cursor-pointer flex items-center"
                  >
                    {voucherLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Áp dụng"}
                  </button>
                )}
              </div>

              {voucherError && <p className="text-red-500 text-[11px] font-semibold pl-1">{voucherError}</p>}
              {voucherSuccess && <p className="text-emerald-600 text-[11px] font-semibold pl-1">{voucherSuccess}</p>}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm text-brand-text-secondary">
                <span>Tạm tính</span>
                <span className="font-medium text-brand-dark">{cartTotal.toLocaleString("vi-VN")}₫</span>
              </div>
              
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-emerald-600 font-semibold">
                  <span className="flex items-center"><Sparkles className="w-4 h-4 mr-1 text-emerald-500" /> Giảm giá ({appliedVoucher})</span>
                  <span>-{discountAmount.toLocaleString("vi-VN")}₫</span>
                </div>
              )}

              <div className="flex justify-between text-sm text-brand-text-secondary">
                <span>Phí vận chuyển</span>
                <span className="font-medium text-brand-dark">
                  {shippingCost === 0 ? "Miễn phí" : `${shippingCost.toLocaleString("vi-VN")}₫`}
                </span>
              </div>
              
              <div className="border-t border-gray-100 pt-4 flex justify-between font-extrabold text-brand-dark text-lg">
                <span>Tổng cộng</span>
                <span>{finalTotal.toLocaleString("vi-VN")}₫</span>
              </div>
            </div>

            <div className="mt-8 border-t border-gray-100 pt-6 flex items-center text-xs text-brand-text-secondary leading-relaxed">
              <ShieldCheck className="w-5 h-5 mr-3 text-emerald-500 flex-shrink-0" />
              <span>Ely cam kết bảo mật tuyệt đối thông tin thanh toán và giao hàng của khách hàng.</span>
            </div>
          </FadeIn>
        </div>
      </div>

      {/* Cross-selling (Bán chéo) panel */}
      {recommendations.length > 0 && (
        <FadeIn direction="up" className="mt-16 bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm space-y-6">
          <div className="flex items-center gap-1.5 border-b border-gray-100 pb-4">
            <Sparkles className="w-5 h-5 text-brand-accent" />
            <h3 className="text-xl font-bold text-brand-dark">Có thể bạn cũng thích</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {recommendations.map((prod) => (
              <div key={prod.id} className="flex gap-4 items-center bg-brand-bg/30 p-4 rounded-2xl border border-brand-accent/5 hover:shadow-md transition-all">
                <div className="relative w-16 h-20 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 shadow-sm border border-gray-100">
                  <Image
                    src={prod.imageUrl}
                    alt={prod.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-brand-dark truncate">{prod.name}</h4>
                  <p className="text-xs font-black text-brand-accent mt-1">{prod.price.toLocaleString("vi-VN")}₫</p>
                  
                  <button
                    type="button"
                    disabled={addingToCartId === prod.id}
                    onClick={() => handleAddRecommendToCart(prod)}
                    className="inline-flex items-center text-[10px] font-bold text-brand-dark bg-white border border-gray-200 hover:border-brand-dark px-2.5 py-1.5 rounded-lg mt-2 transition-colors cursor-pointer"
                  >
                    {addingToCartId === prod.id ? (
                      <Loader2 className="w-3 h-3 animate-spin mr-1" />
                    ) : (
                      <Plus className="w-3 h-3 mr-1" />
                    )}
                    Thêm vào giỏ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      )}
    </main>
  );
}
