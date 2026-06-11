"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Save,
  Check,
  Truck,
  Plus,
  Trash2,
  Loader2,
  Info,
  ToggleLeft,
  ToggleRight,
  AlertCircle,
} from "lucide-react";

interface DeliveryRule {
  minOrder: number;
  maxOrder: number | null;
  fee: number;
  label: string;
}

interface DeliverySettings {
  deliveryFee: number;
  freeDeliveryThreshold: number;
  deliveryRules: DeliveryRule[];
  useSimpleMode: boolean;
}

const DEFAULT_DELIVERY: DeliverySettings = {
  deliveryFee: 150,
  freeDeliveryThreshold: 1500,
  deliveryRules: [
    { minOrder: 0,    maxOrder: 999,  fee: 200, label: "Below Rs. 1,000" },
    { minOrder: 1000, maxOrder: 1499, fee: 150, label: "Rs. 1,000 – 1,499" },
    { minOrder: 1500, maxOrder: null, fee: 0,   label: "Rs. 1,500 & above (FREE)" },
  ],
  useSimpleMode: true,
};

export default function SettingsView() {
  // Store Info
  const [shopName, setShopName] = useState("Savora Bistro");
  const [shopEmail, setShopEmail] = useState("contact@savorabistro.com");
  const [shopPhone, setShopPhone] = useState("0213 8899998");
  const [taxRate, setTaxRate] = useState("13");
  const [address, setAddress] = useState("742 Gourmet Boulevard, Culinary City");
  const [hours, setHours] = useState("11:00 AM - 11:00 PM");
  const [storeSaved, setStoreSaved] = useState(false);
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeSaving, setStoreSaving] = useState(false);
  const [storeError, setStoreError] = useState<string | null>(null);

  // Delivery Fee Settings
  const [delivery, setDelivery] = useState<DeliverySettings>(DEFAULT_DELIVERY);
  const [deliveryLoading, setDeliveryLoading] = useState(true);
  const [deliverySaving, setDeliverySaving] = useState(false);
  const [deliverySaved, setDeliverySaved] = useState(false);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);

  // Fetch existing settings (both delivery & store info)
  useEffect(() => {
    const loadDelivery = async () => {
      try {
        const res = await fetch("/api/settings?key=deliverySettings");
        const json = await res.json();
        if (json.success && json.data) {
          setDelivery({ ...DEFAULT_DELIVERY, ...json.data });
        }
      } catch {
        // use defaults silently
      } finally {
        setDeliveryLoading(false);
      }
    };

    const loadStore = async () => {
      try {
        const res = await fetch("/api/settings?key=storeSettings");
        const json = await res.json();
        if (json.success && json.data) {
          setShopName(json.data.shopName || "Savora Bistro");
          setShopEmail(json.data.shopEmail || "contact@savorabistro.com");
          setShopPhone(json.data.shopPhone || "0213 8899998");
          setTaxRate(json.data.taxRate || "13");
          setAddress(json.data.address || "742 Gourmet Boulevard, Culinary City");
          setHours(json.data.hours || "11:00 AM - 11:00 PM");
        }
      } catch {
        // use defaults silently
      } finally {
        setStoreLoading(false);
      }
    };

    loadDelivery();
    loadStore();
  }, []);

  const handleStoreSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoreSaving(true);
    setStoreError(null);
    try {
      const res = await fetch("/api/settings?key=storeSettings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName,
          shopEmail,
          shopPhone,
          taxRate,
          address,
          hours,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setStoreSaved(true);
        setTimeout(() => setStoreSaved(false), 2500);
      } else {
        setStoreError(json.error || "Failed to save store info.");
      }
    } catch {
      setStoreError("Network error. Please try again.");
    } finally {
      setStoreSaving(false);
    }
  };

  const handleDeliverySave = async () => {
    setDeliverySaving(true);
    setDeliveryError(null);
    try {
      const res = await fetch("/api/settings?key=deliverySettings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(delivery),
      });
      const json = await res.json();
      if (json.success) {
        setDeliverySaved(true);
        setTimeout(() => setDeliverySaved(false), 2500);
      } else {
        setDeliveryError(json.error || "Failed to save delivery settings.");
      }
    } catch {
      setDeliveryError("Network error. Please try again.");
    } finally {
      setDeliverySaving(false);
    }
  };

  const addRule = () => {
    setDelivery((prev) => ({
      ...prev,
      deliveryRules: [
        ...prev.deliveryRules,
        { minOrder: 0, maxOrder: null, fee: 0, label: "New Rule" },
      ],
    }));
  };

  const updateRule = (idx: number, field: keyof DeliveryRule, value: any) => {
    setDelivery((prev) => {
      const rules = [...prev.deliveryRules];
      rules[idx] = { ...rules[idx], [field]: value === "" ? null : value };
      return { ...prev, deliveryRules: rules };
    });
  };

  const removeRule = (idx: number) => {
    setDelivery((prev) => ({
      ...prev,
      deliveryRules: prev.deliveryRules.filter((_, i) => i !== idx),
    }));
  };

  const inputCls =
    "w-full h-10 px-3 border border-gray-200 rounded-lg text-xs text-[#1A1A1A] focus:outline-none focus:border-[#4A5E47] focus:ring-1 focus:ring-[#4A5E47]/20 transition-all bg-[#F3F4F6]";

  return (
    <div className="space-y-6 max-w-3xl">

      {/* ── STORE SETTINGS ── */}
      <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-5">
        <div className="border-b border-gray-50 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8D5C0]/50 flex items-center justify-center">
              <Settings className="w-4 h-4 text-[#4A5E47]" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#1A1A1A]">Store Configuration</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Restaurant info & contact details</p>
            </div>
          </div>
        </div>

        {storeLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-xs font-bold">Loading store configuration...</span>
          </div>
        ) : (
          <form onSubmit={handleStoreSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider">Restaurant Name</label>
                <input type="text" required value={shopName} onChange={(e) => setShopName(e.target.value)} className={inputCls} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider">Contact Email</label>
                <input type="email" required value={shopEmail} onChange={(e) => setShopEmail(e.target.value)} className={inputCls} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider">Contact Phone</label>
                <input type="text" required value={shopPhone} onChange={(e) => setShopPhone(e.target.value)} className={inputCls} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider">Sales Tax Rate (%)</label>
                <input type="number" required value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className={inputCls} />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider">Opening Hours</label>
                <input type="text" required value={hours} onChange={(e) => setHours(e.target.value)} className={inputCls} />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-bold text-[#1A1A1A] uppercase tracking-wider">Shop Address</label>
                <textarea required rows={2} value={address} onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg text-xs text-[#1A1A1A] focus:outline-none focus:border-[#4A5E47] focus:ring-1 focus:ring-[#4A5E47]/20 transition-all bg-[#F3F4F6] resize-none" />
              </div>
            </div>
            <div className="flex items-center gap-4 pt-1">
              <button type="submit" disabled={storeSaving}
                className="flex items-center gap-2 bg-[#4A5E47] hover:bg-[#3D4E3C] disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-xs font-bold tracking-wider uppercase px-5 py-2.5 rounded-lg transition-all shadow-sm cursor-pointer">
                {storeSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Store Info
                  </>
                )}
              </button>
              {storeSaved && (
                <span className="flex items-center gap-1.5 text-xs text-green-600 font-bold">
                  <Check className="w-4 h-4" /> Saved!
                </span>
              )}
              {storeError && (
                <span className="flex items-center gap-1.5 text-xs text-red-600 font-bold">
                  <AlertCircle className="w-4 h-4" /> {storeError}
                </span>
              )}
            </div>
          </form>
        )}
      </div>

      {/* ── DELIVERY FEE SETTINGS ── */}
      <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-5">
        <div className="border-b border-gray-50 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#dbeafe]/70 flex items-center justify-center">
              <Truck className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#1A1A1A]">Delivery Fee Settings</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Control how delivery charges apply per order</p>
            </div>
          </div>
        </div>

        {deliveryLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-xs font-bold">Loading delivery settings...</span>
          </div>
        ) : (
          <div className="space-y-5">

            {/* Mode Toggle */}
            <div className="flex items-center justify-between bg-[#F9FAFB] border border-gray-100 rounded-2xl px-5 py-4">
              <div>
                <p className="text-xs font-black text-[#1A1A1A]">
                  {delivery.useSimpleMode ? "Simple Mode" : "Advanced Rules Mode"}
                </p>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                  {delivery.useSimpleMode
                    ? "One flat delivery fee + free delivery after a set amount"
                    : "Custom fee rules based on order total ranges"}
                </p>
              </div>
              <button
                onClick={() => setDelivery((p) => ({ ...p, useSimpleMode: !p.useSimpleMode }))}
                className="shrink-0 cursor-pointer transition-all"
                title="Toggle mode"
              >
                {delivery.useSimpleMode
                  ? <ToggleLeft className="w-10 h-10 text-gray-400" />
                  : <ToggleRight className="w-10 h-10 text-[#4A5E47]" />
                }
              </button>
            </div>

            {/* SIMPLE MODE */}
            {delivery.useSimpleMode && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* Flat Delivery Fee */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#4A5E47]">
                      Flat Delivery Fee (Rs.)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-black text-gray-400">Rs.</span>
                      <input
                        type="number"
                        min={0}
                        value={delivery.deliveryFee}
                        onChange={(e) => setDelivery((p) => ({ ...p, deliveryFee: Number(e.target.value) }))}
                        className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-lg text-xs font-bold text-[#1A1A1A] focus:outline-none focus:border-[#4A5E47] focus:ring-1 focus:ring-[#4A5E47]/20 transition-all bg-[#F3F4F6]"
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 font-semibold">Charged on orders below the free delivery threshold</p>
                  </div>

                  {/* Free Delivery Threshold */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#4A5E47]">
                      Free Delivery After (Rs.)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-black text-gray-400">Rs.</span>
                      <input
                        type="number"
                        min={0}
                        value={delivery.freeDeliveryThreshold}
                        onChange={(e) => setDelivery((p) => ({ ...p, freeDeliveryThreshold: Number(e.target.value) }))}
                        className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-lg text-xs font-bold text-[#1A1A1A] focus:outline-none focus:border-[#4A5E47] focus:ring-1 focus:ring-[#4A5E47]/20 transition-all bg-[#F3F4F6]"
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 font-semibold">Orders at or above this amount get FREE delivery</p>
                  </div>
                </div>

                {/* Live Preview */}
                <div className="bg-gradient-to-r from-[#4A5E47]/5 to-transparent border border-[#4A5E47]/15 rounded-2xl p-4">
                  <p className="text-[9px] font-black uppercase tracking-widest text-[#4A5E47] mb-3">Live Preview</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-semibold">Order below Rs. {delivery.freeDeliveryThreshold.toLocaleString()}</span>
                      <span className="font-black text-[#1A1A1A] bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-0.5 rounded-full text-[10px]">
                        Rs. {delivery.deliveryFee} delivery fee
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-semibold">Order Rs. {delivery.freeDeliveryThreshold.toLocaleString()} or above</span>
                      <span className="font-black bg-green-50 border border-green-200 text-green-700 px-2.5 py-0.5 rounded-full text-[10px]">
                        🎉 FREE Delivery
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ADVANCED RULES MODE */}
            {!delivery.useSimpleMode && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-semibold">
                    <Info className="w-3.5 h-3.5" />
                    Rules are checked in order — first matching range applies
                  </div>
                  <button
                    onClick={addRule}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#4A5E47] hover:bg-[#3D4E3C] text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Rule
                  </button>
                </div>

                {/* Rules Table Header */}
                <div className="grid grid-cols-12 gap-2 px-3 pb-1 border-b border-gray-100">
                  {["Label", "Min Order (Rs.)", "Max Order (Rs.)", "Fee (Rs.)", ""].map((h) => (
                    <div key={h} className={`text-[9px] font-black uppercase tracking-widest text-gray-400 ${h === "" ? "col-span-1" : "col-span-3"}`}>
                      {h}
                    </div>
                  ))}
                </div>

                {delivery.deliveryRules.length === 0 && (
                  <div className="border border-dashed border-gray-200 rounded-xl py-8 text-center text-gray-400">
                    <Truck className="w-8 h-8 mx-auto mb-2 text-gray-200" />
                    <p className="text-xs font-bold">No rules yet. Click "Add Rule" to start.</p>
                  </div>
                )}

                {/* Rules Rows */}
                <div className="space-y-2">
                  {delivery.deliveryRules.map((rule, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-[#F9FAFB] border border-gray-100 rounded-xl px-3 py-2.5">
                      {/* Label */}
                      <div className="col-span-3">
                        <input
                          type="text"
                          value={rule.label}
                          placeholder="e.g. Below Rs. 500"
                          onChange={(e) => updateRule(idx, "label", e.target.value)}
                          className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[11px] font-semibold bg-white focus:outline-none focus:border-[#4A5E47] transition-all"
                        />
                      </div>
                      {/* Min Order */}
                      <div className="col-span-3">
                        <input
                          type="number"
                          min={0}
                          value={rule.minOrder}
                          placeholder="0"
                          onChange={(e) => updateRule(idx, "minOrder", Number(e.target.value))}
                          className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[11px] font-semibold bg-white focus:outline-none focus:border-[#4A5E47] transition-all"
                        />
                      </div>
                      {/* Max Order */}
                      <div className="col-span-3">
                        <input
                          type="number"
                          min={0}
                          value={rule.maxOrder ?? ""}
                          placeholder="Leave blank = no limit"
                          onChange={(e) => updateRule(idx, "maxOrder", e.target.value === "" ? null : Number(e.target.value))}
                          className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[11px] font-semibold bg-white focus:outline-none focus:border-[#4A5E47] transition-all"
                        />
                      </div>
                      {/* Fee */}
                      <div className="col-span-2">
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-400">Rs.</span>
                          <input
                            type="number"
                            min={0}
                            value={rule.fee}
                            onChange={(e) => updateRule(idx, "fee", Number(e.target.value))}
                            className="w-full h-8 pl-8 pr-2 border border-gray-200 rounded-lg text-[11px] font-bold bg-white focus:outline-none focus:border-[#4A5E47] transition-all"
                          />
                        </div>
                      </div>
                      {/* Delete */}
                      <div className="col-span-1 flex justify-end">
                        <button
                          onClick={() => removeRule(idx)}
                          className="w-7 h-7 rounded-lg border border-red-100 hover:bg-red-50 flex items-center justify-center text-red-400 hover:text-red-600 cursor-pointer transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Advanced Preview */}
                {delivery.deliveryRules.length > 0 && (
                  <div className="bg-gradient-to-r from-[#4A5E47]/5 to-transparent border border-[#4A5E47]/15 rounded-2xl p-4 mt-2">
                    <p className="text-[9px] font-black uppercase tracking-widest text-[#4A5E47] mb-3">Preview</p>
                    <div className="space-y-1.5">
                      {delivery.deliveryRules.map((rule, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className="text-gray-500 font-semibold">{rule.label}</span>
                          <span className={`font-black px-2.5 py-0.5 rounded-full text-[10px] border ${rule.fee === 0
                            ? "bg-green-50 border-green-200 text-green-700"
                            : "bg-amber-50 border-amber-200 text-amber-700"}`}>
                            {rule.fee === 0 ? "🎉 FREE" : `Rs. ${rule.fee}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error */}
            {deliveryError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" /> {deliveryError}
              </div>
            )}

            {/* Save Button */}
            <div className="flex items-center gap-4 pt-1 border-t border-gray-100">
              <button
                onClick={handleDeliverySave}
                disabled={deliverySaving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold tracking-wider uppercase px-5 py-2.5 rounded-lg transition-all shadow-sm cursor-pointer"
              >
                {deliverySaving
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                  : <><Truck className="w-4 h-4" /> Save Delivery Settings</>
                }
              </button>
              {deliverySaved && (
                <span className="flex items-center gap-1.5 text-xs text-green-600 font-bold">
                  <Check className="w-4 h-4" /> Delivery settings saved!
                </span>
              )}
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
