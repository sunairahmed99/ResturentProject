import React, { useState, useEffect } from "react";
import { Calendar, Users, Clock, Check, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

interface Reservation {
  _id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  status: string;
  createdAt: string;
}

export default function BookingsView() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchReservations = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/reservations");
      const json = await res.json();
      if (json.success) {
        setReservations(json.data);
      } else {
        setErrorMsg(json.error || "Failed to load reservations");
      }
    } catch (err) {
      setErrorMsg("Failed to fetch reservations from API");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus.toLowerCase() }),
      });
      const json = await res.json();
      if (json.success) {
        setSuccessMsg(`Reservation status updated to ${newStatus} successfully!`);
        setTimeout(() => setSuccessMsg(null), 3000);
        // Refetch to get updated database state
        fetchReservations();
      } else {
        setErrorMsg(json.error || "Failed to update reservation status");
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred while updating status");
    }
  };

  const getStatusBadge = (status: string) => {
    const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
    const classes = {
      confirmed: "bg-green-50 text-green-600 border-green-100",
      pending: "bg-blue-50 text-blue-600 border-blue-100",
      arrived: "bg-amber-50 text-amber-600 border-amber-100",
      cancelled: "bg-red-50 text-red-600 border-red-100",
    } as any;
    
    const badgeClass = classes[status.toLowerCase()] || "bg-gray-50 text-gray-600 border-gray-100";
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 border text-[9px] font-bold uppercase rounded-full tracking-wider ${badgeClass}`}>
        {capitalizedStatus}
      </span>
    );
  };

  const formatSlotTime = (timeStr: string) => {
    if (timeStr === "19:00") return "07:00 PM";
    if (timeStr === "20:00") return "08:00 PM";
    if (timeStr === "18:00") return "06:00 PM";
    if (timeStr === "21:00") return "09:00 PM";
    if (timeStr === "12:00") return "12:00 PM";
    if (timeStr === "13:00") return "01:00 PM";
    if (timeStr === "14:00") return "02:00 PM";
    if (timeStr === "22:00") return "10:00 PM";
    return timeStr;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-4">
      <div className="border-b border-gray-50 pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black text-[#1A1A1A]">Active Table Reservations</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Manage dine-in seat bookings</p>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading bookings...</p>
        </div>
      ) : reservations.length === 0 ? (
        <div className="border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
          <Calendar className="w-8 h-8 text-gray-300" />
          <p className="text-xs font-bold">No reservations found.</p>
          <p className="text-[10px] text-gray-400">Bookings placed by customers will appear here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto no-scrollbar pt-1">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">ID</th>
                <th className="pb-3">Guest Name</th>
                <th className="pb-3">Phone</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Slot</th>
                <th className="pb-3">Size</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 pr-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reservations.map((res) => {
                const currentStatus = res.status.toLowerCase();
                return (
                  <tr key={res._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3.5 pl-2 font-bold text-[#4A5E47]">#{res._id.slice(-6).toUpperCase()}</td>
                    <td className="py-3.5 font-bold text-[#1A1A1A]">{res.name}</td>
                    <td className="py-3.5 text-gray-600 font-medium">{res.phone}</td>
                    <td className="py-3.5 text-gray-600 font-medium">{res.date}</td>
                    <td className="py-3.5 text-gray-600 font-medium">{formatSlotTime(res.time)}</td>
                    <td className="py-3.5 text-gray-600 font-semibold">{res.guests}</td>
                    <td className="py-3.5">{getStatusBadge(res.status)}</td>
                    <td className="py-3.5 pr-2 text-right flex items-center justify-end gap-1.5">
                      {currentStatus === "pending" && (
                        <button
                          onClick={() => updateStatus(res._id, "Confirmed")}
                          className="w-6 h-6 rounded bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center transition-colors cursor-pointer"
                          title="Confirm Reservation"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {currentStatus === "confirmed" && (
                        <button
                          onClick={() => updateStatus(res._id, "Arrived")}
                          className="w-6 h-6 rounded bg-amber-50 text-amber-600 hover:bg-amber-100 flex items-center justify-center transition-colors cursor-pointer"
                          title="Mark as Arrived"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {currentStatus !== "cancelled" && currentStatus !== "arrived" && (
                        <button
                          onClick={() => updateStatus(res._id, "Cancelled")}
                          className="w-6 h-6 rounded bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center transition-colors cursor-pointer"
                          title="Cancel Reservation"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {(currentStatus === "cancelled" || currentStatus === "arrived") && (
                        <span className="text-[10px] text-gray-400 font-bold uppercase select-none px-2 py-0.5">Closed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
