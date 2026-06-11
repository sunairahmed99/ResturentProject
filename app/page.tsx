"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingBag,
  Sparkles,
  X,
  Check,
  Utensils,
  ChevronRight,
  ChevronLeft,
  Clock,
  ArrowRight,
  Info,
  Search,
  Phone,
  MapPin,
  Calendar,
  ArrowUp,
  MessageCircle,
  Menu,
  TicketPercent,
  Truck,
  Loader2,
  Trash2,
  Tag,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  MessageSquare,
  Bot,
  Package,
  ClipboardList,
  MailSearch,
  SmartphoneNfc,
} from "lucide-react";
import Link from "next/link";


// Interfaces based on DB Models
interface Category {
  _id: string;
  name: string;
  image: string;
  isActive: boolean;
}

interface MenuItem {
  _id: string;
  itemId: number;
  name: string;
  description?: string;
  originalPrice: number;
  discountedPrice: number;
  image: string;
  category: string;
  badge?: string;
  isPopular: boolean;
  isChefSignature: boolean;
}

interface Banner {
  _id: string;
  title: string;
  description: string;
  image: string;
  isActive: boolean;
}

interface Offer {
  _id: string;
  title: string;
  discount: number;
  suffix: string;
  subtitle: string;
  isActive: boolean;
  bgColor?: string;
  badgeColor?: string;
}

interface DealOption {
  _id: string;
  item: MenuItem;
  additionalPrice: number;
}

interface DealOptionGroup {
  _id: string;
  title: string;
  required: boolean;
  maxSelection: number;
  options: DealOption[];
}

interface Deal {
  _id: string;
  dealId: string;
  name: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  image: string;
  isActive: boolean;
  optionGroups: DealOptionGroup[];
}

