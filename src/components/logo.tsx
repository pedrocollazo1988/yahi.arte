import Image from "next/image";
import { cn } from "@/lib/utils";

const sizes = { sm: "h-9", md: "h-12", lg: "h-20" } as const;

export function Logo({ className, size = "md", onDark = false }: { className?: string; size?: keyof typeof sizes; onDark?: boolean }) {
  return (
    <Image
      src="/logo.png"
      alt="Yahi@rte Decoración & Eventos"
      width={1000}
      height={1027}
      className={cn("w-auto object-contain", sizes[size], onDark ? "invert" : "dark:invert", className)}
    />
  );
}
