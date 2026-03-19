"use client"

import { cn } from "@/lib/utils"
import { LayoutDashboard, MessageSquare, Newspaper, Activity, Settings } from "lucide-react"

export type TabType = "dashboard" | "logs" | "news" | "metrics" | "settings"

interface MobileBottomNavProps {
    activeTab: TabType
    onTabChange: (tab: TabType) => void
}

export function MobileBottomNav({ activeTab, onTabChange }: MobileBottomNavProps) {
    const tabs = [
        { id: "dashboard" as TabType, label: "Home", icon: LayoutDashboard },
        { id: "logs" as TabType, label: "Logs", icon: MessageSquare },
        { id: "news" as TabType, label: "News", icon: Newspaper },
        { id: "metrics" as TabType, label: "Data", icon: Activity },
        { id: "settings" as TabType, label: "Setup", icon: Settings },
    ]

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/80 p-2 backdrop-blur-xl lg:hidden">
            <div className="flex items-center justify-around">
                {tabs.map((tab) => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={cn(
                                "flex flex-col items-center gap-1 p-2 transition-all duration-300",
                                isActive ? "text-jarvis-cyan scale-110" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <div className={cn(
                                "rounded-lg p-1 transition-all duration-300",
                                isActive && "bg-jarvis-cyan/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                            )}>
                                <Icon className="h-5 w-5" />
                            </div>
                            <span className="text-[10px] font-mono font-medium uppercase tracking-tighter">
                                {tab.label}
                            </span>
                            {isActive && (
                                <div className="absolute -bottom-1 h-1 w-6 rounded-full bg-jarvis-cyan blur-[2px]" />
                            )}
                        </button>
                    )
                })}
            </div>
        </nav>
    )
}
