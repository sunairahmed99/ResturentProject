"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, ShieldCheck, RefreshCw, ArrowLeft, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"login" | "otp">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Count down timer for OTP resend
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  // Focus first input on transition
  useEffect(() => {
    if (step === "otp" && otpRefs.current[0]) {
      otpRefs.current[0].focus();
    }
  }, [step]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid email or password");
      }

      setStep("otp");
      setTimer(60); // 1 minute countdown for resend
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return; // Only allow numbers

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1); // Keep last digit
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5 && otpRefs.current[index + 1]) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      // Auto focus previous input on backspace
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pasteData)) return; // Must be exactly 6 digits

    const digits = pasteData.split("");
    setOtp(digits);
    otpRefs.current[5]?.focus();
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullOtp = otp.join("");
    if (fullOtp.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: fullOtp }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Incorrect or expired verification code");
      }

      // Successful verification, redirect to admin
      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to resend code");
      }

      setTimer(60);
      setOtp(Array(6).fill(""));
      setError(null);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-tr from-[#121612] via-[#212a21] to-[#121612] px-4 font-sans select-none">
      
      {/* Background Decorative Glow Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#4A5E47]/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#C4956A]/10 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Container */}
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-8 relative z-10 transition-all duration-300">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-wider text-white font-serif uppercase">
            Savora Bistro
          </h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C4956A] mt-1.5">
            Admin Portal
          </p>
        </div>

        {/* Dynamic transition forms */}
        {step === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white">Sign In</h2>
              <p className="text-xs text-gray-400">Enter your administrative credentials to verify your identity.</p>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="font-semibold">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Email Address</label>
                <div className="relative flex items-center">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@savorabistro.com"
                    disabled={loading}
                    className="w-full h-11 pl-10 pr-4 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#C4956A] focus:ring-1 focus:ring-[#C4956A]/20 transition-all duration-200"
                  />
                  <Mail className="w-4 h-4 text-gray-500 absolute left-3.5" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Password</label>
                <div className="relative flex items-center">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    disabled={loading}
                    className="w-full h-11 pl-10 pr-4 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#C4956A] focus:ring-1 focus:ring-[#C4956A]/20 transition-all duration-200"
                  />
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3.5" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gradient-to-r from-[#4A5E47] to-[#3D5040] hover:from-[#566e53] hover:to-[#465c49] text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group mt-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Request Code</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setStep("login");
                  setError(null);
                }}
                className="flex items-center gap-1 text-[10px] font-bold text-gray-400 hover:text-[#C4956A] uppercase tracking-wide mb-1 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Login
              </button>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#C4956A]" />
                Verification Required
              </h2>
              <p className="text-xs text-gray-400">
                We sent a 6-digit verification code to <span className="font-semibold text-white">{email}</span>.
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="font-semibold">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block text-center">
                Enter Verification Code
              </label>
              
              {/* Digit Input Boxes */}
              <div className="flex justify-between gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    onChange={(e) => handleOtpChange(e.target.value, idx)}
                    onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                    onPaste={idx === 0 ? handleOtpPaste : undefined}
                    disabled={loading}
                    className="w-12 h-12 text-center bg-white/5 border border-white/10 rounded-lg text-lg font-bold text-white focus:outline-none focus:border-[#C4956A] focus:ring-1 focus:ring-[#C4956A]/20 transition-all"
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gradient-to-r from-[#C4956A] to-[#B38357] hover:from-[#d1a277] hover:to-[#be8f62] text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <span>Verify & Login</span>
              )}
            </button>

            {/* Resend Option */}
            <div className="text-center text-xs mt-4">
              {timer > 0 ? (
                <p className="text-gray-500 font-medium">
                  Resend code in <span className="text-white font-bold">{timer}s</span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-[#C4956A] hover:text-[#d1a277] font-bold hover:underline transition-all cursor-pointer disabled:opacity-50"
                >
                  Resend Verification Code
                </button>
              )}
            </div>
          </form>
        )}

        {/* Footer info */}
        <div className="mt-8 text-center border-t border-white/5 pt-4">
          <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
            &copy; {new Date().getFullYear()} Savora Bistro. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  );
}
