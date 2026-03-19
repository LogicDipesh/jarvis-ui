"use client"

import React, { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Power,
  Terminal,
  Mic,
  Send,
  Zap,
  Globe,
  BrainCircuit
} from "lucide-react"

interface QuickActionsProps {
  onConnect: () => void;
  onDisconnect: () => void;
  isConnected: boolean;
  isTalking: boolean;
  onSendMessage: (text: string, mode: 'fast' | 'thinking' | 'search') => void;
}

export function QuickActions({ onConnect, onDisconnect, isConnected, isTalking, onSendMessage }: QuickActionsProps) {
  const [inputText, setInputText] = useState("");
  const [chatMode, setChatMode] = useState<'fast' | 'thinking' | 'search'>('fast');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText, chatMode);
      setInputText("");
    }
  };

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-gradient-to-br from-card/95 via-card to-card/95 p-3 md:p-5 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] transition-all duration-300 hover:shadow-[0_8px_32px_rgba(6,182,212,0.15)]">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-jarvis-cyan/5 via-transparent to-purple-500/5 opacity-50" />

      {/* Glass reflection effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] via-transparent to-transparent" />

      <div className="relative space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-lg bg-jarvis-cyan/20 blur-xl animate-pulse" />
              <div className="relative rounded-lg bg-gradient-to-br from-jarvis-cyan/20 to-jarvis-cyan/10 p-2 border border-jarvis-cyan/30">
                <Terminal className="h-4 w-4 text-jarvis-cyan" />
              </div>
            </div>
            <h3 className="font-mono text-xs md:text-sm font-bold uppercase tracking-wider bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
              Control Deck
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {isConnected && (
              <div className="flex items-center gap-2 text-xs font-mono">
                <div className="relative">
                  <Mic className={cn("w-3 h-3 relative z-10", isTalking ? "text-jarvis-cyan" : "text-muted-foreground")} />
                  {isTalking && (
                    <div className="absolute inset-0 rounded-full bg-jarvis-cyan/30 blur-md animate-pulse" />
                  )}
                </div>
                <span className="hidden sm:inline text-muted-foreground">
                  {isTalking ? "TRANSMITTING" : "LISTENING"}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
          {/* Power Button with Glow */}
          <div className="relative group/button">
            <div className={cn(
              "absolute -inset-1 rounded-lg opacity-0 blur-xl transition-all duration-300 group-hover/button:opacity-70",
              isConnected ? "bg-red-500/50" : "bg-jarvis-cyan/50"
            )} />
            <Button
              variant={isConnected ? "destructive" : "default"}
              className={cn(
                "relative w-full font-mono uppercase tracking-wider text-xs md:text-sm transition-all duration-300 shadow-lg",
                !isConnected && "bg-gradient-to-r from-jarvis-cyan to-jarvis-cyan/80 hover:from-jarvis-cyan/90 hover:to-jarvis-cyan/70 text-black font-bold border-0 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-[1.02]"
              )}
              onClick={isConnected ? onDisconnect : onConnect}
            >
              <Power className="mr-2 h-4 w-4" />
              {isConnected ? "Disconnect System" : "Initialize System"}
            </Button>
          </div>

          {/* Mode Selector */}
          <div className="relative rounded-lg bg-gradient-to-br from-muted/50 to-muted/30 p-1 gap-1 flex border border-border/50 backdrop-blur-sm">
            <button
              onClick={() => setChatMode('fast')}
              className={cn(
                "flex-1 flex items-center justify-center gap-1 text-[9px] md:text-[10px] font-mono rounded-md py-1.5 md:py-1 transition-all duration-300 relative overflow-hidden",
                chatMode === 'fast'
                  ? "bg-gradient-to-br from-background to-background/80 text-jarvis-cyan shadow-lg shadow-jarvis-cyan/20 scale-105"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/30"
              )}
              title="Fast Mode"
            >
              {chatMode === 'fast' && (
                <div className="absolute inset-0 bg-jarvis-cyan/10 blur-sm" />
              )}
              <Zap className="w-3 h-3 relative z-10" />
              <span className="hidden xs:inline relative z-10">FAST</span>
            </button>
            <button
              onClick={() => setChatMode('thinking')}
              className={cn(
                "flex-1 flex items-center justify-center gap-1 text-[9px] md:text-[10px] font-mono rounded-md py-1.5 md:py-1 transition-all duration-300 relative overflow-hidden",
                chatMode === 'thinking'
                  ? "bg-gradient-to-br from-background to-background/80 text-purple-400 shadow-lg shadow-purple-400/20 scale-105"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/30"
              )}
              title="Thinking Mode"
            >
              {chatMode === 'thinking' && (
                <div className="absolute inset-0 bg-purple-400/10 blur-sm" />
              )}
              <BrainCircuit className="w-3 h-3 relative z-10" />
              <span className="hidden xs:inline relative z-10">SMART</span>
            </button>
            <button
              onClick={() => setChatMode('search')}
              className={cn(
                "flex-1 flex items-center justify-center gap-1 text-[9px] md:text-[10px] font-mono rounded-md py-1.5 md:py-1 transition-all duration-300 relative overflow-hidden",
                chatMode === 'search'
                  ? "bg-gradient-to-br from-background to-background/80 text-green-400 shadow-lg shadow-green-400/20 scale-105"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/30"
              )}
              title="Search Mode"
            >
              {chatMode === 'search' && (
                <div className="absolute inset-0 bg-green-400/10 blur-sm" />
              )}
              <Globe className="w-3 h-3 relative z-10" />
              <span className="hidden xs:inline relative z-10">WEB</span>
            </button>
          </div>
        </div>

        {/* Command Input with Glow */}
        <form onSubmit={handleSubmit} className="relative group/input">
          <div className="absolute -inset-0.5 rounded-lg bg-gradient-to-r from-jarvis-cyan/20 to-purple-500/20 opacity-0 blur transition-opacity duration-300 group-focus-within/input:opacity-100" />
          <div className="relative flex items-center rounded-lg border border-border/50 bg-background/50 backdrop-blur-sm overflow-hidden transition-all duration-300 group-focus-within/input:border-jarvis-cyan/50 group-focus-within/input:shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <Terminal className="absolute left-3 w-4 h-4 text-muted-foreground transition-colors duration-300 group-focus-within/input:text-jarvis-cyan" />
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter command parameters..."
              className="pl-9 pr-12 font-mono text-xs md:text-sm bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={!isConnected}
            />
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              className="absolute right-1 w-8 h-8 text-muted-foreground hover:text-jarvis-cyan hover:bg-jarvis-cyan/10 transition-all duration-300 disabled:opacity-30"
              disabled={!isConnected || !inputText.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
