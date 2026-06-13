"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth, type User } from "@/context/AuthContext";
import { apiFetch, BACKEND_URL } from "@/utils/api";
import { 
  Loader2, 
  LogOut, 
  Package, 
  User as UserIcon, 
  Camera, 
  Upload, 
  CheckCircle2, 
  ShieldAlert, 
  Settings, 
  Lock, 
  AlertCircle,
  Truck,
  ShoppingBag
} from "lucide-react";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/FadeIn";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";

const getMembershipDetails = (points: number = 0) => {
  if (points < 100) {
    return {
      tierName: "Đồng",
      badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
      nextTier: "Bạc",
      pointsToNext: 100 - points,
      progress: (points / 100) * 100,
    };
  } else if (points < 500) {
    return {
      tierName: "Bạc",
      badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
      nextTier: "Vàng",
      pointsToNext: 500 - points,
      progress: ((points - 100) / 400) * 100,
    };
  } else if (points < 1000) {
    return {
      tierName: "Vàng",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      nextTier: "Bạch Kim",
      pointsToNext: 1000 - points,
      progress: ((points - 500) / 500) * 100,
    };
  } else {
    return {
      tierName: "Bạch Kim",
      badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
      nextTier: null,
      pointsToNext: 0,
      progress: 100,
    };
  }
};

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  color?: string;
  size?: string;
  product?: {
    name: string;
    imageUrl: string;
  };
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  totalAmount: number;
  orderDate: string;
  status: string;
  paymentMethod?: string;
  paymentStatus?: string;
  orderItems: OrderItem[];
}

