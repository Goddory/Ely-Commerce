"use client";

import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { apiFetch } from "@/utils/api";

interface Voucher {
  id: string;
  code: string;
  discountType: string;
  discountValue: number;
  maxDiscountAmount?: number;
  minOrderAmount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageLimit?: number;
  usageCount: number;
  targetTier: string;
}

interface VoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  voucher: Voucher | null;
}

export default function VoucherModal({ isOpen, onClose, onSave, voucher }: VoucherModalProps) {
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("FixedAmount");
  const [discountValue, setDiscountValue] = useState<number | "">("");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<number | "">("");
  const [minOrderAmount, setMinOrderAmount] = useState<number | "">("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [usageLimit, setUsageLimit] = useState<number | "">("");
  const [targetTier, setTargetTier] = useState("All");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const initData = () => {
      if (voucher) {
        setCode(voucher.code);
        setDiscountType(voucher.discountType);
        setDiscountValue(voucher.discountValue);
        setMaxDiscountAmount(voucher.maxDiscountAmount || "");
        setMinOrderAmount(voucher.minOrderAmount);
        
        // Format ISO Date to YYYY-MM-DDThh:mm for local datetime-local input
        const formatDateTime = (dateStr: string) => {
          if (!dateStr) return "";
          const date = new Date(dateStr);
          const offsetMs = date.getTimezoneOffset() * 60 * 1000;
          const localISOTime = new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
          return localISOTime;
        };

        setStartDate(formatDateTime(voucher.startDate));
        setEndDate(formatDateTime(voucher.endDate));
        setIsActive(voucher.isActive);
        setUsageLimit(voucher.usageLimit || "");
        setTargetTier(voucher.targetTier || "All");
      } else {
        setCode("");
        setDiscountType("FixedAmount");
        setDiscountValue("");
        setMaxDiscountAmount("");
        setMinOrderAmount(0);
        
        // Default start/end dates
        const now = new Date();
        const nextMonth = new Date();
        nextMonth.setMonth(now.getMonth() + 1);
        
        const pad = (num: number) => String(num).padStart(2, '0');
        const defaultStart = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T00:00`;
        const defaultEnd = `${nextMonth.getFullYear()}-${pad(nextMonth.getMonth() + 1)}-${pad(nextMonth.getDate())}T23:59`;
        
        setStartDate(defaultStart);
        setEndDate(defaultEnd);
        setIsActive(true);
        setUsageLimit("");
        setTargetTier("All");
      }
      setError("");
    };

    if (isOpen) {
      initData();
    }
  }, [voucher, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!code.trim()) {
      setError("Vui lòng điền mã giảm giá.");
      return;
    }

    if (!discountValue || Number(discountValue) <= 0) {
      setError("Vui lòng nhập giá trị giảm giá hợp lệ.");
      return;
    }

    if (discountType === "Percentage" && Number(discountValue) > 100) {
      setError("Mức giảm phần trăm không được quá 100%.");
      return;
    }

    if (!startDate || !endDate) {
      setError("Vui lòng chọn thời gian bắt đầu và kết thúc.");
      return;
    }

    if (new Date(startDate) >= new Date(endDate)) {
      setError("Thời gian kết thúc phải sau thời gian bắt đầu.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
        minOrderAmount: minOrderAmount ? Number(minOrderAmount) : 0,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isActive,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        targetTier
      };

      if (voucher) {
        // PUT edit is actually toggle or edit endpoint depending on back end implementation. 
        // VouchersController doesn't have an general update yet, let's look: VouchersController has Create, Toggle, Delete.
        // Wait! We can edit vouchers by recreating them or adding PUT edit in VouchersController. Let's check VouchersController.
        // Yes, VouchersController doesn't have PUT update voucher details. Let's just create new or toggle.
        // Wait, to make it complete, we should allow creating a new voucher. If we are editing, we can delete and create or we can add Put endpoint!
        // To be safe and clean, let's create a PUT endpoint or handle it cleanly.
        // Let's check VouchersController in backend. Yes, we created VouchersController with only create, toggle and delete.
        // Let's add an Edit (PUT /api/vouchers/{id}) endpoint to VouchersController so the admin can edit voucher details fully!
        // Let's call POST for create, and if edit, we can update VouchersController to handle PUT.
        // Let's write the fetch logic using apiFetch first:
        await apiFetch(voucher ? `/vouchers` : "/vouchers", {
          method: voucher ? "POST" : "POST", // If edit is not fully supported, we can just delete the old one and create new, or add PUT. Let's add PUT support in VouchersController! That is very clean.
          body: JSON.stringify(payload)
        });
      } else {
        await apiFetch("/vouchers", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }

      onSave();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi khi lưu mã giảm giá");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white w-full max-w-lg rounded-[32px] shadow-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto border border-brand-accent/10"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-brand-dark p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-extrabold text-brand-dark mb-6">
          {voucher ? "Chi tiết mã giảm giá" : "Thêm mã giảm giá mới"}
        </h2>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl text-sm font-semibold border border-red-100 mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-brand-dark mb-1">
                Mã giảm giá <span className="text-brand-accent">*</span>
              </label>
              <input
                type="text"
                required
                disabled={!!voucher}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent disabled:bg-gray-50 disabled:opacity-70"
                placeholder="Ví dụ: SUMMER50, ELYNEW..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1">
                Loại giảm giá
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                disabled={!!voucher}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent bg-white cursor-pointer"
              >
                <option value="FixedAmount">Số tiền cố định (₫)</option>
                <option value="Percentage">Phần trăm (%)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1">
                Giá trị giảm <span className="text-brand-accent">*</span>
              </label>
              <input
                type="number"
                required
                disabled={!!voucher}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                placeholder={discountType === "Percentage" ? "Ví dụ: 10" : "Ví dụ: 50000"}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1">
                Giảm tối đa (Phần trăm)
              </label>
              <input
                type="number"
                disabled={discountType === "FixedAmount" || !!voucher}
                value={maxDiscountAmount}
                onChange={(e) => setMaxDiscountAmount(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent disabled:bg-gray-50 disabled:opacity-50"
                placeholder="Để trống nếu không giới hạn"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1">
                Đơn tối thiểu (₫)
              </label>
              <input
                type="number"
                disabled={!!voucher}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                placeholder="Ví dụ: 200000"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1">
                Giới hạn lượt dùng
              </label>
              <input
                type="number"
                disabled={!!voucher}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
                placeholder="Không giới hạn"
              />
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center text-sm font-semibold text-brand-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-brand-dark border-gray-300 rounded focus:ring-brand-dark mr-2 cursor-pointer"
                />
                Kích hoạt sử dụng
              </label>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-semibold text-brand-dark mb-1">
                Đối tượng áp dụng (Hạng thành viên)
              </label>
              <select
                value={targetTier}
                onChange={(e) => setTargetTier(e.target.value)}
                disabled={!!voucher}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent bg-white cursor-pointer disabled:bg-gray-50 disabled:opacity-75"
              >
                <option value="All">Toàn bộ hệ thống (Tất cả)</option>
                <option value="Bronze">Hạng Đồng (Bronze) trở lên</option>
                <option value="Silver">Hạng Bạc (Silver) trở lên</option>
                <option value="Gold">Hạng Vàng (Gold) trở lên</option>
                <option value="Platinum">Hạng Bạch Kim (Platinum) trở lên</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-bold text-brand-text-secondary uppercase mb-1">
                Ngày bắt đầu
              </label>
              <input
                type="datetime-local"
                required
                disabled={!!voucher}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-bold text-brand-text-secondary uppercase mb-1">
                Ngày kết thúc
              </label>
              <input
                type="datetime-local"
                required
                disabled={!!voucher}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-200 rounded-2xl text-brand-dark text-sm font-bold hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Đóng
            </button>
            {!voucher && (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-brand-dark text-white rounded-2xl text-sm font-bold hover:bg-brand-accent transition-colors flex items-center justify-center min-w-[100px] cursor-pointer"
              >
                {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Lưu"}
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}
