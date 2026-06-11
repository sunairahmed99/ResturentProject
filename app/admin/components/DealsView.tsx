import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Power,
  ChevronDown,
  ChevronUp,
  Tag,
} from "lucide-react";

interface DealOption {
  _id?: string;
  item: any; // References MenuItem ID or populated object
  additionalPrice?: number;
}

interface DealOptionGroup {
  _id?: string;
  title: string;
  required: boolean;
  maxSelection: number;
  options: DealOption[];
}

interface Deal {
  _id: string;
  dealId: string;
  name: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  image: string;
  isActive: boolean;
  optionGroups: DealOptionGroup[];
  createdAt?: string;
}

export default function DealsView() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [originalPrice, setOriginalPrice] = useState<number>(0);
  const [discountedPrice, setDiscountedPrice] = useState<number>(0);
  const [image, setImage] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [optionGroups, setOptionGroups] = useState<DealOptionGroup[]>([]);

  // Local expansion tracking for seeing deal details in list
  const [expandedDeals, setExpandedDeals] = useState<Record<string, boolean>>({});
  const [menuItems, setMenuItems] = useState<any[]>([]);

  useEffect(() => {
    fetchDeals();
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const res = await fetch("/api/menu");
      const json = await res.json();
      if (json.success) {
        setMenuItems(json.data);
      }
    } catch (err: any) {
      console.error("Failed to fetch menu items:", err);
    }
  };

  const fetchDeals = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/deals");
      const json = await res.json();
      if (json.success) {
        setDeals(json.data);
      } else {
        setError(json.error || "Failed to load deals");
      }
    } catch (err: any) {
      setError("Failed to fetch deals from API");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image must be smaller than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImage(base64);
        setImagePreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setOriginalPrice(0);
    setDiscountedPrice(0);
    setImage("");
    setImagePreview("");
    setIsActive(true);
    setOptionGroups([]);
    setIsFormOpen(true);
  };

  const openEditForm = (deal: Deal) => {
    setEditingId(deal._id);
    setName(deal.name);
    setDescription(deal.description);
    setOriginalPrice(deal.originalPrice);
    setDiscountedPrice(deal.discountedPrice);
    setImage(deal.image);
    setImagePreview(deal.image);
    setIsActive(deal.isActive !== undefined ? deal.isActive : true);
    // Deep clone option groups to avoid modifying local state directly
    const clonedGroups = JSON.parse(JSON.stringify(deal.optionGroups || []));
    clonedGroups.forEach((group: any) => {
      if (group.options) {
        group.options.forEach((opt: any) => {
          opt.item = opt.item?._id || opt.item;
        });
      }
    });
    setOptionGroups(clonedGroups);
    setIsFormOpen(true);
  };

  // Add Option Group
  const addOptionGroup = () => {
    setOptionGroups([
      ...optionGroups,
      {
        title: "",
        required: true,
        maxSelection: 1,
        options: [],
      },
    ]);
  };

  // Remove Option Group
  const removeOptionGroup = (groupIndex: number) => {
    const updated = optionGroups.filter((_, idx) => idx !== groupIndex);
    setOptionGroups(updated);
  };

  // Update Option Group Meta
  const updateOptionGroupMeta = (
    groupIndex: number,
    field: "title" | "required" | "maxSelection",
    value: any
  ) => {
    const updated = [...optionGroups];
    updated[groupIndex] = {
      ...updated[groupIndex],
      [field]: value,
    };
    setOptionGroups(updated);
  };

  // Toggle Menu Item In Option Group Options list
  const handleToggleMenuItemInGroup = (groupIndex: number, menuItemId: string, isChecked: boolean) => {
    const updated = [...optionGroups];
    const group = updated[groupIndex];
    if (isChecked) {
      if (!group.options.some((opt) => (opt.item?._id || opt.item) === menuItemId)) {
        group.options.push({ item: menuItemId, additionalPrice: 0 });
      }
    } else {
      group.options = group.options.filter((opt) => (opt.item?._id || opt.item) !== menuItemId);
    }
    setOptionGroups(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || !image || originalPrice <= 0 || discountedPrice <= 0) {
      alert("Please fill in all basic deal fields and select an image.");
      return;
    }

    // Validate option groups
    for (let i = 0; i < optionGroups.length; i++) {
      const g = optionGroups[i];
      if (!g.title.trim()) {
        alert(`Option group #${i + 1} needs a title.`);
        return;
      }
      if (g.options.length === 0) {
        alert(`Option group "${g.title}" needs at least one choice option.`);
        return;
      }
      for (let j = 0; j < g.options.length; j++) {
        const o = g.options[j];
        if (!o.item) {
          alert(`Choice #${j + 1} inside group "${g.title}" needs a selected menu item.`);
          return;
        }
      }
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      name,
      description,
      originalPrice,
      discountedPrice,
      image,
      isActive,
      optionGroups: optionGroups.map((group) => ({
        title: group.title,
        required: group.required,
        maxSelection: group.maxSelection,
        options: group.options.map((opt) => ({
          item: opt.item?._id || opt.item,
          additionalPrice: opt.additionalPrice || 0,
        })),
      })),
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/deals/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/deals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const json = await res.json();
      if (json.success) {
        setSuccessMsg(editingId ? "Deal updated successfully!" : "New deal created successfully!");
        setIsFormOpen(false);
        fetchDeals();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to save deal");
      }
    } catch (err: any) {
      setError("An unexpected error occurred while saving the deal");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleActiveStatus = async (deal: Deal) => {
    setError(null);
    setSuccessMsg(null);
    const newStatus = !deal.isActive;

    // Optimistically update
    setDeals((prev) =>
      prev.map((d) => (d._id === deal._id ? { ...d, isActive: newStatus } : d))
    );

    try {
      const res = await fetch(`/api/deals/${deal._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      const json = await res.json();
      if (!json.success) {
        // Rollback
        setDeals((prev) =>
          prev.map((d) => (d._id === deal._id ? { ...d, isActive: deal.isActive } : d))
        );
        setError(json.error || "Failed to update deal status");
      } else {
        setSuccessMsg(`Deal marked as ${newStatus ? "active" : "inactive"}!`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setDeals((prev) =>
        prev.map((d) => (d._id === deal._id ? { ...d, isActive: deal.isActive } : d))
      );
      setError("Failed to update status on server");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this deal? This action cannot be undone.")) return;

    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/deals/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg("Deal deleted successfully!");
        fetchDeals();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to delete deal");
      }
    } catch (err: any) {
      setError("Failed to communicate with delete API");
    }
  };

  const toggleExpanded = (id: string) => {
    setExpandedDeals((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-gray-50 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-[#1A1A1A]">Manage Food Deals</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            Configure customizable bundles and offers with multiple option choices
          </p>
        </div>
        {!isFormOpen && (
          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#C4956A] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:shadow active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add New Deal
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

      {/* Dynamic Add/Edit Form */}
      {isFormOpen && (
        <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-5 shadow-inner space-y-5 animate-fade-in">
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h4 className="text-xs font-black uppercase text-gray-500 tracking-wider">
              {editingId ? "Edit Deal Details" : "Create New Custom Deal"}
            </h4>
            <button
              onClick={() => setIsFormOpen(false)}
              className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Row 1: Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2 space-y-4">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Deal Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DEAL 01"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Description</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="e.g. Serves 1 --- Zinger Burger, Fries, Coleslaw & Drink"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all font-sans"
                  />
                </div>

                {/* Prices */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Original Price (Rs.)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Discounted Price (Rs.)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={discountedPrice}
                      onChange={(e) => setDiscountedPrice(parseFloat(e.target.value) || 0)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                </div>

                {/* Status Toggle */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="dealIsActive"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                  />
                  <label htmlFor="dealIsActive" className="text-xs font-bold text-gray-600 cursor-pointer select-none">
                    Active (Show on Front-end)
                  </label>
                </div>
              </div>

              {/* Image upload right column */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Deal Banner Image</label>
                  <div className="grid grid-cols-1 gap-2">
                    <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-gray-200 border-dashed rounded-lg cursor-pointer bg-white hover:bg-gray-50/50 hover:border-[#4A5E47]/50 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-2 pb-2">
                        <Upload className="w-5 h-5 text-gray-400 mb-1" />
                        <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Upload Deal Banner</p>
                        <p className="text-[8px] text-gray-400">PNG, JPG, WEBP (Max 5MB)</p>
                      </div>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>

                    <div className="relative flex justify-center text-xs py-0.5">
                      <span className="bg-gray-50 px-2 text-[8px] font-bold text-gray-400 uppercase tracking-widest">Or direct URL</span>
                    </div>

                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={image.startsWith("data:") ? "" : image}
                      onChange={(e) => {
                        setImage(e.target.value);
                        setImagePreview(e.target.value);
                      }}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                </div>

                {imagePreview && (
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold uppercase text-gray-400 tracking-wider">Preview:</span>
                    <div className="relative w-full h-20 rounded-lg overflow-hidden border border-gray-200 shadow-sm bg-black">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-75" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Dynamic Option Groups */}
            <div className="border-t border-gray-200 pt-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="text-xs font-black uppercase text-gray-700 tracking-wide">Customize Options</h5>
                  <p className="text-[9px] text-gray-400 font-bold">Add choice sections (e.g. Choose drinks, Choose extra items)</p>
                </div>
                <button
                  type="button"
                  onClick={addOptionGroup}
                  className="flex items-center gap-1 text-[10px] font-bold uppercase bg-[#4A5E47] hover:bg-[#C4956A] text-white px-3 py-1.5 rounded transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Option Group
                </button>
              </div>

              {optionGroups.length === 0 ? (
                <div className="border border-dashed border-gray-200 rounded-lg p-6 text-center text-gray-400 text-xs">
                  No options defined. This deal will be added directly to cart without custom selections.
                </div>
              ) : (
                <div className="space-y-4">
                  {optionGroups.map((group, gIdx) => (
                    <div key={gIdx} className="bg-white border border-gray-200 rounded-xl p-4 space-y-4 relative shadow-sm">
                      {/* Close group button */}
                      <button
                        type="button"
                        onClick={() => removeOptionGroup(gIdx)}
                        className="absolute top-3 right-3 text-red-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Remove Option Group"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* Option group metadata inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pr-8">
                        {/* Title */}
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase tracking-wider text-gray-400">Group Title</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Choose Your Preference"
                            value={group.title}
                            onChange={(e) => updateOptionGroupMeta(gIdx, "title", e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all font-bold"
                          />
                        </div>

                        {/* Max Selection (Determines radio vs check) */}
                        <div className="space-y-1">
                          <label className="text-[9px] font-black uppercase tracking-wider text-gray-400">Max Selection (1=Radio)</label>
                          <input
                            type="number"
                            required
                            min={1}
                            value={group.maxSelection}
                            onChange={(e) => updateOptionGroupMeta(gIdx, "maxSelection", parseInt(e.target.value, 10) || 1)}
                            className="w-full bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                          />
                        </div>

                        {/* Required toggle */}
                        <div className="flex items-center gap-2 sm:pt-4">
                          <input
                            type="checkbox"
                            id={`group-req-${gIdx}`}
                            checked={group.required}
                            onChange={(e) => updateOptionGroupMeta(gIdx, "required", e.target.checked)}
                            className="w-3.5 h-3.5 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                          />
                          <label htmlFor={`group-req-${gIdx}`} className="text-[11px] font-bold text-gray-600 cursor-pointer select-none">
                            Selection Required
                          </label>
                        </div>
                      </div>

                      {/* Choice items list */}
                      <div className="border-t border-gray-100 pt-3 space-y-2.5">
                        <span className="text-[9px] font-black uppercase text-gray-400 tracking-wider px-1">Choose Available Options</span>
                        
                        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50/50 max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {menuItems.length === 0 ? (
                            <p className="text-[10px] text-gray-400 italic text-center col-span-2 py-4">No menu items found. Please seed or create menu items first.</p>
                          ) : (
                            menuItems.map((item) => {
                              const isChecked = group.options.some((opt) => (opt.item?._id || opt.item) === item._id);
                              return (
                                <label key={item._id} className="flex items-center gap-2 text-xs font-semibold text-gray-700 bg-white border border-gray-150 p-2 rounded-lg cursor-pointer hover:bg-gray-50 select-none">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) => handleToggleMenuItemInGroup(gIdx, item._id, e.target.checked)}
                                    className="w-3.5 h-3.5 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47] cursor-pointer"
                                  />
                                  <img src={item.image} className="w-6 h-6 object-cover rounded shrink-0" alt={item.name} />
                                  <div className="flex-1 truncate text-left">
                                    <span className="block truncate font-bold text-[#1A1A1A]">{item.name}</span>
                                    <span className="block text-[9px] text-[#C4956A]">Rs. {item.discountedPrice}</span>
                                  </div>
                                </label>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Save / Cancel buttons */}
            <div className="border-t border-gray-250 pt-4 flex items-center gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#3D5040] text-white px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Deal"
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main List & Grid view */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading deals database...</p>
        </div>
      ) : deals.length === 0 ? (
        <div className="border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
          <Tag className="w-8 h-8 text-gray-300" />
          <p className="text-xs font-bold">No deals found.</p>
          <p className="text-[10px] text-gray-400">Create customizable online packages and configure drink choices.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {deals.map((deal) => {
            const isExpanded = !!expandedDeals[deal._id];
            return (
              <div
                key={deal._id}
                className={`bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow transition-all duration-300 ${
                  deal.isActive ? "border-gray-100" : "border-gray-200 bg-gray-50/20"
                }`}
              >
                {/* Row Summary */}
                <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Thumbnail */}
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-150 shrink-0 bg-black">
                    <img src={deal.image} alt={deal.name} className="w-full h-full object-cover opacity-90" />
                  </div>

                  {/* Deal Title and Desc */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-serif text-sm font-black text-[#1A1A1A]">{deal.name}</h4>
                      <span className="bg-[#FAF8F4] border border-[#E8D5C0] text-[8px] font-black uppercase text-[#4A5E47] tracking-wider px-2 py-0.5 rounded-sm">
                        {deal.dealId}
                      </span>
                      {!deal.isActive && (
                        <span className="bg-gray-100 text-gray-500 text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-1 leading-snug">{deal.description}</p>
                  </div>

                  {/* Price info */}
                  <div className="shrink-0 flex items-center gap-2 text-right">
                    <span className="text-[11px] text-gray-400 line-through">Rs. {deal.originalPrice.toLocaleString()}</span>
                    <span className="text-sm font-black text-[#4A5E47]">Rs. {deal.discountedPrice.toLocaleString()}</span>
                  </div>

                  {/* Control Actions Row */}
                  <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end border-t sm:border-0 border-gray-50 pt-3 sm:pt-0 shrink-0">
                    {/* Toggle Active status */}
                    <button
                      onClick={() => toggleActiveStatus(deal)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded text-[9px] font-bold uppercase transition-all duration-200 border cursor-pointer ${
                        deal.isActive
                          ? "bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100"
                          : "bg-green-50 text-green-600 border-green-100 hover:bg-green-100"
                      }`}
                    >
                      <Power className="w-2.5 h-2.5" />
                      {deal.isActive ? "Deactivate" : "Activate"}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => openEditForm(deal)}
                      className="w-7 h-7 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Edit Deal"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(deal._id)}
                      className="w-7 h-7 rounded bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete Deal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Expand Option Configuration toggle */}
                    <button
                      onClick={() => toggleExpanded(deal._id)}
                      className="w-7 h-7 rounded bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
                      title="View Details"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded selection info */}
                {isExpanded && (
                  <div className="bg-[#FAF8F4]/50 border-t border-gray-100 p-4 space-y-4 text-xs">
                    <h5 className="font-bold text-[#1A1A1A] text-xs border-b border-gray-200/60 pb-1.5">
                      Configured Option Customizations ({deal.optionGroups?.length || 0})
                    </h5>

                    {(!deal.optionGroups || deal.optionGroups.length === 0) ? (
                      <p className="text-gray-400 italic">No option customizations configured for this package.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {deal.optionGroups.map((group, idx) => (
                          <div key={idx} className="bg-white border border-gray-150 rounded-lg p-3 space-y-2.5">
                            <div className="flex items-center justify-between border-b border-gray-50 pb-1">
                              <span className="font-bold text-gray-700 text-xs">
                                {idx + 1}. {group.title}
                              </span>
                              <div className="flex gap-1.5">
                                {group.required && (
                                  <span className="bg-[#C4956A]/15 text-[#C4956A] text-[7px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-sm">
                                    Required
                                  </span>
                                )}
                                <span className="bg-[#4A5E47]/10 text-[#4A5E47] text-[7px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-sm">
                                  Max: {group.maxSelection}
                                </span>
                              </div>
                            </div>

                            {/* Options choices inline list */}
                            <div className="divide-y divide-gray-50">
                              {group.options.map((opt, oIdx) => {
                                const name = opt.item?.name || "Unknown Item";
                                const image = opt.item?.image || "";

                                return (
                                  <div key={oIdx} className="py-2 flex items-center justify-between text-xs font-medium">
                                    <div className="flex items-center gap-2">
                                      {image && (
                                        <div className="w-6 h-6 rounded border border-gray-100 overflow-hidden bg-black flex-shrink-0">
                                          <img src={image} className="w-full h-full object-cover" alt={name} />
                                        </div>
                                      )}
                                      <span className="text-gray-600 font-semibold">{name}</span>
                                    </div>
                                    {opt.additionalPrice && opt.additionalPrice > 0 ? (
                                      <span className="text-[#C4956A] font-bold text-[10px]">+ Rs. {opt.additionalPrice}</span>
                                    ) : (
                                      <span className="text-gray-400 text-[10px]">Free choice</span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