export default function ProfilePage() {
  const { user, logout, setUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();

  const handleReorder = (item: OrderItem) => {
    if (!item.product) return;
    addToCart(
      {
        id: item.productId,
        name: item.product.name,
        price: item.price,
        image: item.product.imageUrl,
      },
      item.quantity,
      item.color || "Default",
      item.size || "M"
    );
    setIsCartOpen(true);
  };

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState<"orders" | "settings" | "purchased">("orders");

  // Edit details form state
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  
  // Shipping details form state
  const [primaryAddress, setPrimaryAddress] = useState("");
  const [primaryPhone, setPrimaryPhone] = useState("");
  const [secondaryAddress, setSecondaryAddress] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  
  // UI states for settings form
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsSuccess, setSettingsSuccess] = useState("");

  // UI states for email verification resending
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState("");
  const [verifyError, setVerifyError] = useState("");

  // Avatar upload states
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasFetchedProfile = useRef(false);

  // Fetch latest profile details from backend database to ensure sync
  useEffect(() => {
    if (authLoading || !user || hasFetchedProfile.current) return;

    hasFetchedProfile.current = true;
    apiFetch<User>("/users/profile")
      .then((latestUser) => {
        setUser(latestUser);
        
        // Sync with storage
        if (localStorage.getItem("ely_user")) {
          localStorage.setItem("ely_user", JSON.stringify(latestUser));
        } else if (sessionStorage.getItem("ely_user")) {
          sessionStorage.setItem("ely_user", JSON.stringify(latestUser));
        }
      })
      .catch((err) => {
        console.error("Error fetching latest profile details:", err);
      });
  }, [user, authLoading, setUser]);

  // Sync inputs with user object when it changes
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    Promise.resolve().then(() => {
      setUsername(user.username);
      setEmail(user.email);
      setPrimaryAddress(user.primaryAddress || "");
      setPrimaryPhone(user.primaryPhone || "");
      setSecondaryAddress(user.secondaryAddress || "");
      setSecondaryPhone(user.secondaryPhone || "");
    });
  }, [user, authLoading, router]);

  // Load user order history
  useEffect(() => {
    if (authLoading || !user) return;

    setLoadingOrders(true);
    apiFetch<Order[]>("/orders/my-orders")
      .then((data) => {
        setOrders(data);
      })
      .catch((err) => {
        console.error("Error loading profile orders:", err);
      })
      .finally(() => setLoadingOrders(false));
  }, [user, authLoading]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status.trim().toLowerCase()) {
      case "pending":
        return "bg-amber-50 text-amber-600 border-amber-100";
      case "processing":
        return "bg-blue-50 text-blue-600 border-blue-100";
      case "shipped":
        return "bg-cyan-50 text-cyan-600 border-cyan-100";
      case "delivered":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "paymentreceived":
        return "bg-violet-50 text-violet-600 border-violet-100";
      case "cancelled":
        return "bg-red-50 text-red-600 border-red-100";
      default:
        return "bg-gray-50 text-gray-600 border-gray-100";
    }
  };

  const translateStatus = (status: string) => {
    switch (status.trim().toLowerCase()) {
      case "pending": return "Chờ xử lý";
      case "processing": return "Đang xử lý";
      case "shipped": return "Đang vận chuyển";
      case "delivered": return "Đã giao hàng";
      case "paymentreceived": return "Đã nhận tiền";
      case "cancelled": return "Đã hủy";
      default: return status;
    }
  };

  // Resend verification email
  const handleResendVerification = async () => {
    if (!user) return;
    setVerifyLoading(true);
    setVerifySuccess("");
    setVerifyError("");
    try {
      await apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: user.email }),
      });
      setVerifySuccess("Đã gửi email xác thực thành công. Vui lòng kiểm tra hộp thư của bạn.");
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : "Gửi email xác thực thất bại. Vui lòng thử lại.");
    } finally {
      setVerifyLoading(false);
    }
  };

  // Upload Avatar handler
  const uploadAvatarFile = async (file: File) => {
    if (!file) return;

    // Validate size (<= 5MB)
    const maxFileSize = 5 * 1024 * 1024;
    if (file.size > maxFileSize) {
      setAvatarError("Kích thước file không được quá 5MB.");
      return;
    }

    // Validate format
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setAvatarError("Định dạng file không hợp lệ. Chỉ chấp nhận JPG, JPEG, PNG, WEBP.");
      return;
    }

    setAvatarLoading(true);
    setAvatarError("");
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      // Direct call since apiFetch expects JSON headers by default
      const token = localStorage.getItem("ely_token") || sessionStorage.getItem("ely_token");
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`${BACKEND_URL}/api/users/profile/avatar`, {
        method: "POST",
        body: formData,
        headers: headers,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Tải ảnh đại diện thất bại.");
      }

      const data = await res.json();
      
      // Update AuthContext state
      if (user) {
        const updatedUser = { ...user, avatarUrl: data.avatarUrl };
        setUser(updatedUser);
        if (localStorage.getItem("ely_user")) {
          localStorage.setItem("ely_user", JSON.stringify(updatedUser));
        } else if (sessionStorage.getItem("ely_user")) {
          sessionStorage.setItem("ely_user", JSON.stringify(updatedUser));
        }
      }
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : "Có lỗi xảy ra khi tải ảnh đại diện.");
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadAvatarFile(e.target.files[0]);
    }
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadAvatarFile(e.dataTransfer.files[0]);
    }
  };

  // Settings Save handler
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError("");
    setSettingsSuccess("");

    if (!username.trim() || !email.trim()) {
      setSettingsError("Tên đăng nhập và Email không được để trống.");
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        setSettingsError("Vui lòng nhập mật khẩu hiện tại để đổi sang mật khẩu mới.");
        return;
      }
      if (newPassword.length < 6) {
        setSettingsError("Mật khẩu mới phải có tối thiểu 6 ký tự.");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setSettingsError("Mật khẩu xác nhận không khớp.");
        return;
      }
    }

    setSettingsLoading(true);
    try {
      const payload: {
        username: string;
        email: string;
        currentPassword?: string;
        newPassword?: string;
        primaryAddress: string;
        primaryPhone: string;
        secondaryAddress: string;
        secondaryPhone: string;
      } = {
        username: username.trim(),
        email: email.trim(),
        primaryAddress: primaryAddress.trim(),
        primaryPhone: primaryPhone.trim(),
        secondaryAddress: secondaryAddress.trim(),
        secondaryPhone: secondaryPhone.trim(),
      };

      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await apiFetch<{ message: string; user: User }>("/users/profile", {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      // Update context and storage
      setUser(res.user);
      if (localStorage.getItem("ely_user")) {
        localStorage.setItem("ely_user", JSON.stringify(res.user));
      } else if (sessionStorage.getItem("ely_user")) {
        sessionStorage.setItem("ely_user", JSON.stringify(res.user));
      }

      setSettingsSuccess("Cập nhật thông tin thành công!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : "Cập nhật thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.");
    } finally {
      setSettingsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin w-12 h-12 text-brand-accent" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirecting...
  }

  const userAvatarSrc = user.avatarUrl 
    ? (user.avatarUrl.startsWith("http") ? user.avatarUrl : `${BACKEND_URL}${user.avatarUrl}`)
    : null;

  return (
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
        {/* Left Side: Profile Info Card */}
        <div className="lg:col-span-4">
          <FadeIn direction="up" className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-brand-accent/5 sticky top-28 space-y-6">
            <div className="flex flex-col items-center text-center pb-6 border-b border-gray-100">
              
              {/* Avatar Drag & Drop zone */}
              <div 
                className={`relative w-28 h-28 rounded-full mb-4 group overflow-hidden border-2 cursor-pointer transition-all duration-300 ${
                  dragActive ? "border-brand-accent scale-105" : "border-brand-accent/20"
                }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                {userAvatarSrc ? (
                  <img 
                    src={userAvatarSrc} 
                    alt={user.username} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-brand-bg/40 flex items-center justify-center text-brand-dark">
                    <UserIcon className="w-12 h-12" />
                  </div>
                )}

                {/* Hover Camera overlay */}
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity duration-300">
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-semibold">Tải ảnh lên</span>
                </div>

                {/* Drag drop overlay indicator */}
                {dragActive && (
                  <div className="absolute inset-0 bg-brand-accent/80 flex flex-col items-center justify-center text-white z-10">
                    <Upload className="w-6 h-6 animate-pulse" />
                    <span className="text-[10px] font-semibold mt-1">Thả ảnh tại đây</span>
                  </div>
                )}

                {/* Uploading loading screen */}
                {avatarLoading && (
                  <div className="absolute inset-0 bg-white/85 flex items-center justify-center z-10">
                    <Loader2 className="w-6 h-6 text-brand-accent animate-spin" />
                  </div>
                )}
              </div>

              {/* Hidden file input */}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/png, image/jpeg, image/jpg, image/webp"
                className="hidden" 
              />

              {avatarError && (
                <p className="text-rose-600 text-xs font-semibold mt-1 mb-2 px-2 text-center">{avatarError}</p>
              )}

              <h2 className="text-xl font-extrabold text-brand-dark">{user.username}</h2>
              <p className="text-sm text-brand-text-secondary mt-1">{user.email}</p>
              <span className="mt-3 px-3 py-1 bg-brand-accent/15 text-brand-accent text-xs font-bold rounded-full uppercase">
                {user.role}
              </span>

              {/* Membership & Reward Points Card */}
              {user.role === "Customer" && (() => {
                const points = user.rewardPoints || 0;
                const { tierName, badgeClass, nextTier, pointsToNext, progress } = getMembershipDetails(points);
                return (
                  <div className="w-full mt-6 bg-brand-bg/30 p-4 rounded-2xl border border-brand-accent/5 text-left space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-brand-text-secondary">Thành viên Ely</span>
                      <span className={`px-2.5 py-0.5 border text-[10px] font-black rounded-full uppercase ${badgeClass}`}>
                        Hạng {tierName}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-brand-text-secondary font-bold block uppercase">Điểm tích lũy</span>
                      <span className="text-2xl font-black text-brand-dark">{points.toLocaleString()} <span className="text-xs font-bold text-brand-text-secondary">điểm</span></span>
                    </div>
                    {nextTier && (
                      <div className="space-y-1.5 pt-1 border-t border-brand-accent/5">
                        <div className="flex justify-between text-[10px] font-bold text-brand-dark">
                          <span>Thăng hạng {nextTier}</span>
                          <span className="text-brand-text-secondary">Cần thêm {pointsToNext} điểm</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-accent rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Email Verification Banner */}
            {!user.isEmailVerified && (
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-xs text-rose-700 space-y-2">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Email chưa xác thực</span>
                    <p className="mt-0.5 text-rose-600 leading-relaxed">
                      Tài khoản của bạn chưa xác thực email. Vui lòng kiểm tra hộp thư hoặc bấm gửi lại.
                    </p>
                  </div>
                </div>
                
                {verifySuccess && <p className="text-emerald-600 font-semibold">{verifySuccess}</p>}
                {verifyError && <p className="text-rose-600 font-semibold">{verifyError}</p>}

                <button
                  onClick={handleResendVerification}
                  disabled={verifyLoading}
                  className="w-full flex items-center justify-center py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 text-[11px] cursor-pointer"
                >
                  {verifyLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : null}
                  Gửi lại email xác thực
                </button>
              </div>
            )}

            {user.isEmailVerified && (
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3 text-xs text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span className="font-semibold">Tài khoản đã được bảo mật qua Email</span>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center py-3.5 border border-red-200 text-red-500 rounded-2xl font-bold transition-all hover:bg-red-50 active:scale-[0.98] text-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4 mr-2" /> Đăng xuất tài khoản
            </button>
          </FadeIn>
        </div>

        {/* Right Side: Tab interface (Orders vs Settings) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs header */}
          <div className="flex gap-4 border-b border-gray-200 pb-2">
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex items-center gap-2 pb-3 text-base font-extrabold transition-all border-b-2 px-1 cursor-pointer focus:outline-none ${
                activeTab === "orders"
                  ? "border-brand-accent text-brand-dark"
                  : "border-transparent text-brand-text-secondary hover:text-brand-dark"
              }`}
            >
              <Package className="w-5 h-5" /> Lịch sử mua hàng
            </button>
            <button
              onClick={() => setActiveTab("purchased")}
              className={`flex items-center gap-2 pb-3 text-base font-extrabold transition-all border-b-2 px-1 cursor-pointer focus:outline-none ${
                activeTab === "purchased"
                  ? "border-brand-accent text-brand-dark"
                  : "border-transparent text-brand-text-secondary hover:text-brand-dark"
              }`}
            >
              <ShoppingBag className="w-5 h-5" /> Sản phẩm đã mua
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`flex items-center gap-2 pb-3 text-base font-extrabold transition-all border-b-2 px-1 cursor-pointer focus:outline-none ${
                activeTab === "settings"
                  ? "border-brand-accent text-brand-dark"
                  : "border-transparent text-brand-text-secondary hover:text-brand-dark"
              }`}
            >
              <Settings className="w-5 h-5" /> Thiết lập tài khoản
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "orders" ? (
            <FadeIn direction="up" delay={0.05} key="orders-tab">
              {loadingOrders ? (
                <div className="flex justify-center items-center py-20 bg-white rounded-[32px] border border-brand-accent/5">
                  <Loader2 className="animate-spin w-10 h-10 text-brand-accent" />
                </div>
              ) : orders.length === 0 ? (
                <div className="bg-white p-12 rounded-[32px] text-center border border-brand-accent/5 flex flex-col items-center">
                  <Package className="w-16 h-16 text-gray-300 mb-4" />
                  <h3 className="text-lg font-bold text-brand-dark mb-2">Bạn chưa có đơn hàng nào</h3>
                  <p className="text-sm text-brand-text-secondary mb-8 max-w-sm mx-auto">
                    Hãy bắt đầu mua sắm những sản phẩm tuyệt vời của Ely ngay hôm nay!
                  </p>
                  <Link href="/products" className="bg-brand-dark hover:bg-brand-accent text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-md active:scale-95 text-sm cursor-pointer">
                    Khám phá ngay
                  </Link>
                </div>
              ) : (
                <StaggerContainer className="space-y-6">
                  {orders.map((order) => (
                    <StaggerItem key={order.id} className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-brand-accent/5 space-y-4">
                      {/* Header */}
                      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-gray-100 pb-4">
                        <div>
                          <span className="text-xs text-brand-text-secondary">Mã đơn hàng</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <h4 className="text-sm font-bold text-brand-dark">{order.id}</h4>
                            <Link 
                              href={`/profile/orders/${order.id}`}
                              className="text-xs font-bold text-brand-accent hover:underline flex items-center gap-0.5 cursor-pointer"
                            >
                              (Xem chi tiết)
                            </Link>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`px-3.5 py-1 border text-xs font-bold rounded-full ${getStatusBadgeClass(order.status)}`}>
                            {translateStatus(order.status)}
                          </span>
                          <div className="text-right">
                            <span className="text-xs text-brand-text-secondary block">Ngày mua</span>
                            <span className="text-sm font-medium text-brand-dark">
                              {new Date(order.orderDate).toLocaleDateString("vi-VN", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-3.5 pt-2">
                        {order.orderItems.map((item) => {
                          const itemImgSrc = item.product?.imageUrl
                            ? (item.product.imageUrl.startsWith("http") ? item.product.imageUrl : `${BACKEND_URL}${item.product.imageUrl}`)
                            : null;
                          return (
                            <div key={item.id} className="flex gap-4 items-center">
                              {itemImgSrc && (
                                <div className="relative w-12 h-16 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                                  <Image
                                    src={itemImgSrc}
                                    alt={item.product?.name || "Product"}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <h5 className="text-sm font-bold text-brand-dark truncate">
                                  {item.product?.name || "Sản phẩm"}
                                </h5>
                                <p className="text-xs text-brand-text-secondary mt-0.5">
                                  {item.color && `Màu: ${item.color}`} {item.size && ` | Size: ${item.size}`} | SL: {item.quantity}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-sm font-bold text-brand-dark text-right">
                                  {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                                </div>
                                <button
                                  onClick={() => handleReorder(item)}
                                  className="px-3 py-1.5 bg-brand-bg hover:bg-brand-accent/15 text-brand-dark hover:text-brand-accent rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1 border border-brand-accent/5"
                                  title="Thêm lại vào giỏ hàng"
                                >
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                  <span>Đặt lại</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer */}
                      <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-sm font-extrabold text-brand-dark">
                        <span className="text-brand-text-secondary font-medium">Tổng thanh toán</span>
                        <span className="text-lg text-brand-dark">{order.totalAmount.toLocaleString("vi-VN")}₫</span>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}
            </FadeIn>
          ) : activeTab === "purchased" ? (
            <FadeIn direction="up" delay={0.05} key="purchased-tab">
              {(() => {
                // Filter orders to extract products from paid/shipped/processing/delivered orders
                const paidOrders = orders.filter(
                  (o) =>
                    o.paymentStatus === "Paid" ||
                    o.status.trim().toLowerCase() === "paymentreceived" ||
                    o.status.trim().toLowerCase() === "delivered" ||
                    o.status.trim().toLowerCase() === "shipped" ||
                    o.status.trim().toLowerCase() === "processing"
                );

                const purchasedProductsMap = new Map<
                  string,
                  {
                    id: string;
                    name: string;
                    imageUrl: string;
                    price: number;
                    purchaseDate: string;
                  }
                >();

                paidOrders.forEach((order) => {
                  order.orderItems.forEach((item) => {
                    if (item.product && !purchasedProductsMap.has(item.productId)) {
                      purchasedProductsMap.set(item.productId, {
                        id: item.productId,
                        name: item.product.name,
                        imageUrl: item.product.imageUrl,
                        price: item.price,
                        purchaseDate: order.orderDate
                      });
                    }
                  });
                });

                const purchasedProducts = Array.from(purchasedProductsMap.values());

                if (purchasedProducts.length === 0) {
                  return (
                    <div className="bg-white p-12 rounded-[32px] text-center border border-brand-accent/5 flex flex-col items-center">
                      <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
                      <h3 className="text-lg font-bold text-brand-dark mb-2">Bạn chưa mua sản phẩm nào</h3>
                      <p className="text-sm text-brand-text-secondary mb-8 max-w-sm mx-auto">
                        Hãy chọn mua các sản phẩm chất lượng từ Ely để trải nghiệm ngay hôm nay!
                      </p>
                      <Link
                        href="/products"
                        className="bg-brand-dark hover:bg-brand-accent text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-md active:scale-95 text-sm cursor-pointer"
                      >
                        Khám phá cửa hàng
                      </Link>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {purchasedProducts.map((prod) => {
                      const itemImgSrc = prod.imageUrl
                        ? prod.imageUrl.startsWith("http")
                          ? prod.imageUrl
                          : `${BACKEND_URL}${prod.imageUrl}`
                        : null;
                      return (
                        <div
                          key={prod.id}
                          className="bg-white rounded-[24px] overflow-hidden border border-brand-accent/5 p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-300"
                        >
                          <div className="space-y-3">
                            {itemImgSrc && (
                              <div className="relative aspect-[3/4] w-full bg-gray-50 rounded-[16px] overflow-hidden group">
                                <Image
                                  src={itemImgSrc}
                                  alt={prod.name}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              </div>
                            )}
                            <div>
                              <span className="text-[10px] text-brand-accent font-bold uppercase block mb-1">
                                Đã mua ngày{" "}
                                {new Date(prod.purchaseDate).toLocaleDateString("vi-VN", {
                                  day: "numeric",
                                  month: "short"
                                })}
                              </span>
                              <h4 className="font-extrabold text-brand-dark text-sm leading-snug line-clamp-2 min-h-[40px]">
                                {prod.name}
                              </h4>
                              <p className="text-brand-accent font-black text-sm mt-1">
                                {prod.price.toLocaleString("vi-VN")}₫
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2">
                            <Link
                              href={`/products/${prod.id}`}
                              className="text-center bg-brand-dark hover:bg-brand-accent text-white py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                            >
                              Mua lại
                            </Link>
                            <Link
                              href={`/products/${prod.id}#reviews-section`}
                              className="text-center border border-gray-200 hover:border-brand-dark text-brand-dark py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                            >
                              Viết đánh giá
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </FadeIn>
          ) : (
            <FadeIn direction="up" delay={0.05} key="settings-tab" className="bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm">
              <h3 className="text-lg font-bold text-brand-dark mb-6">Cập nhật thông tin hồ sơ</h3>

              {settingsError && (
                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium border border-red-100 mb-6 flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <span>{settingsError}</span>
                </div>
              )}

              {settingsSuccess && (
                <div className="bg-emerald-50 text-emerald-600 px-4 py-3 rounded-2xl text-sm font-medium border border-emerald-100 mb-6 flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{settingsSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="settings-username" className="block text-sm font-semibold text-brand-dark mb-1">
                      Tên đăng nhập
                    </label>
                    <input
                      id="settings-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="settings-email" className="block text-sm font-semibold text-brand-dark mb-1">
                      Địa chỉ Email
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                    />
                    <p className="text-[10px] text-brand-text-secondary mt-1">
                      Thay đổi email sẽ yêu cầu bạn xác thực lại tài khoản.
                    </p>
                  </div>
                </div>

                {/* Shipping Addresses Section */}
                <div className="border-t border-gray-100 pt-6 space-y-4">
                  <div className="flex items-center gap-2 text-brand-dark font-extrabold mb-1">
                    <Truck className="w-4 h-4 text-brand-accent" />
                    <h4>Sổ địa chỉ giao hàng</h4>
                  </div>
                  
                  <div className="bg-brand-bg/30 p-4 rounded-2xl border border-brand-accent/5 space-y-4">
                    <h5 className="font-bold text-sm text-brand-dark flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" /> Địa chỉ chính
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-1">
                        <label htmlFor="settings-primary-phone" className="block text-xs font-semibold text-brand-dark mb-1">
                          Số điện thoại chính
                        </label>
                        <input
                          id="settings-primary-phone"
                          type="tel"
                          value={primaryPhone}
                          onChange={(e) => setPrimaryPhone(e.target.value)}
                          className="appearance-none block w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent transition-all text-xs"
                          placeholder="0987xxxxxx"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="settings-primary-address" className="block text-xs font-semibold text-brand-dark mb-1">
                          Địa chỉ giao hàng chính
                        </label>
                        <input
                          id="settings-primary-address"
                          type="text"
                          value={primaryAddress}
                          onChange={(e) => setPrimaryAddress(e.target.value)}
                          className="appearance-none block w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent transition-all text-xs"
                          placeholder="Số nhà, tên đường, quận/huyện, tỉnh thành..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-brand-bg/30 p-4 rounded-2xl border border-brand-accent/5 space-y-4">
                    <h5 className="font-bold text-sm text-brand-dark flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-text-secondary" /> Địa chỉ phụ
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-1">
                        <label htmlFor="settings-secondary-phone" className="block text-xs font-semibold text-brand-dark mb-1">
                          Số điện thoại phụ
                        </label>
                        <input
                          id="settings-secondary-phone"
                          type="tel"
                          value={secondaryPhone}
                          onChange={(e) => setSecondaryPhone(e.target.value)}
                          className="appearance-none block w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent transition-all text-xs"
                          placeholder="0987xxxxxx"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="settings-secondary-address" className="block text-xs font-semibold text-brand-dark mb-1">
                          Địa chỉ giao hàng phụ
                        </label>
                        <input
                          id="settings-secondary-address"
                          type="text"
                          value={secondaryAddress}
                          onChange={(e) => setSecondaryAddress(e.target.value)}
                          className="appearance-none block w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent transition-all text-xs"
                          placeholder="Số nhà, tên đường, quận/huyện, tỉnh thành..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-6 space-y-4">
                  <div className="flex items-center gap-2 text-brand-dark font-extrabold mb-1">
                    <Lock className="w-4 h-4 text-brand-accent" />
                    <h4>Thay đổi mật khẩu (Tùy chọn)</h4>
                  </div>
                  <p className="text-xs text-brand-text-secondary mb-4">
                    Nếu muốn thay đổi mật khẩu, vui lòng điền các trường bên dưới. Đổi mật khẩu bắt buộc phải nhập Mật khẩu hiện tại để xác minh.
                  </p>

                  <div>
                    <label htmlFor="settings-current-password" className="block text-sm font-semibold text-brand-dark mb-1">
                      Mật khẩu hiện tại
                    </label>
                    <input
                      id="settings-current-password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                      placeholder="Nhập mật khẩu hiện tại nếu cần đổi mật khẩu"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="settings-new-password" className="block text-sm font-semibold text-brand-dark mb-1">
                        Mật khẩu mới
                      </label>
                      <input
                        id="settings-new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                        placeholder="Tối thiểu 6 ký tự"
                      />
                    </div>

                    <div>
                      <label htmlFor="settings-confirm-password" className="block text-sm font-semibold text-brand-dark mb-1">
                        Xác nhận mật khẩu mới
                      </label>
                      <input
                        id="settings-confirm-password"
                        type="password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={settingsLoading}
                  className="w-full flex items-center justify-center py-3.5 bg-brand-dark hover:bg-brand-accent text-white rounded-2xl font-bold transition-all shadow-md disabled:opacity-50 text-sm cursor-pointer"
                >
                  {settingsLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : null}
                  Lưu thay đổi thiết lập
                </button>
              </form>
            </FadeIn>
          )}
        </div>
      </div>
    </main>
  );
}