export default function Home() {
  // DB States
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);

  // UI States
  const [isMounted, setIsMounted] = useState(false);
  const [restaurantName, setRestaurantName] = useState("Foods Inn");
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState("AZAM BASTI");
  const [locationLoading, setLocationLoading] = useState(false);
  const [manualLocationInput, setManualLocationInput] = useState("");
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("online-deals");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Customizer Modal States
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [selections, setSelections] = useState<Record<string, string[]>>({}); // groupID -> optionID[]
  const [finalPrice, setFinalPrice] = useState<number>(0);

  // Item Detail Modal State
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  // Cart States
  const [cart, setCart] = useState<any[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Coupon States
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Chatbot States
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([
    { sender: "bot", text: "Hello! Welcome to our Assistant. How can I help you today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatIsTyping, setChatIsTyping] = useState(false);

  // Order Tracking States
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingInput, setTrackingInput] = useState("");
  const [trackingType, setTrackingType] = useState<"email" | "phone">("phone");
  const [trackedOrders, setTrackedOrders] = useState<any[]>([]);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [trackingSearched, setTrackingSearched] = useState(false);

  // Reservation States
  const [reservationOpen, setReservationOpen] = useState(false);
  const [reservationLoading, setReservationLoading] = useState(false);
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [reservationError, setReservationError] = useState<string | null>(null);
  const [reservationForm, setReservationForm] = useState({
    name: "",
    phone: "",
    guests: "2",
    date: "",
    time: "",
  });

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    // Add user message
    const newMessages = [...chatMessages, { sender: "user", text }];
    setChatMessages(newMessages);
    setChatInput("");
    setChatIsTyping(true);

    // Bot Response Logic
    setTimeout(() => {
      let botResponse = "Thanks for asking! I can help you with delivery information, our menu, location, or contact details. What would you like to know?";
      const lowerText = text.toLowerCase();

      if (lowerText.includes("delivery") || lowerText.includes("charges") || lowerText.includes("time") || lowerText.includes("fee")) {
        botResponse = "We deliver hot and fresh within 30 to 45 minutes! Our delivery fee is Rs. 150, but you get FREE delivery on all orders above Rs. 1,500!";
      } else if (lowerText.includes("location") || lowerText.includes("address") || lowerText.includes("where") || lowerText.includes("map")) {
        botResponse = `${restaurantName} is located at Azam Basti, Karachi. We deliver fresh across the area. You can proceed to checkout to enter your address!`;
      } else if (lowerText.includes("menu") || lowerText.includes("popular") || lowerText.includes("eat") || lowerText.includes("deal") || lowerText.includes("food")) {
        botResponse = "Our top picks include the special Chef's Signature deals, Gourmet Beef & Chicken Burgers, Steaks, and Club Sandwiches. Try adding them to your cart!";
      } else if (lowerText.includes("contact") || lowerText.includes("phone") || lowerText.includes("number") || lowerText.includes("call")) {
        botResponse = "You can call us directly at 0213-8899998, or use the WhatsApp button on the bottom-right of the screen to chat with our staff!";
      } else if (lowerText.includes("hi") || lowerText.includes("hello") || lowerText.includes("hey") || lowerText.includes("assalam")) {
        botResponse = "Hello! I hope you are having a wonderful day. What delicious meal are you looking for today?";
      }

      setChatMessages((prev) => [...prev, { sender: "bot", text: botResponse }]);
      setChatIsTyping(false);
    }, 1000);
  };

  const DELIVERY_FEE = 150;
  const FREE_DELIVERY_THRESHOLD = 1500;

  // Order Tracking Handler
  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = trackingInput.trim();
    if (!query) return;
    setTrackingLoading(true);
    setTrackingError(null);
    setTrackingSearched(false);
    setTrackedOrders([]);
    try {
      const params = trackingType === "email"
        ? `email=${encodeURIComponent(query)}`
        : `phone=${encodeURIComponent(query)}`;
      const res = await fetch(`/api/orders?${params}`);
      const json = await res.json();
      if (json.success) {
        setTrackedOrders(json.data);
        setTrackingSearched(true);
      } else {
        setTrackingError(json.error || "Could not fetch orders.");
      }
    } catch {
      setTrackingError("Network error. Please try again.");
    } finally {
      setTrackingLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Pending", color: "#f59e0b", bg: "#fef3c7", border: "#fcd34d", step: 1 };
      case "approved":
        return { label: "Approved", color: "#3b82f6", bg: "#dbeafe", border: "#93c5fd", step: 2 };
      case "delivered":
        return { label: "Delivered", color: "#10b981", bg: "#d1fae5", border: "#6ee7b7", step: 3 };
      default:
        return { label: status, color: "#6b7280", bg: "#f3f4f6", border: "#d1d5db", step: 0 };
    }
  };

  // Handle auto-detecting device location
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          );
          const data = await res.json();
          if (data && data.display_name) {
            const addr = data.address;
            const road = addr.road || addr.street || "";
            const neighbourhood = addr.neighbourhood || addr.suburb || addr.city_district || "";
            
            let displayName = "";
            if (road || neighbourhood) {
              displayName = [road, neighbourhood].filter(Boolean).join(", ");
            } else {
              displayName = data.display_name.split(",").slice(0, 2).join(",").trim();
            }
            
            if (displayName.length > 30) {
              displayName = displayName.substring(0, 27) + "...";
            }
            
            setUserLocation(displayName);
            localStorage.setItem("restaurant_user_location", displayName);
            setLocationModalOpen(false);
          } else {
            const coordsName = `Lat: ${latitude.toFixed(2)}, Lon: ${longitude.toFixed(2)}`;
            setUserLocation(coordsName);
            localStorage.setItem("restaurant_user_location", coordsName);
            setLocationModalOpen(false);
          }
        } catch (err) {
          console.error("Reverse geocoding error:", err);
          const coordsName = `Lat: ${latitude.toFixed(2)}, Lon: ${longitude.toFixed(2)}`;
          setUserLocation(coordsName);
          localStorage.setItem("restaurant_user_location", coordsName);
          setLocationModalOpen(false);
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        setLocationLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location permission denied. Please enter manually.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Position unavailable. Please try again.");
            break;
          case error.TIMEOUT:
            setLocationError("Location request timed out. Please try again.");
            break;
          default:
            setLocationError("Failed to detect location. Please type manually.");
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleManualLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLocationInput.trim()) return;

    let finalLoc = manualLocationInput.trim();
    if (finalLoc.length > 30) {
      finalLoc = finalLoc.substring(0, 27) + "...";
    }
    
    setUserLocation(finalLoc);
    localStorage.setItem("restaurant_user_location", finalLoc);
    setLocationModalOpen(false);
    setManualLocationInput("");
    setLocationError(null);
  };

  // Reservation Submit Handler
  const handleReservationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReservationLoading(true);
    setReservationError(null);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reservationForm),
      });
      const json = await res.json();
      if (json.success) {
        setReservationSuccess(true);
        setReservationForm({ name: "", phone: "", guests: "2", date: "", time: "" });
      } else {
        setReservationError(json.error || "Booking failed. Please try again.");
      }
    } catch {
      setReservationError("Network error. Please try again.");
    } finally {
      setReservationLoading(false);
    }
  };

  // Slide AutoPlay Ref
  const slideInterval = useRef<NodeJS.Timeout | null>(null);

  // Set mounted flag to prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fetch initial data from DB APIs
  useEffect(() => {
    fetchInitialData();
  }, []);


  // Load location from localStorage or open modal
  useEffect(() => {
    const savedLocation = localStorage.getItem("restaurant_user_location");
    if (savedLocation) {
      setUserLocation(savedLocation);
    } else {
      const timer = setTimeout(() => {
        setLocationModalOpen(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  // Fetch Cart from LocalStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("foodsinn_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Error loading cart:", e);
      }
    }
  }, []);

  // Sync Cart with LocalStorage
  const updateCartState = (newCart: any[]) => {
    setCart(newCart);
    localStorage.setItem("foodsinn_cart", JSON.stringify(newCart));
  };

  // Slider AutoPlay Effect
  useEffect(() => {
    if (banners.length > 0) {
      startSlideShow();
    }
    return () => stopSlideShow();
  }, [banners, currentSlide]);

  const startSlideShow = () => {
    stopSlideShow();
    slideInterval.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);
  };

  const stopSlideShow = () => {
    if (slideInterval.current) {
      clearInterval(slideInterval.current);
    }
  };

  const fetchInitialData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Parallel fetching of all required collections
      const [catRes, menuRes, bannerRes, offerRes, dealRes, storeRes] = await Promise.all([
        fetch("/api/categories?active=true"),
        fetch("/api/menu"),
        fetch("/api/banners?active=true"),
        fetch("/api/offers?active=true"),
        fetch("/api/deals?active=true"),
        fetch("/api/settings?key=storeSettings")
      ]);

      const [catJson, menuJson, bannerJson, offerJson, dealJson, storeJson] = await Promise.all([
        catRes.json(),
        menuRes.json(),
        bannerRes.json(),
        offerRes.json(),
        dealRes.json(),
        storeRes.json()
      ]);

      if (catJson.success) setCategories(catJson.data);
      if (menuJson.success) setMenuItems(menuJson.data);
      if (bannerJson.success) setBanners(bannerJson.data);
      if (offerJson.success) setOffers(offerJson.data);
      if (dealJson.success) setDeals(dealJson.data);
      if (storeJson.success && storeJson.data && storeJson.data.shopName) {
        const name = storeJson.data.shopName;
        setRestaurantName(name);
        setChatMessages([
          { sender: "bot", text: `Hello! Welcome to ${name} Assistant. How can I help you today?` }
        ]);
      }

    } catch (err) {
      console.error("API Fetch Error:", err);
      setError("Unable to connect to API.");
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger Toast Notification
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Add Item to Cart (Direct or Deal Customizer)
  const handleAddItemClick = (item: MenuItem) => {
    // Check if there is an associated customizer deal
    const matchingDeal = deals.find(
      (d) => d.name.toLowerCase().trim() === item.name.toLowerCase().trim()
    );

    if (matchingDeal) {
      openCustomizer(matchingDeal);
    } else {
      // Open item detail modal
      setSelectedItem(item);
    }
  };

  // Add item directly to cart from item detail modal
  const handleAddItemToCart = (item: MenuItem) => {
    const existingIndex = cart.findIndex((cartItem) => cartItem.id === item._id);
    let updatedCart = [...cart];

    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += 1;
      updatedCart[existingIndex].totalPrice = updatedCart[existingIndex].quantity * item.discountedPrice;
    } else {
      updatedCart.push({
        id: item._id,
        name: item.name,
        image: item.image,
        quantity: 1,
        basePrice: item.discountedPrice,
        totalPrice: item.discountedPrice,
        customizations: []
      });
    }
    updateCartState(updatedCart);
    setSelectedItem(null);
    showToast(`Added ${item.name} to cart!`);
  };

  // Deal Option Customizer Modal logic
  const openCustomizer = (deal: Deal) => {
    setSelectedDeal(deal);
    setFinalPrice(deal.discountedPrice);
    
    const initialSelections: Record<string, string[]> = {};
    deal.optionGroups.forEach((group) => {
      if (group.required && group.maxSelection === 1 && group.options.length > 0) {
        initialSelections[group._id] = [group.options[0]._id];
      } else {
        initialSelections[group._id] = [];
      }
    });
    setSelections(initialSelections);
    calculatePrice(deal, initialSelections);
  };

  const handleOptionSelect = (groupId: string, optionId: string, maxSelection: number) => {
    if (!selectedDeal) return;

    const currentGroupSelections = [...(selections[groupId] || [])];
    
    if (maxSelection === 1) {
      selections[groupId] = [optionId];
    } else {
      const idx = currentGroupSelections.indexOf(optionId);
      if (idx > -1) {
        currentGroupSelections.splice(idx, 1);
      } else {
        if (currentGroupSelections.length < maxSelection) {
          currentGroupSelections.push(optionId);
        } else {
          currentGroupSelections.shift();
          currentGroupSelections.push(optionId);
        }
      }
      selections[groupId] = currentGroupSelections;
    }

    const updatedSelections = { ...selections };
    setSelections(updatedSelections);
    calculatePrice(selectedDeal, updatedSelections);
  };

  const calculatePrice = (deal: Deal, currentSelections: Record<string, string[]>) => {
    let total = deal.discountedPrice;
    
    deal.optionGroups.forEach((group) => {
      const selectedIds = currentSelections[group._id] || [];
      selectedIds.forEach((id) => {
        const option = group.options.find((opt) => opt._id === id);
        if (option) {
          total += option.additionalPrice || 0;
        }
      });
    });
    
    setFinalPrice(total);
  };

  const handleAddToOrder = () => {
    if (!selectedDeal) return;

    for (const group of selectedDeal.optionGroups) {
      if (group.required && (!selections[group._id] || selections[group._id].length === 0)) {
        alert(`Please configure the required choices for "${group.title}".`);
        return;
      }
    }

    const configuredOptions: any[] = [];
    selectedDeal.optionGroups.forEach((group) => {
      const selectedIds = selections[group._id] || [];
      selectedIds.forEach((id) => {
        const opt = group.options.find((o) => o._id === id);
        if (opt && opt.item) {
          configuredOptions.push({
            groupTitle: group.title,
            itemName: opt.item.name,
            additionalPrice: opt.additionalPrice
          });
        }
      });
    });

    const cartItemId = `${selectedDeal._id}-${Date.now()}`;
    const cartItem = {
      id: cartItemId,
      name: selectedDeal.name,
      image: selectedDeal.image,
      quantity: 1,
      basePrice: selectedDeal.discountedPrice,
      totalPrice: finalPrice,
      customizations: configuredOptions
    };

    updateCartState([...cart, cartItem]);
    setSelectedDeal(null);
    showToast(`Added custom deal to cart!`);
  };

  const updateQuantity = (id: string, delta: number) => {
    const updatedCart = cart.map((item) => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        const singleItemCost = item.basePrice + item.customizations.reduce((acc: number, cur: any) => acc + (cur.additionalPrice || 0), 0);
        return {
          ...item,
          quantity: newQty,
          totalPrice: newQty * singleItemCost
        };
      }
      return item;
    });
    updateCartState(updatedCart);
  };

  const removeFromCart = (id: string) => {
    updateCartState(cart.filter((item) => item.id !== id));
  };

  const getCartTotal = () => {
    return cart.reduce((acc, item) => acc + item.totalPrice, 0);
  };

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setCouponError(null);
    setCouponLoading(true);
    try {
      const res = await fetch(`/api/coupons/validate?code=${code}`);
      const json = await res.json();
      if (json.success) {
        const c = json.data;
        const subtotal = getCartTotal();
        if (c.minOrderAmount > 0 && subtotal < c.minOrderAmount) {
          setCouponError(`Minimum order of Rs. ${c.minOrderAmount} required for this coupon.`);
        } else {
          setAppliedCoupon(c);
          setCouponCode("");
        }
      } else {
        setCouponError(json.error || "Invalid coupon");
      }
    } catch {
      setCouponError("Could not verify coupon. Try again.");
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    setCouponCode("");
  };

  const getDiscount = () => {
    if (!appliedCoupon) return 0;
    const subtotal = getCartTotal();
    if (appliedCoupon.discountType === "percentage") {
      const disc = Math.round(subtotal * appliedCoupon.discountValue / 100);
      return appliedCoupon.maxDiscount ? Math.min(disc, appliedCoupon.maxDiscount) : disc;
    }
    return Math.min(appliedCoupon.discountValue, subtotal);
  };

  const getDeliveryFee = () => {
    const subtotal = getCartTotal();
    return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  };

  const getFinalTotal = () => {
    return Math.max(0, getCartTotal() - getDiscount() + getDeliveryFee());
  };

  // Helper to match category SVG Icons in Navbar
  const renderCategoryIcon = (slug: string) => {
    const defaultColor = "currentColor";
    switch (slug) {
      case "online-deals":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
            <circle cx="12" cy="10" r="2" />
            <path d="M10 12l4-4" />
          </svg>
        );
      case "deals":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
            <line x1="7" y1="7" x2="7.01" y2="7" />
          </svg>
        );
      case "appetizers":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        );
      case "burgers":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M3 11a9 9 0 0 1 18 0v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1z" />
            <path d="M3 18a3 3 0 0 0 6 0h6a3 3 0 0 0 6 0" />
            <line x1="3" y1="15" x2="21" y2="15" />
          </svg>
        );
      case "sandwiches":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M3 14l9-9 9 9" />
            <path d="M3 14h18v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4z" />
            <line x1="3" y1="17" x2="21" y2="17" />
          </svg>
        );
      case "steaks":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15.93V14h-2v3.93c-2.48-.41-4.52-2.14-5.26-4.59L8.4 12l-2.66 1.34c.74 2.45 2.78 4.18 5.26 4.59zM19.06 13.34L16.4 12l2.66-1.34c-.74-2.45-2.78-4.18-5.26-4.59V8h-2V4.07c-2.48.41-4.52 2.14-5.26 4.59L8.4 10l-2.66-1.34c.74-2.45 2.78-4.18 5.26-4.59z" />
          </svg>
        );
      case "italian":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M15 11h.01M11 15h.01M16 16h.01M12 11h.01M19 12a7 7 0 1 1-14 0" />
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
          </svg>
        );
      case "chinese":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M3 12h18M12 2v20" />
            <path d="M12 2c5.52 0 10 4.48 10 10s-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2z" />
          </svg>
        );
      case "noodles-rice":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <path d="M22 22a10 10 0 0 0-20 0z" />
            <path d="M12 2v10M7 5v4M17 5v4" />
          </svg>
        );
      case "bbq":
        return (
          <svg className="w-6 h-6 stroke-[1.5]" viewBox="0 0 24 24" fill="none" stroke={defaultColor}>
            <circle cx="12" cy="12" r="10" />
            <path d="M8 12h8M12 8v8" />
          </svg>
        );
      default:
        return <Utensils className="w-6 h-6 stroke-[1.5]" />;
    }
  };

  // Filter menu items by selected category AND search query
  const filteredMenuItems = menuItems.filter((item) => {
    const matchesCategory = item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const popularItems = menuItems.filter((item) => item.isPopular);

  return (
    <div className="min-h-screen bg-[#F3F2EE] text-[#2C3E2B] font-sans antialiased selection:bg-[#4A5E47]/20">
      
      {/* SUCCESS TOAST MESSAGE */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#4A5E47] text-white border border-[#3E513B] rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-3 text-xs font-bold animate-slide-in">
          <div className="w-6 h-6 rounded-full bg-white text-[#4A5E47] flex items-center justify-center">
            <Check className="w-4 h-4 stroke-[3]" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER ANNOUNCEMENT BAR */}
      <div className="bg-[#4B5E4A] text-white text-center py-2 text-[10px] sm:text-xs font-semibold tracking-wider border-b border-[#3D4E3C] uppercase shadow-sm">
        All the prices are exclusive of sales tax
      </div>

      {/* MAIN NAVBAR */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200/80 px-4 sm:px-8 py-3 flex items-center justify-between shadow-sm">
        {/* Left Section: Logo & Location */}
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          {/* Brand Logo (Responsive: slightly smaller on mobile) */}
          <Link href="/" className="flex items-center shrink-0">
            {(() => {
              const parts = restaurantName.trim().split(/\s+/);
              const part1 = parts[0] || "";
              const part2 = parts.slice(1).join(" ");
              return (
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#4B5E4A] border-2 sm:border-3 border-white flex flex-col items-center justify-center text-white font-serif font-black shadow-md select-none animate-fade-in">
                  <span className="text-[7px] sm:text-[8px] uppercase tracking-widest leading-none font-bold truncate max-w-[42px] text-center">{part1}</span>
                  {part2 && (
                    <span className="text-[7px] sm:text-[8px] uppercase tracking-widest leading-none font-bold text-[#E8D5C0] truncate max-w-[42px] text-center mt-0.5">{part2}</span>
                  )}
                  <div className="w-1.5 sm:w-2 h-0.5 bg-[#E8D5C0] mt-0.5 rounded-full" />
                </div>
              );
            })()}
          </Link>

          {/* Change Location Button (Pill shaped, responsive text sizes) */}
          <button
            onClick={() => {
              setLocationModalOpen(true);
              setManualLocationInput("");
              setLocationError(null);
            }}
            className="bg-[#c39c87] hover:bg-[#b08873] text-white rounded-full px-3 sm:px-4 py-1 text-left flex flex-col justify-center transition-all cursor-pointer shadow-sm shrink-0 hover:scale-[1.03] active:scale-95 duration-200"
          >
            <span className="text-[5.5px] sm:text-[7px] font-black uppercase tracking-wider opacity-90">Location</span>
            <span className="text-[8px] sm:text-[10px] font-black tracking-tight leading-tight flex items-center gap-0.5 uppercase truncate max-w-[95px] sm:max-w-[130px]" title={userLocation}>
              <MapPin className="w-2.5 h-2.5 shrink-0" /> {userLocation}
            </span>
          </button>
        </div>

        {/* Right Section: Call, Reservation, Track Order, Cart, Admin */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Call Us Button (Adapts to circular icon on mobile) */}
          <a
            href="tel:02138899998"
            className="bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white w-9 h-9 sm:w-auto sm:px-4 rounded-full flex items-center justify-center gap-1.5 text-[10px] font-black uppercase transition-all shadow-sm"
            title="Call Us"
          >
            <Phone className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">0213 8899998</span>
          </a>

          {/* Reservation Form Button */}
          <button
            id="reservation-btn"
            onClick={() => {
              setReservationOpen(true);
              setReservationSuccess(false);
              setReservationError(null);
              setReservationForm({ name: "", phone: "", guests: "2", date: "", time: "" });
            }}
            className="hidden md:flex items-center gap-1.5 border-2 border-[#4B5E4A] text-[#4B5E4A] hover:bg-[#4B5E4A] hover:text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase transition-all cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            Reservation Form
          </button>

          {/* Order Tracking Button */}
          <button
            id="order-tracking-btn"
            onClick={() => {
              setTrackingOpen(true);
              setTrackingInput("");
              setTrackedOrders([]);
              setTrackingError(null);
              setTrackingSearched(false);
            }}
            className="hidden sm:flex items-center gap-1.5 bg-[#c39c87] hover:bg-[#b08873] text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase transition-all cursor-pointer shadow-sm"
            title="Track Your Order"
          >
            <Package className="w-3.5 h-3.5" />
            Track Order
          </button>
          {/* Mobile Order Tracking Icon */}
          <button
            onClick={() => {
              setTrackingOpen(true);
              setTrackingInput("");
              setTrackedOrders([]);
              setTrackingError(null);
              setTrackingSearched(false);
            }}
            className="sm:hidden w-9 h-9 rounded-full bg-[#c39c87] hover:bg-[#b08873] text-white flex items-center justify-center transition-all cursor-pointer shadow-sm"
            title="Track Your Order"
          >
            <Package className="w-4 h-4" />
          </button>

          {/* Cart Icon trigger */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative w-9 h-9 rounded-full bg-[#F3F2EE] hover:bg-[#E8E6DF] text-[#4B5E4A] flex items-center justify-center transition-all cursor-pointer shadow-inner border border-gray-200"
          >
            <ShoppingBag className="w-4 h-4 stroke-[2]" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#c39c87] text-white w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black border-2 border-white shadow animate-pulse">
                {cart.reduce((acc, c) => acc + c.quantity, 0)}
              </span>
            )}
          </button>

          {/* Admin link / Menu */}
          <Link
            href="/admin"
            className="w-9 h-9 rounded-full bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white flex items-center justify-center transition-all cursor-pointer shadow border border-[#3D4E3C]"
            title="Admin Panel"
          >
            <Menu className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* ===================== ORDER TRACKING MODAL ===================== */}
      {trackingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4"
          style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setTrackingOpen(false); }}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-slide-in"
            style={{ maxHeight: "85vh", display: "flex", flexDirection: "column" }}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-br from-[#4B5E4A] to-[#3D4E3C] px-6 py-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-white font-black text-base uppercase tracking-wider">Track Your Order</h2>
                  <p className="text-white/60 text-[10px] font-semibold uppercase tracking-widest">Real-time order status</p>
                </div>
              </div>
              <button
                onClick={() => setTrackingOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Form */}
            <div className="px-6 py-5 border-b border-gray-100 shrink-0">
              {/* Toggle: Email / Phone */}
              <div className="flex bg-[#F3F2EE] rounded-full p-1 mb-4 gap-1">
                <button
                  onClick={() => { setTrackingType("phone"); setTrackingInput(""); }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    trackingType === "phone"
                      ? "bg-[#4B5E4A] text-white shadow-sm"
                      : "text-[#4B5E4A] hover:bg-white"
                  }`}
                >
                  <SmartphoneNfc className="w-3.5 h-3.5" />
                  Phone Number
                </button>
                <button
                  onClick={() => { setTrackingType("email"); setTrackingInput(""); }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    trackingType === "email"
                      ? "bg-[#4B5E4A] text-white shadow-sm"
                      : "text-[#4B5E4A] hover:bg-white"
                  }`}
                >
                  <MailSearch className="w-3.5 h-3.5" />
                  Email Address
                </button>
              </div>

              {/* Input + Search Button */}
              <form onSubmit={handleTrackOrder} className="flex gap-2">
                <div className="flex-1 relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                    {trackingType === "phone"
                      ? <Phone className="w-4 h-4" />
                      : <MailSearch className="w-4 h-4" />
                    }
                  </div>
                  <input
                    id="tracking-input"
                    type={trackingType === "email" ? "email" : "tel"}
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    placeholder={trackingType === "phone" ? "e.g. 03001234567" : "e.g. you@email.com"}
                    className="w-full pl-10 pr-4 py-3 bg-[#F3F2EE] border border-gray-200 rounded-xl text-sm font-semibold text-[#2C3E2B] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4B5E4A]/30 focus:border-[#4B5E4A] transition-all"
                    required
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="bg-[#4B5E4A] hover:bg-[#3D4E3C] disabled:opacity-60 text-white px-5 py-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  {trackingLoading
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <Search className="w-4 h-4" />
                  }
                  {trackingLoading ? "Searching..." : "Search"}
                </button>
              </form>

              {trackingError && (
                <div className="mt-3 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-2.5 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {trackingError}
                </div>
              )}
            </div>

            {/* Results Area */}
            <div className="overflow-y-auto flex-1 px-6 py-4" style={{ scrollbarWidth: "thin" }}>
              {/* Initial State */}
              {!trackingSearched && !trackingLoading && (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-16 h-16 rounded-full bg-[#F3F2EE] flex items-center justify-center mb-4">
                    <Package className="w-8 h-8 text-[#4B5E4A]/40" />
                  </div>
                  <p className="text-[#2C3E2B]/50 text-sm font-semibold">Enter your phone number or email</p>
                  <p className="text-[#2C3E2B]/30 text-xs mt-1">to view all your orders</p>
                </div>
              )}

              {/* No Orders Found */}
              {trackingSearched && trackedOrders.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mb-4">
                    <AlertCircle className="w-8 h-8 text-orange-400" />
                  </div>
                  <p className="text-[#2C3E2B] text-sm font-black">No orders found</p>
                  <p className="text-[#2C3E2B]/50 text-xs mt-1">No orders found for this {trackingType}. Try another.</p>
                </div>
              )}

              {/* Orders List */}
              {trackedOrders.length > 0 && (
                <div className="space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#2C3E2B]/40">
                    {trackedOrders.length} Order{trackedOrders.length > 1 ? "s" : ""} Found
                  </p>
                  {trackedOrders.map((order: any) => {
                    const statusConfig = getStatusConfig(order.status);
                    const orderDate = new Date(order.createdAt);
                    return (
                      <div
                        key={order._id}
                        className="border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow"
                      >
                        {/* Order Card Header */}
                        <div className="bg-[#F3F2EE] px-4 py-3 flex items-center justify-between">
                          <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-[#4B5E4A]/60">Order ID</p>
                            <p className="text-sm font-black text-[#2C3E2B] tracking-wide">{order.orderId}</p>
                          </div>
                          <span
                            className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border"
                            style={{ color: statusConfig.color, background: statusConfig.bg, borderColor: statusConfig.border }}
                          >
                            {statusConfig.label}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="px-4 py-3 border-b border-gray-100">
                          <div className="flex items-center gap-1">
                            {["Pending", "Approved", "Delivered"].map((step, idx) => (
                              <React.Fragment key={step}>
                                <div className="flex flex-col items-center gap-1">
                                  <div
                                    className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black border-2 transition-all"
                                    style={{
                                      background: statusConfig.step > idx ? statusConfig.color : "#F3F2EE",
                                      borderColor: statusConfig.step > idx ? statusConfig.color : "#d1d5db",
                                      color: statusConfig.step > idx ? "white" : "#9ca3af"
                                    }}
                                  >
                                    {statusConfig.step > idx ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                                  </div>
                                  <span className="text-[8px] font-black uppercase tracking-wide" style={{ color: statusConfig.step > idx ? statusConfig.color : "#9ca3af" }}>
                                    {step}
                                  </span>
                                </div>
                                {idx < 2 && (
                                  <div
                                    className="flex-1 h-0.5 rounded-full mb-4 transition-all"
                                    style={{ background: statusConfig.step > idx + 1 ? statusConfig.color : "#e5e7eb" }}
                                  />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>

                        {/* Order Details */}
                        <div className="px-4 py-3 space-y-2">
                          <div className="flex items-center gap-2 text-xs">
                            <div className="w-5 h-5 rounded-full bg-[#4B5E4A]/10 flex items-center justify-center shrink-0">
                              <Utensils className="w-2.5 h-2.5 text-[#4B5E4A]" />
                            </div>
                            <span className="font-semibold text-[#2C3E2B]/60">{order.items?.length || 0} item{(order.items?.length || 0) > 1 ? "s" : ""} ordered</span>
                          </div>
                          {order.items?.slice(0, 2).map((item: any, i: number) => (
                            <div key={i} className="ml-7 text-[10px] text-[#2C3E2B]/50 font-semibold flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-[#c39c87] shrink-0" />
                              {item.quantity}x {item.name}
                            </div>
                          ))}
                          {(order.items?.length || 0) > 2 && (
                            <div className="ml-7 text-[10px] text-[#c39c87] font-black">+{order.items.length - 2} more items</div>
                          )}

                          <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                            <div className="flex items-center gap-2 text-xs">
                              <Clock className="w-3.5 h-3.5 text-[#4B5E4A]/40" />
                              <span className="text-[#2C3E2B]/50 text-[10px] font-semibold">
                                {orderDate.toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                                {" "}
                                {orderDate.toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" })}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[9px] text-[#2C3E2B]/40 font-semibold uppercase">Total</span>
                              <p className="text-sm font-black text-[#4B5E4A]">Rs. {order.total?.toLocaleString()}</p>
                            </div>
                          </div>

                          {/* Delivery info */}
                          <div className="flex items-center gap-2 text-[10px] text-[#2C3E2B]/40 font-semibold">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{order.address}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-[#faf9f7] shrink-0">
              <p className="text-center text-[10px] text-[#2C3E2B]/40 font-semibold">
                Need help? Call us at{" "}
                <a href="tel:02138899998" className="text-[#4B5E4A] font-black hover:underline">0213-8899998</a>
              </p>
            </div>
          </div>
        </div>
      )}
      {/* ================================================================ */}

      {/* ===================== RESERVATION MODAL ===================== */}
      {reservationOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) { setReservationOpen(false); setReservationSuccess(false); } }}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-slide-in"
            style={{ maxHeight: "92vh", display: "flex", flexDirection: "column" }}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-br from-[#4B5E4A] to-[#2e3d2d] px-6 py-5 flex items-center justify-between shrink-0 relative overflow-hidden">
              {/* Decorative circles */}
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/5" />
              <div className="absolute -bottom-4 right-12 w-16 h-16 rounded-full bg-white/5" />
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-white font-black text-base uppercase tracking-wider">Reserve a Table</h2>
                  <p className="text-white/60 text-[10px] font-semibold uppercase tracking-widest">Book your dining experience</p>
                </div>
              </div>
              <button
                onClick={() => { setReservationOpen(false); setReservationSuccess(false); }}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer relative z-10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Success Screen */}
            {reservationSuccess ? (
              <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="w-20 h-20 rounded-full bg-[#d1fae5] flex items-center justify-center mb-5 shadow-inner">
                  <CheckCircle2 className="w-10 h-10 text-[#10b981]" />
                </div>
                <h3 className="text-xl font-black text-[#2C3E2B] mb-2">Booking Confirmed!</h3>
                <p className="text-sm text-[#2C3E2B]/50 font-semibold mb-1">Your table has been reserved.</p>
                <p className="text-xs text-[#2C3E2B]/35 font-semibold">We will call you shortly to confirm your booking.</p>
                <div className="mt-8 flex gap-3">
                  <button
                    onClick={() => { setReservationSuccess(false); setReservationForm({ name: "", phone: "", guests: "2", date: "", time: "" }); }}
                    className="border-2 border-[#4B5E4A] text-[#4B5E4A] hover:bg-[#4B5E4A] hover:text-white px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Book Another
                  </button>
                  <button
                    onClick={() => { setReservationOpen(false); setReservationSuccess(false); }}
                    className="bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              /* Reservation Form */
              <form onSubmit={handleReservationSubmit} className="flex-1 overflow-y-auto">
                <div className="px-6 py-5 space-y-4">

                  {/* Name */}
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-widest text-[#4B5E4A] mb-1.5">Full Name</label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      value={reservationForm.name}
                      onChange={(e) => setReservationForm({ ...reservationForm, name: e.target.value })}
                      placeholder="e.g. Ahmed Khan"
                      className="w-full px-4 py-3 bg-[#F3F2EE] border border-gray-200 rounded-xl text-sm font-semibold text-[#2C3E2B] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4B5E4A]/30 focus:border-[#4B5E4A] transition-all"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-widest text-[#4B5E4A] mb-1.5">Phone Number</label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        id="res-phone"
                        type="tel"
                        required
                        value={reservationForm.phone}
                        onChange={(e) => setReservationForm({ ...reservationForm, phone: e.target.value })}
                        placeholder="e.g. 03001234567"
                        className="w-full pl-10 pr-4 py-3 bg-[#F3F2EE] border border-gray-200 rounded-xl text-sm font-semibold text-[#2C3E2B] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4B5E4A]/30 focus:border-[#4B5E4A] transition-all"
                      />
                    </div>
                  </div>

                  {/* Guests + Date row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-black uppercase tracking-widest text-[#4B5E4A] mb-1.5">Number of Guests</label>
                      <select
                        id="res-guests"
                        required
                        value={reservationForm.guests}
                        onChange={(e) => setReservationForm({ ...reservationForm, guests: e.target.value })}
                        className="w-full px-4 py-3 bg-[#F3F2EE] border border-gray-200 rounded-xl text-sm font-semibold text-[#2C3E2B] focus:outline-none focus:ring-2 focus:ring-[#4B5E4A]/30 focus:border-[#4B5E4A] transition-all cursor-pointer appearance-none"
                      >
                        {["1","2","3","4","5","6","7","8","9","10","10+"].map(n => (
                          <option key={n} value={n}>{n} {n === "1" ? "Guest" : "Guests"}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-black uppercase tracking-widest text-[#4B5E4A] mb-1.5">Date</label>
                      <input
                        id="res-date"
                        type="date"
                        required
                        min={new Date().toISOString().split("T")[0]}
                        value={reservationForm.date}
                        onChange={(e) => setReservationForm({ ...reservationForm, date: e.target.value })}
                        className="w-full px-4 py-3 bg-[#F3F2EE] border border-gray-200 rounded-xl text-sm font-semibold text-[#2C3E2B] focus:outline-none focus:ring-2 focus:ring-[#4B5E4A]/30 focus:border-[#4B5E4A] transition-all cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-widest text-[#4B5E4A] mb-2">Preferred Time</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["12:00 PM","01:00 PM","02:00 PM","07:00 PM","08:00 PM","09:00 PM","10:00 PM","11:00 PM"].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setReservationForm({ ...reservationForm, time: slot })}
                          className={`py-2 px-2 rounded-xl text-[10px] font-black uppercase tracking-wide border-2 transition-all cursor-pointer ${
                            reservationForm.time === slot
                              ? "bg-[#4B5E4A] text-white border-[#4B5E4A] shadow-sm"
                              : "bg-[#F3F2EE] text-[#4B5E4A] border-transparent hover:border-[#4B5E4A]/30"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                    {/* hidden input for validation */}
                    <input
                      type="text"
                      value={reservationForm.time}
                      onChange={() => {}}
                      required
                      className="sr-only"
                      aria-hidden
                      tabIndex={-1}
                    />
                  </div>

                  {/* Special Note */}
                  <div className="bg-[#F3F2EE] rounded-2xl px-4 py-3 flex items-start gap-3">
                    <Info className="w-4 h-4 text-[#4B5E4A]/50 mt-0.5 shrink-0" />
                    <p className="text-[10px] text-[#2C3E2B]/50 font-semibold leading-relaxed">
                      Reservations are available <strong className="text-[#4B5E4A]">Sat 8AM–1PM</strong> & <strong className="text-[#4B5E4A]">Sun 8AM–2PM</strong>. Our team will call to confirm your booking.
                    </p>
                  </div>

                  {reservationError && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {reservationError}
                    </div>
                  )}
                </div>

                {/* Submit Footer */}
                <div className="px-6 pb-6 pt-2 shrink-0">
                  <button
                    type="submit"
                    disabled={reservationLoading || !reservationForm.time}
                    className="w-full bg-[#4B5E4A] hover:bg-[#3D4E3C] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
                  >
                    {reservationLoading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Booking...</>
                    ) : (
                      <><Calendar className="w-4 h-4" /> Confirm Reservation</>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* ============================================================= */}

      {/* ===================== LOCATION DETECTION MODAL ===================== */}
      {locationModalOpen && (
        <div
          className="fixed inset-0 z-55 flex items-center justify-center px-4 animate-fade-in"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
          onClick={(e) => {
            const savedLoc = localStorage.getItem("restaurant_user_location");
            if (savedLoc && e.target === e.currentTarget) {
              setLocationModalOpen(false);
            }
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-slide-in border border-gray-150"
            style={{ maxHeight: "92vh", display: "flex", flexDirection: "column" }}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-br from-[#c39c87] to-[#a47963] px-6 py-6 flex items-center justify-between shrink-0 relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/5 animate-pulse" />
              <div className="absolute -bottom-6 right-10 w-16 h-16 rounded-full bg-white/5" />
              
              <div className="flex items-center gap-3.5 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center border border-white/10 shadow-inner">
                  <MapPin className="w-5.5 h-5.5 text-white animate-bounce" />
                </div>
                <div>
                  <h2 className="text-white font-serif text-lg font-black uppercase tracking-wide">Select Location</h2>
                  <p className="text-white/80 text-[10px] font-bold uppercase tracking-wider">Where should we deliver your food?</p>
                </div>
              </div>
              
              {/* Only show close button if location is already set */}
              {isMounted && localStorage.getItem("restaurant_user_location") && (
                <button
                  onClick={() => setLocationModalOpen(false)}
                  className="text-white/80 hover:text-white bg-white/10 hover:bg-white/25 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Option 1: Detect Current Location */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Recommended Option</p>
                <button
                  onClick={handleDetectLocation}
                  disabled={locationLoading}
                  className="w-full py-4 px-5 bg-gradient-to-r from-[#4B5E4A] to-[#3D4E3C] hover:from-[#3D4E3C] hover:to-[#2e3c2d] disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-3 relative overflow-hidden group cursor-pointer"
                >
                  {locationLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      Detecting Location...
                    </>
                  ) : (
                    <>
                      <SmartphoneNfc className="w-4.5 h-4.5 text-[#E8D5C0] group-hover:scale-110 transition-transform" />
                      Allow Current Location
                    </>
                  )}
                </button>
                <p className="text-[10px] text-gray-400 font-semibold text-center italic">
                  Requires browser location permission
                </p>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-[1px] bg-gray-100" />
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Or enter manually</span>
                <div className="flex-1 h-[1px] bg-gray-100" />
              </div>

              {/* Option 2: Manual Location Form */}
              <form onSubmit={handleManualLocationSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#2C3E2B] uppercase tracking-wider">Delivery Area / Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Clifton, DHA Phase 6, Azam Basti..."
                      value={manualLocationInput}
                      onChange={(e) => setManualLocationInput(e.target.value)}
                      className="w-full h-12 pl-10 pr-4 border border-gray-200 rounded-2xl text-xs font-bold text-[#2C3E2B] focus:outline-none focus:border-[#4B5E4A] focus:ring-1 focus:ring-[#4B5E4A]/20 transition-all bg-[#FAF8F4]"
                    />
                  </div>
                </div>

                {locationError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-2xl text-[10px] font-bold flex items-start gap-2 animate-shake">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{locationError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#FAF8F4] hover:bg-[#F3F2EE] border border-gray-200 text-[#4B5E4A] hover:text-[#3D4E3C] rounded-2xl font-black text-xs uppercase tracking-wider transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  Confirm Location
                </button>
              </form>
              
            </div>
            
            {/* Modal Footer */}
            <div className="bg-[#FAF8F4] px-6 py-4 border-t border-gray-100 flex items-center justify-center shrink-0">
              <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider text-center">
                🚀 Delivering hot & fresh food to your doorstep
              </span>
            </div>
            
          </div>
        </div>
      )}

      {/* ============================================================= */}

      {/* FULL-WIDTH HERO CAROUSEL */}
      <section className="relative h-[250px] sm:h-[350px] lg:h-[450px] bg-zinc-900 overflow-hidden shadow-inner group">
        {banners.length > 0 ? (
          <div className="w-full h-full relative">
            {banners.map((banner, index) => (
              <div
                key={banner._id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
                }`}
              >
                {/* Background image */}
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover opacity-75 scale-105 group-hover:scale-100 transition-transform duration-[5000ms]"
                />
                
                {/* Dark gradient overlay */}
                <div className="absolute inset-0 bg-black/65 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/40 sm:to-transparent" />
                
                {/* Banner Content Card */}
                <div className="absolute inset-y-0 left-0 right-0 px-6 sm:px-0 sm:right-auto sm:left-12 lg:left-24 flex flex-col justify-center items-center sm:items-start text-center sm:text-left text-white max-w-xl sm:max-w-md lg:max-w-xl z-20 space-y-3 sm:space-y-4">
                  {/* Gray pill slogan details */}
                  <div className="inline-flex max-w-fit items-center bg-[#FAF8F4]/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1 text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-[#E8D5C0]">
                    Saturdays 8 AM to 1 PM & Sundays 8 AM to 2 PM
                  </div>
                  
                  {/* Large Slide Title */}
                  <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-black leading-tight drop-shadow-md">
                    {banner.title.includes("Savora Bistro") 
                      ? banner.title.replace("Savora Bistro", restaurantName.toUpperCase()) 
                      : banner.title}
                  </h2>
                  
                  {/* Slogan details */}
                  <p className="text-[10px] sm:text-xs tracking-widest font-black uppercase text-gray-300">
                    {banner.description}
                  </p>
                  
                  <div className="pt-2">
                    <button className="bg-[#c39c87] hover:bg-[#b08873] text-white px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-md hover:shadow-lg active:scale-95 flex items-center gap-1">
                      Order Now <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Slider Navigation Chevrons */}
            <button
              onClick={() => {
                stopSlideShow();
                setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => {
                stopSlideShow();
                setCurrentSlide((prev) => (prev + 1) % banners.length);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Indicator Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    stopSlideShow();
                    setCurrentSlide(index);
                  }}
                  className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                    index === currentSlide ? "bg-[#c39c87] w-6" : "bg-white/50 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white/50">
            <div className="w-8 h-8 rounded-full border-3 border-gray-700 border-t-[#c39c87] animate-spin" />
          </div>
        )}
      </section>

      {/* STICKY CATEGORIES BAR */}
      <section className="sticky top-[61px] z-30 bg-[#4B5E4A] shadow-md border-b border-[#3D4E3C]">
        <div className="w-full flex items-center overflow-x-auto no-scrollbar py-2 px-4 gap-2.5 scroll-smooth">
          {categories.map((cat) => {
            const catSlug = cat.name.toLowerCase().replace(/\s+/g, "-");
            const isSelected = selectedCategory === catSlug;
            
            return (
              <button
                key={cat._id}
                onClick={() => {
                  setSelectedCategory(catSlug);
                  const targetElement = document.getElementById(`section-${catSlug}`);
                  if (targetElement) {
                    targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
                className={`flex-shrink-0 flex flex-col items-center justify-center rounded-xl p-2.5 min-w-[75px] sm:min-w-[85px] transition-all cursor-pointer select-none ${
                  isSelected
                    ? "bg-[#c39c87] text-white scale-105 shadow-md border border-[#b08873]"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                {/* Category Icon */}
                <div className="mb-1">{renderCategoryIcon(catSlug)}</div>
                {/* Category Text */}
                <span className="text-[7.5px] sm:text-[8px] font-black uppercase tracking-wider leading-none text-center">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* PROMO, SEARCH & CONTENT SECTION */}
      <main className="w-full py-6 space-y-8">
        
        {/* Search Bar pill layout */}
        <div className="max-w-md mx-auto relative group px-4">
          <div className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder={`Search for items in ${selectedCategory.replace("-", " ")}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-14 py-3 bg-white border border-gray-200 rounded-full text-xs text-gray-700 focus:outline-none focus:border-[#4B5E4A] focus:ring-1 focus:ring-[#4B5E4A] transition-all shadow-inner"
          />
          <button className="absolute right-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#4B5E4A] text-white flex items-center justify-center hover:bg-[#3D4E3C] transition-colors cursor-pointer">
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Promo/Offer banner */}
        {offers.length > 0 && (
          <div className="bg-white border-y border-gray-200/80 p-5 shadow-sm flex items-center justify-between text-left w-full overflow-hidden relative">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold uppercase tracking-wide text-gray-700">Flat</span>
                <span className="bg-[#F5C842] text-slate-900 text-xl font-black px-3 py-1 rounded-full border border-amber-300 shadow">
                  {offers[0].discount}% Off
                </span>
                <span className="text-xl font-bold uppercase tracking-wide text-gray-700">{offers[0].suffix}</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{offers[0].subtitle}</p>
            </div>
            
            <div className="w-20 h-20 -mr-4 opacity-10 flex items-center justify-center">
              <Utensils className="w-20 h-20 text-[#4B5E4A]" />
            </div>
          </div>
        )}

        {/* POPULAR ITEMS (MOST ORDERED RIGHT NOW) */}
        {popularItems.length > 0 && (
          <div className="space-y-4 px-4">
            <div className="text-center sm:text-left border-b border-gray-200/60 pb-2 flex flex-col items-center sm:items-start">
              <h3 className="text-sm font-black uppercase text-[#4B5E4A] flex items-center gap-1">
                🔥 Popular Items
              </h3>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Most ordered right now</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
              {popularItems.slice(0, 4).map((item) => (
                <div
                  key={item._id}
                  onClick={() => handleAddItemClick(item)}
                  className="group relative h-48 w-full bg-zinc-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-md cursor-pointer transition-all duration-300"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  
                  {/* Item Badge if any */}
                  {item.badge && (
                    <span className="absolute top-3 left-3 bg-[#c39c87] text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow">
                      {item.badge}
                    </span>
                  )}

                  {/* Title top left */}
                  <div className="absolute top-4 left-4 right-4 text-left">
                    <h4 className="font-serif text-sm font-black text-white uppercase drop-shadow-md truncate tracking-tight leading-tight">
                      {item.name}
                    </h4>
                  </div>

                  {/* Price bottom right */}
                  <div className="absolute bottom-4 right-4 bg-[#FAF8F4] border border-gray-200/60 px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 select-none">
                    {item.originalPrice !== item.discountedPrice && (
                      <span className="text-[9px] text-gray-400 line-through">
                        Rs. {item.originalPrice}
                      </span>
                    )}
                    <span className="text-xs font-black text-[#4B5E4A]">
                      Rs. {item.discountedPrice}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DYNAMIC CATEGORY SHOWCASE TITLE BANNERS & SECTIONS */}
        <div id="menu-showcase" className="scroll-mt-36 space-y-12 w-full">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="w-7 h-7 rounded-full border-3 border-gray-200 border-t-[#4B5E4A] animate-spin" />
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Loading gourmet items...</p>
            </div>
          ) : (
            categories.map((cat) => {
              const catSlug = cat.name.toLowerCase().replace(/\s+/g, "-");
              
              // Filter menu items for this specific category and search query
              const catItems = menuItems.filter((item) => {
                const matchesCategory = item.category === catSlug;
                const matchesSearch =
                  item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  (item.description || "").toLowerCase().includes(searchQuery.toLowerCase());
                return matchesCategory && matchesSearch;
              });

              // If a search query is active and there are no items in this category, don't show the category section at all!
              if (catItems.length === 0) return null;

              return (
                <div
                  key={cat._id}
                  id={`section-${catSlug}`}
                  className="scroll-mt-28 space-y-6 w-full animate-fade-in"
                >
                  {/* Category Banner Title */}
                  <div className="relative bg-[#4B5E4A] overflow-hidden text-center text-white py-12 px-6 shadow-md border-y border-[#3D4E3C] w-full flex flex-col items-center justify-center">
                    {/* Background design elements */}
                    <div className="absolute left-6 top-6 w-16 h-16 border-2 border-white/5 rounded-full" />
                    <div className="absolute right-12 bottom-6 w-24 h-24 border border-white/5 rounded-full" />

                    <h2 className="font-serif text-3xl font-black uppercase tracking-wider tracking-tight text-white mb-2 leading-none drop-shadow-md">
                      {cat.name}
                    </h2>
                    <div className="w-16 h-0.5 bg-[#FAF8F4]/40 my-1 rounded-full" />
                    <p className="text-[10px] tracking-widest font-black uppercase text-[#E8D5C0] truncate max-w-full px-2">
                      {restaurantName} Selection
                    </p>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="w-6 h-[1px] bg-white/40" />
                      <span className="text-xs font-black tracking-widest uppercase">UP TO 40% OFF</span>
                      <div className="w-6 h-[1px] bg-white/40" />
                    </div>
                  </div>

                  {/* Grid of Menu Items for this Category */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full px-4">
                    {catItems.map((item) => (
                      <div
                        key={item._id}
                        onClick={() => handleAddItemClick(item)}
                        className="bg-white rounded-3xl border border-gray-200/80 p-3 sm:p-4 shadow-sm hover:shadow-md hover:border-[#4B5E4A]/30 transition-all flex items-start gap-4 text-left relative overflow-hidden group cursor-pointer"
                      >
                        {/* Thumbnail Food Image on Left */}
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#F3F2EE] shrink-0 border border-gray-100 shadow-inner relative">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          
                          {/* Badge top-left of thumbnail */}
                          {item.badge && (
                            <span className="absolute top-1.5 left-1.5 bg-[#FAF8F4] text-[#4B5E4A] border border-[#E8D5C0] text-[7px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shadow-sm">
                              {item.badge}
                            </span>
                          )}
                        </div>

                        {/* Details Content on Right */}
                        <div className="flex-1 flex flex-col justify-between h-full min-w-0 pr-6 space-y-2">
                          <div className="space-y-1">
                            <h3 className="font-serif font-black text-xs sm:text-sm text-[#2C3E2B] group-hover:text-[#4B5E4A] uppercase tracking-tight transition-colors line-clamp-1 leading-snug">
                              {item.name}
                            </h3>
                            <p className="text-[9.5px] sm:text-[10px] text-gray-400 font-medium leading-relaxed line-clamp-2">
                              {item.description || "Freshly cooked premium dish cooked with fresh ingredients."}
                            </p>
                          </div>

                          {/* Price and Action Button */}
                          <div className="flex items-center gap-2 pt-1 border-t border-gray-50 mt-auto">
                            {item.originalPrice !== item.discountedPrice && (
                              <span className="text-[10px] text-gray-400 line-through">
                                Rs. {item.originalPrice}
                              </span>
                            )}
                            <span className="text-xs sm:text-sm font-black text-[#4B5E4A]">
                              Rs. {item.discountedPrice}
                            </span>
                          </div>
                        </div>

                        {/* Green Plus Add Button bottom right */}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleAddItemClick(item); }}
                          className="absolute right-3 bottom-3 w-8 h-8 rounded-lg bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white flex items-center justify-center transition-all cursor-pointer shadow active:scale-95 border border-[#3D4E3C]"
                        >
                          <span className="text-sm font-black">+</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* FLOATING WHATSAPP BUTTON */}
      <a
        href="https://wa.me/02138899998"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer"
        title="WhatsApp Support"
      >
        <MessageCircle className="w-6 h-6 fill-current" />
      </a>

      {/* FLOATING BACK-TO-TOP BUTTON */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 right-20 z-40 w-12 h-12 rounded-full bg-white/95 hover:bg-white text-gray-600 flex items-center justify-center shadow-lg transition-all border border-gray-150 cursor-pointer active:scale-95"
        title="Scroll to Top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>

      {/* FLOATING CHATBOT BUTTON */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className={`fixed bottom-6 left-6 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer border ${
          chatOpen 
            ? "bg-[#c39c87] border-[#b08873] text-white" 
            : "bg-[#4B5E4A] border-[#3D4E3C] text-white hover:bg-[#3D4E3C]"
        }`}
        title={`${restaurantName} Chatbot`}
      >
        {chatOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </button>

      {/* CHATBOT POPUP CONTAINER */}
      {chatOpen && (
        <div className="fixed bottom-20 left-6 z-55 bg-white w-[290px] sm:w-[320px] h-[380px] sm:h-[420px] rounded-3xl shadow-2xl border border-gray-150 flex flex-col overflow-hidden animate-fade-in text-left">
          {/* Header */}
          <div className="bg-[#4B5E4A] p-4 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-wider">{restaurantName} Assistant</h4>
                <span className="text-[7.5px] text-green-300 font-bold uppercase tracking-wider block">Online · Instant Answers</span>
              </div>
            </div>
            <button 
              onClick={() => setChatOpen(false)}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages List Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF8F4]">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#4B5E4A] text-white rounded-tr-none font-medium"
                      : "bg-white text-[#2C3E2B] border border-gray-100 rounded-tl-none font-bold shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            
            {chatIsTyping && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-400 rounded-2xl rounded-tl-none px-3.5 py-2.5 border border-gray-100 shadow-sm text-xs font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
          </div>

          {/* Chat Input form footer */}
          <form onSubmit={handleSendChatMessage} className="p-3 border-t border-gray-100 bg-white flex gap-1.5 shrink-0">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about delivery, menu, location..."
              className="text-xs font-bold flex-1 bg-[#F3F2EE] rounded-xl px-3 py-2 focus:outline-none focus:bg-gray-100/50 text-[#2C3E2B]"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="bg-[#4B5E4A] hover:bg-[#3D4E3C] disabled:opacity-50 text-white w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* CART DRAWER SLIDE-IN */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end" onClick={() => setCartOpen(false)}>
          <div
            className="bg-white w-full max-w-sm h-full flex flex-col border-l border-gray-100 shadow-2xl animate-slide-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#4B5E4A]" />
                <h3 className="font-serif font-black text-sm text-[#2C3E2B] uppercase">Your Cart</h3>
                {cart.length > 0 && (
                  <span className="bg-[#4B5E4A] text-white text-[9px] font-black px-2 py-0.5 rounded-full">
                    {cart.reduce((a, c) => a + c.quantity, 0)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {cart.length > 0 && (
                  <button
                    onClick={() => updateCartState([])}
                    className="text-[9px] text-red-400 hover:text-red-600 font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
                <button
                  onClick={() => setCartOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center cursor-pointer border border-gray-100 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20">
                  <div className="w-16 h-16 rounded-full bg-[#F3F2EE] flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-gray-300" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-500 uppercase tracking-wide">Cart is empty</p>
                    <p className="text-[9px] text-gray-400 mt-1">Browse the menu and add items</p>
                  </div>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="bg-[#4B5E4A] text-white text-[10px] font-black uppercase tracking-wider px-5 py-2.5 rounded-full cursor-pointer hover:bg-[#3D4E3C] transition-colors"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 bg-[#FAF8F4] rounded-2xl p-3 border border-gray-100">
                    {/* Image */}
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-900 shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[10px] font-black text-[#2C3E2B] uppercase truncate">{item.name}</h4>
                      <p className="text-[9px] text-gray-400 font-bold">Rs. {item.basePrice.toLocaleString()} × {item.quantity}</p>
                    </div>

                    {/* Qty Controls */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-6 h-6 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-xs font-black text-gray-600 hover:bg-gray-50 cursor-pointer shadow-sm active:scale-95"
                      >−</button>
                      <span className="w-5 text-center text-xs font-black text-[#2C3E2B]">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-6 h-6 rounded-lg bg-[#4B5E4A] text-white flex items-center justify-center text-xs font-black hover:bg-[#3D4E3C] cursor-pointer shadow-sm active:scale-95"
                      >+</button>
                    </div>

                    {/* Item total */}
                    <span className="text-xs font-black text-[#4B5E4A] shrink-0 w-16 text-right">
                      Rs. {item.totalPrice.toLocaleString()}
                    </span>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="w-5 h-5 rounded-full bg-red-50 hover:bg-red-100 text-red-400 hover:text-red-600 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer — Total + Checkout */}
            {cart.length > 0 && (
              <div className="border-t border-gray-100 p-4 space-y-3 bg-white shrink-0">
                {/* Total */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wide">Total</span>
                  <span className="text-xl font-serif font-black text-[#4B5E4A]">
                    Rs. {getCartTotal().toLocaleString()}
                  </span>
                </div>
                <p className="text-[9px] text-gray-400 text-center font-bold">Delivery charges & coupon applied at checkout</p>

                {/* Checkout Button */}
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="w-full bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Proceed to Checkout
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ITEM DETAIL MODAL */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg overflow-hidden shadow-2xl border border-gray-100 flex flex-col animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image Banner */}
            <div className="relative h-56 sm:h-64 bg-zinc-900 shrink-0">
              <img
                src={selectedItem.image}
                alt={selectedItem.name}
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-[#1A1A1A] hover:bg-white flex items-center justify-center transition-colors cursor-pointer shadow"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                {selectedItem.isChefSignature && (
                  <span className="bg-[#C4956A] text-white text-[8px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
                    👨‍🍳 Chef&apos;s Signature
                  </span>
                )}
                {selectedItem.isPopular && (
                  <span className="bg-red-500 text-white text-[8px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
                    🔥 Popular
                  </span>
                )}
                {selectedItem.badge && (
                  <span className="bg-[#FAF8F4] text-[#4B5E4A] border border-[#E8D5C0] text-[8px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
                    {selectedItem.badge}
                  </span>
                )}
              </div>

              {/* Name Overlay */}
              <div className="absolute bottom-4 left-5 right-5 text-left">
                <p className="text-[9px] font-black uppercase tracking-widest text-[#E8D5C0] mb-1">
                  {selectedItem.category.replace(/-/g, " ")}
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-black text-white uppercase leading-tight drop-shadow-md">
                  {selectedItem.name}
                </h2>
              </div>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4">
              {/* Description */}
              <p className="text-xs text-gray-500 leading-relaxed">
                {selectedItem.description || "A freshly prepared premium dish made with the finest ingredients, crafted to perfection by our expert chefs."}
              </p>

              {/* Price Row */}
              <div className="flex items-center gap-3 py-3 border-y border-gray-100">
                <div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Price</span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    {selectedItem.originalPrice !== selectedItem.discountedPrice && (
                      <span className="text-sm text-gray-400 line-through font-bold">
                        Rs. {selectedItem.originalPrice.toLocaleString()}
                      </span>
                    )}
                    <span className="text-2xl font-serif font-black text-[#4B5E4A]">
                      Rs. {selectedItem.discountedPrice.toLocaleString()}
                    </span>
                  </div>
                </div>
                {selectedItem.originalPrice !== selectedItem.discountedPrice && (
                  <div className="ml-auto bg-green-50 border border-green-100 rounded-xl px-3 py-1.5 text-center">
                    <span className="text-xs font-black text-green-600">
                      {Math.round(((selectedItem.originalPrice - selectedItem.discountedPrice) / selectedItem.originalPrice) * 100)}% OFF
                    </span>
                    <p className="text-[8px] text-green-500 font-bold">You save Rs. {(selectedItem.originalPrice - selectedItem.discountedPrice).toLocaleString()}</p>
                  </div>
                )}
              </div>

              {/* Info Pills */}
              <div className="flex flex-wrap gap-2">
                <span className="flex items-center gap-1 bg-[#F3F2EE] text-[#4B5E4A] rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-wide">
                  <Clock className="w-3 h-3" /> 20–30 min
                </span>
                <span className="flex items-center gap-1 bg-[#F3F2EE] text-[#4B5E4A] rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-wide">
                  <Info className="w-3 h-3" /> Freshly Made
                </span>
                <span className="flex items-center gap-1 bg-[#F3F2EE] text-[#4B5E4A] rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-wide">
                  <Utensils className="w-3 h-3" /> {selectedItem.category.replace(/-/g, " ")}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="flex-1 bg-white border-2 border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleAddItemToCart(selectedItem)}
                  className="flex-[2] flex items-center justify-center gap-2 bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart — Rs. {selectedItem.discountedPrice.toLocaleString()}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DEAL OPTION CUSTOMIZER MODAL */}
      {selectedDeal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-fade-in-up border border-gray-100 flex flex-col my-8 max-h-[90vh]">
            
            {/* Header banner */}
            <div className="relative h-44 bg-zinc-900 shrink-0">
              <img src={selectedDeal.image} alt={selectedDeal.name} className="w-full h-full object-cover opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <button
                onClick={() => setSelectedDeal(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/95 text-[#1A1A1A] hover:bg-white flex items-center justify-center transition-colors cursor-pointer shadow"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 text-white text-left">
                <span className="bg-[#c39c87] text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow">
                  {selectedDeal.dealId}
                </span>
                <h2 className="font-serif text-lg font-black mt-1.5 leading-tight uppercase">{selectedDeal.name}</h2>
              </div>
            </div>

            {/* Customization Options Scroll Zone */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {selectedDeal.optionGroups.map((group) => {
                const groupSelections = selections[group._id] || [];
                return (
                  <div key={group._id} className="space-y-3 border-b border-gray-100 pb-5 last:border-0 last:pb-0 text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif font-black text-xs text-[#2C3E2B] uppercase">{group.title}</span>
                        {group.required && (
                          <span className="bg-red-50 text-red-600 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm">
                            Required
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                        {group.maxSelection === 1 ? "Select 1 Option" : `Select up to ${group.maxSelection}`}
                      </span>
                    </div>

                    {/* Choices Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {group.options.map((opt) => {
                        const isSelected = groupSelections.includes(opt._id);
                        const { name, image, discountedPrice, description } = opt.item || {
                          name: "Unknown Item",
                          image: "",
                          discountedPrice: 0,
                          description: ""
                        };

                        return (
                          <div
                            key={opt._id}
                            onClick={() => handleOptionSelect(group._id, opt._id, group.maxSelection)}
                            className={`flex items-start gap-3 p-3 rounded-2xl border transition-all duration-200 cursor-pointer select-none relative ${
                              isSelected
                                ? "border-[#4B5E4A] bg-[#F3F2EE]/40"
                                : "border-gray-150 hover:border-[#4B5E4A]/50 bg-white"
                            }`}
                          >
                            {/* Option Item Thumbnail */}
                            {image ? (
                              <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 shrink-0 border border-gray-100">
                                <img src={image} alt={name} className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-[10px] text-gray-400 font-bold shrink-0">
                                N/A
                              </div>
                            )}

                            {/* Item details populated */}
                            <div className="flex-1 min-w-0 text-left">
                              <h4 className="text-[11px] font-black text-[#2C3E2B] leading-tight line-clamp-1 uppercase">{name}</h4>
                              <p className="text-[9px] text-gray-400 mt-0.5 line-clamp-1 leading-snug">{description || "Choice meal"}</p>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="text-[9px] font-bold text-gray-500">Base: Rs. {discountedPrice}</span>
                                {opt.additionalPrice > 0 && (
                                  <span className="text-[9px] font-black text-[#c39c87]">
                                    + Rs. {opt.additionalPrice}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Selection check Indicator */}
                            <div className="shrink-0 flex items-center justify-center pt-0.5">
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSelected
                                  ? "bg-[#4B5E4A] border-[#4B5E4A] text-white"
                                  : "border-gray-300 bg-white"
                              }`}>
                                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Price Footer */}
            <div className="bg-[#F3F2EE] border-t border-gray-200/50 p-5 flex items-center justify-between shrink-0 rounded-b-3xl">
              <div>
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block text-left">Total Deal Price</span>
                <div className="text-xl font-serif font-black text-[#4B5E4A]">Rs. {finalPrice.toLocaleString()}</div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedDeal(null)}
                  className="bg-white border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddToOrder}
                  className="flex items-center gap-1.5 bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add Package
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* FOOTER */}
      {/* ============================================================ */}
      <footer className="bg-[#2C3E2B] text-white mt-16">
        {/* Top wave divider */}
        <div className="bg-[#F3F2EE] leading-none">
          <svg viewBox="0 0 1440 60" className="w-full block" preserveAspectRatio="none" style={{ height: "50px" }}>
            <path d="M0,30 C360,80 1080,-20 1440,30 L1440,60 L0,60 Z" fill="#2C3E2B" />
          </svg>
        </div>

        <div className="max-w-6xl mx-auto px-6 sm:px-10 pt-10 pb-6">
          {/* Main Footer Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">

            {/* Brand Column */}
            <div className="lg:col-span-1">
              {/* Logo */}
              <div className="flex items-center gap-3 mb-4">
                {(() => {
                  const parts = restaurantName.trim().split(/\s+/);
                  const part1 = parts[0] || "";
                  const part2 = parts.slice(1).join(" ");
                  return (
                    <div className="w-12 h-12 rounded-full bg-[#4B5E4A] border-2 border-[#c39c87] flex flex-col items-center justify-center text-white font-serif font-black shadow-lg shrink-0">
                      <span className="text-[7px] uppercase tracking-widest leading-none font-bold text-center">{part1}</span>
                      {part2 && (
                        <span className="text-[7px] uppercase tracking-widest leading-none font-bold text-[#E8D5C0] text-center mt-0.5">{part2}</span>
                      )}
                      <div className="w-2 h-0.5 bg-[#E8D5C0] mt-0.5 rounded-full" />
                    </div>
                  );
                })()}
                <div>
                  <div className="font-serif font-black text-xl text-white leading-tight">{restaurantName}</div>
                  <div className="text-[10px] text-[#c39c87] font-semibold uppercase tracking-widest">Premium Gastronomy</div>
                </div>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed mb-5">
                Experience artisanal culinary creations crafted with passion. Every dish tells a story of flavor, tradition, and innovation.
              </p>
              {/* Social Links */}
              <div className="flex items-center gap-3">
                <a
                  href="https://wa.me/922138899998"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-8 h-8 rounded-full bg-[#4B5E4A] hover:bg-[#25D366] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow"
                  title="WhatsApp"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-[#4B5E4A] hover:bg-[#1877F2] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow"
                  title="Facebook"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full bg-[#4B5E4A] hover:bg-gradient-to-br hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] flex items-center justify-center transition-all duration-200 hover:scale-110 shadow"
                  title="Instagram"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-black text-sm uppercase tracking-widest mb-5 relative">
                Quick Links
                <span className="absolute -bottom-2 left-0 w-8 h-0.5 bg-[#c39c87] rounded-full block"></span>
              </h4>
              <ul className="space-y-2.5 mt-4">
                {[
                  { label: "Home", href: "/" },
                  { label: "Online Deals", href: "#menu" },
                  { label: "Our Menu", href: "#menu" },
                  { label: "Special Offers", href: "#offers" },
                  { label: "Reservation", action: () => { setReservationOpen(true); setReservationSuccess(false); setReservationError(null); setReservationForm({ name: "", phone: "", guests: "2", date: "", time: "" }); } },
                  { label: "Track Order", action: () => { setTrackingOpen(true); setTrackingInput(""); setTrackedOrders([]); setTrackingError(null); setTrackingSearched(false); } },
                ].map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a href={link.href} className="text-gray-400 hover:text-[#c39c87] text-xs font-medium flex items-center gap-2 transition-colors group">
                        <span className="w-1 h-1 rounded-full bg-[#c39c87] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"></span>
                        {link.label}
                      </a>
                    ) : (
                      <button onClick={link.action} className="text-gray-400 hover:text-[#c39c87] text-xs font-medium flex items-center gap-2 transition-colors group cursor-pointer text-left">
                        <span className="w-1 h-1 rounded-full bg-[#c39c87] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"></span>
                        {link.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="text-white font-black text-sm uppercase tracking-widest mb-5 relative">
                Contact Us
                <span className="absolute -bottom-2 left-0 w-8 h-0.5 bg-[#c39c87] rounded-full block"></span>
              </h4>
              <ul className="space-y-4 mt-4">
                <li className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#4B5E4A] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#c39c87]" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-[#c39c87] uppercase tracking-widest mb-0.5">Address</div>
                    <p className="text-gray-400 text-xs leading-relaxed">Azam Basti, Karachi, Pakistan</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#4B5E4A] flex items-center justify-center shrink-0 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-[#c39c87]" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-[#c39c87] uppercase tracking-widest mb-0.5">Phone</div>
                    <a href="tel:02138899998" className="text-gray-400 hover:text-white text-xs transition-colors">0213-8899998</a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#4B5E4A] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-[#c39c87]" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-[#c39c87] uppercase tracking-widest mb-0.5">Hours</div>
                    <p className="text-gray-400 text-xs leading-relaxed">Daily: 12:00 PM – 1:00 AM</p>
                    <p className="text-gray-400 text-xs leading-relaxed">Delivery: 30–45 mins</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Delivery Info */}
            <div>
              <h4 className="text-white font-black text-sm uppercase tracking-widest mb-5 relative">
                Delivery Info
                <span className="absolute -bottom-2 left-0 w-8 h-0.5 bg-[#c39c87] rounded-full block"></span>
              </h4>
              <div className="mt-4 space-y-3">
                <div className="bg-[#3D4E3C] rounded-xl p-4 border border-[#4B5E4A]">
                  <div className="flex items-center gap-2 mb-2">
                    <Truck className="w-4 h-4 text-[#c39c87]" />
                    <span className="text-[10px] font-black text-[#c39c87] uppercase tracking-widest">Free Delivery</span>
                  </div>
                  <p className="text-gray-300 text-xs leading-relaxed">On all orders above <span className="text-white font-bold">Rs. 1,500</span></p>
                </div>
                <div className="bg-[#3D4E3C] rounded-xl p-4 border border-[#4B5E4A]">
                  <div className="flex items-center gap-2 mb-2">
                    <TicketPercent className="w-4 h-4 text-[#c39c87]" />
                    <span className="text-[10px] font-black text-[#c39c87] uppercase tracking-widest">Delivery Fee</span>
                  </div>
                  <p className="text-gray-300 text-xs leading-relaxed">Standard delivery: <span className="text-white font-bold">Rs. 150</span></p>
                </div>
                <a
                  href="https://wa.me/922138899998"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-[10px] font-black uppercase tracking-widest py-2.5 px-4 rounded-xl transition-all hover:scale-[1.02] active:scale-95 w-full mt-1 shadow"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Order on WhatsApp
                </a>
              </div>
            </div>

          </div>

          {/* Divider */}
          <div className="border-t border-[#3D4E3C] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-gray-500 text-[10px] font-medium text-center sm:text-left">
              © {new Date().getFullYear()} <span className="text-[#c39c87] font-bold">{restaurantName}</span>. All rights reserved. All prices are exclusive of sales tax.
            </p>
            <div className="flex items-center gap-1.5 text-gray-600 text-[10px]">
              <span>Made with</span>
              <span className="text-red-400">♥</span>
              <span>in Karachi</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
