"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch, BACKEND_URL } from "@/utils/api";
import { useAuth } from "@/context/AuthContext";
import { 
  Loader2, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Truck, 
  PackageCheck, 
  AlertCircle, 
  MapPin, 
  Phone, 
  User as UserIcon, 
  Calendar, 
  HelpCircle,
  ShoppingBag,
  Banknote
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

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
  discountAmount: number;
  shippingFee: number;
  couponCode?: string;
  orderDate: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  orderItems: OrderItem[];
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    const fetchOrder = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch<Order>(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        console.error("Error loading order details:", err);
        setError(err instanceof Error ? err.message : "Không thể tải chi tiết đơn hàng");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      Promise.resolve().then(fetchOrder);
    }
  }, [id, user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin w-12 h-12 text-brand-accent" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <main className="flex-1 max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="bg-red-50 text-red-600 p-6 rounded-3xl border border-red-100 flex flex-col items-center gap-3">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <h3 className="text-lg font-bold">Lỗi truy cập đơn hàng</h3>
          <p className="text-sm font-medium">{error || "Không tìm thấy đơn hàng hoặc bạn không có quyền xem đơn hàng này."}</p>
        </div>
        <Link 
          href="/profile" 
          className="inline-flex items-center gap-2 bg-brand-dark hover:bg-brand-accent text-white px-6 py-3 rounded-full font-bold transition-all shadow-md text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại trang cá nhân
        </Link>
      </main>
    );
  }

  // Calculate timelines
  const statusLower = order.status.trim().toLowerCase();
  const isCOD = order.paymentMethod === "COD";

  const baseSteps = [
    { label: "Đã xác nhận", desc: "Đơn hàng đã được xác nhận thành công", icon: Clock, completed: false, active: false },
    { label: "Đã gửi hàng", desc: "Sản phẩm đã được chuẩn bị xong", icon: CheckCircle2, completed: false, active: false },
    { label: "Đang vận chuyển", desc: "Đơn hàng đang trên đường giao tới bạn", icon: Truck, completed: false, active: false },
    { label: "Đã giao", desc: "Đã giao hàng thành công", icon: PackageCheck, completed: false, active: false },
  ];
  const codStep = { label: "Đã nhận tiền", desc: "Người bán đã xác nhận nhận được tiền mặt — điểm thưởng đã được cộng", icon: Banknote, completed: false, active: false };

  let timelineSteps = isCOD ? [...baseSteps, { ...codStep }] : [...baseSteps];

  if (statusLower === "pending") {
    timelineSteps[0].active = true;
  } else if (statusLower === "processing") {
    timelineSteps[0].completed = true;
    timelineSteps[1].active = true;
  } else if (statusLower === "shipped") {
    timelineSteps[0].completed = true;
    timelineSteps[1].completed = true;
    timelineSteps[2].completed = true;
    timelineSteps[3].active = true;
  } else if (statusLower === "delivered") {
    timelineSteps[0].completed = true;
    timelineSteps[1].completed = true;
    timelineSteps[2].completed = true;
    timelineSteps[3].completed = true;
    if (isCOD) {
      // Awaiting cash collection confirmation
      timelineSteps[4].active = true;
    }
  } else if (statusLower === "paymentreceived") {
    timelineSteps[0].completed = true;
    timelineSteps[1].completed = true;
    timelineSteps[2].completed = true;
    timelineSteps[3].completed = true;
    if (isCOD) {
      timelineSteps[4].completed = true;
    }
  }

  const isCancelled = statusLower === "cancelled";

  return (
    <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 w-full space-y-8 text-brand-dark">
      {/* Header & Back Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <Link 
            href="/profile" 
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại trang cá nhân
          </Link>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Chi tiết đơn hàng</h1>
          <p className="text-xs text-brand-text-secondary">
            Mã đơn hàng: <strong className="text-brand-dark font-mono text-sm">{order.id}</strong>
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-white px-5 py-2.5 rounded-2xl border border-brand-accent/5 shadow-sm text-xs font-bold">
          <Calendar className="w-4 h-4 text-brand-accent" />
          <span>
            {new Date(order.orderDate).toLocaleString("vi-VN", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            })}
          </span>
        </div>
      </div>

      {/* Cancelled Banner */}
      {isCancelled && (
        <div className="bg-red-50 border border-red-100 rounded-3xl p-5 md:p-6 flex items-start gap-4 text-red-700">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-extrabold text-sm md:text-base">Đơn hàng này đã bị hủy</h4>
            <p className="text-xs text-red-600 mt-1 leading-relaxed">
              Yêu cầu đặt hàng của bạn đã bị hủy bỏ. Vui lòng liên hệ bộ phận hỗ trợ khách hàng nếu bạn cần thêm thông tin chi tiết.
            </p>
          </div>
        </div>
      )}

      {/* Timeline Delivery Status */}
      {!isCancelled && (
        <div className="bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm space-y-6">
          <h3 className="text-base font-bold">Trạng thái giao hàng</h3>
          
          <div className={`relative grid grid-cols-1 gap-6 pt-4 ${isCOD ? "md:grid-cols-5" : "md:grid-cols-4"}`}>
            {timelineSteps.map((step, idx) => {
              const StepIcon = step.icon;
              return (
                <div key={idx} className="flex md:flex-col gap-4 items-start text-left relative">
                  {/* Connect Line */}
                  {idx < 3 && (
                    <div className="hidden md:block absolute left-7 top-7 right-0 h-1 bg-gray-100 -mr-6 z-0">
                      <div 
                        className="h-full bg-brand-accent transition-all duration-700" 
                        style={{ width: step.completed ? "100%" : "0%" }}
                      />
                    </div>
                  )}

                  {/* Icon Badge */}
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 z-10 border transition-all ${
                    step.completed 
                      ? "bg-brand-accent/15 border-brand-accent text-brand-accent shadow-sm" 
                      : step.active
                      ? "bg-amber-50 border-amber-300 text-amber-500 animate-pulse shadow-sm"
                      : "bg-gray-50 border-gray-100 text-gray-400"
                  }`}>
                    <StepIcon className="w-6 h-6" />
                  </div>

                  {/* Text details */}
                  <div className="space-y-1 md:pt-2">
                    <h4 className={`text-sm font-extrabold ${step.completed || step.active ? "text-brand-dark" : "text-gray-400"}`}>
                      {step.label}
                    </h4>
                    <p className="text-[11px] text-brand-text-secondary leading-relaxed font-semibold">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Split Columns: Invoice vs Logistics Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Order Items & Pricing Invoice (8 cols) */}
        <div className="lg:col-span-8 bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm space-y-6">
          <h3 className="text-base font-bold border-b border-gray-100 pb-4 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-accent" />
            <span>Sản phẩm trong đơn hàng</span>
          </h3>

          <div className="divide-y divide-gray-100">
            {order.orderItems.map((item) => {
              const itemImgSrc = item.product?.imageUrl
                ? (item.product.imageUrl.startsWith("http") ? item.product.imageUrl : `${BACKEND_URL}${item.product.imageUrl}`)
                : null;
              return (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-center">
                  {itemImgSrc && (
                    <div className="relative w-14 h-20 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                      <Image
                        src={itemImgSrc}
                        alt={item.product?.name || "Product"}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="text-sm font-bold text-brand-dark line-clamp-2 leading-snug">
                      {item.product?.name || "Sản phẩm"}
                    </h4>
                    <p className="text-[11px] text-brand-text-secondary font-semibold">
                      {item.color && `Màu sắc: ${item.color}`} {item.size && ` | Size: ${item.size}`}
                    </p>
                    <p className="text-xs text-brand-dark font-medium md:hidden">
                      {item.quantity} x {item.price.toLocaleString("vi-VN")}₫
                    </p>
                  </div>

                  <div className="hidden md:block text-xs font-semibold text-brand-text-secondary text-center px-4 flex-shrink-0">
                    SL: {item.quantity}
                  </div>

                  <div className="text-sm font-bold text-brand-dark text-right flex-shrink-0">
                    {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing breakdown */}
          <div className="border-t border-gray-100 pt-6 space-y-3.5 text-xs font-semibold text-brand-text-secondary">
            <div className="flex justify-between">
              <span>Tạm tính tiền hàng</span>
              <span className="text-brand-dark">
                {order.orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0).toLocaleString("vi-VN")}₫
              </span>
            </div>

            <div className="flex justify-between">
              <span>Phí vận chuyển</span>
              <span className="text-brand-dark">
                {order.shippingFee === 0 ? "Miễn phí" : `${order.shippingFee.toLocaleString("vi-VN")}₫`}
              </span>
            </div>

            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span className="flex items-center gap-1">
                  Giảm giá voucher {order.couponCode && <strong className="font-mono text-xs uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">{order.couponCode}</strong>}
                </span>
                <span>-{order.discountAmount.toLocaleString("vi-VN")}₫</span>
              </div>
            )}

            <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-sm font-extrabold text-brand-dark">
              <span className="text-brand-text-secondary font-semibold">Tổng cộng thanh toán</span>
              <span className="text-xl text-brand-accent">{order.totalAmount.toLocaleString("vi-VN")}₫</span>
            </div>
          </div>
        </div>

        {/* Right Column: Customer Info & Help Options (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Shipping & Delivery Address */}
          <div className="bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm space-y-5">
            <h3 className="text-sm font-bold border-b border-gray-100 pb-3">Thông tin nhận hàng</h3>
            
            <div className="space-y-4 text-xs font-semibold">
              <div className="flex gap-3 items-start">
                <UserIcon className="w-4 h-4 text-brand-accent flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-brand-text-secondary font-medium">Họ và tên</span>
                  <p className="text-brand-dark mt-0.5 font-bold">{order.customerName}</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <Phone className="w-4 h-4 text-brand-accent flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-brand-text-secondary font-medium">Số điện thoại</span>
                  <p className="text-brand-dark mt-0.5 font-mono font-bold">{order.customerPhone}</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <MapPin className="w-4 h-4 text-brand-accent flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-brand-text-secondary font-medium">Địa chỉ giao hàng</span>
                  <p className="text-brand-dark mt-0.5 leading-relaxed font-bold">{order.shippingAddress}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Status & Info */}
          <div className="bg-white p-6 md:p-8 rounded-[32px] border border-brand-accent/5 shadow-sm space-y-5">
            <h3 className="text-sm font-bold border-b border-gray-100 pb-3">Thanh toán</h3>
            
            <div className="space-y-4 text-xs font-semibold">
              <div>
                <span className="text-brand-text-secondary font-medium">Phương thức</span>
                <p className="text-brand-dark mt-0.5 font-bold">
                  {order.paymentMethod === "COD" ? "Thanh toán khi nhận hàng (COD)" : 
                   order.paymentMethod === "VNPAY" ? "Cổng thanh toán VNPAY-QR" : 
                   order.paymentMethod === "MOMO" ? "Ví điện tử MoMo" : 
                   order.paymentMethod === "ZALOPAY" ? "Ví điện tử ZaloPay" : order.paymentMethod}
                </p>
              </div>

              <div>
                <span className="text-brand-text-secondary font-medium">Trạng thái</span>
                <p className="mt-1">
                  <span className={`px-2.5 py-1 border text-[10px] font-black rounded-full uppercase ${
                    order.paymentStatus === "Paid" 
                      ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                      : "bg-amber-50 text-amber-600 border-amber-100"
                  }`}>
                    {order.paymentStatus === "Paid" ? "Đã thanh toán" : "Chờ thanh toán"}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Help Panel */}
          <div className="bg-brand-bg/20 p-6 rounded-[28px] border border-brand-accent/5 text-xs text-brand-dark space-y-3">
            <h4 className="font-extrabold flex items-center gap-1.5 text-brand-dark">
              <HelpCircle className="w-4 h-4 text-brand-accent" />
              Bạn cần hỗ trợ với đơn hàng?
            </h4>
            <p className="text-brand-text-secondary leading-relaxed font-semibold">
              Nếu bạn có bất cứ thắc mắc hoặc yêu cầu đổi trả nào về sản phẩm, hãy liên hệ ngay với CSKH của Ely để được hỗ trợ 24/7.
            </p>
            <div className="pt-2">
              <a 
                href="mailto:support@ely.com" 
                className="w-full inline-flex justify-center py-2 bg-brand-dark hover:bg-brand-accent text-white font-bold rounded-xl transition-all cursor-pointer text-[11px]"
              >
                Gửi hỗ trợ trực tiếp
              </a>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
