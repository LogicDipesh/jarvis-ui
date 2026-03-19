"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import { LogEntry, MessageSource } from "@/types"
import { Search, Filter } from "lucide-react"

interface LogsPanelProps {
  logs: LogEntry[];
}

export function LogsPanel({ logs }: LogsPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [logs]);

  const filteredLogs = logs.filter(log =>
    log.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.source.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const sourceColors = {
    [MessageSource.SYSTEM]: "text-jarvis-warning",
    [MessageSource.USER]: "text-jarvis-cyan",
    [MessageSource.JARVIS]: "text-jarvis-success"
  }

  return (
    <div className="hud-border rounded-sm flex flex-col h-full bg-black/40">
      <div className="flex items-center justify-between px-4 py-3 border-b border-jarvis-cyan/10">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">System Logs</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground/50" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-black/40 border border-jarvis-cyan/10 rounded-sm pl-7 pr-2 py-1 text-[10px] font-mono focus:border-jarvis-cyan/30 outline-none w-32 transition-all focus:w-48"
            />
          </div>
          <button className="p-1 hover:bg-jarvis-cyan/10 rounded-sm transition-colors">
            <Filter className="h-3 w-3 text-muted-foreground/50" />
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-1">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-3 font-mono text-[10px] leading-relaxed group"
            >
              <span className="text-muted-foreground/40 shrink-0 select-none">[{log.timestamp.toLocaleTimeString('en-GB')}]</span>
              <span className={cn("font-bold uppercase shrink-0 min-w-[60px]", sourceColors[log.source])}>
                {log.source === MessageSource.SYSTEM ? "WARN:" : log.source === MessageSource.USER ? "USER:" : "INFO:"}
              </span>
              <span className={cn(
                "flex-1 break-words whitespace-pre-wrap text-muted-foreground/80 group-hover:text-foreground transition-colors",
                log.source === MessageSource.SYSTEM && "text-red-400/80"
              )}>
                {log.text}
              </span>
            </div>
          ))}
          {filteredLogs.length === 0 && (
            <div className="text-center py-10 text-[10px] text-muted-foreground/30 uppercase tracking-widest">
              No entries matching query
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
