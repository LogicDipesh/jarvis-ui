"use client"

import { Power } from "lucide-react"
import { cn } from "@/lib/utils"
import { ConnectionState } from "@/types"

interface JarvisCoreProps {
    status: ConnectionState
    isTalking: boolean
    onClick: () => void
    userName?: string
}

export function JarvisCore({ status, isTalking, onClick, userName = "COMMANDER" }: JarvisCoreProps) {
    const isConnected = status === ConnectionState.CONNECTED
    const isConnecting = status === ConnectionState.CONNECTING
    const isError = status === ConnectionState.ERROR

    return (
        <div className="flex flex-col items-center justify-center py-8 lg:py-12 relative overflow-hidden">
            {/* Background Orbital Rings (Decorative) */}
            <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                <div className="w-[300px] h-[300px] rounded-full border border-jarvis-cyan/30 animate-[spin_20s_linear_infinite]" />
                <div className="absolute w-[400px] h-[400px] rounded-full border border-jarvis-cyan/10 animate-[spin_30s_linear_infinite_reverse]" />
            </div>

            <button
                onClick={onClick}
                className="group relative flex items-center justify-center"
            >
                {/* Outer Glow Rings */}
                <div className={cn(
                    "absolute -inset-4 rounded-full blur-2xl opacity-40 transition-all duration-1000",
                    isConnected ? "bg-jarvis-cyan animate-pulse" : isConnecting ? "bg-jarvis-warning animate-spin-slow" : isError ? "bg-red-500 animate-pulse" : "bg-jarvis-cyan/20"
                )} />
                <div className={cn(
                    "absolute -inset-1 rounded-full opacity-60 transition-all duration-500",
                    isConnected ? "bg-jarvis-cyan/40" : isConnecting ? "bg-jarvis-warning/40" : isError ? "bg-red-500/40" : "bg-white/5"
                )} />

                {/* The Core Orb */}
                <div className={cn(
                    "relative h-32 w-32 md:h-40 md:w-40 rounded-full border-2 flex items-center justify-center transition-all duration-700 overflow-hidden bg-black shadow-[inset_0_0_40px_rgba(0,0,0,0.8)]",
                    isConnected ? "border-jarvis-cyan scale-105" : isConnecting ? "border-jarvis-warning animate-pulse" : isError ? "border-red-500" : "border-jarvis-cyan/30 hover:border-jarvis-cyan/60"
                )}>
                    {/* Internal Scanlines/Hud lines */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none" />

                    {/* Talking Animation Overlay */}
                    {isTalking && isConnected && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-full h-full bg-jarvis-cyan/10 animate-ping absolute rounded-full" />
                            <div className="h-1/2 w-1 bg-jarvis-cyan mx-1 animate-[bounce_0.8s_ease-in-out_infinite]" />
                            <div className="h-2/3 w-1 bg-jarvis-cyan mx-1 animate-[bounce_1s_ease-in-out_infinite]" />
                            <div className="h-1/2 w-1 bg-jarvis-cyan mx-1 animate-[bounce_1.2s_ease-in-out_infinite]" />
                        </div>
                    )}

                    {/* Central Icon */}
                    <div className="relative z-10 flex flex-col items-center gap-1">
                        <Power className={cn(
                            "h-12 w-12 transition-all duration-500",
                            isConnected ? "text-jarvis-cyan drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" : isConnecting ? "text-jarvis-warning animate-spin-slow" : isError ? "text-red-500" : "text-jarvis-cyan/40 group-hover:text-jarvis-cyan/80"
                        )} />
                        <span className={cn(
                            "text-[10px] font-black font-mono tracking-tighter uppercase",
                            isConnected ? "text-jarvis-cyan" : "text-muted-foreground/60"
                        )}>
                            {isConnected ? "ACTIVE" : isConnecting ? "LINKING" : isError ? "ERROR" : "STANDBY"}
                        </span>
                    </div>
                </div>
            </button>

            {/* Status Text Below */}
            <div className="mt-8 text-center space-y-1 z-10">
                <h2 className="text-sm font-bold text-jarvis-cyan/80 tracking-[0.2em] font-mono">
                    {userName} RECOGNIZED
                </h2>
                <p className="text-[10px] text-muted-foreground/60 font-mono uppercase tracking-widest whitespace-nowrap overflow-hidden border-r-2 border-jarvis-cyan/50 animate-[typing_3.5s_steps(40,end),blink-caret_0.75s_step-end_infinite] max-w-fit mx-auto px-1">
                    {isConnected ? "Direct neural link established." : isConnecting ? "Synchronizing core protocols..." : isError ? "Critical subsystem failure." : "System awaiting initialization command."}
                </p>
            </div>
        </div>
    )
}
