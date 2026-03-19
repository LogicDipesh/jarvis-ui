"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Zap, BrainCircuit, Globe, Power } from "lucide-react"

interface ControlBarProps {
    onConnect: () => void;
    onDisconnect: () => void;
    isConnected: boolean;
    isTalking: boolean;
    chatMode: 'fast' | 'thinking' | 'search';
    setChatMode: (mode: 'fast' | 'thinking' | 'search') => void;
    onSendMessage: (text: string) => void;
}

export function ControlBar({
    onConnect,
    onDisconnect,
    isConnected,
    isTalking,
    chatMode,
    setChatMode,
    onSendMessage
}: ControlBarProps) {
    const [inputText, setInputText] = React.useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputText.trim()) {
            onSendMessage(inputText);
            setInputText("");
        }
    };

    return (
        <div className="flex flex-col md:flex-row items-center gap-4 w-full">

            {/* Command Input */}
            <form onSubmit={handleSubmit} className="flex-1 relative w-full">
                <Input
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enter command or query..."
                    className="w-full bg-black/40 border-jarvis-cyan/20 focus:border-jarvis-cyan/50 text-jarvis-cyan placeholder:text-jarvis-cyan/30 font-mono h-10 rounded-sm pr-12"
                    disabled={!isConnected}
                />
                <Button
                    type="submit"
                    size="icon"
                    variant="ghost"
                    className="absolute right-1 top-1 text-jarvis-cyan hover:bg-jarvis-cyan/10"
                    disabled={!isConnected || !inputText.trim()}
                >
                    <Send className="h-4 w-4" />
                </Button>
            </form>
        </div>
    )
}
