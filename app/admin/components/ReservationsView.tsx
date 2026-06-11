"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Phone,
  Users,
  Loader2,
  Search,
  Clock,
  CheckCircle2,
  X,
  Trash2,
  Eye,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface Reservation {
  _id: string;
  name: string;
  phone: string;
  guests: string;
  date: string;
  time: string;
  status: string;
  createdAt: string;
}

export default function ReservationsView() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "confirmed" | "cancelled">("all");
  const [selected, setSelected] = useState<Reservation | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchReservations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reservations");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setReservations(json.data);
      } else {
        setError(json.error || "Failed to load reservations");
      }
    } catch {
      setError("Network error. Could not fetch reservations.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setReservations((prev) =>
          prev.map((r) => (r._id === id ? { ...r, status: newStatus } : r))
        );
        if (selected && selected._id === id) {
          setSelected((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      } else {
        alert(json.error || "Failed to update status");
      }
    } catch {
      alert("Network error while updating status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this reservation? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/reservations/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setReservations((prev) => prev.filter((r) => r._id !== id));
        if (selected && selected._id === id) setSelected(null);
      } else {
        alert(json.error || "Failed to delete reservation");
      }
    } catch {
      alert("Network error while deleting.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return (
          <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-green-200">
            <CheckCircle2 className="w-2.5 h-2.5" /> Confirmed
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-red-200">
            <X className="w-2.5 h-2.5" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-amber-200">
            <Clock className="w-2.5 h-2.5" /> Pending
          </span>
        );
    }
  };

  const filtered = reservations.filter((r) => {
    const matchSearch =
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.phone.includes(searchTerm) ||
      r.date.includes(searchTerm);
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Stats
  const totalCount = reservations.length;
  const pendingCount = reservations.filter((r) => r.status === "pending").length;
  const confirmedCount = reservations.filter((r) => r.status === "confirmed").length;
  const cancelledCount = reservations.filter((r) => r.status === "cancelled").length;

  return (
    <div className="space-y-6">

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", count: totalCount, color: "#4A5E47", bg: "#F0F4F0" },
          { label: "Pending", count: pendingCount, color: "#b45309", bg: "#fef3c7" },
          { label: "Confirmed", count: confirmedCount, color: "#15803d", bg: "#dcfce7" },
          { label: "Cancelled", count: cancelledCount, color: "#dc2626", bg: "#fee2e2" },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ background: s.bg }}
            >
              <Calendar className="w-5 h-5" style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{s.label}</p>
              <p className="text-xl font-black" style={{ color: s.color }}>{s.count}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-50 pb-4">
          <div>
            <h3 className="text-sm font-black text-[#1A1A1A]">Table Reservations</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              All reservations submitted through the booking form
            </p>
          </div>
          <button
            onClick={fetchReservations}
            className="self-start md:self-auto inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-[10px] font-bold text-[#4A5E47] transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search */}
          <div className="w-full md:max-w-sm relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, phone, or date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#F9FAFB] border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs font-bold text-[#1A1A1A] focus:outline-none focus:border-[#4A5E47] transition-all"
            />
          </div>

          {/* Status filters */}
          <div className="flex items-center gap-1.5 self-start md:self-auto overflow-x-auto no-scrollbar">
            {(["all", "pending", "confirmed", "cancelled"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  statusFilter === f
                    ? "bg-[#4A5E47] text-white"
                    : "bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-[#4A5E47]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading reservations...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-5 flex items-center gap-3 text-xs font-bold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-dashed border-gray-200 rounded-xl py-20 text-center text-gray-400 flex flex-col items-center justify-center space-y-2.5">
            <Calendar className="w-10 h-10 text-gray-300" />
            <p className="text-xs font-bold">No reservations found.</p>
            <p className="text-[10px] text-gray-400">Reservations from the booking form will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: "touch" }}>
            <table className="text-left border-collapse" style={{ minWidth: "780px", width: "100%" }}>
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-5 rounded-tl-xl" style={{ minWidth: "160px" }}>Guest</th>
                  <th className="py-3 px-5" style={{ minWidth: "130px" }}>Phone</th>
                  <th className="py-3 px-5 text-center" style={{ minWidth: "110px" }}>Guests</th>
                  <th className="py-3 px-5" style={{ minWidth: "120px" }}>Date</th>
                  <th className="py-3 px-5" style={{ minWidth: "110px" }}>Time</th>
                  <th className="py-3 px-5 text-center" style={{ minWidth: "110px" }}>Status</th>
                  <th className="py-3 px-5 text-right rounded-tr-xl" style={{ minWidth: "130px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b border-gray-100 hover:bg-[#F7F9F7] transition-colors cursor-pointer"
                    onClick={() => setSelected(r)}
                  >
                    {/* Guest Name */}
                    <td className="py-4 px-5" style={{ verticalAlign: "middle" }}>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#E8D5C0] text-[#4A5E47] font-black text-xs flex items-center justify-center shrink-0">
                          {r.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-black text-[#1A1A1A] text-xs block">{r.name}</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">
                            {new Date(r.createdAt).toLocaleDateString("en-PK", { day: "2-digit", month: "short" })}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="py-4 px-5" style={{ verticalAlign: "middle" }}>
                      <span className="text-xs text-gray-600 font-bold flex items-center gap-1">
                        <Phone className="w-3 h-3 text-gray-400 shrink-0" /> {r.phone}
                      </span>
                    </td>

                    {/* Guests */}
                    <td className="py-4 px-5 text-center" style={{ verticalAlign: "middle" }}>
                      <span className="inline-flex items-center gap-1 text-xs font-black text-[#4A5E47]">
                        <Users className="w-3.5 h-3.5" /> {r.guests}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-5" style={{ verticalAlign: "middle" }}>
                      <span className="text-xs font-bold text-[#1A1A1A] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-gray-400 shrink-0" /> {r.date}
                      </span>
                    </td>

                    {/* Time */}
                    <td className="py-4 px-5" style={{ verticalAlign: "middle" }}>
                      <span className="text-xs font-bold text-[#1A1A1A] flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400 shrink-0" /> {r.time}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-5 text-center" style={{ verticalAlign: "middle" }}>
                      {getStatusBadge(r.status)}
                    </td>

                    {/* Actions */}
                    <td
                      className="py-4 px-5 text-right"
                      style={{ verticalAlign: "middle" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setSelected(r)}
                          title="View Details"
                          className="w-8 h-8 rounded-lg border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {r.status === "pending" && (
                          <button
                            onClick={() => handleUpdateStatus(r._id, "confirmed")}
                            disabled={updatingId === r._id}
                            title="Confirm"
                            className="w-8 h-8 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 flex items-center justify-center cursor-pointer transition-all disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {r.status === "confirmed" && (
                          <button
                            onClick={() => handleUpdateStatus(r._id, "cancelled")}
                            disabled={updatingId === r._id}
                            title="Cancel"
                            className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 border border-red-200 flex items-center justify-center cursor-pointer transition-all disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(r._id)}
                          title="Delete"
                          className="w-8 h-8 rounded-lg border border-red-100 hover:bg-red-50 flex items-center justify-center text-red-400 hover:text-red-600 cursor-pointer transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-55 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}
        >
          <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-md overflow-hidden my-8">

            {/* Header */}
            <div className="bg-[#4A5E47] text-white p-6 flex justify-between items-center">
              <div>
                <h4 className="font-serif text-base font-black uppercase tracking-tight">Reservation Detail</h4>
                <p className="text-[10px] text-gray-200 font-bold uppercase tracking-wider mt-0.5">
                  Booked on {new Date(selected.createdAt).toLocaleString("en-PK")}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">

              {/* Avatar + Name */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#E8D5C0] text-[#4A5E47] font-black text-xl flex items-center justify-center shadow-inner shrink-0">
                  {selected.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-black text-[#1A1A1A] text-base">{selected.name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3.5 h-3.5" /> {selected.phone}
                  </p>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Users, label: "Guests", value: selected.guests },
                  { icon: Calendar, label: "Date", value: selected.date },
                  { icon: Clock, label: "Time", value: selected.time },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="bg-[#F9FAFB] rounded-2xl p-3 text-center border border-gray-100">
                    <Icon className="w-4 h-4 text-[#4A5E47] mx-auto mb-1" />
                    <p className="text-[8px] font-black uppercase tracking-widest text-gray-400">{label}</p>
                    <p className="text-xs font-black text-[#1A1A1A] mt-0.5">{value}</p>
                  </div>
                ))}
              </div>

              {/* Status + Update */}
              <div className="flex items-center justify-between border border-gray-100 rounded-2xl px-4 py-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Status</p>
                  {getStatusBadge(selected.status)}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-gray-400">Update:</span>
                  <select
                    value={selected.status}
                    disabled={!!updatingId}
                    onChange={(e) => handleUpdateStatus(selected._id, e.target.value)}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1A1A1A] focus:outline-none cursor-pointer"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
              <button
                onClick={() => handleDelete(selected._id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-red-100 hover:bg-red-50 text-red-500 rounded-xl text-[10px] font-black uppercase cursor-pointer transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 bg-[#4A5E47] hover:bg-[#3D4E3C] text-white rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
