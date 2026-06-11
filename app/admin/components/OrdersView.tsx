import React, { useState, useEffect } from "react";
import {
  Phone,
  Calendar,
  Loader2,
  ClipboardList,
  Search,
  Check,
  Truck,
  Eye,
  X,
  CreditCard,
  MapPin,
  Clock,
  Trash2,
} from "lucide-react";

interface OrderItem {
  id?: string;
  name: string;
  quantity: number;
  basePrice: number;
  totalPrice: number;
  customizations?: Array<{
    groupTitle: string;
    itemName: string;
    additionalPrice?: number;
  }>;
}

interface Order {
  _id: string;
  orderId: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  items: OrderItem[];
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

export default function OrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "delivered">("all");

  // Selected Order for detail modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Fetch orders from API
  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setOrders(json.data);
      } else {
        setError(json.error || "Failed to load orders");
      }
    } catch (err) {
      setError("Failed to fetch order data from server API");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update order status in DB
  const handleUpdateStatus = async (orderId: string, newStatus: "pending" | "approved" | "delivered") => {
    setIsUpdatingStatus(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        // Update local state
        setOrders((prev) =>
          prev.map((order) => (order._id === orderId ? { ...order, status: newStatus } : order))
        );
        // Update selected order modal if open
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      } else {
        alert(json.error || "Failed to update order status");
      }
    } catch (err) {
      alert("Failed to update status on database");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Delete an order
  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to delete this order record?")) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (json.success) {
        setOrders((prev) => prev.filter((order) => order._id !== orderId));
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(null);
        }
      } else {
        alert(json.error || "Failed to delete order");
      }
    } catch (err) {
      alert("Failed to delete order from server");
    }
  };

  // Filtered orders list
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.phone.includes(searchTerm);

    const matchesStatus = statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Helper status badge styles
  const getStatusBadge = (status: "pending" | "approved" | "delivered") => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-amber-200">
            <Clock className="w-2.5 h-2.5" /> Pending
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-blue-200">
            <Check className="w-2.5 h-2.5" /> Approved
          </span>
        );
      case "delivered":
        return (
          <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-green-200">
            <Truck className="w-2.5 h-2.5" /> Delivered
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Header card */}
      <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-50 pb-4">
          <div>
            <h3 className="text-sm font-black text-[#1A1A1A]">Incoming Orders Registry</h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              Manage real-time customer checkouts and order fulfillment status
            </p>
          </div>
          <button
            onClick={fetchOrders}
            className="self-start md:self-auto inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-[10px] font-bold text-[#4A5E47] transition-all cursor-pointer"
          >
            Refresh List
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search bar */}
          <div className="w-full md:max-w-sm relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Order ID, name, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#F9FAFB] border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs font-bold text-[#1A1A1A] focus:outline-none focus:border-[#4A5E47] transition-all"
            />
          </div>

          {/* Status filters */}
          <div className="flex items-center gap-1.5 self-start md:self-auto overflow-x-auto no-scrollbar">
            {(["all", "pending", "approved", "delivered"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  statusFilter === filter
                    ? "bg-[#4A5E47] text-white"
                    : "bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-[#4A5E47]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Table view */}
      <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-6">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 text-[#4A5E47] animate-spin" />
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Loading orders data...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-4 text-xs font-bold">
            <span>{error}</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="border border-dashed border-gray-200 rounded-xl py-20 text-center text-gray-400 flex flex-col items-center justify-center space-y-2.5">
            <ClipboardList className="w-10 h-10 text-gray-300" />
            <p className="text-xs font-bold">No orders found.</p>
            <p className="text-[10px] text-gray-400">patrons placing orders on checkout will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: "touch" }}>
            <table className="text-left border-collapse" style={{ minWidth: "900px", width: "100%" }}>
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-5 rounded-tl-xl" style={{ minWidth: "150px" }}>Order</th>
                  <th className="py-3 px-5" style={{ minWidth: "180px" }}>Customer</th>
                  <th className="py-3 px-5" style={{ minWidth: "220px" }}>Items</th>
                  <th className="py-3 px-5 text-center" style={{ minWidth: "110px" }}>Total</th>
                  <th className="py-3 px-5 text-center" style={{ minWidth: "110px" }}>Status</th>
                  <th className="py-3 px-5 text-right rounded-tr-xl" style={{ minWidth: "130px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-gray-100 hover:bg-[#F7F9F7] transition-colors cursor-pointer group"
                    onClick={() => setSelectedOrder(order)}
                  >
                    {/* Order ID & Date */}
                    <td className="py-4 px-5" style={{ verticalAlign: "middle" }}>
                      <span className="font-black text-[#1A1A1A] text-xs block">{order.orderId}</span>
                      <span className="text-[10px] text-gray-400 block mt-1">
                        {new Date(order.createdAt).toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" })}
                      </span>
                      <span className="text-[10px] text-gray-400 block">
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="py-4 px-5" style={{ verticalAlign: "middle" }}>
                      <span className="font-bold text-[#1A1A1A] text-xs block">{order.customerName}</span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                        <Phone className="w-3 h-3 shrink-0" /> {order.phone}
                      </span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0 text-gray-300" />
                        <span className="truncate max-w-[140px]">{order.address}</span>
                      </span>
                    </td>

                    {/* Items — compact pill list */}
                    <td className="py-4 px-5" style={{ verticalAlign: "middle" }}>
                      <div className="space-y-1.5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="bg-[#4A5E47] text-white text-[9px] font-black px-1.5 py-0.5 rounded shrink-0">
                              ×{item.quantity}
                            </span>
                            <span className="text-[11px] font-semibold text-[#1A1A1A] truncate max-w-[160px]">{item.name}</span>
                          </div>
                        ))}
                        {order.items.length > 0 && (
                          <span className="text-[10px] text-gray-400 italic">
                            {order.items.length} item{order.items.length > 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Total */}
                    <td className="py-4 px-5 text-center" style={{ verticalAlign: "middle" }}>
                      <span className="font-black text-[#4A5E47] text-sm block">
                        Rs. {order.total.toLocaleString()}
                      </span>
                      <span className="text-[9px] text-gray-400 font-medium mt-0.5 block">
                        {order.paymentMethod.includes("Cash") ? "💵 COD" : "💳 Card"}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-5 text-center" style={{ verticalAlign: "middle" }}>
                      {getStatusBadge(order.status)}
                    </td>

                    {/* Actions — stop row click from firing */}
                    <td
                      className="py-4 px-5 text-right"
                      style={{ verticalAlign: "middle" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          title="View Details"
                          className="w-8 h-8 rounded-lg border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-gray-500 cursor-pointer transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {order.status === "pending" && (
                          <button
                            onClick={() => handleUpdateStatus(order._id, "approved")}
                            title="Approve"
                            className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 flex items-center justify-center cursor-pointer transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {order.status === "approved" && (
                          <button
                            onClick={() => handleUpdateStatus(order._id, "delivered")}
                            title="Mark Delivered"
                            className="w-8 h-8 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 flex items-center justify-center cursor-pointer transition-all"
                          >
                            <Truck className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteOrder(order._id)}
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

      {/* Order Details Modal drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-55 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-150 w-full max-w-2xl overflow-hidden animate-slide-up my-8">
            
            {/* Modal Header */}
            <div className="bg-[#4A5E47] text-white p-6 flex justify-between items-center">
              <div>
                <h4 className="font-serif text-base font-black uppercase tracking-tight">Order Details</h4>
                <p className="text-[10px] text-gray-200 font-bold uppercase tracking-wider mt-0.5">
                  ID: {selectedOrder.orderId} &middot; Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 md:p-8 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              
              {/* Top Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#F9FAFB] p-5 rounded-2xl border border-gray-100">
                <div className="space-y-3">
                  <h5 className="font-serif text-xs font-black uppercase tracking-wide text-gray-400 border-b border-gray-100 pb-1.5">
                    Customer Info
                  </h5>
                  <div className="space-y-1 text-xs">
                    <p className="font-black text-[#1A1A1A]">{selectedOrder.customerName}</p>
                    <p className="text-gray-500 flex items-center gap-1.5 mt-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" /> {selectedOrder.phone}
                    </p>
                    {selectedOrder.email && (
                      <p className="text-gray-500 font-medium mt-0.5">{selectedOrder.email}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <h5 className="font-serif text-xs font-black uppercase tracking-wide text-gray-400 border-b border-gray-100 pb-1.5">
                    Fulfillment Info
                  </h5>
                  <div className="space-y-1 text-xs">
                    <p className="text-[#1A1A1A] font-bold flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                      <span>{selectedOrder.address}</span>
                    </p>
                    <p className="text-gray-500 font-bold flex items-center gap-1.5 mt-2">
                      <Clock className="w-3.5 h-3.5 text-gray-400" /> {selectedOrder.deliveryTime}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Update Control */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Current Status</span>
                  <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-500">Update Status:</span>
                  <select
                    value={selectedOrder.status}
                    disabled={isUpdatingStatus}
                    onChange={(e) =>
                      handleUpdateStatus(selectedOrder._id, e.target.value as "pending" | "approved" | "delivered")
                    }
                    className="bg-gray-50 border border-gray-250 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1A1A1A] focus:outline-none"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>

              {/* Items Summary list */}
              <div className="space-y-3.5">
                <h5 className="font-serif text-xs font-black uppercase tracking-wide text-[#1A1A1A] border-b border-gray-100 pb-2">
                  Items Ordered
                </h5>
                <div className="space-y-2.5">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-start text-xs bg-[#F9FAFB] p-4 rounded-xl border border-gray-100"
                    >
                      <div>
                        <p className="font-black text-[#1A1A1A] uppercase">
                          {item.name} <span className="text-[#4A5E47] font-extrabold">&times; {item.quantity}</span>
                        </p>
                        {item.customizations && item.customizations.length > 0 && (
                          <div className="mt-1.5 space-y-0.5">
                            {item.customizations.map((c, i) => (
                              <span key={i} className="block text-[10px] text-gray-400">
                                {c.groupTitle}: <strong className="text-gray-500">{c.itemName}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="font-black text-[#4A5E47]">
                        Rs. {item.totalPrice.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bill breakdown */}
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-150 space-y-2.5">
                <div className="flex justify-between items-center text-xs text-gray-600 font-medium">
                  <span>Subtotal</span>
                  <span className="font-bold">Rs. {selectedOrder.subtotal.toLocaleString()}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between items-center text-xs text-green-600 font-bold">
                    <span>Discount</span>
                    <span>&minus; Rs. {selectedOrder.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-xs text-gray-600 font-medium">
                  <span>Delivery Fee</span>
                  <span className="font-bold">
                    {selectedOrder.deliveryFee === 0 ? "FREE" : `Rs. ${selectedOrder.deliveryFee}`}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between items-center text-sm font-black text-[#1A1A1A]">
                  <span className="uppercase tracking-wide">Total Amount</span>
                  <span className="text-base font-serif text-[#4A5E47]">
                    Rs. {selectedOrder.total.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Special instructions */}
              {selectedOrder.notes && (
                <div className="bg-[#FEF8F0] border border-dashed border-[#FDBA74] rounded-2xl p-4 text-xs text-[#C2410C]">
                  <span className="font-black uppercase text-[9px] block mb-1">
                    Special Notes / Rider Instructions
                  </span>
                  <p className="font-medium italic leading-relaxed">{selectedOrder.notes}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-bold text-gray-500 cursor-pointer"
              >
                Close View
              </button>
              
              {selectedOrder.status === "pending" && (
                <button
                  disabled={isUpdatingStatus}
                  onClick={() => handleUpdateStatus(selectedOrder._id, "approved")}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer"
                >
                  Approve Order
                </button>
              )}

              {selectedOrder.status === "approved" && (
                <button
                  disabled={isUpdatingStatus}
                  onClick={() => handleUpdateStatus(selectedOrder._id, "delivered")}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer"
                >
                  Mark as Delivered
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
