"use client";

import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardView from "./components/DashboardView";
import BookingsView from "./components/BookingsView";
import AllItemsView from "./components/AllItemsView";
import CustomersView from "./components/CustomersView";
import SettingsView from "./components/SettingsView";
import BannersView from "./components/BannersView";
import CategoriesView from "./components/CategoriesView";
import OffersView from "./components/OffersView";
import DealsView from "./components/DealsView";
import CouponsView from "./components/CouponsView";
import ChatView from "./components/ChatView";
import OrdersView from "./components/OrdersView";
import ReservationsView from "./components/ReservationsView";
import { Hammer } from "lucide-react";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);

  // Render the appropriate view based on selection
  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardView />;
      case "orders":
        return <OrdersView />;
      case "reservations":
        return <ReservationsView />;
      case "banners":
        return <BannersView />;
      case "categories":
        return <CategoriesView />;
      case "offers":
        return <OffersView />;
      case "deals":
        return <DealsView />;
      case "coupons":
        return <CouponsView />;
      case "bookings":
        return <BookingsView />;
      case "items":
        return <AllItemsView />;
      case "customers":
        return <CustomersView />;
      case "chat":
        return <ChatView />;
      case "settings":
        return <SettingsView />;
      default:
        return (
          <div className="bg-white rounded-xl border border-gray-150 shadow-sm p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#E8D5C0]/40 text-[#4A5E47] flex items-center justify-center">
              <Hammer className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h3 className="font-serif text-lg font-black text-[#1A1A1A]">
                Feature Under Construction
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed font-sans">
                The management controls for <span className="font-bold text-[#4A5E47] uppercase tracking-wide">{activeTab}</span> are currently in a static preview state. Fully integrated options are coming soon!
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] overflow-hidden text-[#1A1A1A] font-sans">
      
      {/* Sidebar navigation panel */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === "chat") setChatUnreadCount(0);
        }}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        chatUnreadCount={chatUnreadCount}
      />

      {/* Main content viewport wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header container */}
        <Header activeTab={activeTab} setSidebarOpen={setSidebarOpen} />

        {/* Content Pane scroll box */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {renderActiveView()}
        </main>
      </div>

    </div>
  );
}
