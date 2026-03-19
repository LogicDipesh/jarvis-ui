"use client"

import { useState, useEffect } from "react"
import { Cpu, Wifi, ShieldAlert, LogOut } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { cn } from "@/lib/utils"

export function Header() {
  const { logout } = useAuth();
  const [currentTime, setCurrentTime] = useState<string>("")

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(now.toLocaleTimeString('en-US', {
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }))
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="px-6 py-4 flex items-center justify-between border-b border-jarvis-cyan/20 bg-black/60 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-6">
        {/* Logo Section */}
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-jarvis-cyan/40 blur-sm group-hover:bg-jarvis-cyan/60 transition-colors" />
            <div className="relative h-10 w-10 flex items-center justify-center rounded-full border-2 border-jarvis-cyan bg-black shadow-[0_0_15px_rgba(34,211,238,0.5)]">
              <div className="h-4 w-4 rounded-full border border-jarvis-cyan/30 animate-ping absolute" />
              <div className="h-6 w-6 rounded-full border-2 border-jarvis-cyan/50" />
            </div>
          </div>
          <h1 className="text-2xl font-black tracking-tighter text-jarvis-cyan font-mono">
            J.A.R.V.I.S.
          </h1>
        </div>

        {/* Status Badges Row */}
        <div className="hidden lg:flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-sm bg-jarvis-cyan/10 border border-jarvis-cyan/30">
            <Cpu className="h-4 w-4 text-jarvis-cyan" />
            <div className="flex flex-col">
              <span className="text-[10px] text-jarvis-cyan/70 uppercase leading-none font-bold">AI Core</span>
              <span className="text-[11px] text-jarvis-cyan font-bold uppercase leading-tight">Stable</span>
            </div>
          </div>

          <div className="flex items-center gap-2 px-4 py-1.5 rounded-sm bg-jarvis-success/10 border border-jarvis-success/30">
            <Wifi className="h-4 w-4 text-jarvis-success" />
            <div className="flex flex-col">
              <span className="text-[10px] text-jarvis-success/70 uppercase leading-none font-bold">Network</span>
              <span className="text-[11px] text-jarvis-success font-bold uppercase leading-tight">Secure</span>
            </div>
          </div>

          <div className="flex items-center gap-2 px-4 py-1.5 rounded-sm bg-jarvis-warning/10 border border-jarvis-warning/30">
            <ShieldAlert className="h-4 w-4 text-jarvis-warning" />
            <div className="flex flex-col">
              <span className="text-[10px] text-jarvis-warning/70 uppercase leading-none font-bold">System Defense</span>
              <span className="text-[11px] text-jarvis-warning font-bold uppercase leading-tight">Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side Info */}
      <div className="flex items-center gap-4 lg:gap-8">
        <div className="text-right hidden sm:block">
          <p className="text-[10px] text-jarvis-cyan/50 uppercase font-bold text-right tracking-widest">System Defense:</p>
          <p className="text-xl font-bold font-mono text-jarvis-cyan tracking-wider">{currentTime}</p>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-2 lg:px-4 rounded-sm border border-red-500/30 bg-red-500/5 hover:bg-red-500/20 text-red-400 transition-all font-bold text-xs"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden md:inline">TERMINATE</span>
        </button>
      </div>
    </header>
  )
}
