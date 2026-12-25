"use client";

import { useEffect } from "react";

export function ReferralCapture() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref && ref.trim().length >= 3) {
        const clean = ref.trim().toUpperCase();
        localStorage.setItem("va_referral_code", clean);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  return null;
}
