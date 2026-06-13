"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { apiFetch } from "@/utils/api";
import { Loader2, Lock, ArrowLeft, CheckCircle2 } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(() => {
    if (!email || !token) {
      return "Liên kết đặt lại mật khẩu không hợp lệ hoặc thiếu tham số.";
    }
    return "";
  });
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !token) {
      setError("Không thể đặt lại mật khẩu do thiếu thông tin token hoặc email.");
      return;
    }

    if (password.length < 6) {
      setError("Mật khẩu mới phải có tối thiểu 6 ký tự.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          token,
          newPassword: password,
        }),
      });
      setSuccess(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Đặt lại mật khẩu thất bại. Token có thể đã hết hạn.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full space-y-8 bg-white p-8 md:p-10 rounded-[32px] shadow-xl border border-brand-accent/5">
      {success ? (
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-bounce-slow" />
          </div>
          <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
            Đặt lại mật khẩu thành công!
          </h2>
          <p className="text-sm text-brand-text-secondary">
            Mật khẩu mới của bạn đã được cập nhật thành công. Hãy đăng nhập với mật khẩu mới.
          </p>
          <div className="pt-4">
            <Link
              href="/login"
              className="inline-flex items-center justify-center py-3.5 px-6 font-bold rounded-2xl text-white bg-brand-dark hover:bg-brand-accent transition-colors shadow-lg w-full text-sm"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-center text-3xl font-extrabold text-brand-dark tracking-tight">
              Đặt lại mật khẩu
            </h2>
            <p className="mt-2 text-center text-sm text-brand-text-secondary">
              Nhập mật khẩu mới cho tài khoản của bạn
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email-display" className="block text-sm font-semibold text-brand-dark mb-1">
                  Tài khoản Email
                </label>
                <input
                  id="email-display"
                  type="text"
                  disabled
                  value={email}
                  className="appearance-none block w-full px-4 py-3 border border-gray-100 bg-gray-50 rounded-2xl text-brand-text-secondary text-sm focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-brand-dark mb-1">
                  Mật khẩu mới
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-semibold text-brand-dark mb-1">
                  Xác nhận mật khẩu mới
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                    placeholder="••••••••"
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email || !token}
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent font-bold rounded-2xl text-white bg-brand-dark hover:bg-brand-accent focus:outline-none transition-colors shadow-lg active:scale-[0.98] disabled:opacity-50 text-sm cursor-pointer"
            >
              {loading ? (
                <Loader2 className="animate-spin h-5 w-5 text-white" />
              ) : (
                "Xác nhận mật khẩu mới"
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                href="/login"
                className="inline-flex items-center text-sm font-bold text-brand-accent hover:underline gap-2"
              >
                <ArrowLeft className="h-4 w-4" /> Quay lại đăng nhập
              </Link>
            </div>
          </form>
        </>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-bg min-h-[75vh]">
      <FadeIn className="max-w-md w-full">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center space-y-4 bg-white p-8 md:p-10 rounded-[32px] shadow-xl border border-brand-accent/5">
            <Loader2 className="animate-spin h-8 w-8 text-brand-accent" />
            <p className="text-sm text-brand-text-secondary">Đang tải...</p>
          </div>
        }>
          <ResetPasswordForm />
        </Suspense>
      </FadeIn>
    </main>
  );
}
