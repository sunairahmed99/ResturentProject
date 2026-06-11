import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Search, Bell, ChevronDown } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setSidebarOpen: (open: boolean) => void;
}

export default function Header({ activeTab, setSidebarOpen }: HeaderProps) {
  const router = useRouter();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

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

  // Map active tab ID to user-friendly label
  const getTabLabel = (id: string) => {
    const labels: Record<string, string> = {
      dashboard: "Dashboard",
      banners: "Banners Management",
      bookings: "Table Reservations",
      coupons: "Coupon Offers",
      categories: "Menu Categories",
      items: "Menu Items Manager",
      areas: "Area Coverage",
      branches: "Bistro Branches",
      customers: "Registered Customers",
      orders: "Recent Orders Log",
      analytics: "Business Analytics",
      chat: "Support Chat Line",
      settings: "System Settings",
    };
    return labels[id] || "Dashboard";
  };

  const mockNotifications = [
    { id: 1, title: "New reservation received", time: "5 mins ago", unread: true },
    { id: 2, title: "Order ORD-20260423-0007 is pending approval", time: "12 mins ago", unread: true },
    { id: 3, title: "Feedback form submitted by Zain Malik", time: "1 hour ago", unread: false },
  ];

  return (
    <header className="bg-white border-b border-gray-100 h-16 flex items-center justify-between px-6 sticky top-0 z-30">
      
      {/* Left side: Hamburger + Breadcrumbs */}
      <div className="flex items-center gap-3">
        {/* Toggle Button for mobile */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden w-9 h-9 rounded-lg border border-gray-150 flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Breadcrumbs */}
        <div className="hidden sm:block">
          <h2 className="text-base font-black text-[#1A1A1A] leading-tight">
            {getTabLabel(activeTab)}
          </h2>
          <p className="text-[10px] text-gray-400 font-bold tracking-wider uppercase mt-0.5">
            Admin &gt; <span className="text-[#C4956A]">{activeTab}</span>
          </p>
        </div>
      </div>

      {/* Right side: Search + Notification bell + Profile avatar */}
      <div className="flex items-center gap-4">
        {/* Search Input bar */}
        <div className="relative hidden md:flex items-center max-w-xs">
          <input
            type="text"
            placeholder="Search dashboard..."
            className="h-9 w-52 pl-9 pr-4 border border-gray-200 rounded-lg text-xs text-[#1A1A1A] placeholder-gray-400 focus:outline-none focus:border-[#4A5E47] focus:ring-1 focus:ring-[#4A5E47]/20 transition-all bg-[#F3F4F6]"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3" />
        </div>

        {/* Notifications Icon Bell dropdown toggler */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileOpen(false);
            }}
            className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#4A5E47] hover:bg-[#F3F4F6] transition-colors relative cursor-pointer"
          >
            <Bell className="w-4 h-4 text-gray-600" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border border-white rounded-full" />
          </button>

          {/* Notifications Dropdown Panel */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-150 py-2 z-50 animate-fade-in">
              <div className="px-4 py-1.5 border-b border-gray-50 flex items-center justify-between">
                <span className="text-xs font-black text-[#1A1A1A]">Notifications</span>
                <span className="text-[10px] text-red-500 font-bold hover:underline cursor-pointer">
                  Mark all read
                </span>
              </div>
              <ul className="divide-y divide-gray-50">
                {mockNotifications.map((notif) => (
                  <li
                    key={notif.id}
                    className={`px-4 py-2.5 hover:bg-gray-50 cursor-pointer flex flex-col gap-0.5 ${
                      notif.unread ? "bg-blue-50/10" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2 justify-between">
                      <p className="text-xs text-gray-700 font-medium leading-normal">
                        {notif.title}
                      </p>
                      {notif.unread && (
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                      )}
                    </div>
                    <span className="text-[9px] text-gray-400 font-semibold">{notif.time}</span>
                  </li>
                ))}
              </ul>
              <div className="px-4 pt-1.5 text-center border-t border-gray-50">
                <button className="text-[10px] font-bold text-[#4A5E47] hover:underline cursor-pointer">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile User Dropdown Widget */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-1.5 border border-gray-250 p-1 rounded-full hover:border-[#4A5E47] transition-all duration-200 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-[#E8D5C0] text-[#4A5E47] font-bold flex items-center justify-center text-xs shadow-inner">
              A
            </div>
            <span className="hidden sm:inline text-xs font-bold text-gray-700 pr-1 select-none">
              Admin
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 pr-0.5" />
          </button>

          {/* Profile Menu Dropdown Panel */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-150 py-1.5 z-50 animate-fade-in">
              <a
                href="#"
                className="block px-4 py-2 text-xs text-gray-600 hover:bg-gray-100 hover:text-[#4A5E47] font-bold"
              >
                My Profile
              </a>
              <a
                href="#"
                className="block px-4 py-2 text-xs text-gray-600 hover:bg-gray-100 hover:text-[#4A5E47] font-bold"
              >
                Account Settings
              </a>
              <hr className="my-1 border-gray-50" />
              <button
                onClick={handleLogout}
                className="w-full text-left block px-4 py-2 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 font-bold cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
