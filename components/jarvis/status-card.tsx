"use client"

import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface StatusCardProps {
  title: string
  value: string | number
  status?: "online" | "offline" | "warning" | "processing"
  subtitle?: string
  icon?: LucideIcon
  progress?: number // 0-100
  className?: string
}

const statusConfig = {
  online: {
    textColor: "text-jarvis-success",
    barColor: "bg-jarvis-success",
    borderColor: "border-jarvis-success/30",
    bgColor: "bg-jarvis-success/5",
  },
  offline: {
    textColor: "text-red-400",
    barColor: "bg-red-500",
    borderColor: "border-red-500/30",
    bgColor: "bg-red-500/5",
  },
  processing: {
    textColor: "text-jarvis-cyan",
    barColor: "bg-jarvis-cyan",
    borderColor: "border-jarvis-cyan/30",
    bgColor: "bg-jarvis-cyan/5",
  },
  warning: {
    textColor: "text-yellow-400",
    barColor: "bg-yellow-500",
    borderColor: "border-yellow-500/30",
    bgColor: "bg-yellow-500/5",
  }
}

export function StatusCard({
  title,
  value,
  status = "online",
  subtitle,
  icon: Icon,
  progress = 0,
  className
}: StatusCardProps) {
  const config = statusConfig[status]

  return (
    <div
      className={cn(
        "hud-border rounded-sm p-4 flex flex-col justify-between transition-all duration-300",
        config.borderColor,
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest font-mono mb-2">
            {title}
          </h3>
          <div className={cn("text-2xl font-black font-mono tracking-tight", config.textColor)}>
            {value}
          </div>
          {subtitle && (
            <p className="text-[10px] text-muted-foreground/70 uppercase font-bold mt-1 tracking-tight">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && <Icon className={cn("h-4 w-4", config.textColor)} />}
      </div>

      <div className="mt-6 flex flex-col gap-1">
        <div className="flex justify-between items-center text-[8px] font-bold font-mono text-muted-foreground/50">
          <span>0%</span>
          <span>100%</span>
        </div>
        <div className="h-1 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
          <div
            className={cn("h-full transition-all duration-500 rounded-full", config.barColor)}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}
