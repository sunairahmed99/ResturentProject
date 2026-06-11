import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Image as ImageIcon,
  Calendar,
  Grid,
  Utensils,
  Users,
  Settings,
  LogOut,
  X,
  Tag,
  Sparkles,
  TicketPercent,
  MessageSquare,
  ClipboardList,
  CalendarCheck,
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  chatUnreadCount?: number;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  chatUnreadCount = 0,
}: SidebarProps) {
  const router = useRouter();
  const [shopName, setShopName] = useState("Savora Bistro");

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/admin/auth/logout", {
        method: "POST",
      });
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        alert("Logout failed");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred during logout");
    }
  };

  useEffect(() => {
    const loadStore = async () => {
      try {
        const res = await fetch("/api/settings?key=storeSettings");
        const json = await res.json();
        if (json.success && json.data && json.data.shopName) {
          setShopName(json.data.shopName);
        }
      } catch {
        // fallback
      }
    };
    loadStore();
  }, []);

  const menuItems = [
    { id: "dashboard",     label: "Dashboard",       icon: LayoutDashboard, category: "MAIN" },
    { id: "orders",        label: "Orders",          icon: ClipboardList,   category: "MAIN" },
    { id: "reservations",  label: "Reservations",    icon: CalendarCheck,   category: "MAIN" },
    { id: "banners",       label: "Banners",          icon: ImageIcon,       category: "MAIN" },
    { id: "offers",        label: "Offers",           icon: Tag,             category: "MAIN" },
    { id: "categories",   label: "Categories",       icon: Grid,            category: "MAIN" },
    { id: "items",         label: "All Items",        icon: Utensils,        category: "MAIN" },
    { id: "deals",         label: "Deal Selection",   icon: Sparkles,        category: "MAIN" },
    { id: "coupons",       label: "Coupons",          icon: TicketPercent,   category: "MAIN" },
    { id: "bookings",      label: "Bookings",         icon: Calendar,        category: "MAIN" },
    { id: "customers",     label: "Customers",        icon: Users,           category: "MAIN" },
    { id: "chat",          label: "Live Chat",        icon: MessageSquare,   category: "MAIN" },
    { id: "settings",      label: "Settings",         icon: Settings,        category: "SYSTEM" },
  ];

  // Group items by category
  const mainItems = menuItems.filter((item) => item.category === "MAIN");
  const systemItems = menuItems.filter((item) => item.category === "SYSTEM");

  const renderNavList = (items: typeof menuItems) => (
    <ul className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const showBadge = item.id === "chat" && chatUnreadCount > 0;
        return (
          <li key={item.id}>
            <button
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false); // Close mobile drawer upon click
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-[#E8D5C0] text-[#4A5E47]"
                  : "text-gray-600 hover:bg-gray-100 hover:text-[#4A5E47]"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#4A5E47]" : "text-gray-400"}`} />
              <span className="flex-1">{item.label}</span>
              {showBadge && (
                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse">
                  {chatUnreadCount > 9 ? "9+" : chatUnreadCount}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col justify-between w-64 bg-white border-r border-gray-100 p-5 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:h-screen ${
          isOpen ? "translate-x-0" : "-translate-x-0 lg:translate-x-0"
        } ${!isOpen && "-translate-x-full"}`}
      >
        {/* Upper Brand Section */}
        <div className="space-y-6">
          {/* Logo & Close Button */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="w-10 h-10 rounded-full border-2 border-[#C4956A] bg-white flex flex-col items-center justify-center shadow-sm">
                <span className="text-[7px] font-black text-[#4A5E47] leading-none truncate max-w-[34px] text-center">{(() => {
                  const parts = shopName.trim().split(/\s+/);
                  return parts[0] ? parts[0].substring(0, 6).toUpperCase() : "SAVORA";
                })()}</span>
                <span className="text-[10px] -mt-0.5">🍽️</span>
              </div>
              <div>
                <h1 className="font-serif text-[12px] font-black text-[#4A5E47] uppercase leading-tight tracking-wide truncate max-w-[130px]" title={shopName}>
                  {shopName}
                </h1>
                <p className="text-[9px] text-[#C4956A] uppercase font-bold tracking-widest leading-none mt-0.5">
                  Restaurant Panel
                </p>
              </div>
            </div>

            {/* Mobile Close Icon */}
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <hr className="border-gray-100" />

          {/* Main Navigation List */}
          <div className="space-y-4 overflow-y-auto no-scrollbar max-h-[calc(100vh-190px)]">
            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-4 mb-2">
                Main Menu
              </p>
              {renderNavList(mainItems)}
            </div>

            <div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-4 mb-2">
                System
              </p>
              {renderNavList(systemItems)}
            </div>
          </div>
        </div>

        {/* Lower User/Logout Section */}
        <div className="space-y-3 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-[#E8D5C0] text-[#4A5E47] font-bold flex items-center justify-center text-sm shadow-inner">
              A
            </div>
            <div>
              <h4 className="text-xs font-bold text-[#1A1A1A]">Admin User</h4>
              <p className="text-[10px] text-gray-400 font-medium leading-tight">Super Admin</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-500 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
