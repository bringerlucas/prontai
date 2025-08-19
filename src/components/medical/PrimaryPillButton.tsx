import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface PrimaryPillButtonProps {
  children: React.ReactNode;
  icon?: LucideIcon;
  onClick?: () => void;
  size?: "default" | "large";
  className?: string;
}

export function PrimaryPillButton({
  children,
  icon: Icon,
  onClick,
  size = "default",
  className = "",
}: PrimaryPillButtonProps) {
  const sizeClasses = size === "large" 
    ? "px-8 py-4 text-lg h-auto"
    : "px-6 py-3 text-base h-auto";

  return (
    <Button
      onClick={onClick}
      className={`btn-medical-pill ${sizeClasses} font-dm-sans font-semibold text-white transition-all duration-300 hover:scale-105 active:scale-95 ${className}`}
    >
      {Icon && <Icon className="w-5 h-5 mr-2" />}
      {children}
    </Button>
  );
}