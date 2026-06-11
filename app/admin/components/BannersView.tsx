import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface Banner {
  _id: string;
  title: string;
  description: string;
  image: string;
  isActive: boolean;
}

export default function BannersView() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(""); // base64 or URL
  const [imagePreview, setImagePreview] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/banners");
      const json = await res.json();
      if (json.success) {
        setBanners(json.data);
      } else {
        setError(json.error || "Failed to load banners");
      }
    } catch (err: any) {
      setError("Failed to fetch banners from API");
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
    setTitle("");
    setDescription("");
    setImage("");
    setImagePreview("");
    setIsActive(true);
    setIsFormOpen(true);
  };

  const openEditForm = (banner: Banner) => {
    setEditingId(banner._id);
    setTitle(banner.title);
    setDescription(banner.description);
    setImage(banner.image);
    setImagePreview(banner.image);
    setIsActive(banner.isActive !== undefined ? banner.isActive : true);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !image) {
      alert("Please fill in all fields including selecting an image.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const payload = { title, description, image, isActive };

    try {
      let res;
      if (editingId) {
        // Edit Mode
        res = await fetch(`/api/banners/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        // Add Mode
        res = await fetch("/api/banners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const json = await res.json();
      if (json.success) {
        setSuccessMsg(editingId ? "Banner updated successfully!" : "New banner created successfully!");
        setIsFormOpen(false);
        fetchBanners();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to save banner");
      }
    } catch (err: any) {
      setError("An unexpected error occurred while saving the banner");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleActiveStatus = async (banner: Banner) => {
    setError(null);
    setSuccessMsg(null);
    const newStatus = !banner.isActive;

    // Optimistically update local state
    setBanners((prev) =>
      prev.map((b) => (b._id === banner._id ? { ...b, isActive: newStatus } : b))
    );

    try {
      const res = await fetch(`/api/banners/${banner._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });
      const json = await res.json();
      if (!json.success) {
        // Rollback state on error
        setBanners((prev) =>
          prev.map((b) => (b._id === banner._id ? { ...b, isActive: banner.isActive } : b))
        );
        setError(json.error || "Failed to update banner status");
      } else {
        setSuccessMsg(`Banner marked as ${newStatus ? "active" : "inactive"}!`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      // Rollback state on error
      setBanners((prev) =>
        prev.map((b) => (b._id === banner._id ? { ...b, isActive: banner.isActive } : b))
      );
      setError("Failed to update status on server");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;

    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/banners/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg("Banner deleted successfully!");
        fetchBanners();
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setError(json.error || "Failed to delete banner");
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
          <h3 className="text-sm font-black text-[#1A1A1A]">Promo Banners & Hero Slides</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            Manage carousel slideshow slides on the homepage
          </p>
        </div>
        {!isFormOpen && (
          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-1.5 bg-[#4A5E47] hover:bg-[#C4956A] text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:shadow active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add New Slide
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
              {editingId ? "Modify Banner Details" : "Create New Banner Slide"}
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
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Banner Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Breakfast Time at Savora"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Subtitle / Description / Timings</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. SATURDAYS 8 AM TO 1 PM & SUNDAYS 8 AM TO 2 PM"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#4A5E47] transition-all resize-none"
                />
              </div>

              {/* Status checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#4A5E47] border-gray-300 rounded focus:ring-[#4A5E47]"
                />
                <label htmlFor="isActive" className="text-xs font-bold text-gray-600 cursor-pointer select-none">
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
                    "Save Banner"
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
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">Banner Background Image</label>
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
                    <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-3">
                      <p className="text-[10px] font-black text-white truncate">{title || "Untitled slide"}</p>
                      <p className="text-[8px] text-white/70 line-clamp-1">{description || "No description provided."}</p>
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
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading promo banners...</p>
        </div>
      ) : (
        /* Grid Display of banners */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.length === 0 ? (
            <div className="md:col-span-2 border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
              <span className="text-2xl">🖼️</span>
              <p className="text-xs font-bold">No active promotional banners found.</p>
              <p className="text-[10px] text-gray-400">Click on "Add New Slide" to upload one.</p>
            </div>
          ) : (
            banners.map((banner) => (
              <div
                key={banner._id}
                className="group relative bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                {/* Image Section */}
                <div className="relative h-44 w-full bg-black overflow-hidden">
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  {/* Subtle gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  
                  {/* Status Overlay Badge */}
                  <span
                    className={`absolute top-3 right-3 z-10 text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                      banner.isActive
                        ? "bg-green-500 text-white"
                        : "bg-gray-500 text-white"
                    }`}
                  >
                    {banner.isActive ? "Active" : "Inactive"}
                  </span>

                  {/* Info over overlay */}
                  <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                    <h4 className="font-serif text-base font-black leading-tight drop-shadow-md">{banner.title}</h4>
                    <p className="text-[10px] text-white/80 font-medium leading-relaxed drop-shadow-sm">{banner.description}</p>
                  </div>
                </div>

                {/* Controls Area */}
                <div className="px-4 py-3 bg-gray-50 flex items-center justify-between border-t border-gray-100 mt-auto">
                  {/* Toggle Switch */}
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => toggleActiveStatus(banner)}
                      className="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#4A5E47]/40"
                      style={{
                        backgroundColor: banner.isActive ? '#4A5E47' : '#D1D5DB',
                      }}
                      title={banner.isActive ? "Click to deactivate" : "Click to activate"}
                      aria-label={banner.isActive ? "Deactivate banner" : "Activate banner"}
                    >
                      <span
                        className="absolute top-[3px] left-[3px] w-[18px] h-[18px] bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out"
                        style={{
                          transform: banner.isActive ? 'translateX(20px)' : 'translateX(0)',
                        }}
                      />
                    </button>
                    <span className={`text-[10px] font-bold uppercase tracking-wider select-none ${
                      banner.isActive ? 'text-[#4A5E47]' : 'text-gray-400'
                    }`}>
                      {banner.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditForm(banner)}
                      className="w-7 h-7 rounded bg-white hover:bg-gray-100 border border-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Edit Slide"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(banner._id)}
                      className="w-7 h-7 rounded bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                      title="Delete Slide"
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
