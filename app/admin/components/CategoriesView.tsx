import React, { useState, useEffect, useRef } from "react";
import { Plus, Edit2, Trash2, X, Upload, Loader2, CheckCircle2, AlertCircle, Power } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  image: string;
  isActive: boolean;
  order: number;
}

export default function CategoriesView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState(""); // base64 or URL
  const [imagePreview, setImagePreview] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [order, setOrder] = useState(0);
  const orderTimerRef = useRef<Record<string, NodeJS.Timeout>>({});

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/categories");
      const json = await res.json();
      if (json.success) {
        const sorted = [...json.data].sort((a: Category, b: Category) => (a.order || 0) - (b.order || 0));
        setCategories(sorted);
      } else {
        setError(json.error || "Failed to load categories");
      }
    } catch (err: any) {
      setError("Failed to fetch categories from API");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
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
    setImage("");
    setImagePreview("");
    setIsActive(true);
    setOrder(0);
    setIsFormOpen(true);
  };

  const openEditForm = (category: Category) => {
    setEditingId(category._id);
    setName(category.name);
    setImage(category.image);
    setImagePreview(category.image);
    setIsActive(category.isActive !== undefined ? category.isActive : true);
    setOrder(category.order || 0);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !image) {
      alert("Please fill in all fields including selecting an image.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const payload = { name, image, isActive, order };

    try {
      let res;
      if (editingId) {
        // Edit Mode
        res = await fetch(`/api/categories/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        // Add Mode
        res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const json = await res.json();
      if (json.success) {
        setSuccessMsg(editingId ? "Category updated successfully!" : "New category created successfully!");
        setIsFormOpen(false);
        fetchCategories();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to save category");
      }
    } catch (err: any) {
      setError("An unexpected error occurred while saving the category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleActiveStatus = async (category: Category) => {
    setError(null);
    setSuccessMsg(null);
    const newStatus = !category.isActive;

    // Optimistically update local state
    setCategories((prev) =>
      prev.map((c) => (c._id === category._id ? { ...c, isActive: newStatus } : c))
    );

    try {
      const res = await fetch(`/api/categories/${category._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      const json = await res.json();
      if (!json.success) {
        // Rollback state on error
        setCategories((prev) =>
          prev.map((c) => (c._id === category._id ? { ...c, isActive: category.isActive } : c))
        );
        setError(json.error || "Failed to update category status");
      } else {
        setSuccessMsg(`Category marked as ${newStatus ? "active" : "inactive"}!`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      // Rollback state on error
      setCategories((prev) =>
        prev.map((c) => (c._id === category._id ? { ...c, isActive: category.isActive } : c))
      );
      setError("Failed to update status on server");
    }
  };

  const handleInlineOrderChange = (id: string, newOrder: number) => {
    // Optimistically update local state
    setCategories((prev) => {
      const updated = prev.map((c) => (c._id === id ? { ...c, order: newOrder } : c));
      return [...updated].sort((a, b) => (a.order || 0) - (b.order || 0));
    });

    // Clear any existing timer for this category
    if (orderTimerRef.current[id]) {
      clearTimeout(orderTimerRef.current[id]);
    }

    // Debounce the API call
    orderTimerRef.current[id] = setTimeout(async () => {
      try {
        const res = await fetch(`/api/categories/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: newOrder }),
        });
        const json = await res.json();
        if (json.success) {
          setSuccessMsg(`Display order updated!`);
          setTimeout(() => setSuccessMsg(null), 2000);
        } else {
          setError(json.error || "Failed to update order");
          fetchCategories(); // Rollback by refetching
        }
      } catch (err) {
        setError("Failed to update order on server");
        fetchCategories(); // Rollback by refetching
      }
      delete orderTimerRef.current[id];
    }, 500);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg("Category deleted successfully!");
        fetchCategories();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to delete category");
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
          <h3 className="text-sm font-black text-[#1A1A1A]">Menu Categories</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            Manage food categories displayed on the homepage
          </p>
        </div>
        {!isFormOpen && (
          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#C4956A] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:shadow active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add New Category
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

      {/* Main CRUD Form (Inline Modal style) */}
      {isFormOpen && (
        <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-5 shadow-inner space-y-4 animate-fade-in">
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h4 className="text-xs font-black uppercase text-gray-500 tracking-wider">
              {editingId ? "Modify Category Details" : "Create New Category"}
            </h4>
            <button
              onClick={() => setIsFormOpen(false)}
              className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left Column: Text inputs */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Burgers, Steaks, Desserts"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Display Order</label>
                <input
                  type="number"
                  min="0"
                  value={order}
                  onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                  placeholder="0"
                />
              </div>

              {/* Status checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="catIsActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                />
                <label htmlFor="catIsActive" className="text-xs font-bold text-gray-600 cursor-pointer select-none">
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
                    "Save Category"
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

            {/* Right Column: Image input & Preview */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Category Image</label>
                <div className="grid grid-cols-1 gap-3">
                  {/* File Upload Box */}
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-gray-200 border-dashed rounded-lg cursor-pointer bg-white hover:bg-gray-50/50 hover:border-[#4A5E47]/50 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-4 pb-4">
                        <Upload className="w-6 h-6 text-gray-400 mb-1.5" />
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Click to upload file</p>
                        <p className="text-[9px] text-gray-400">PNG, JPG, WEBP (Max 5MB)</p>
                      </div>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                  </div>

                  {/* Manual URL Input */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-gray-50 px-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Or paste direct URL</span>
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

              {/* Preview Box */}
              {imagePreview && (
                <div className="space-y-1">
                  <span className="text-[9px] font-bold uppercase text-gray-400 tracking-wider">Live Preview:</span>
                  <div className="relative w-full h-24 rounded-lg overflow-hidden border border-gray-200 shadow-sm bg-black">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-3">
                      <p className="text-[11px] font-black text-white uppercase tracking-wider">{name || "Category Name"}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Loader view */}
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading categories...</p>
        </div>
      ) : (
        /* Grid Display of categories */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {categories.length === 0 ? (
            <div className="sm:col-span-2 md:col-span-3 border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
              <span className="text-2xl">📂</span>
              <p className="text-xs font-bold">No categories found.</p>
              <p className="text-[10px] text-gray-400">Click on &quot;Add New Category&quot; to create one.</p>
            </div>
          ) : (
            categories.map((category) => (
              <div
                key={category._id}
                className={`group relative bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between ${
                  category.isActive ? "border-gray-100" : "border-gray-200 opacity-75"
                }`}
              >
                {/* Image Section */}
                <div className="relative h-36 w-full bg-black overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  {/* Dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  
                  {/* Status Overlay Badge */}
                  {/* Order Badge */}
                  <span className="absolute top-3 left-3 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-black text-[#4A5E47] flex items-center justify-center shadow border border-gray-200">
                    {category.order || 0}
                  </span>

                  <span
                    className={`absolute top-3 right-3 z-10 text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                      category.isActive
                        ? "bg-green-500 text-white"
                        : "bg-gray-500 text-white"
                    }`}
                  >
                    {category.isActive ? "Active" : "Inactive"}
                  </span>

                  {/* Category Name over overlay */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h4 className="font-serif text-lg font-black leading-tight drop-shadow-md">{category.name}</h4>
                  </div>
                </div>

                {/* Controls Area */}
                <div className="px-4 py-3 bg-gray-50 flex items-center justify-between border-t border-gray-100 mt-auto">
                  <button
                    onClick={() => toggleActiveStatus(category)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded text-[10px] font-bold uppercase transition-all duration-200 border cursor-pointer ${
                      category.isActive
                        ? "bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100"
                        : "bg-green-50 text-green-600 border-green-100 hover:bg-green-100"
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    {category.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <label className="text-[8px] font-black uppercase text-gray-400 tracking-wider">Order:</label>
                    <input
                      type="number"
                      min="0"
                      value={category.order || 0}
                      onChange={(e) => handleInlineOrderChange(category._id, parseInt(e.target.value) || 0)}
                      className="w-12 bg-white border border-gray-200 rounded px-1.5 py-0.5 text-[10px] text-center font-bold text-gray-700 focus:outline-none focus:border-[#4A5E47]"
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditForm(category)}
                      className="w-7 h-7 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(category._id)}
                      className="w-7 h-7 rounded bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete Category"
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
