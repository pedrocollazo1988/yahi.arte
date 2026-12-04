import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoWatermark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt=""
      aria-hidden
      width={1000}
      height={1027}
      className={cn("pointer-events-none absolute select-none opacity-[0.05] dark:invert dark:opacity-[0.05]", className)}
    />
  );
}
