import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, Loader2, CheckCircle2, AlertCircle, Power, Tag, Eye } from "lucide-react";

interface Offer {
  _id: string;
  title: string;
  discount: number;
  suffix: string;
  subtitle: string;
  isActive: boolean;
  bgColor: string;
  badgeColor: string;
}

export default function OffersView() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("Flat");
  const [discount, setDiscount] = useState<number>(25);
  const [suffix, setSuffix] = useState("% Off");
  const [subtitle, setSubtitle] = useState("ON DELIVERY");
  const [isActive, setIsActive] = useState(true);
  const [bgColor, setBgColor] = useState("#EDECE9");
  const [badgeColor, setBadgeColor] = useState("#F5C842");

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/offers");
      const json = await res.json();
      if (json.success) {
        setOffers(json.data);
      } else {
        setError(json.error || "Failed to load offers");
      }
    } catch (err: any) {
      setError("Failed to fetch offers from API");
    } finally {
      setIsLoading(false);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setTitle("Flat");
    setDiscount(25);
    setSuffix("% Off");
    setSubtitle("ON DELIVERY");
    setIsActive(true);
    setBgColor("#EDECE9");
    setBadgeColor("#F5C842");
    setIsFormOpen(true);
  };

  const openEditForm = (offer: Offer) => {
    setEditingId(offer._id);
    setTitle(offer.title);
    setDiscount(offer.discount);
    setSuffix(offer.suffix);
    setSubtitle(offer.subtitle);
    setIsActive(offer.isActive !== undefined ? offer.isActive : true);
    setBgColor(offer.bgColor || "#EDECE9");
    setBadgeColor(offer.badgeColor || "#F5C842");
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || discount === undefined || !subtitle) {
      alert("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const payload = { title, discount, suffix, subtitle, isActive, bgColor, badgeColor };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/offers/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/offers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const json = await res.json();
      if (json.success) {
        setSuccessMsg(editingId ? "Offer updated successfully!" : "New offer created successfully!");
        setIsFormOpen(false);
        fetchOffers();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to save offer");
      }
    } catch (err: any) {
      setError("An unexpected error occurred while saving the offer");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleActiveStatus = async (offer: Offer) => {
    setError(null);
    setSuccessMsg(null);
    const newStatus = !offer.isActive;

    // Optimistically update
    setOffers((prev) =>
      prev.map((o) => (o._id === offer._id ? { ...o, isActive: newStatus } : o))
    );

    try {
      const res = await fetch(`/api/offers/${offer._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      const json = await res.json();
      if (!json.success) {
        setOffers((prev) =>
          prev.map((o) => (o._id === offer._id ? { ...o, isActive: offer.isActive } : o))
        );
        setError(json.error || "Failed to update offer status");
      } else {
        setSuccessMsg(`Offer marked as ${newStatus ? "active" : "inactive"}!`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setOffers((prev) =>
        prev.map((o) => (o._id === offer._id ? { ...o, isActive: offer.isActive } : o))
      );
      setError("Failed to update status on server");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this offer?")) return;

    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/offers/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg("Offer deleted successfully!");
        fetchOffers();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to delete offer");
      }
    } catch (err: any) {
      setError("Failed to communicate with delete API");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-6">
      
      {/* Header and Actions */}
      <div className="border-b border-gray-50 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-[#1A1A1A]">Promotional Offers</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            Manage discount offers displayed on the homepage
          </p>
        </div>
        {!isFormOpen && (
          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#C4956A] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:shadow active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add New Offer
          </button>
        )}
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3.5 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3.5 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* CRUD Form */}
      {isFormOpen && (
        <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-5 shadow-inner space-y-4 animate-fade-in">
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h4 className="text-xs font-black uppercase text-gray-500 tracking-wider">
              {editingId ? "Modify Offer Details" : "Create New Promotional Offer"}
            </h4>
            <button
              onClick={() => setIsFormOpen(false)}
              className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Title Text</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Flat"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Discount Value</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 25"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Suffix Text</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. % Off"
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Subtitle</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ON DELIVERY"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Background Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-8 h-8 rounded border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Badge Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={badgeColor}
                      onChange={(e) => setBadgeColor(e.target.value)}
                      className="w-8 h-8 rounded border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={badgeColor}
                      onChange={(e) => setBadgeColor(e.target.value)}
                      className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Status checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="offerIsActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                />
                <label htmlFor="offerIsActive" className="text-xs font-bold text-gray-600 cursor-pointer select-none">
                  Active (Show on Homepage)
                </label>
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#3D5040] text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    "Save Offer"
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

            {/* Right Column: Live Preview */}
            <div className="space-y-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-500">Live Preview</span>
              <div
                className="rounded-xl py-5 px-6 sm:px-8 flex flex-wrap justify-center sm:justify-start items-center gap-4 transition-all duration-300"
                style={{ backgroundColor: bgColor }}
              >
                <span className="text-lg sm:text-xl font-medium text-[#1A1A1A]">{title}</span>
                <div
                  className="w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: badgeColor }}
                >
                  <span className="text-lg sm:text-xl font-black text-[#1A1A1A] leading-none">{discount}</span>
                </div>
                <span className="text-lg sm:text-xl font-medium text-[#1A1A1A]">{suffix}</span>
                <div className="ml-2 sm:ml-4">
                  <p className="text-[10px] sm:text-xs font-bold text-[#4A5E47] tracking-widest uppercase">{subtitle}</p>
                </div>
              </div>

              <div className="bg-gray-100 rounded-lg p-3 mt-2">
                <div className="flex items-center gap-1.5 mb-2">
                  <Eye className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-[9px] font-bold uppercase text-gray-400 tracking-wider">How it looks on homepage</span>
                </div>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  This offer banner appears at the top of the main content area on the homepage. 
                  Only active offers will be displayed to customers.
                </p>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Loader */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading offers...</p>
        </div>
      ) : (
        /* Offers List */
        <div className="grid grid-cols-1 gap-4">
          {offers.length === 0 ? (
            <div className="border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
              <span className="text-2xl">🏷️</span>
              <p className="text-xs font-bold">No promotional offers found.</p>
              <p className="text-[10px] text-gray-400">Click on &quot;Add New Offer&quot; to create one.</p>
            </div>
          ) : (
            offers.map((offer) => (
              <div
                key={offer._id}
                className={`group bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 ${
                  offer.isActive ? "border-gray-100" : "border-gray-200 opacity-75"
                }`}
              >
                {/* Offer Preview */}
                <div
                  className="py-5 px-6 sm:px-8 flex flex-wrap justify-center sm:justify-start items-center gap-4"
                  style={{ backgroundColor: offer.bgColor || "#EDECE9" }}
                >
                  <span className="text-lg sm:text-xl font-medium text-[#1A1A1A]">{offer.title}</span>
                  <div
                    className="w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: offer.badgeColor || "#F5C842" }}
                  >
                    <span className="text-lg sm:text-xl font-black text-[#1A1A1A] leading-none">{offer.discount}</span>
                  </div>
                  <span className="text-lg sm:text-xl font-medium text-[#1A1A1A]">{offer.suffix}</span>
                  <div className="ml-2 sm:ml-4">
                    <p className="text-[10px] sm:text-xs font-bold text-[#4A5E47] tracking-widest uppercase">{offer.subtitle}</p>
                  </div>

                  {/* Status Badge */}
                  <div className="ml-auto">
                    <span
                      className={`text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                        offer.isActive
                          ? "bg-green-500 text-white"
                          : "bg-gray-500 text-white"
                      }`}
                    >
                      {offer.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                {/* Controls */}
                <div className="px-4 py-3 bg-gray-50 flex items-center justify-between border-t border-gray-100">
                  {/* Toggle Switch */}
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => toggleActiveStatus(offer)}
                      className="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#4A5E47]/40"
                      style={{
                        backgroundColor: offer.isActive ? '#4A5E47' : '#D1D5DB',
                      }}
                      title={offer.isActive ? "Click to deactivate" : "Click to activate"}
                      aria-label={offer.isActive ? "Deactivate offer" : "Activate offer"}
                    >
                      <span
                        className="absolute top-[3px] left-[3px] w-[18px] h-[18px] bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out"
                        style={{
                          transform: offer.isActive ? 'translateX(20px)' : 'translateX(0)',
                        }}
                      />
                    </button>
                    <span className={`text-[10px] font-bold uppercase tracking-wider select-none ${
                      offer.isActive ? 'text-[#4A5E47]' : 'text-gray-400'
                    }`}>
                      {offer.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditForm(offer)}
                      className="w-7 h-7 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Edit Offer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(offer._id)}
                      className="w-7 h-7 rounded bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete Offer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
