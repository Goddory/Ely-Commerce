"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { CheckCircle2, ShoppingBag, ArrowRight, UserPlus, FileText, Landmark, Wallet, ShieldCheck, Check, Truck, XCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { FadeIn } from "@/components/animations/FadeIn";
import Image from "next/image";

function SuccessContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { clearCart } = useCart();
  
  const orderId = searchParams.get("orderId") || "N/A";
  const total = searchParams.get("total") || "0";
  const paymentMethod = searchParams.get("paymentMethod") || "COD";
  const numericTotal = parseInt(total, 10) || 0;
  const status = searchParams.get("status");
  const isFailed = status === "failed";

  const hasCleared = useRef(false);

  useEffect(() => {
    if (status !== "failed" && !hasCleared.current) {
      hasCleared.current = true;
      clearCart();
    }
  }, [status, clearCart]);

  const renderPaymentInstructions = () => {
    switch (paymentMethod) {
      case "BankTransfer":
        const vietQrUrl = `https://api.vietqr.io/image/970436-1023456789-W7a8vG2.jpg?accountName=CONG%20TY%20TNHH%20ELY%20COMMERCE&amount=${numericTotal}&addInfo=ELY%20${orderId}`;
        return (
          <div className="bg-brand-bg/30 p-6 rounded-3xl border border-brand-accent/5 space-y-4 text-left">
            <h4 className="font-extrabold text-brand-dark text-sm flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <Landmark className="w-4 h-4 text-brand-accent" /> Hướng dẫn chuyển khoản ngân hàng
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
              <div className="md:col-span-3 space-y-2.5 text-xs text-brand-dark font-medium">
                <div>
                  <span className="text-brand-text-secondary block">Ngân hàng</span>
                  <span className="font-bold">Vietcombank (Ngân hàng TMCP Ngoại thương VN)</span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Số tài khoản</span>
                  <span className="font-bold select-all text-sm bg-white px-2 py-0.5 border rounded-md border-gray-200">1023456789</span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Tên tài khoản</span>
                  <span className="font-bold uppercase">CÔNG TY TNHH ELY COMMERCE</span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Số tiền</span>
                  <span className="font-black text-brand-accent text-sm">{numericTotal.toLocaleString("vi-VN")}₫</span>
                </div>
                <div>
                  <span className="text-brand-text-secondary block">Nội dung chuyển khoản (Bắt buộc)</span>
                  <span className="font-bold text-[#554841] bg-white px-2 py-0.5 border rounded-md border-gray-200 select-all">ELY {orderId}</span>
                </div>
              </div>

              <div className="md:col-span-2 flex flex-col items-center text-center space-y-2">
                <div className="relative w-32 h-32 bg-white p-1 rounded-xl shadow-md border border-gray-100">
                  <img
                    src={vietQrUrl}
                    alt="VietQR Vietcombank"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[10px] font-bold text-brand-text-secondary leading-tight">Quét mã QR để tự động điền thông tin chuyển khoản</span>
              </div>
            </div>
          </div>
        );
      case "EWallet":
        return (
          <div className="bg-brand-bg/30 p-6 rounded-3xl border border-brand-accent/5 space-y-4 text-left">
            <h4 className="font-extrabold text-brand-dark text-sm flex items-center gap-1.5 border-b border-gray-100 pb-2">
              <Wallet className="w-4 h-4 text-brand-accent" /> Hướng dẫn quét ví điện tử
            </h4>
            <div className="flex flex-col md:flex-row gap-5 items-center">
              <div className="relative w-28 h-28 bg-white p-2 rounded-xl border shadow-sm flex-shrink-0">
                {/* Simulated Momo/ZaloPay QR code representation */}
                <div className="w-full h-full bg-gradient-to-tr from-brand-accent to-brand-dark opacity-80 flex items-center justify-center text-white rounded-lg">
                  <span className="font-black text-[10px] tracking-widest rotate-12">ELY PAY</span>
                </div>
              </div>
              <div className="text-xs font-semibold text-brand-dark space-y-1.5">
                <p>1. Mở ứng dụng **MoMo** hoặc **ZaloPay** trên điện thoại.</p>
                <p>2. Chọn chức năng **Quét Mã QR** và quét hình bên cạnh.</p>
                <p>3. Kiểm tra số tiền nhận **{numericTotal.toLocaleString("vi-VN")}₫** và nhập mã đơn hàng **ELY {orderId}** vào phần lời nhắn.</p>
                <p>4. Xác nhận thanh toán.</p>
              </div>
            </div>
          </div>
        );
      case "CreditCard":
        return (
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-2.5 text-left text-xs font-semibold text-emerald-800">
            <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-bold text-emerald-900 block mb-0.5">Thanh toán bằng Thẻ tín dụng đã hoàn tất</span>
              <p className="leading-relaxed text-emerald-700">
                Giao dịch của bạn đã được xác minh thành công. Số tiền đã thanh toán: <strong>{numericTotal.toLocaleString("vi-VN")}₫</strong>.
              </p>
            </div>
          </div>
        );
      case "COD":
      default:
        return (
          <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl flex items-start gap-2.5 text-left text-xs font-semibold text-amber-800">
            <Truck className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-bold text-amber-900 block mb-0.5">Thanh toán khi nhận hàng (COD)</span>
              <p className="leading-relaxed text-amber-700">
                Vui lòng chuẩn bị sẵn số tiền <strong>{numericTotal.toLocaleString("vi-VN")}₫</strong> khi nhân viên bưu tá giao hàng.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <main className="flex-1 max-w-xl mx-auto px-4 py-16 md:py-24 text-center">
      <FadeIn className="space-y-8 bg-white p-8 md:p-12 rounded-[40px] shadow-xl border border-brand-accent/5">
        <div className="flex justify-center">
          {isFailed ? (
            <XCircle className="w-20 h-20 text-rose-500 animate-pulse" />
          ) : (
            <CheckCircle2 className="w-20 h-20 text-emerald-500 animate-bounce-slow" />
          )}
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-brand-dark mb-2">
            {isFailed ? "Thanh toán thất bại!" : "Đặt hàng thành công!"}
          </h1>
          <p className="text-brand-text-secondary text-sm">
            {isFailed 
              ? "Đơn hàng đã được tạo nhưng quá trình thanh toán trực tuyến bị hủy hoặc gặp sự cố."
              : "Cảm ơn bạn đã lựa chọn mua sắm tại Ely. Đơn hàng của bạn đang được xử lý."}
          </p>
        </div>

        <div className="bg-brand-bg/40 p-5 rounded-2xl space-y-3 text-sm text-left">
          <div className="flex justify-between border-b border-gray-100 pb-2.5">
            <span className="text-brand-text-secondary font-medium">Mã đơn hàng</span>
            <span className="font-bold text-brand-dark select-all">{orderId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-brand-text-secondary font-medium">Tổng thanh toán</span>
            <span className="font-bold text-brand-dark">{numericTotal.toLocaleString("vi-VN")}₫</span>
          </div>
        </div>

        {/* Dynamic payment instructions */}
        {isFailed ? (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-start gap-2.5 text-left text-xs font-semibold text-rose-800">
            <XCircle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-bold text-rose-900 block mb-0.5">Giao dịch bị từ chối hoặc bị hủy</span>
              <p className="leading-relaxed text-rose-700">
                Tiền của bạn chưa bị trừ. Bạn có thể nhấn nút "Thử thanh toán lại" để quay về trang thanh toán (giỏ hàng của bạn vẫn được giữ nguyên).
              </p>
            </div>
          </div>
        ) : (
          renderPaymentInstructions()
        )}

        <div className="flex flex-col gap-3">
          {isFailed ? (
            <Link 
              href="/checkout" 
              className="w-full flex items-center justify-center bg-brand-dark hover:bg-brand-accent text-white py-3.5 px-6 rounded-2xl font-bold transition-all shadow-md active:scale-95 text-sm cursor-pointer"
            >
              Thử thanh toán lại
            </Link>
          ) : user ? (
            <div className="space-y-3">
              <Link 
                href="/profile" 
                className="w-full flex items-center justify-center bg-brand-dark hover:bg-brand-accent text-white py-3.5 px-6 rounded-2xl font-bold transition-all shadow-md active:scale-95 text-sm cursor-pointer"
              >
                <FileText className="w-4 h-4 mr-2" /> Xem lịch sử mua hàng
              </Link>
              {!user.primaryAddress && (
                <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl text-left text-xs font-semibold text-amber-800">
                  <span className="font-bold text-amber-900 block mb-1">Gợi ý lưu địa chỉ giao hàng</span>
                  <p className="leading-relaxed text-amber-700 font-medium">
                    Bạn chưa lưu địa chỉ nhận hàng mặc định trong hồ sơ. Hãy truy cập trang{" "}
                    <Link href="/profile" className="underline text-brand-dark font-bold hover:text-brand-accent">
                      Thiết lập tài khoản
                    </Link>{" "}
                    để thêm địa chỉ giao hàng cố định giúp thanh toán nhanh hơn cho các lần mua tiếp theo!
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-amber-50/50 border border-amber-100 p-5 rounded-2xl text-left mb-3">
              <h4 className="font-bold text-amber-800 text-sm mb-1.5 flex items-center">
                <UserPlus className="w-4 h-4 mr-1.5" /> Tạo tài khoản để theo dõi đơn hàng
              </h4>
              <p className="text-xs text-amber-700 leading-relaxed mb-4">
                Đăng ký tài khoản với email đặt hàng để lưu lịch sử giao dịch và theo dõi trạng thái giao hàng dễ dàng.
              </p>
              <Link 
                href="/register" 
                className="inline-flex items-center text-xs font-bold text-brand-accent hover:underline"
              >
                Đăng ký ngay <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          )}

          <Link 
            href="/products" 
            className="flex items-center justify-center border border-gray-200 hover:border-brand-dark text-brand-dark py-3.5 px-6 rounded-2xl font-bold transition-all active:scale-95 text-sm cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 mr-2" /> Tiếp tục mua sắm
          </Link>
        </div>
      </FadeIn>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-dark"></div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
