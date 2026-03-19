"use client"

import React from "react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import {
  BarChart3,
  Layers,
  ShieldCheck,
  MessageSquare,
  FolderOpen,
  Wrench
} from "lucide-react"

interface AppProcess {
  id: string
  name: string
  status: string
  color: string
  icon: React.ElementType
}

const initialApps: AppProcess[] = [
  { id: "1", name: "Data Analytics Suite", status: "active, running", color: "text-jarvis-cyan", icon: BarChart3 },
  { id: "2", name: "Holographic Interface", status: "active, standby", color: "text-jarvis-cyan", icon: Layers },
  { id: "3", name: "Security Monitor", status: "active, scanning", color: "text-jarvis-cyan", icon: ShieldCheck },
  { id: "4", name: "Communications Hub", status: "active, connected", color: "text-jarvis-cyan", icon: MessageSquare },
  { id: "5", name: "Resource Manager", status: "active, optimizing", color: "text-jarvis-cyan", icon: FolderOpen },
  { id: "6", name: "Project Iron Man Mk. 85", status: "active, simulation running", color: "text-jarvis-cyan", icon: Wrench },
]

export function ActiveApps() {
  const [apps] = useState<AppProcess[]>(initialApps)

  return (
    <div className="hud-border rounded-sm flex flex-col h-full bg-black/40">
      <div className="px-4 py-3 border-b border-jarvis-cyan/10">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Applications</h3>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-2 custom-scrollbar">
        {apps.map((app) => {
          const Icon = app.icon
          return (
            <div
              key={app.id}
              className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-sm group hover:border-jarvis-cyan/30 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-black/60 border border-jarvis-cyan/10 rounded-sm group-hover:border-jarvis-cyan/40 shadow-inner">
                  <Icon className="h-4 w-4 text-jarvis-cyan" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-foreground font-mono uppercase tracking-tight">
                    {app.name}
                  </h4>
                  <p className="text-[9px] text-jarvis-cyan font-bold lowercase opacity-70">
                    {app.status}
                  </p>
                </div>
              </div>
              <div className="h-1.5 w-1.5 rounded-full bg-jarvis-success animate-pulse shadow-[0_0_5px_#10b981]" />
            </div>
          )
        })}
      </div>
    </div>
  )
}
