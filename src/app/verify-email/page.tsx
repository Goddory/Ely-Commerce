"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { apiFetch } from "@/utils/api";
import { useAuth } from "@/context/AuthContext";
import { Loader2, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";

function VerifyEmailAction() {
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(() => {
    if (!email || !token) {
      return "error";
    }
    return "loading";
  });
  const [errorMessage, setErrorMessage] = useState(() => {
    if (!email || !token) {
      return "Liên kết xác thực thiếu thông tin email hoặc token.";
    }
    return "";
  });

  useEffect(() => {
    if (!email || !token) {
      return;
    }

    const verify = async () => {
      try {
        await apiFetch("/auth/verify-email", {
          method: "POST",
          body: JSON.stringify({ email, token }),
        });
        
        setStatus("success");
        // Proactively update user context if they are logged in
        setUser((prev) => {
          if (prev && prev.email.toLowerCase() === email.toLowerCase()) {
            // Update storage
            const updatedUser = { ...prev, isEmailVerified: true };
            if (localStorage.getItem("ely_user")) {
              localStorage.setItem("ely_user", JSON.stringify(updatedUser));
            } else if (sessionStorage.getItem("ely_user")) {
              sessionStorage.setItem("ely_user", JSON.stringify(updatedUser));
            }
            return updatedUser;
          }
          return prev;
        });
      } catch (err) {
        setStatus("error");
        setErrorMessage(
          err instanceof Error 
            ? err.message 
            : "Xác thực tài khoản thất bại. Token có thể đã hết hạn hoặc không khớp."
        );
      }
    };

    verify();
  }, [email, token, setUser]);

  if (status === "loading") {
    return (
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <Loader2 className="h-16 w-16 text-brand-accent animate-spin" />
        </div>
        <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
          Đang xác thực tài khoản
        </h2>
        <p className="text-sm text-brand-text-secondary">
          Vui lòng đợi trong giây lát khi hệ thống xác nhận địa chỉ email của bạn...
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-bounce-slow" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
            Xác thực thành công!
          </h2>
          <p className="mt-2 text-sm text-brand-text-secondary">
            Cảm ơn bạn. Tài khoản email <strong>{email}</strong> đã được xác thực chính thức trên Ely Commerce.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/profile"
            className="inline-flex items-center justify-center py-3.5 px-6 font-bold rounded-2xl text-white bg-brand-dark hover:bg-brand-accent transition-colors shadow-lg w-full text-sm gap-2"
          >
            Đi đến trang cá nhân <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center space-y-6">
      <div className="flex justify-center">
        <XCircle className="h-16 w-16 text-red-500" />
      </div>
      <div>
        <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
          Xác thực thất bại
        </h2>
        <p className="mt-2 text-sm text-red-600 font-medium bg-red-50 py-3 px-4 rounded-2xl border border-red-100">
          {errorMessage}
        </p>
      </div>
      <p className="text-sm text-brand-text-secondary">
        Bạn có thể đăng nhập vào trang cá nhân để yêu cầu gửi lại email xác thực mới.
      </p>
      <div className="pt-2 flex flex-col gap-3">
        <Link
          href="/profile"
          className="inline-flex items-center justify-center py-3.5 px-6 font-bold rounded-2xl text-white bg-brand-dark hover:bg-brand-accent transition-colors shadow-lg w-full text-sm"
        >
          Trang cá nhân
        </Link>
        <Link
          href="/"
          className="text-sm font-bold text-brand-accent hover:underline"
        >
          Quay lại Trang chủ
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-bg min-h-[75vh]">
      <FadeIn className="max-w-md w-full bg-white p-8 md:p-10 rounded-[32px] shadow-xl border border-brand-accent/5">
        <Suspense fallback={
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <Loader2 className="h-16 w-16 text-brand-accent animate-spin" />
            </div>
            <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
              Đang chuẩn bị xác thực
            </h2>
            <p className="text-sm text-brand-text-secondary">Đang tải...</p>
          </div>
        }>
          <VerifyEmailAction />
        </Suspense>
      </FadeIn>
    </main>
  );
}
