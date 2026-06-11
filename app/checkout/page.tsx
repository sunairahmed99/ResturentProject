"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  User,
  Mail,
  Truck,
  TicketPercent,
  Tag,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  X,
  CreditCard,
  Utensils,
  ArrowRight,
  PackageCheck,
  ClipboardList
} from "lucide-react";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

function CheckoutForm() {
  const [cart, setCart] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [notes, setNotes] = useState("");
  const [deliveryTime, setDeliveryTime] = useState<"now" | "later">("now");
  const [scheduledTime, setScheduledTime] = useState("");
  const [restaurantName, setRestaurantName] = useState("Savora Bistro");

  useEffect(() => {
    const loadStore = async () => {
      try {
        const res = await fetch("/api/settings?key=storeSettings");
        const json = await res.json();
        if (json.success && json.data && json.data.shopName) {
          setRestaurantName(json.data.shopName);
        }
      } catch {
        // fallback
      }
    };
    loadStore();
  }, []);

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "card">("cod");


  // Coupon States
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // Errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Success screen
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderDetails, setPlacedOrderDetails] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const DELIVERY_FEE = 150;
  const FREE_DELIVERY_THRESHOLD = 1500;

  const stripe = useStripe();
  const elements = useElements();
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Load cart & location from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("foodsinn_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Error loading cart:", e);
      }
    }

    const savedLocation = localStorage.getItem("restaurant_user_location");
    if (savedLocation) {
      setAddress(savedLocation);
    }
  }, []);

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
    setCart(updatedCart);
    localStorage.setItem("foodsinn_cart", JSON.stringify(updatedCart));
  };

  const removeFromCart = (id: string) => {
    const updatedCart = cart.filter((item) => item.id !== id);
    setCart(updatedCart);
    localStorage.setItem("foodsinn_cart", JSON.stringify(updatedCart));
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
        setCouponError(json.error || "Invalid coupon code");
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
    if (subtotal === 0) return 0;
    return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  };

  const getFinalTotal = () => {
    const subtotal = getCartTotal();
    if (subtotal === 0) return 0;
    return Math.max(0, subtotal - getDiscount() + getDeliveryFee());
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple Validation
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = "Full name is required";
    if (!phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^[0-9+-\s]{10,15}$/.test(phone.trim())) {
      errors.phone = "Please enter a valid phone number";
    }
    if (!address.trim()) errors.address = "Delivery address is required";
    if (deliveryTime === "later" && !scheduledTime) {
      errors.scheduledTime = "Please select a scheduled delivery time";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);

    if (paymentMethod === "card") {
      setPaymentError(null);
      if (!stripe || !elements) {
        setPaymentError("Stripe has not loaded yet. Please wait a moment.");
        setIsSubmitting(false);
        return;
      }

      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        setPaymentError("Card details field not found. Please refresh the page.");
        setIsSubmitting(false);
        return;
      }

      // Create PaymentIntent
      fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart,
          name,
          phone,
          email,
          address,
          street,
          landmark,
          notes,
          deliveryTime: deliveryTime === "now" ? "30 – 45 mins" : scheduledTime,
          deliveryFee: getDeliveryFee(),
          discount: getDiscount(),
        }),
      })
        .then((res) => res.json())
        .then(async (data) => {
          if (!data.success) {
            setPaymentError(data.error || "Failed to initiate Stripe payment. Please try again.");
            setIsSubmitting(false);
            return;
          }

          if (data.useMockPayment) {
            const orderId = `FI-${Math.floor(100000 + Math.random() * 900000)}`;
            const orderDetails = {
              orderId,
              customerName: name,
              phone,
              email,
              address: `${address}${street ? `, ${street}` : ""}${landmark ? ` (Near ${landmark})` : ""}`,
              items: [...cart],
              subtotal: getCartTotal(),
              discount: getDiscount(),
              deliveryFee: getDeliveryFee(),
              total: getFinalTotal(),
              deliveryTime: deliveryTime === "now" ? "30 – 45 mins" : scheduledTime,
              paymentMethod: "Card Payment (Sandbox / Mock Succeeded)",
              notes,
              isMocked: true
            };

            // Save order to MongoDB database
            fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(orderDetails),
            }).catch((err) => console.error("Database save error:", err));

            // Send order confirmation email asynchronously
            if (email && email.trim()) {
              fetch("/api/send-order-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderDetails),
              }).catch((err) => console.error("Email notification error:", err));
            }

            setTimeout(() => {
              setPlacedOrderDetails(orderDetails);
              setOrderPlaced(true);
              setIsSubmitting(false);
              localStorage.setItem("foodsinn_cart", "[]");
              setCart([]);
            }, 1500);
            return;
          }

          if (!data.clientSecret) {
            setPaymentError("Failed to initiate Stripe payment. Please try again.");
            setIsSubmitting(false);
            return;
          }

          // Confirm card payment
          const result = await stripe.confirmCardPayment(data.clientSecret, {
            payment_method: {
              card: cardElement,
              billing_details: {
                name,
                email: email || undefined,
                phone: phone || undefined,
              },
            },
          });

          if (result.error) {
            setPaymentError(result.error.message || "Payment failed. Please check your card details.");
            setIsSubmitting(false);
          } else if (result.paymentIntent.status === "succeeded") {
            const orderId = `FI-${Math.floor(100000 + Math.random() * 900000)}`;
            const orderDetails = {
              orderId,
              customerName: name,
              phone,
              email,
              address: `${address}${street ? `, ${street}` : ""}${landmark ? ` (Near ${landmark})` : ""}`,
              items: [...cart],
              subtotal: getCartTotal(),
              discount: getDiscount(),
              deliveryFee: getDeliveryFee(),
              total: getFinalTotal(),
              deliveryTime: deliveryTime === "now" ? "30 – 45 mins" : scheduledTime,
              paymentMethod: `Card Payment (Stripe Succeeded - Ref: ${result.paymentIntent.id.slice(-6)})`,
              notes
            };

            // Save order to MongoDB database
            fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(orderDetails),
            }).catch((err) => console.error("Database save error:", err));

            // Send order confirmation email asynchronously
            if (email && email.trim()) {
              fetch("/api/send-order-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderDetails),
              }).catch((err) => console.error("Email notification error:", err));
            }

            setPlacedOrderDetails(orderDetails);
            setOrderPlaced(true);
            setIsSubmitting(false);

            // Clear Cart
            localStorage.setItem("foodsinn_cart", "[]");
            setCart([]);
          }
        })
        .catch((err) => {
          console.error("Stripe error:", err);
          setPaymentError("Something went wrong. Please try again or choose Cash on Delivery.");
          setIsSubmitting(false);
        });
      return;
    }

    // Simulate order placement
    setTimeout(() => {
      const orderId = `FI-${Math.floor(100000 + Math.random() * 900000)}`;
      const orderDetails = {
        orderId,
        customerName: name,
        phone,
        email,
        address: `${address}${street ? `, ${street}` : ""}${landmark ? ` (Near ${landmark})` : ""}`,
        items: [...cart],
        subtotal: getCartTotal(),
        discount: getDiscount(),
        deliveryFee: getDeliveryFee(),
        total: getFinalTotal(),
        deliveryTime: deliveryTime === "now" ? "30 – 45 mins" : scheduledTime,
        paymentMethod: "Cash on Delivery (COD)",
        notes
      };

      // Save order to MongoDB database
      fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderDetails),
      }).catch((err) => console.error("Database save error:", err));

      // Send order confirmation email asynchronously
      if (email && email.trim()) {
        fetch("/api/send-order-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderDetails),
        }).catch((err) => console.error("Email notification error:", err));
      }

      setPlacedOrderDetails(orderDetails);
      setOrderPlaced(true);
      setIsSubmitting(false);

      // Clear Cart
      localStorage.setItem("foodsinn_cart", "[]");
      setCart([]);
    }, 1500);
  };


  if (orderPlaced && placedOrderDetails) {
    return (
      <div className="min-h-screen bg-[#F3F2EE] text-[#2C3E2B] font-sans antialiased py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
        <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl border border-gray-150 overflow-hidden animate-fade-in">
          {/* Header Status */}
          <div className="bg-[#4B5E4A] text-white p-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-white/10 mx-auto flex items-center justify-center border-2 border-white/20 animate-bounce">
              <PackageCheck className="w-9 h-9 text-white" />
            </div>
            <h1 className="font-serif text-2xl font-black uppercase tracking-tight">Order Placed Successfully!</h1>
            <p className="text-xs text-gray-200">Order ID: <span className="font-black text-white">{placedOrderDetails.orderId}</span></p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <h3 className="font-serif font-black text-sm text-[#2C3E2B] uppercase tracking-wide border-b border-gray-100 pb-2">Delivery Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Customer Name</p>
                  <p className="font-black text-[#2C3E2B] mt-0.5">{placedOrderDetails.customerName}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Phone Number</p>
                  <p className="font-black text-[#2C3E2B] mt-0.5">{placedOrderDetails.phone}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Delivery Address</p>
                  <p className="font-black text-[#2C3E2B] mt-0.5">{placedOrderDetails.address}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Estimated Time</p>
                  <p className="font-black text-[#4B5E4A] mt-0.5">{placedOrderDetails.deliveryTime}</p>
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">Payment Method</p>
                  <p className="font-black text-[#4B5E4A] mt-0.5">{placedOrderDetails.paymentMethod}</p>
                </div>
              </div>
            </div>

            {/* Items Summary */}
            <div className="space-y-3">
              <h3 className="font-serif font-black text-sm text-[#2C3E2B] uppercase tracking-wide border-b border-gray-100 pb-2">Items Summary</h3>
              <div className="max-h-48 overflow-y-auto space-y-2.5 pr-2">
                {placedOrderDetails.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-start text-xs bg-[#FAF8F4] p-3 rounded-xl border border-gray-100">
                    <div>
                      <p className="font-black text-[#2C3E2B] uppercase text-[10px]">{item.name} <span className="text-[#c39c87]">× {item.quantity}</span></p>
                      {item.customizations && item.customizations.length > 0 && (
                        <div className="mt-1 space-y-0.5">
                          {item.customizations.map((c: any, i: number) => (
                            <span key={i} className="block text-[8px] text-gray-400">
                              {c.groupTitle}: <strong className="text-gray-500">{c.itemName}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="font-black text-[#4B5E4A]">Rs. {item.totalPrice.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill Summary */}
            <div className="bg-[#F3F2EE] rounded-2xl p-4 border border-gray-150 space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-bold">Subtotal</span>
                <span className="font-black text-[#2C3E2B]">Rs. {placedOrderDetails.subtotal.toLocaleString()}</span>
              </div>
              {placedOrderDetails.discount > 0 && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-green-600 font-bold">Discount</span>
                  <span className="font-black text-green-600">− Rs. {placedOrderDetails.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-bold">Delivery Fee</span>
                <span className="font-black text-[#2C3E2B]">
                  {placedOrderDetails.deliveryFee === 0 ? "FREE" : `Rs. ${placedOrderDetails.deliveryFee}`}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between items-center text-sm font-black">
                <span className="text-[#2C3E2B] uppercase">Total Paid</span>
                <span className="text-lg font-serif text-[#4B5E4A]">Rs. {placedOrderDetails.total.toLocaleString()}</span>
              </div>
            </div>

            {placedOrderDetails.notes && (
              <div className="p-3 bg-[#FAF8F4] border border-dashed border-gray-200 rounded-xl text-xs">
                <span className="font-black text-gray-400 uppercase text-[9px] block mb-0.5">Special Instructions</span>
                <p className="text-gray-600 italic leading-relaxed">{placedOrderDetails.notes}</p>
              </div>
            )}

            {placedOrderDetails.isMocked && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl text-xs font-bold space-y-1.5">
                <p className="uppercase tracking-wider flex items-center gap-1.5 text-amber-700">
                  <AlertCircle className="w-4 h-4 text-amber-600" /> Stripe Sandbox Fallback Active
                </p>
                <p className="font-medium text-amber-600 leading-relaxed">
                  The Stripe API credentials in the <code>.env</code> file are invalid or expired. To prevent blocking your testing, checkout was completed using a simulated card payment. Please update <code>STRIPE_SECRET_KEY</code> and <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> in your <code>.env</code> file to enable real payments.
                </p>
              </div>
            )}

            <Link
              href="/"
              className="w-full bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              Return to Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F2EE] text-[#2C3E2B] font-sans antialiased">
      {/* Top Header Announcement Bar */}
      <div className="bg-[#4B5E4A] text-white text-center py-2 text-[10px] sm:text-xs font-semibold tracking-wider border-b border-[#3D4E3C] uppercase shadow-sm">
        {restaurantName} — Secure Premium Checkout
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200/80 px-4 sm:px-8 py-4 flex items-center justify-between shadow-sm">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#4B5E4A] hover:text-[#3D4E3C] transition-colors"
        >
          <ChevronLeft className="w-4 h-4 stroke-[3]" />
          Back to Menu
        </Link>
        <div className="font-serif text-lg font-black text-[#2C3E2B] tracking-tight uppercase">
          {restaurantName}
        </div>
        <div className="w-20 sm:w-24"></div> {/* Spacer to center title */}
      </header>

      {/* Page Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-md border border-gray-150 max-w-lg mx-auto space-y-6">
            <div className="w-20 h-20 rounded-full bg-[#F3F2EE] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-10 h-10 text-gray-300" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-black text-[#2C3E2B] uppercase">Your cart is empty</h2>
              <p className="text-xs text-gray-400 mt-2">Please add delicious items from our menu to proceed to checkout.</p>
            </div>
            <Link
              href="/"
              className="inline-flex bg-[#4B5E4A] text-white text-xs font-black uppercase tracking-wider px-8 py-3.5 rounded-2xl cursor-pointer hover:bg-[#3D4E3C] transition-colors"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Delivery Form */}
            <form onSubmit={handlePlaceOrder} className="lg:col-span-7 bg-white rounded-3xl shadow-sm border border-gray-150 p-6 sm:p-8 space-y-6">
              {paymentError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs font-bold flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                  <div>
                    <h4 className="font-bold uppercase tracking-wide">Payment Canceled</h4>
                    <p className="font-medium mt-0.5">{paymentError}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <MapPin className="w-5 h-5 text-[#4B5E4A]" />
                <h2 className="font-serif text-lg font-black text-[#2C3E2B] uppercase tracking-tight">Delivery Details</h2>
              </div>

              {/* Personal Info */}
              <div className="space-y-4">
                <h3 className="font-serif text-xs font-black text-[#2C3E2B] uppercase tracking-wider opacity-85">1. Contact Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-gray-400" /> Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={name}
                      onChange={(e) => { setName(e.target.value); if (formErrors.name) setFormErrors({ ...formErrors, name: "" }); }}
                      placeholder="e.g. John Doe"
                      className={`w-full bg-[#FAF8F4] border ${formErrors.name ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-[#4B5E4A]"} rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none transition-all`}
                    />
                    {formErrors.name && (
                      <p className="text-[9px] text-red-500 font-bold flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3 h-3" /> {formErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" /> Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); if (formErrors.phone) setFormErrors({ ...formErrors, phone: "" }); }}
                      placeholder="e.g. 03001234567"
                      className={`w-full bg-[#FAF8F4] border ${formErrors.phone ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-[#4B5E4A]"} rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none transition-all`}
                    />
                    {formErrors.phone && (
                      <p className="text-[9px] text-red-500 font-bold flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3 h-3" /> {formErrors.phone}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-gray-400" /> Email Address <span className="text-gray-400 font-medium">(Optional)</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. john@example.com"
                      className="w-full bg-[#FAF8F4] border border-gray-200 focus:border-[#4B5E4A] rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Address Details */}
              <div className="space-y-4 pt-2 border-t border-gray-100">
                <h3 className="font-serif text-xs font-black text-[#2C3E2B] uppercase tracking-wider opacity-85">2. Address Details</h3>
                <div className="space-y-4">
                  {/* Address */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" /> Complete Delivery Address <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="address"
                      value={address}
                      onChange={(e) => { setAddress(e.target.value); if (formErrors.address) setFormErrors({ ...formErrors, address: "" }); }}
                      placeholder="House/Apartment #, Floor, Block/Area, City"
                      rows={3}
                      className={`w-full bg-[#FAF8F4] border ${formErrors.address ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-[#4B5E4A]"} rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none transition-all resize-none`}
                    />
                    {formErrors.address && (
                      <p className="text-[9px] text-red-500 font-bold flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3 h-3" /> {formErrors.address}
                      </p>
                    )}
                  </div>

                  {/* Street and Landmark */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                        Street Name / Number <span className="text-gray-400 font-medium">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="e.g. Street 4"
                        className="w-full bg-[#FAF8F4] border border-gray-200 focus:border-[#4B5E4A] rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                        Nearby Landmark <span className="text-gray-400 font-medium">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="e.g. Near Azam Park"
                        className="w-full bg-[#FAF8F4] border border-gray-200 focus:border-[#4B5E4A] rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Schedule */}
              <div className="space-y-4 pt-2 border-t border-gray-100">
                <h3 className="font-serif text-xs font-black text-[#2C3E2B] uppercase tracking-wider opacity-85">3. Delivery Schedule</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setDeliveryTime("now")}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                      deliveryTime === "now"
                        ? "border-[#4B5E4A] bg-[#F3F2EE]/50 font-black"
                        : "border-gray-150 hover:border-[#4B5E4A]/50 bg-white"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      deliveryTime === "now" ? "bg-[#4B5E4A] border-[#4B5E4A]" : "border-gray-300"
                    }`}>
                      {deliveryTime === "now" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="text-xs uppercase font-black text-[#2C3E2B]">Deliver Now</p>
                      <p className="text-[9px] text-[#4B5E4A] font-bold">Standard delivery (30 – 45 min)</p>
                    </div>
                  </div>

                  <div
                    onClick={() => setDeliveryTime("later")}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                      deliveryTime === "later"
                        ? "border-[#4B5E4A] bg-[#F3F2EE]/50 font-black"
                        : "border-gray-150 hover:border-[#4B5E4A]/50 bg-white"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      deliveryTime === "later" ? "bg-[#4B5E4A] border-[#4B5E4A]" : "border-gray-300"
                    }`}>
                      {deliveryTime === "later" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="text-xs uppercase font-black text-[#2C3E2B]">Schedule For Later</p>
                      <p className="text-[9px] text-gray-400 font-bold">Pre-order for a specific time</p>
                    </div>
                  </div>
                </div>

                {deliveryTime === "later" && (
                  <div className="space-y-1 animate-fade-in">
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                      Select Delivery Time Slot <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="scheduledTime"
                      value={scheduledTime}
                      onChange={(e) => { setScheduledTime(e.target.value); if (formErrors.scheduledTime) setFormErrors({ ...formErrors, scheduledTime: "" }); }}
                      className={`w-full bg-[#FAF8F4] border ${formErrors.scheduledTime ? "border-red-400" : "border-gray-200"} rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none`}
                    >
                      <option value="">-- Choose a slot --</option>
                      <option value="Today: 12:30 PM - 01:00 PM">Today: 12:30 PM - 01:00 PM</option>
                      <option value="Today: 01:00 PM - 01:30 PM">Today: 01:00 PM - 01:30 PM</option>
                      <option value="Today: 01:30 PM - 02:00 PM">Today: 01:30 PM - 02:00 PM</option>
                      <option value="Today: 02:00 PM - 02:30 PM">Today: 02:00 PM - 02:30 PM</option>
                      <option value="Today: 07:00 PM - 07:30 PM">Today: 07:00 PM - 07:30 PM</option>
                      <option value="Today: 07:30 PM - 08:00 PM">Today: 07:30 PM - 08:00 PM</option>
                      <option value="Today: 08:00 PM - 08:30 PM">Today: 08:00 PM - 08:30 PM</option>
                      <option value="Today: 08:30 PM - 09:00 PM">Today: 08:30 PM - 09:00 PM</option>
                      <option value="Today: 09:00 PM - 09:30 PM">Today: 09:00 PM - 09:30 PM</option>
                      <option value="Today: 09:30 PM - 10:00 PM">Today: 09:30 PM - 10:00 PM</option>
                      <option value="Today: 10:00 PM - 10:30 PM">Today: 10:00 PM - 10:30 PM</option>
                      <option value="Today: 10:30 PM - 11:00 PM">Today: 10:30 PM - 11:00 PM</option>
                    </select>
                    {formErrors.scheduledTime && (
                      <p className="text-[9px] text-red-500 font-bold flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3 h-3" /> {formErrors.scheduledTime}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Special Notes */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
                  <ClipboardList className="w-3.5 h-3.5 text-gray-400" /> Special Instructions / Rider Notes <span className="text-gray-400 font-medium">(Optional)</span>
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Ring bell, leave at the gate, make food extra spicy..."
                  rows={2}
                  className="w-full bg-[#FAF8F4] border border-gray-200 focus:border-[#4B5E4A] rounded-xl px-3.5 py-3 text-xs font-bold text-[#2C3E2B] focus:outline-none transition-all resize-none"
                />
              </div>

              {/* Payment Info Selection */}
              <div className="space-y-4 pt-2 border-t border-gray-100">
                <h3 className="font-serif text-xs font-black text-[#2C3E2B] uppercase tracking-wider opacity-85">4. Payment Method</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* COD Option */}
                  <div
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                      paymentMethod === "cod"
                        ? "border-[#4B5E4A] bg-[#F3F2EE]/50 font-black"
                        : "border-gray-150 hover:border-[#4B5E4A]/50 bg-white"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      paymentMethod === "cod" ? "bg-[#4B5E4A] border-[#4B5E4A]" : "border-gray-300"
                    }`}>
                      {paymentMethod === "cod" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="text-xs uppercase font-black text-[#2C3E2B]">Cash on Delivery (COD)</p>
                      <p className="text-[9px] text-gray-400 font-bold">Pay upon delivery of your food</p>
                    </div>
                  </div>

                  {/* Card Option */}
                  <div
                    onClick={() => setPaymentMethod("card")}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                      paymentMethod === "card"
                        ? "border-[#4B5E4A] bg-[#F3F2EE]/50 font-black"
                        : "border-gray-150 hover:border-[#4B5E4A]/50 bg-white"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      paymentMethod === "card" ? "bg-[#4B5E4A] border-[#4B5E4A]" : "border-gray-300"
                    }`}>
                      {paymentMethod === "card" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div>
                      <p className="text-xs uppercase font-black text-[#2C3E2B]">Pay with Card</p>
                      <p className="text-[9px] text-[#4B5E4A] font-bold">Pay securely using Credit / Debit Card</p>
                    </div>
                  </div>
                </div>

                {/* Card Fields Container */}
                {paymentMethod === "card" && (
                  <div className="bg-[#FAF8F4] border border-gray-200 rounded-3xl p-5 space-y-4 animate-fade-in text-left">
                    <div className="flex items-start gap-3 border-b border-gray-100 pb-3">
                      <CreditCard className="w-5 h-5 text-[#4B5E4A] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-[#2C3E2B] uppercase">Secure payment via Stripe</h4>
                        <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                          Please enter your card details below. All payments are processed securely.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                        Card Details <span className="text-red-500">*</span>
                      </label>
                      <div className="w-full bg-white border border-gray-200 focus-within:border-[#4B5E4A] rounded-xl px-3.5 py-3.5 text-xs font-bold text-[#2C3E2B] transition-all">
                        <CardElement
                          options={{
                            style: {
                              base: {
                                fontSize: "12px",
                                color: "#2C3E2B",
                                fontFamily: "Inter, sans-serif",
                                fontWeight: "600",
                                "::placeholder": {
                                  color: "#a1a1aa",
                                  fontWeight: "normal",
                                },
                              },
                              invalid: {
                                color: "#ef4444",
                              },
                            },
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>


              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#4B5E4A] hover:bg-[#3D4E3C] disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 mt-4"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Confirm & Place Order · Rs. {getFinalTotal().toLocaleString()}
                  </>
                )}
              </button>
            </form>

            {/* Right Column: Cart items review & Coupon */}
            <div className="lg:col-span-5 space-y-6">
              {/* Order Items Summary */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-150 p-6 space-y-4">
                <h2 className="font-serif text-lg font-black text-[#2C3E2B] uppercase tracking-tight border-b border-gray-100 pb-3 flex items-center justify-between">
                  <span>Your Order</span>
                  <span className="bg-[#4B5E4A] text-white text-[9px] font-black px-2 py-0.5 rounded-full">
                    {cart.reduce((a, c) => a + c.quantity, 0)} items
                  </span>
                </h2>

                <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto pr-2 space-y-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-start gap-3.5 pt-3 first:pt-0">
                      {/* Image */}
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-zinc-900 border border-gray-100 shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-[#2C3E2B] uppercase truncate leading-tight">{item.name}</h4>
                        <p className="text-[9px] text-[#c39c87] font-bold mt-0.5">Rs. {item.basePrice.toLocaleString()} each</p>

                        {/* Customizations */}
                        {item.customizations?.length > 0 && (
                          <div className="mt-1 space-y-0.5">
                            {item.customizations.map((c: any, i: number) => (
                              <div key={i} className="flex justify-between text-[8px] text-gray-400">
                                <span>{c.groupTitle}: <strong className="text-gray-500">{c.itemName}</strong></span>
                                {c.additionalPrice > 0 && <span className="text-[#c39c87] font-bold">+Rs.{c.additionalPrice}</span>}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Qty Controls */}
                        <div className="flex items-center gap-1.5 mt-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-5.5 h-5.5 rounded-md bg-[#F3F2EE] hover:bg-gray-200 flex items-center justify-center text-xs font-black text-gray-600 cursor-pointer"
                          >-</button>
                          <span className="w-5 text-center text-xs font-black text-[#2C3E2B]">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-5.5 h-5.5 rounded-md bg-[#4B5E4A] hover:bg-[#3D4E3C] text-white flex items-center justify-center text-xs font-black cursor-pointer"
                          >+</button>
                        </div>
                      </div>

                      {/* Right actions (Delete + Item total) */}
                      <div className="flex flex-col items-end justify-between h-14 shrink-0">
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="w-5 h-5 rounded-full bg-red-50 hover:bg-red-100 text-red-400 hover:text-red-600 flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-black text-[#4B5E4A] mt-auto">
                          Rs. {item.totalPrice.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coupon Section */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-150 p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <TicketPercent className="w-4 h-4 text-[#4B5E4A]" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-600">Promo / Coupon Code</span>
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3.5 py-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                      <div>
                        <p className="text-[10px] font-black text-green-700 uppercase tracking-wider">{appliedCoupon.code}</p>
                        <p className="text-[9px] text-green-600">
                          {appliedCoupon.discountType === "percentage"
                            ? `${appliedCoupon.discountValue}% off${appliedCoupon.maxDiscount ? ` (max Rs. ${appliedCoupon.maxDiscount})` : ""}`
                            : `Rs. ${appliedCoupon.discountValue} off`}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[9px] text-red-500 hover:text-red-700 font-black uppercase cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(null); }}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyCoupon())}
                        placeholder="e.g. FOODS50"
                        className="flex-1 bg-[#FAF8F4] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase tracking-widest text-gray-700 focus:outline-none focus:border-[#4B5E4A] transition-all placeholder:normal-case placeholder:font-normal placeholder:tracking-normal"
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                        className="bg-[#4B5E4A] hover:bg-[#3D4E3C] disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 shrink-0"
                      >
                        {couponLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Tag className="w-3.5 h-3.5" />}
                        Apply
                      </button>
                    </div>
                    {couponError && (
                      <div className="flex items-center gap-1.5 text-[9px] text-red-500 font-bold">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {couponError}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Delivery Free Incentive Note */}
              <div className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-[10px] font-bold ${
                getCartTotal() >= FREE_DELIVERY_THRESHOLD
                  ? "bg-green-50 text-green-700 border border-green-100"
                  : "bg-amber-50 text-amber-700 border border-amber-100"
              }`}>
                <Truck className="w-4 h-4 shrink-0 text-current" />
                {getCartTotal() >= FREE_DELIVERY_THRESHOLD
                  ? "🎉 Magnificent! You've unlocked FREE delivery!"
                  : `Add Rs. ${(FREE_DELIVERY_THRESHOLD - getCartTotal()).toLocaleString()} more to qualify for FREE delivery.`
                }
              </div>

              {/* Final Pricing breakdown panel */}
              <div className="bg-white rounded-3xl shadow-sm border border-gray-150 p-6 space-y-3">
                <h3 className="font-serif text-sm font-black text-[#2C3E2B] uppercase tracking-wider border-b border-gray-100 pb-2">Order Price Summary</h3>
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 font-bold">Items Subtotal</span>
                    <span className="font-black text-[#2C3E2B]">Rs. {getCartTotal().toLocaleString()}</span>
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between items-center text-green-600 font-bold">
                      <span className="flex items-center gap-1">
                        <TicketPercent className="w-3.5 h-3.5" /> Coupon Discount ({appliedCoupon.code})
                      </span>
                      <span>− Rs. {getDiscount().toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 font-bold flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5" /> Delivery Fee
                    </span>
                    {getDeliveryFee() === 0
                      ? <span className="font-black text-green-600 uppercase">FREE</span>
                      : <span className="font-black text-[#2C3E2B]">Rs. {getDeliveryFee().toLocaleString()}</span>
                    }
                  </div>

                  <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-sm font-black">
                    <span className="text-[#2C3E2B] uppercase tracking-wide">Final Payable Total</span>
                    <span className="text-xl font-serif text-[#4B5E4A]">Rs. {getFinalTotal().toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
}
