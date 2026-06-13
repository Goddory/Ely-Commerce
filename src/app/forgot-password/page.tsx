"use client";

import Link from "next/link";
import { useState } from "react";
import { apiFetch } from "@/utils/api";
import { Loader2, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email) {
      setError("Vui lòng điền địa chỉ email");
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSuccess(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi. Vui lòng thử lại.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-bg min-h-[75vh]">
      <FadeIn className="max-w-md w-full space-y-8 bg-white p-8 md:p-10 rounded-[32px] shadow-xl border border-brand-accent/5">
        {success ? (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-bounce-slow" />
            </div>
            <h2 className="text-2xl font-extrabold text-brand-dark tracking-tight">
              Kiểm tra email của bạn
            </h2>
            <p className="text-sm text-brand-text-secondary">
              Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu đến email <strong>{email}</strong>. 
              Vui lòng kiểm tra hộp thư đến (và thư rác nếu không tìm thấy).
            </p>
            <div className="pt-4">
              <Link
                href="/login"
                className="inline-flex items-center text-sm font-bold text-brand-accent hover:underline gap-2"
              >
                <ArrowLeft className="h-4 w-4" /> Quay lại trang đăng nhập
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div>
              <h2 className="text-center text-3xl font-extrabold text-brand-dark tracking-tight">
                Quên mật khẩu?
              </h2>
              <p className="mt-2 text-center text-sm text-brand-text-secondary">
                Nhập email của bạn để nhận liên kết đặt lại mật khẩu
              </p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium border border-red-100">
                {error}
              </div>
            )}

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-brand-dark mb-1">
                  Địa chỉ Email
                </label>
                <div className="relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-200 rounded-2xl text-brand-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all text-sm"
                    placeholder="name@example.com"
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent font-bold rounded-2xl text-white bg-brand-dark hover:bg-brand-accent focus:outline-none transition-colors shadow-lg active:scale-[0.98] disabled:opacity-50 text-sm cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="animate-spin h-5 w-5 text-white" />
                ) : (
                  "Gửi yêu cầu đặt lại"
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center text-sm font-bold text-brand-accent hover:underline gap-2"
                >
                  <ArrowLeft className="h-4 w-4" /> Quay lại trang đăng nhập
                </Link>
              </div>
            </form>
          </>
        )}
      </FadeIn>
    </main>
  );
}
