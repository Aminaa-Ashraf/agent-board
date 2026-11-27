"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function Poller({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => router.refresh(), 1400);
    return () => clearInterval(timer);
  }, [active, router]);
  return null;
}
