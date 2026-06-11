"use client";

import React, { useState, useEffect } from "react";
import {
  Plus, Edit2, Trash2, X, Loader2, CheckCircle2, AlertCircle,
  TicketPercent, Copy, Check, Power, Calendar, ShoppingCart,
  TrendingDown, Hash, RefreshCw,
} from "lucide-react";

interface Coupon {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  expiryDate?: string;
  isActive: boolean;
  description?: string;
  createdAt: string;
}

const EMPTY_FORM = {
  code: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: 10,
  minOrderAmount: 0,
  maxDiscount: "",
  usageLimit: 0,
  expiryDate: "",
  isActive: true,
  description: "",
};

function generateCode() {
  const prefix = ["SAVE", "DEAL", "FEAST", "BITE", "YUM", "HOT", "NEW"][Math.floor(Math.random() * 7)];
  const num = Math.floor(10 + Math.random() * 90);
  return `${prefix}${num}`;
}

export default function CouponsView() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/coupons");
      const json = await res.json();
      if (json.success) {
        setCoupons(json.data);
      } else {
        setError(json.error || "Failed to load coupons");
      }
    } catch {
      setError("Failed to fetch coupons from API");
    } finally {
      setIsLoading(false);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setIsFormOpen(true);
  };

  const openEditForm = (coupon: Coupon) => {
    setEditingId(coupon._id);
    setForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      maxDiscount: coupon.maxDiscount !== undefined ? String(coupon.maxDiscount) : "",
      usageLimit: coupon.usageLimit,
      expiryDate: coupon.expiryDate ? coupon.expiryDate.split("T")[0] : "",
      isActive: coupon.isActive,
      description: coupon.description || "",
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.discountType || form.discountValue === undefined) {
      setError("Please fill all required fields.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      code: form.code.toUpperCase().trim(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount) || 0,
      maxDiscount: form.maxDiscount !== "" ? Number(form.maxDiscount) : undefined,
      usageLimit: Number(form.usageLimit) || 0,
      expiryDate: form.expiryDate || undefined,
      isActive: form.isActive,
      description: form.description,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/coupons/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const json = await res.json();
      if (json.success) {
        setSuccessMsg(editingId ? "Coupon updated successfully!" : "New coupon created successfully!");
        setIsFormOpen(false);
        fetchCoupons();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to save coupon");
      }
    } catch {
      setError("An unexpected error occurred while saving the coupon");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleActiveStatus = async (coupon: Coupon) => {
    const newStatus = !coupon.isActive;
    setCoupons((prev) =>
      prev.map((c) => (c._id === coupon._id ? { ...c, isActive: newStatus } : c))
    );
    try {
      const res = await fetch(`/api/coupons/${coupon._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      const json = await res.json();
      if (!json.success) {
        setCoupons((prev) =>
          prev.map((c) => (c._id === coupon._id ? { ...c, isActive: coupon.isActive } : c))
        );
        setError(json.error || "Failed to update coupon status");
      } else {
        setSuccessMsg(`Coupon marked as ${newStatus ? "active" : "inactive"}!`);
        setTimeout(() => setSuccessMsg(null), 2500);
      }
    } catch {
      setCoupons((prev) =>
        prev.map((c) => (c._id === coupon._id ? { ...c, isActive: coupon.isActive } : c))
      );
      setError("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/coupons/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg("Coupon deleted successfully!");
        fetchCoupons();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to delete coupon");
      }
    } catch {
      setError("Failed to communicate with delete API");
    }
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  const formatDate = (d?: string) => {
    if (!d) return "No Expiry";
    return new Date(d).toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" });
  };

  const setField = (key: string, val: unknown) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-6">

      {/* Header */}
      <div className="border-b border-gray-50 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-[#1A1A1A]">Coupon Management</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            Create & manage discount coupons for customers
          </p>
        </div>
        {!isFormOpen && (
          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#C4956A] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:shadow active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add New Coupon
          </button>
        )}
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3.5 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3.5 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* CRUD Form */}
      {isFormOpen && (
        <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-5 shadow-inner space-y-4">
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h4 className="text-xs font-black uppercase text-gray-500 tracking-wider">
              {editingId ? "Edit Coupon" : "Create New Coupon"}
            </h4>
            <button
              onClick={() => setIsFormOpen(false)}
              className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left column */}
            <div className="space-y-4">

              {/* Coupon Code */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                  Coupon Code <span className="text-red-400">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. SAVE20"
                    value={form.code}
                    onChange={(e) => setField("code", e.target.value.toUpperCase())}
                    className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 uppercase font-bold tracking-widest focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setField("code", generateCode())}
                    title="Generate random code"
                    className="px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 cursor-pointer flex items-center gap-1 text-[10px] font-bold text-gray-500 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Auto
                  </button>
                </div>
              </div>

              {/* Discount Type + Value */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                    Discount Type <span className="text-red-400">*</span>
                  </label>
                  <select
                    required
                    value={form.discountType}
                    onChange={(e) => setField("discountType", e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all cursor-pointer"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (Rs.)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                    Discount Value <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    placeholder={form.discountType === "percentage" ? "e.g. 20" : "e.g. 150"}
                    value={form.discountValue}
                    onChange={(e) => setField("discountValue", e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>
              </div>

              {/* Min Order + Max Discount */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                    Min Order (Rs.)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 500"
                    value={form.minOrderAmount}
                    onChange={(e) => setField("minOrderAmount", e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>
                {form.discountType === "percentage" && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                      Max Discount Cap (Rs.)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="e.g. 300 (optional)"
                      value={form.maxDiscount}
                      onChange={(e) => setField("maxDiscount", e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                )}
              </div>

              {/* Usage Limit + Expiry */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                    Usage Limit (0 = unlimited)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={form.usageLimit}
                    onChange={(e) => setField("usageLimit", e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setField("expiryDate", e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all cursor-pointer"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                  Internal Note (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Eid special promotion"
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                />
              </div>

              {/* Status + Actions */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="couponIsActive"
                  checked={form.isActive}
                  onChange={(e) => setField("isActive", e.target.checked)}
                  className="w-4 h-4 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                />
                <label htmlFor="couponIsActive" className="text-xs font-bold text-gray-600 cursor-pointer select-none">
                  Active (Customers can use this coupon)
                </label>
              </div>

              <div className="pt-1 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#3D5040] text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</>
                  ) : (
                    "Save Coupon"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Right column: Preview */}
            <div className="space-y-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-500">Coupon Preview</span>
              <div className="bg-gradient-to-br from-[#4A5E47] to-[#2d3a2b] rounded-xl p-5 text-white relative overflow-hidden shadow-lg">
                {/* Decorative circles */}
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/5" />
                <div className="absolute -right-2 -bottom-8 w-32 h-32 rounded-full bg-white/5" />
                <div className="absolute top-3 right-3">
                  <TicketPercent className="w-5 h-5 text-[#C4956A]" />
                </div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#C4956A] mb-1">Coupon Code</p>
                <p className="text-2xl font-black tracking-widest mb-3">
                  {form.code || "YOURCODE"}
                </p>
                <div className="text-xl font-black text-[#E8D5C0]">
                  {form.discountType === "percentage"
                    ? `${form.discountValue || 0}% OFF`
                    : `Rs. ${form.discountValue || 0} OFF`}
                </div>
                {form.minOrderAmount > 0 && (
                  <p className="text-[10px] text-white/60 mt-1.5">Min. order Rs. {form.minOrderAmount}</p>
                )}
                {form.maxDiscount && form.discountType === "percentage" && (
                  <p className="text-[10px] text-white/60">Max. discount Rs. {form.maxDiscount}</p>
                )}
                {form.expiryDate && (
                  <p className="text-[10px] text-white/50 mt-1">Expires: {formatDate(form.expiryDate)}</p>
                )}
                <div className="mt-3">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    form.isActive ? "bg-green-400/20 text-green-300" : "bg-gray-500/30 text-gray-400"
                  }`}>
                    {form.isActive ? "● Active" : "○ Inactive"}
                  </span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-[10px] text-amber-700 space-y-1">
                <p className="font-bold uppercase tracking-wider text-[9px] text-amber-600">Usage Settings</p>
                <p>Limit: {Number(form.usageLimit) === 0 ? "Unlimited" : `${form.usageLimit} uses`}</p>
                {form.expiryDate ? (
                  <p>Expires: {formatDate(form.expiryDate)}</p>
                ) : (
                  <p>No expiry date set</p>
                )}
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading coupons...</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Stats row */}
          {coupons.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mb-2">
              <div className="bg-green-50 border border-green-100 rounded-lg p-3 text-center">
                <p className="text-lg font-black text-green-700">{coupons.filter(c => c.isActive).length}</p>
                <p className="text-[9px] font-bold text-green-600 uppercase tracking-wider">Active</p>
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-lg p-3 text-center">
                <p className="text-lg font-black text-gray-700">{coupons.length}</p>
                <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Total</p>
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-center">
                <p className="text-lg font-black text-amber-700">
                  {coupons.filter(c => isExpired(c.expiryDate)).length}
                </p>
                <p className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">Expired</p>
              </div>
            </div>
          )}

          {/* Coupons List */}
          {coupons.length === 0 ? (
            <div className="border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
              <TicketPercent className="w-10 h-10 text-gray-200" />
              <p className="text-xs font-bold">No coupons found.</p>
              <p className="text-[10px] text-gray-400">Click on &quot;Add New Coupon&quot; to create one.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {coupons.map((coupon) => {
                const expired = isExpired(coupon.expiryDate);
                const usageFull = coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit;

                return (
                  <div
                    key={coupon._id}
                    className={`group border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 ${
                      !coupon.isActive || expired || usageFull
                        ? "border-gray-200 bg-gray-50/50 opacity-75"
                        : "border-gray-100 bg-white"
                    }`}
                  >
                    {/* Card Top */}
                    <div className="p-4 flex flex-wrap items-center gap-4">
                      {/* Code badge */}
                      <div className="flex-shrink-0">
                        <div className="bg-gradient-to-br from-[#4A5E47] to-[#2d3a2b] rounded-lg px-4 py-2.5 flex items-center gap-2 shadow-md">
                          <TicketPercent className="w-4 h-4 text-[#C4956A]" />
                          <span className="text-white font-black text-sm tracking-widest">{coupon.code}</span>
                          <button
                            onClick={() => copyCode(coupon.code, coupon._id)}
                            className="ml-1 text-white/60 hover:text-white cursor-pointer transition-colors"
                            title="Copy code"
                          >
                            {copiedId === coupon._id ? (
                              <Check className="w-3.5 h-3.5 text-green-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-sm font-black text-[#1A1A1A]">
                            {coupon.discountType === "percentage"
                              ? `${coupon.discountValue}% Off`
                              : `Rs. ${coupon.discountValue} Off`}
                          </span>
                          {coupon.discountType === "percentage" && coupon.maxDiscount && (
                            <span className="text-[9px] text-gray-400 font-bold">
                              (max Rs. {coupon.maxDiscount})
                            </span>
                          )}

                          {/* Status badges */}
                          {!coupon.isActive && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 uppercase tracking-wider">Inactive</span>
                          )}
                          {expired && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600 uppercase tracking-wider">Expired</span>
                          )}
                          {usageFull && !expired && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 uppercase tracking-wider">Limit Reached</span>
                          )}
                          {coupon.isActive && !expired && !usageFull && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700 uppercase tracking-wider">● Active</span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-3 text-[10px] text-gray-400 font-semibold">
                          {coupon.minOrderAmount > 0 && (
                            <span className="flex items-center gap-1">
                              <ShoppingCart className="w-3 h-3" /> Min Rs. {coupon.minOrderAmount}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Hash className="w-3 h-3" />
                            {coupon.usageLimit === 0
                              ? `${coupon.usedCount} uses (unlimited)`
                              : `${coupon.usedCount}/${coupon.usageLimit} uses`}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {formatDate(coupon.expiryDate)}
                          </span>
                        </div>

                        {coupon.description && (
                          <p className="text-[10px] text-gray-400 italic mt-1">{coupon.description}</p>
                        )}
                      </div>

                      {/* Discount visual */}
                      <div className="hidden sm:flex flex-col items-center justify-center w-14 h-14 rounded-full border-2 border-[#C4956A]/40 bg-[#E8D5C0]/30 shadow-inner shrink-0">
                        <TrendingDown className="w-4 h-4 text-[#C4956A]" />
                        <span className="text-[9px] font-black text-[#4A5E47] leading-tight">
                          {coupon.discountType === "percentage" ? `${coupon.discountValue}%` : `₨${coupon.discountValue}`}
                        </span>
                      </div>
                    </div>

                    {/* Card Bottom Controls */}
                    <div className="px-4 py-3 bg-gray-50 flex items-center justify-between border-t border-gray-100">
                      {/* Toggle */}
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => toggleActiveStatus(coupon)}
                          className="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#4A5E47]/40"
                          style={{ backgroundColor: coupon.isActive ? "#4A5E47" : "#D1D5DB" }}
                          title={coupon.isActive ? "Click to deactivate" : "Click to activate"}
                        >
                          <span
                            className="absolute top-[3px] left-[3px] w-[18px] h-[18px] bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out"
                            style={{ transform: coupon.isActive ? "translateX(20px)" : "translateX(0)" }}
                          />
                        </button>
                        <span className={`text-[10px] font-bold uppercase tracking-wider select-none ${
                          coupon.isActive ? "text-[#4A5E47]" : "text-gray-400"
                        }`}>
                          {coupon.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditForm(coupon)}
                          className="w-7 h-7 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
                          title="Edit Coupon"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(coupon._id)}
                          className="w-7 h-7 rounded bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                          title="Delete Coupon"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
