"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function ProductViewTracker({ id, name, price }: { id: string; name: string; price: number }) {
  useEffect(() => {
    track("view_item", { item_id: id, item_name: name, value: price, currency: "USD" });
  }, [id, name, price]);
  return null;
}
