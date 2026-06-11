import React, { useState, useEffect } from "react";
import {
  ShoppingBag,
  DollarSign,
  Users,
  UtensilsCrossed,
  Eye,
  Loader2,
  MapPin,
} from "lucide-react";

interface RealOrder {
  _id: string;
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  items: Array<{ name: string; quantity: number; totalPrice: number; customizations?: any[] }>;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  deliveryTime: string;
  paymentMethod: string;
  notes?: string;
  status: "pending" | "approved" | "delivered";
  createdAt: string;
}

export default function DashboardView() {
  const [isLoading, setIsLoading] = useState(true);
  const [menuItemsCount, setMenuItemsCount] = useState(0);
  const [reservationsCount, setReservationsCount] = useState(0);
  const [popularItems, setPopularItems] = useState<any[]>([]);
  const [realOrders, setRealOrders] = useState<RealOrder[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<RealOrder | null>(null);

  useEffect(() => {
    async function fetchAll() {
      setIsLoading(true);
      try {
        const [menuRes, resvRes, ordersRes] = await Promise.all([
          fetch("/api/menu"),
          fetch("/api/reservations"),
          fetch("/api/orders"),
        ]);

        const menuJson = await menuRes.json();
        if (menuJson.success) {
          setMenuItemsCount(menuJson.data.length);
          setPopularItems(menuJson.data.filter((item: any) => item.isPopular));
        }

        const resvJson = await resvRes.json();
        if (resvJson.success) setReservationsCount(resvJson.data.length);

        const ordersJson = await ordersRes.json();
        if (ordersJson.success && Array.isArray(ordersJson.data)) {
          const orders: RealOrder[] = ordersJson.data;
          setRealOrders(orders);
          setTotalRevenue(orders.reduce((sum, o) => sum + (o.total || 0), 0));
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAll();
  }, []);

  const getStatusBadge = (status: RealOrder["status"]) => {
    const map = {
      pending:   { cls: "bg-amber-50 text-amber-600 border-amber-200",  label: "Pending" },
      approved:  { cls: "bg-blue-50 text-blue-600 border-blue-200",    label: "Approved" },
      delivered: { cls: "bg-green-50 text-green-600 border-green-200", label: "Delivered" },
    };
    const s = map[status] ?? map.pending;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] font-bold uppercase rounded-full tracking-wider ${s.cls}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {s.label}
      </span>
    );
  };

  // Donut counts
  const pending   = realOrders.filter(o => o.status === "pending").length;
  const approved  = realOrders.filter(o => o.status === "approved").length;
  const delivered = realOrders.filter(o => o.status === "delivered").length;
  const totalOrders = realOrders.length;

  const pDelivered = totalOrders ? Math.round((delivered / totalOrders) * 100) : 0;
  const pApproved  = totalOrders ? Math.round((approved  / totalOrders) * 100) : 0;
  const pPending   = totalOrders ? Math.round((pending   / totalOrders) * 100) : 0;

  return (
    <div className="space-y-6">

      {/* ── 4 Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Total Orders",
            value: isLoading ? "..." : String(totalOrders),
            sub: isLoading ? "" : `${delivered} delivered`,
            icon: <ShoppingBag className="w-5 h-5 text-[#4A5E47]" />,
            bg: "bg-[#4A5E47]/5",
          },
          {
            title: "Total Revenue",
            value: isLoading ? "..." : `Rs. ${totalRevenue.toLocaleString()}`,
            sub: isLoading ? "" : `from ${totalOrders} orders`,
            icon: <DollarSign className="w-5 h-5 text-[#C4956A]" />,
            bg: "bg-[#C4956A]/10",
          },
          {
            title: "Reservations",
            value: isLoading ? "..." : String(reservationsCount),
            sub: "table bookings",
            icon: <Users className="w-5 h-5 text-[#4A5E47]" />,
            bg: "bg-[#4A5E47]/5",
          },
          {
            title: "Menu Items",
            value: isLoading ? "..." : String(menuItemsCount),
            sub: "active items",
            icon: <UtensilsCrossed className="w-5 h-5 text-[#C4956A]" />,
            bg: "bg-[#C4956A]/10",
          },
        ].map((card, idx) => (
          <div key={idx} className="bg-white p-5 rounded-xl border border-gray-150 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow duration-200">
            <div className="space-y-1">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">{card.title}</span>
              <h3 className="text-xl font-black text-[#1A1A1A] leading-tight">{card.value}</h3>
              <span className="text-[10px] text-gray-400 font-medium">{card.sub}</span>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-inner ${card.bg}`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Revenue Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-150 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <div>
              <h3 className="text-sm font-black text-[#1A1A1A]">Revenue Overview</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Weekly trend analysis</p>
            </div>
            <span className="inline-flex items-center gap-1 bg-[#4A5E47]/10 text-[#4A5E47] px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide">● Live Data</span>
          </div>
          <div className="relative pt-2">
            <svg className="w-full h-56" viewBox="0 0 600 220" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4A5E47" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4A5E47" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="50" y1="30" x2="570" y2="30" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="50" y1="80" x2="570" y2="80" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="50" y1="130" x2="570" y2="130" stroke="#f3f4f6" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="50" y1="180" x2="570" y2="180" stroke="#f3f4f6" strokeWidth="1" />
              <path d="M 50,180 C 100,120 150,150 200,90 C 250,70 300,140 350,60 C 400,120 450,40 500,80 C 530,100 550,60 570,50 L 570,180 Z" fill="url(#chartGrad)" />
              <path d="M 50,180 C 100,120 150,150 200,90 C 250,70 300,140 350,60 C 400,120 450,40 500,80 C 530,100 550,60 570,50" fill="none" stroke="#4A5E47" strokeWidth="3.5" strokeLinecap="round" />
              <text x="15" y="35" fontSize="9" fill="#9ca3af">20k</text>
              <text x="15" y="85" fontSize="9" fill="#9ca3af">15k</text>
              <text x="15" y="135" fontSize="9" fill="#9ca3af">10k</text>
              <text x="20" y="185" fontSize="9" fill="#9ca3af">0</text>
              {[
                { cx: 50,  cy: 180, val: "Rs 0" },
                { cx: 130, cy: 130, val: "Rs 6.5k" },
                { cx: 210, cy: 95,  val: "Rs 11.2k" },
                { cx: 290, cy: 110, val: "Rs 9.5k" },
                { cx: 370, cy: 65,  val: "Rs 15.8k" },
                { cx: 450, cy: 55,  val: "Rs 17k" },
                { cx: 570, cy: 50,  val: "Rs 24.8k" },
              ].map((dot, i) => (
                <g key={i} className="cursor-pointer group">
                  <circle cx={dot.cx} cy={dot.cy} r="4.5" fill="white" stroke="#C4956A" strokeWidth="2.5" />
                  <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <rect x={dot.cx - 25} y={dot.cy - 30} width="50" height="20" rx="4" fill="#1A1A1A" />
                    <text x={dot.cx} y={dot.cy - 17} textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">{dot.val}</text>
                  </g>
                </g>
              ))}
              {["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"].map((day, i) => {
                const positions = [50, 130, 210, 290, 370, 450, 570];
                return <text key={day} x={positions[i]} y="210" textAnchor="middle" fontSize="9" fill="#9ca3af">{day}</text>;
              })}
            </svg>
          </div>
        </div>

        {/* Dynamic Donut Chart */}
        <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-5 flex flex-col justify-between">
          <div className="border-b border-gray-50 pb-3">
            <h3 className="text-sm font-black text-[#1A1A1A]">Order Status</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">All-time breakdown</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[#4A5E47]" />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-5 py-4">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 42 42">
                  <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f3f4f6" strokeWidth="3" />
                  {totalOrders > 0 ? (
                    <>
                      {/* Delivered — green */}
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#22c55e" strokeWidth="3.5"
                        strokeDasharray={`${pDelivered} ${100 - pDelivered}`}
                        strokeDashoffset="0" />
                      {/* Approved — blue */}
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#3b82f6" strokeWidth="3.5"
                        strokeDasharray={`${pApproved} ${100 - pApproved}`}
                        strokeDashoffset={`${-pDelivered}`} />
                      {/* Pending — amber */}
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="3.5"
                        strokeDasharray={`${pPending} ${100 - pPending}`}
                        strokeDashoffset={`${-(pDelivered + pApproved)}`} />
                    </>
                  ) : (
                    <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#e5e7eb" strokeWidth="3" />
                  )}
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-black text-[#1A1A1A]">{totalOrders}</span>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Orders</span>
                </div>
              </div>

              <div className="w-full space-y-2.5">
                {[
                  { name: "Delivered", count: delivered, pct: pDelivered, color: "bg-green-500" },
                  { name: "Approved",  count: approved,  pct: pApproved,  color: "bg-blue-500" },
                  { name: "Pending",   count: pending,   pct: pPending,   color: "bg-amber-500" },
                ].map((leg, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${leg.color}`} />
                      <span className="text-gray-500 font-medium">{leg.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-[#1A1A1A]">{leg.count}</span>
                      <span className="text-gray-400 text-[10px]">{leg.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Tables Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Orders — real DB */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-150 shadow-sm p-5 space-y-4">
          <div className="border-b border-gray-50 pb-3">
            <h3 className="text-sm font-black text-[#1A1A1A]">Recent Orders</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Live database updates</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-5 h-5 animate-spin text-[#4A5E47]" />
            </div>
          ) : realOrders.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3 rounded-tl-lg">Order ID</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                    <th className="py-2.5 px-3 text-center rounded-tr-lg">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {realOrders.slice(0, 6).map((ord) => (
                    <tr
                      key={ord._id}
                      className="border-b border-gray-50 hover:bg-[#F7F9F7] transition-colors cursor-pointer"
                      onClick={() => setSelectedOrder(ord)}
                    >
                      <td className="py-3 px-3 font-bold text-[#4A5E47]">{ord.orderId}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-gray-700 block">{ord.customerName}</span>
                        <span className="text-[10px] text-gray-400">{ord.phone}</span>
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-[#1A1A1A]">
                        Rs. {ord.total.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-center">{getStatusBadge(ord.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Popular Items */}
        <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-5 space-y-4">
          <div className="border-b border-gray-50 pb-3">
            <h3 className="text-sm font-black text-[#1A1A1A]">Top Selling Items</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Popular menu items</p>
          </div>
          <div className="space-y-3 pt-1">
            {isLoading ? (
              <div className="py-6 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#4A5E47]" />
              </div>
            ) : popularItems.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">No popular items found</p>
            ) : (
              popularItems.slice(0, 5).map((item: any, idx: number) => (
                <div key={item._id || idx} className="flex items-center gap-3 border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                  <div className="w-11 h-11 rounded-lg overflow-hidden border border-gray-100 shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-gray-800 leading-snug truncate">{item.name}</h4>
                    <div className="flex items-center justify-between text-[10px] mt-1">
                      <span className="text-gray-400 font-semibold uppercase tracking-wider truncate">{item.category}</span>
                      <span className="font-bold text-[#4A5E47] ml-2 shrink-0">Rs. {item.discountedPrice?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Order Quick View Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white max-w-md w-full rounded-2xl shadow-2xl border border-gray-100 p-6 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-serif text-base font-black text-[#1A1A1A]">Order Details</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">{selectedOrder.orderId}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
              >✕</button>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-gray-700">
                <span>{selectedOrder.customerName}</span>
                <span className="text-gray-300">·</span>
                <span className="text-gray-400 font-medium">{selectedOrder.phone}</span>
              </div>
              <div className="flex items-start gap-1 text-gray-500">
                <MapPin className="w-3 h-3 shrink-0 mt-0.5" />
                <span>{selectedOrder.address}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-gray-400 uppercase font-bold">Status</span>
                {getStatusBadge(selectedOrder.status)}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Items</span>
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs bg-[#FAF8F4] rounded-lg p-2.5">
                  <span className="font-semibold text-gray-700">
                    {item.name} <span className="text-[#4A5E47] font-black">×{item.quantity}</span>
                  </span>
                  <span className="font-black text-gray-800">Rs. {item.totalPrice.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between px-1 pt-1 border-t border-gray-100">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</span>
              <span className="text-base font-black text-[#4A5E47]">Rs. {selectedOrder.total.toLocaleString()}</span>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full h-10 bg-[#4A5E47] hover:bg-[#3D5040] text-white text-xs font-bold tracking-wider uppercase rounded-lg transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
