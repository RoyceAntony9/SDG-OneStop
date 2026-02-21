import { clsx } from "clsx";

const SDG_COLORS = {
  1: "#E5243B", // No Poverty
  2: "#DDA63A", // Zero Hunger
  3: "#4C9F38", // Good Health and Well-being
  4: "#C5192D", // Quality Education
  5: "#FF3A21", // Gender Equality
  6: "#26BDE2", // Clean Water and Sanitation
  7: "#FCC30B", // Affordable and Clean Energy
  8: "#A21942", // Decent Work and Economic Growth
  9: "#FD6925", // Industry, Innovation and Infrastructure
  10: "#DD1367", // Reduced Inequalities
  11: "#FD9D24", // Sustainable Cities and Communities
  12: "#BF8B2E", // Responsible Consumption and Production
  13: "#3F7E44", // Climate Action
  14: "#0A97D9", // Life Below Water
  15: "#56C02B", // Life on Land
  16: "#00689D", // Peace, Justice and Strong Institutions
  17: "#19486A", // Partnerships for the Goals
};

interface SdgIconProps {
  id: number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showLabel?: boolean;
}

export function SdgIcon({ id, size = "md", className, showLabel = false }: SdgIconProps) {
  const color = SDG_COLORS[id as keyof typeof SDG_COLORS] || "#000000";
  
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-16 h-16 text-base",
    xl: "w-24 h-24 text-xl",
  };

  return (
    <div className={clsx("flex flex-col items-center gap-1", className)}>
      <div 
        className={clsx(
          "flex items-center justify-center rounded-lg font-bold text-white shadow-sm", 
          sizeClasses[size]
        )}
        style={{ backgroundColor: color }}
      >
        {id}
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-center text-muted-foreground">
          SDG {id}
        </span>
      )}
    </div>
  );
}

export function getSdgColor(id: number) {
  return SDG_COLORS[id as keyof typeof SDG_COLORS] || "#000000";
}
