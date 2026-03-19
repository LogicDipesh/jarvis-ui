"use client"

import { cn } from "@/lib/utils"
import { Power, Loader2 } from "lucide-react"

interface PowerFABProps {
    isConnected: boolean
    isConnecting: boolean
    onClick: () => void
}

export function PowerFAB({ isConnected, isConnecting, onClick }: PowerFABProps) {
    return (
        <div className="fixed bottom-20 right-4 z-50 lg:hidden">
            <button
                onClick={onClick}
                disabled={isConnecting}
                className={cn(
                    "relative flex h-14 w-14 items-center justify-center rounded-full shadow-2xl transition-all duration-500 active:scale-90",
                    isConnected
                        ? "bg-red-500/20 text-red-500 border border-red-500/50"
                        : "bg-jarvis-cyan text-black"
                )}
            >
                {/* Glow Effects */}
                <div className={cn(
                    "absolute -inset-2 rounded-full blur-xl transition-opacity duration-500",
                    isConnected ? "bg-red-500/30 opacity-60" : "bg-jarvis-cyan/40 opacity-50"
                )} />

                {isConnecting ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                    <Power className={cn("h-6 w-6", isConnected && "animate-pulse")} />
                )}

                {/* Animated Rings */}
                {isConnected && !isConnecting && (
                    <>
                        <div className="absolute inset-0 animate-ping rounded-full border border-red-500/50 opacity-20" />
                        <div className="absolute inset-0 animate-ping rounded-full border border-red-500/30 opacity-10 [animation-delay:400ms]" />
                    </>
                )}
            </button>
        </div>
    )
}
