import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, Upload, Loader2, CheckCircle2, AlertCircle, Search, ChefHat, Star, Eye } from "lucide-react";

interface MenuItem {
  _id: string;
  itemId: number;
  name: string;
  description?: string;
  originalPrice: number;
  discountedPrice: number;
  image: string;
  category: string;
  badge?: string;
  isPopular: boolean;
  isChefSignature: boolean;
}

const CATEGORY_OPTIONS = [
  { value: "online-deals", label: "Online Deals" },
  { value: "bbq", label: "BBQ" },
  { value: "steaks", label: "Steaks" },
  { value: "italian", label: "Italian" },
  { value: "burgers", label: "Burgers" },
  { value: "noodles-rice", label: "Noodles & Rice" },
  { value: "desserts", label: "Desserts" },
  { value: "beverages", label: "Beverages" },
  { value: "appetizers", label: "Appetizers" },
  { value: "sandwiches", label: "Sandwiches" },
  { value: "chinese", label: "Chinese" },
];

export default function AllItemsView() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Search & filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState("");
  const [category, setCategory] = useState("");
  const [badge, setBadge] = useState("");
  const [isPopular, setIsPopular] = useState(false);
  const [isChefSignature, setIsChefSignature] = useState(false);
  const [image, setImage] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  // Detail modal
  const [viewingItem, setViewingItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    let result = items;
    if (searchQuery) {
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.description || "").toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (filterCategory !== "all") {
      result = result.filter((item) => item.category === filterCategory);
    }
    setFilteredItems(result);
  }, [items, searchQuery, filterCategory]);

  const fetchItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/menu");
      const json = await res.json();
      if (json.success) {
        setItems(json.data);
      } else {
        setError(json.error || "Failed to load menu items");
      }
    } catch {
      setError("Failed to fetch menu items from API");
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

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setOriginalPrice("");
    setDiscountedPrice("");
    setCategory("");
    setBadge("");
    setIsPopular(false);
    setIsChefSignature(false);
    setImage("");
    setImagePreview("");
  };

  const openAddForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (item: MenuItem) => {
    setEditingId(item._id);
    setName(item.name);
    setDescription(item.description || "");
    setOriginalPrice(item.originalPrice.toString());
    setDiscountedPrice(item.discountedPrice.toString());
    setCategory(item.category);
    setBadge(item.badge || "");
    setIsPopular(item.isPopular);
    setIsChefSignature(item.isChefSignature);
    setImage(item.image);
    setImagePreview(item.image);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !image || !category || !originalPrice || !discountedPrice) {
      alert("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      name,
      description,
      originalPrice: Number(originalPrice),
      discountedPrice: Number(discountedPrice),
      image,
      category,
      badge: badge || undefined,
      isPopular,
      isChefSignature,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/menu/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/menu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const json = await res.json();
      if (json.success) {
        setSuccessMsg(editingId ? "Menu item updated successfully!" : "New menu item created successfully!");
        setIsFormOpen(false);
        resetForm();
        fetchItems();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to save menu item");
      }
    } catch {
      setError("An unexpected error occurred while saving the item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;

    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg("Menu item deleted successfully!");
        fetchItems();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to delete menu item");
      }
    } catch {
      setError("Failed to communicate with delete API");
    }
  };

  const getCategoryLabel = (val: string) => {
    const found = CATEGORY_OPTIONS.find((c) => c.value === val);
    return found ? found.label : val;
  };

  const discount = (orig: number, disc: number) => {
    if (orig <= 0) return 0;
    return Math.round(((orig - disc) / orig) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Top Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#4A5E47] to-[#6B8A67] flex items-center justify-center shadow-sm">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Items</p>
            <p className="text-xl font-black text-[#1A1A1A]">{items.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#C4956A] to-[#E8D5C0] flex items-center justify-center shadow-sm">
            <Star className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Popular Items</p>
            <p className="text-xl font-black text-[#1A1A1A]">{items.filter((i) => i.isPopular).length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-sm">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Chef Signatures</p>
            <p className="text-xl font-black text-[#1A1A1A]">{items.filter((i) => i.isChefSignature).length}</p>
          </div>
        </div>
      </div>

      {/* Main Panel */}
      <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-5">
        {/* Header */}
        <div className="border-b border-gray-50 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-[#1A1A1A]">Culinary Menu Items</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              Full CRUD management for all menu items
            </p>
          </div>
          {!isFormOpen && (
            <button
              onClick={openAddForm}
              className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#C4956A] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:shadow active:scale-95"
            >
              <Plus className="w-4 h-4" /> Add New Item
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
                {editingId ? "Edit Menu Item" : "Create New Menu Item"}
              </h4>
              <button
                onClick={() => { setIsFormOpen(false); resetForm(); }}
                className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Column 1: Basic info */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Item Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alfredo Fettuccine Pasta"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Description</label>
                  <textarea
                    placeholder="Short description of the item..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Category *</label>
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Column 2: Pricing & Options */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Original Price *</label>
                    <input
                      type="number"
                      required
                      placeholder="1295"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Discounted Price *</label>
                    <input
                      type="number"
                      required
                      placeholder="971"
                      value={discountedPrice}
                      onChange={(e) => setDiscountedPrice(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Badge Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Chef's Special, Must Try"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  />
                </div>

                {/* Toggles */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="menuIsPopular"
                      checked={isPopular}
                      onChange={(e) => setIsPopular(e.target.checked)}
                      className="w-4 h-4 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                    />
                    <label htmlFor="menuIsPopular" className="text-xs font-bold text-gray-600 cursor-pointer select-none">
                      ⭐ Popular Item
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="menuIsChef"
                      checked={isChefSignature}
                      onChange={(e) => setIsChefSignature(e.target.checked)}
                      className="w-4 h-4 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                    />
                    <label htmlFor="menuIsChef" className="text-xs font-bold text-gray-600 cursor-pointer select-none">
                      👨‍🍳 Chef Signature
                    </label>
                  </div>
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
                    ) : editingId ? (
                      "Update Item"
                    ) : (
                      "Save Item"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsFormOpen(false); resetForm(); }}
                    className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              {/* Column 3: Image */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Item Image *</label>
                  <div className="grid grid-cols-1 gap-3">
                    {/* File Upload */}
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-gray-200 border-dashed rounded-lg cursor-pointer bg-white hover:bg-gray-50/50 hover:border-[#4A5E47]/50 transition-colors">
                        <div className="flex flex-col items-center justify-center pt-4 pb-4">
                          <Upload className="w-6 h-6 text-gray-400 mb-1.5" />
                          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Click to upload</p>
                          <p className="text-[9px] text-gray-400">PNG, JPG, WEBP (Max 5MB)</p>
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                      </label>
                    </div>

                    {/* URL Separator */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-gray-200"></div>
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="bg-gray-50 px-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Or paste URL</span>
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={image.startsWith("data:") ? "" : image}
                      onChange={(e) => {
                        setImage(e.target.value);
                        setImagePreview(e.target.value);
                      }}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                    />
                  </div>
                </div>

                {/* Preview */}
                {imagePreview && (
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold uppercase text-gray-400 tracking-wider">Preview:</span>
                    <div className="relative w-full h-28 rounded-lg overflow-hidden border border-gray-200 shadow-sm bg-black">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-80" />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                        <p className="text-[10px] font-black text-white uppercase tracking-wider truncate">{name || "Item Name"}</p>
                        {discountedPrice && (
                          <p className="text-[9px] font-bold text-[#C4956A]">Rs. {Number(discountedPrice).toLocaleString()}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Search & Filter Row */}
        {!isFormOpen && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] focus:bg-white transition-all"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] cursor-pointer"
            >
              <option value="all">All Categories</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Loader */}
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading menu items...</p>
          </div>
        ) : (
          /* Items Table */
          <div className="overflow-x-auto no-scrollbar pt-1">
            {filteredItems.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
                <span className="text-2xl">🍽️</span>
                <p className="text-xs font-bold">No menu items found.</p>
                <p className="text-[10px] text-gray-400">
                  {searchQuery || filterCategory !== "all"
                    ? "Try adjusting your filters."
                    : 'Click on "Add New Item" to create one.'}
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="pb-3 pl-2">Image</th>
                    <th className="pb-3">Item Name</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3 text-right">Original</th>
                    <th className="pb-3 text-right">Discount</th>
                    <th className="pb-3 text-center">Tags</th>
                    <th className="pb-3 pr-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredItems.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50/50 transition-colors group">
                      {/* Image Thumbnail */}
                      <td className="py-3 pl-2">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-100 bg-gray-100 shadow-sm">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      </td>

                      {/* Name & Description */}
                      <td className="py-3 max-w-[200px]">
                        <p className="font-bold text-[#1A1A1A] truncate">{item.name}</p>
                        {item.description && (
                          <p className="text-[10px] text-gray-400 truncate mt-0.5">{item.description}</p>
                        )}
                      </td>

                      {/* Category */}
                      <td className="py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#E8D5C0]/30 text-[#8B6F4E] border border-[#E8D5C0]/50">
                          {getCategoryLabel(item.category)}
                        </span>
                      </td>

                      {/* Original Price */}
                      <td className="py-3 text-right font-medium text-gray-400 line-through">
                        Rs. {item.originalPrice.toLocaleString()}
                      </td>

                      {/* Discounted Price */}
                      <td className="py-3 text-right">
                        <span className="font-bold text-[#4A5E47]">Rs. {item.discountedPrice.toLocaleString()}</span>
                        {discount(item.originalPrice, item.discountedPrice) > 0 && (
                          <span className="ml-1.5 text-[9px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                            -{discount(item.originalPrice, item.discountedPrice)}%
                          </span>
                        )}
                      </td>

                      {/* Tags */}
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-1 flex-wrap">
                          {item.isPopular && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100">
                              ⭐ Popular
                            </span>
                          )}
                          {item.isChefSignature && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-100">
                              👨‍🍳 Signature
                            </span>
                          )}
                          {item.badge && (
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 pr-2 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingItem(item)}
                            className="w-7 h-7 rounded bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEditForm(item)}
                            className="w-7 h-7 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
                            title="Edit Item"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="w-7 h-7 rounded bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Footer */}
        {!isLoading && filteredItems.length > 0 && (
          <div className="border-t border-gray-50 pt-3 flex items-center justify-between text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            <span>Showing {filteredItems.length} of {items.length} items</span>
            <span>{CATEGORY_OPTIONS.length} categories</span>
          </div>
        )}
      </div>

      {/* Detail View Modal */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-fade-in">
            {/* Image Hero */}
            <div className="relative h-56 bg-black">
              <img
                src={viewingItem.image}
                alt={viewingItem.name}
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <button
                onClick={() => setViewingItem(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm"
              >
                <X className="w-4 h-4" />
              </button>
              {/* Badges Overlay */}
              <div className="absolute top-4 left-4 flex gap-2 flex-wrap">
                {viewingItem.isPopular && (
                  <span className="text-[9px] font-bold px-2.5 py-1 rounded-full bg-amber-500 text-white shadow-sm uppercase tracking-wider">
                    ⭐ Popular
                  </span>
                )}
                {viewingItem.isChefSignature && (
                  <span className="text-[9px] font-bold px-2.5 py-1 rounded-full bg-purple-500 text-white shadow-sm uppercase tracking-wider">
                    👨‍🍳 Chef Signature
                  </span>
                )}
                {viewingItem.badge && (
                  <span className="text-[9px] font-bold px-2.5 py-1 rounded-full bg-blue-500 text-white shadow-sm uppercase tracking-wider">
                    {viewingItem.badge}
                  </span>
                )}
              </div>
              {/* Name & Price on Image */}
              <div className="absolute bottom-5 left-5 right-5">
                <h2 className="font-serif text-xl font-black text-white drop-shadow-md leading-tight">{viewingItem.name}</h2>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-sm font-black text-[#C4956A]">Rs. {viewingItem.discountedPrice.toLocaleString()}</span>
                  {viewingItem.originalPrice !== viewingItem.discountedPrice && (
                    <span className="text-xs text-white/60 line-through">Rs. {viewingItem.originalPrice.toLocaleString()}</span>
                  )}
                  {discount(viewingItem.originalPrice, viewingItem.discountedPrice) > 0 && (
                    <span className="text-[10px] font-bold text-green-400 bg-green-500/20 px-2 py-0.5 rounded-full">
                      Save {discount(viewingItem.originalPrice, viewingItem.discountedPrice)}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Details Body */}
            <div className="p-5 space-y-4">
              {viewingItem.description && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Description</p>
                  <p className="text-xs text-gray-600 leading-relaxed">{viewingItem.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Category</p>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#E8D5C0]/30 text-[#8B6F4E] border border-[#E8D5C0]/50">
                    {getCategoryLabel(viewingItem.category)}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1">Item ID</p>
                  <span className="text-xs font-bold text-gray-600">#{viewingItem.itemId}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                <button
                  onClick={() => {
                    setViewingItem(null);
                    openEditForm(viewingItem);
                  }}
                  className="flex items-center gap-1.5 bg-[#4A5E47] hover:bg-[#3D5040] text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Item
                </button>
                <button
                  onClick={() => {
                    setViewingItem(null);
                    handleDelete(viewingItem._id);
                  }}
                  className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
                <button
                  onClick={() => setViewingItem(null)}
                  className="ml-auto bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
