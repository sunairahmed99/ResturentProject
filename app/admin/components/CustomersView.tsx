import React, { useState, useEffect } from "react";
import { Phone, Calendar, Award, Loader2, Users } from "lucide-react";

interface Customer {
  name: string;
  phone: string;
  totalReservations: number;
  lastReservation: string;
}

export default function CustomersView() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAndAggregateCustomers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/reservations");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          // Aggregate by Name + Phone
          const map = new Map<string, { totalReservations: number; lastDate: Date }>();
          
          json.data.forEach((resv: any) => {
            const key = `${resv.name.trim().toLowerCase()}_${resv.phone.trim()}`;
            const resvDate = new Date(resv.date);
            
            if (map.has(key)) {
              const existing = map.get(key)!;
              map.set(key, {
                totalReservations: existing.totalReservations + 1,
                lastDate: resvDate > existing.lastDate ? resvDate : existing.lastDate
              });
            } else {
              map.set(key, {
                totalReservations: 1,
                lastDate: resvDate
              });
            }
          });

          // Convert map back to list of customers
          const list: Customer[] = [];
          const keys = Array.from(map.keys());
          
          keys.forEach((key) => {
            // Find first matching reservation to get original casing for name and phone
            const match = json.data.find(
              (r: any) => `${r.name.trim().toLowerCase()}_${r.phone.trim()}` === key
            );
            if (match) {
              const stats = map.get(key)!;
              list.push({
                name: match.name,
                phone: match.phone,
                totalReservations: stats.totalReservations,
                lastReservation: stats.lastDate.toISOString().split("T")[0]
              });
            }
          });

          // Sort by total reservations descending
          list.sort((a, b) => b.totalReservations - a.totalReservations);
          setCustomers(list);
        } else {
          setError(json.error || "Failed to load customer list");
        }
      } catch (err) {
        setError("Failed to fetch customer data from API");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndAggregateCustomers();
  }, []);

  return (
    <div className="bg-white rounded-xl border border-gray-155 shadow-sm p-6 space-y-4">
      <div className="border-b border-gray-50 pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black text-[#1A1A1A]">Customer Base Registry</h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Registered patrons directory (derived from bookings)</p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading customers...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3.5 text-xs font-semibold">
          <span>{error}</span>
        </div>
      ) : customers.length === 0 ? (
        <div className="border border-dashed border-gray-200 rounded-xl p-12 text-center text-gray-400 flex flex-col items-center justify-center space-y-2">
          <Users className="w-8 h-8 text-gray-300" />
          <p className="text-xs font-bold">No customers found.</p>
          <p className="text-[10px] text-gray-400">patrons who place table bookings will be registered here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto no-scrollbar pt-1">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">Customer ID</th>
                <th className="pb-3">Name</th>
                <th className="pb-3">Contact</th>
                <th className="pb-3 text-center">Total Bookings</th>
                <th className="pb-3 pr-2 text-right">Last Visit/Booking</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {customers.map((cust, idx) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-3.5 pl-2 font-bold text-gray-400">#C00{idx + 1}</td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1A1A1A]">{cust.name}</span>
                      {cust.totalReservations >= 3 && (
                        <span className="inline-flex items-center gap-0.5 bg-[#C4956A]/15 text-[#C4956A] text-[9px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                          <Award className="w-2.5 h-2.5" /> VIP
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      <span>{cust.phone}</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-center font-bold text-[#1A1A1A]">{cust.totalReservations}</td>
                  <td className="py-3.5 pr-2 text-right font-medium text-gray-400">
                    <div className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-300" />
                      <span>{cust.lastReservation}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
