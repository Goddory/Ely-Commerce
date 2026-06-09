"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/FadeIn";

export default function CartPage() {
  const { cartItems, cartCount, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const shippingCost = cartTotal >= 500000 || cartItems.length === 0 ? 0 : 30000;
  const finalTotal = cartTotal + shippingCost;

  if (cartItems.length === 0) {
    return (
      <main className="flex-1 max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-brand-accent-light text-brand-accent">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="mb-3 text-2xl font-extrabold text-brand-dark">Giỏ hàng đang trống</h1>
        <p className="mb-8 text-sm text-brand-text-secondary">
          Hãy chọn sản phẩm yêu thích và quay lại đây để hoàn tất đơn hàng.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-full bg-brand-dark px-8 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-accent active:scale-95"
        >
          Tiếp tục mua sắm
        </Link>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 w-full">
      <FadeIn direction="up" className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/products"
            className="mb-4 inline-flex items-center text-sm font-semibold text-brand-text-secondary transition-colors hover:text-brand-accent"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Tiếp tục mua sắm
          </Link>
          <h1 className="text-3xl font-extrabold text-brand-dark">Giỏ hàng của bạn</h1>
          <p className="mt-2 text-sm text-brand-text-secondary">{cartCount} sản phẩm trong giỏ hàng</p>
        </div>
        <button
          onClick={clearCart}
          className="inline-flex items-center justify-center rounded-2xl border border-red-100 px-5 py-3 text-sm font-bold text-red-500 transition-colors hover:bg-red-50"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Xóa toàn bộ
        </button>
      </FadeIn>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <StaggerContainer className="space-y-4">
            {cartItems.map((item) => (
              <StaggerItem key={item.id} className="flex gap-4 rounded-[28px] border border-brand-accent/5 bg-white p-4 shadow-sm">
                <div className="relative h-28 w-24 flex-shrink-0 overflow-hidden rounded-2xl bg-brand-bg sm:h-32 sm:w-28">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-extrabold text-brand-dark sm:text-lg">{item.name}</h2>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.color && (
                          <span className="rounded-lg bg-brand-accent-light px-2.5 py-1 text-xs font-semibold text-brand-dark">
                            Màu: {item.color}
                          </span>
                        )}
                        {item.size && (
                          <span className="rounded-lg bg-brand-accent-light px-2.5 py-1 text-xs font-semibold text-brand-dark">
                            Size: {item.size}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="rounded-full p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center rounded-xl border border-gray-200 px-3 py-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-gray-500 transition-colors hover:text-brand-accent"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-brand-dark">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-gray-500 transition-colors hover:text-brand-accent"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-brand-text-secondary">Thành tiền</p>
                      <p className="text-base font-extrabold text-brand-dark">
                        {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                      </p>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <aside className="lg:col-span-4">
          <FadeIn direction="up" delay={0.1} className="sticky top-28 rounded-[28px] border border-brand-accent/5 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-extrabold text-brand-dark">Tóm tắt giỏ hàng</h2>
            <div className="space-y-3 border-b border-gray-100 pb-5 text-sm">
              <div className="flex justify-between text-brand-text-secondary">
                <span>Tạm tính</span>
                <span className="font-bold text-brand-dark">{cartTotal.toLocaleString("vi-VN")}₫</span>
              </div>
              <div className="flex justify-between text-brand-text-secondary">
                <span>Phí vận chuyển</span>
                <span className="font-bold text-brand-dark">
                  {shippingCost === 0 ? "Miễn phí" : `${shippingCost.toLocaleString("vi-VN")}₫`}
                </span>
              </div>
            </div>
            <div className="flex justify-between py-5 text-lg font-extrabold text-brand-dark">
              <span>Tổng cộng</span>
              <span>{finalTotal.toLocaleString("vi-VN")}₫</span>
            </div>
            <Link
              href="/checkout"
              className="group flex w-full items-center justify-center rounded-2xl bg-brand-dark px-5 py-4 text-sm font-bold text-white transition-colors hover:bg-brand-accent"
            >
              Thanh toán
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </FadeIn>
        </aside>
      </div>
    </main>
  );
}
