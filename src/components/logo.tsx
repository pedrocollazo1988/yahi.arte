import Image from "next/image";
import { cn } from "@/lib/utils";

const sizes = { sm: "h-9", md: "h-11", lg: "h-14" } as const;

export function Logo({ className, size = "md", onDark = false }: { className?: string; size?: keyof typeof sizes; onDark?: boolean }) {
  const base = cn("w-auto object-contain", sizes[size], className);
  if (onDark) {
    return <Image src="/logo-cream.png" alt="Yahi@rte Decoración & Eventos" width={1000} height={1027} className={base} />;
  }
  return (
    <span className="inline-flex items-center">
      <Image src="/logo.png" alt="Yahi@rte Decoración & Eventos" width={1000} height={1027} className={cn(base, "dark:hidden")} />
      <Image src="/logo-cream.png" alt="" aria-hidden width={1000} height={1027} className={cn(base, "hidden dark:block")} />
    </span>
  );
}
