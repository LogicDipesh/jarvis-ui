"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { Header } from "@/components/jarvis/header"
import { StatusCard } from "@/components/jarvis/status-card"
import { LogsPanel } from "@/components/jarvis/logs-panel"
import { ActiveApps } from "@/components/jarvis/active-apps"
import { SystemMetrics } from "@/components/jarvis/system-metrics"
import { ControlBar } from "@/components/jarvis/control-bar"
import { JarvisCore } from "@/components/jarvis/jarvis-core"
import { useJarvis } from "@/hooks/useJarvis"
import { cn } from "@/lib/utils"
import { ConnectionState } from "@/types"
import { getUserProfile, createUserProfile, saveUserApiKey as saveApiKeyToFirestore, logActivity } from "@/lib/userService";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Activity, ShieldCheck, Database, Server, Zap, BrainCircuit, Globe } from "lucide-react"

export default function JarvisDashboard() {
  const { user, loading, apiKey, saveApiKey } = useAuth();
  const router = useRouter();
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  const [tempApiKey, setTempApiKey] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [chatMode, setChatMode] = useState<'fast' | 'thinking' | 'search'>('fast');

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const { connect, disconnect, sendTextMessage, connectionState, logs, isTalking, userVolume, newsArticles } = useJarvis(apiKey);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-black text-jarvis-cyan font-mono tracking-widest animate-pulse">
        INITIALIZING SECURE PROTOCOLS...
      </div>
    );
  }

  const isConnected = connectionState === ConnectionState.CONNECTED;
  const isConnecting = connectionState === ConnectionState.CONNECTING;
  const isError = connectionState === ConnectionState.ERROR;

  const handleConnect = () => {
    if (!apiKey || apiKey.trim() === "") {
      setShowApiKeyDialog(true);
    } else {
      connect();
    }
  };

  const handleSaveApiKey = async () => {
    if (!tempApiKey.trim()) return;

    setIsSaving(true);
    try {
      await saveApiKey(tempApiKey.trim());
      setShowApiKeyDialog(false);
      setTempApiKey("");
      setTimeout(() => connect(), 100);
    } catch (error) {
      console.error("Failed to save API key:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendMessage = (text: string) => {
    sendTextMessage(text, chatMode);
  };

  const handleSetChatMode = (mode: 'fast' | 'thinking' | 'search') => {
    setChatMode(mode);
    if (user) {
      logActivity(user.uid, 'change_processing_mode', { mode });
    }
  };

  return (
    <div className="min-h-screen bg-black text-jarvis-cyan font-mono relative">
      <Header />

      <main className="p-6 space-y-6 max-w-[1600px] mx-auto relative z-10">
        {/* Row 0: Central Core (Prominent on Mobile) */}
        <div className="flex justify-center -mb-4 lg:mb-0">
          <JarvisCore
            status={connectionState}
            isTalking={isTalking}
            onClick={handleConnect}
            userName={user?.email?.split('@')[0].toUpperCase()}
          />
        </div>

        {/* Processing Mode Selector (Moved from ControlBar) */}
        <div className="flex flex-col items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-1000 delay-500">
          <div className="flex items-center gap-1 p-1 bg-black/40 border border-jarvis-cyan/20 rounded-sm">
            <button
              onClick={() => handleSetChatMode('fast')}
              className={cn(
                "px-4 py-1.5 rounded-sm font-bold text-[10px] transition-all flex items-center gap-2",
                chatMode === 'fast'
                  ? "bg-jarvis-cyan text-black shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                  : "text-muted-foreground hover:text-jarvis-cyan"
              )}
            >
              <Zap className="h-3 w-3" />
              FAST
            </button>
            <button
              onClick={() => handleSetChatMode('thinking')}
              className={cn(
                "px-4 py-1.5 rounded-sm font-bold text-[10px] transition-all flex items-center gap-2",
                chatMode === 'thinking'
                  ? "bg-jarvis-cyan text-black shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                  : "text-muted-foreground hover:text-jarvis-cyan"
              )}
            >
              <BrainCircuit className="h-3 w-3" />
              SMART
            </button>
            <button
              onClick={() => handleSetChatMode('search')}
              className={cn(
                "px-4 py-1.5 rounded-sm font-bold text-[10px] transition-all flex items-center gap-2",
                chatMode === 'search'
                  ? "bg-jarvis-cyan text-black shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                  : "text-muted-foreground hover:text-jarvis-cyan"
              )}
            >
              <Globe className="h-3 w-3" />
              WEB
            </button>
          </div>
          <p className="text-[10px] font-bold text-jarvis-cyan/40 uppercase tracking-[0.3em] animate-pulse">
            Select Processing Protocol
          </p>
        </div>

        {/* Row 1: Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatusCard
            title="System Status"
            value={isConnected ? "ONLINE" : isConnecting ? "LINKING" : isError ? "ERROR" : "OFFLINE"}
            status={isConnected ? "online" : isConnecting ? "processing" : isError ? "offline" : "warning"}
            subtitle={isConnected ? "All subsystems operational" : "System in standby mode"}
            icon={Activity}
            progress={isConnected ? 100 : 0}
          />
          <StatusCard
            title="Active Tasks"
            value={`${newsArticles.length} RUNNING`}
            status="processing"
            subtitle="Analysis: Sector 4B"
            icon={Server}
            progress={75}
          />
          <StatusCard
            title="Security Level"
            value="HIGH"
            status="online"
            subtitle="Firewall: Active (Layer 7)"
            icon={ShieldCheck}
            progress={94}
          />
          <StatusCard
            title="Memory Usage"
            value="37 TB"
            status="warning"
            subtitle="/ 64 TB Available"
            icon={Database}
            progress={58}
          />
        </div>

        {/* Row 2: Control Bar */}
        <div className="w-full">
          <ControlBar
            onConnect={handleConnect}
            onDisconnect={disconnect}
            isConnected={isConnected}
            isTalking={isTalking}
            chatMode={chatMode}
            setChatMode={setChatMode}
            onSendMessage={handleSendMessage}
          />
        </div>

        {/* Row 3: Performance Chart */}
        <div className="hud-border rounded-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">System Performance Overview</h2>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-jarvis-cyan" />
                <span className="text-[10px] font-bold text-jarvis-cyan uppercase">CPU Usage</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-jarvis-success" />
                <span className="text-[10px] font-bold text-jarvis-success uppercase">Network Traffic</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-jarvis-warning" />
                <span className="text-[10px] font-bold text-jarvis-warning uppercase">AI Core Load</span>
              </div>
            </div>
          </div>
          <SystemMetrics />
        </div>

        {/* Row 4: Logs & Apps */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[400px]">
            <LogsPanel logs={logs} />
          </div>
          <div className="h-[400px]">
            <ActiveApps />
          </div>
        </div>
      </main>

      {/* API Key Dialog */}
      <Dialog open={showApiKeyDialog} onOpenChange={setShowApiKeyDialog}>
        <DialogContent className="sm:max-w-md bg-black border-jarvis-cyan/30 text-jarvis-cyan">
          <DialogHeader>
            <DialogTitle className="font-mono text-jarvis-cyan uppercase tracking-widest">Access Protocol Required</DialogTitle>
            <DialogDescription className="text-jarvis-cyan/60 font-mono text-xs">
              Direct linkage requires an authorized Google GenAI API Key.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="apikey" className="font-mono text-xs uppercase tracking-widest">
                Authentication Token
              </Label>
              <Input
                id="apikey"
                type="password"
                placeholder="AIza..."
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                className="bg-black border-jarvis-cyan/20 focus:border-jarvis-cyan/50 text-jarvis-cyan font-mono"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowApiKeyDialog(false);
                setTempApiKey("");
              }}
              className="border-jarvis-cyan/20 text-jarvis-cyan hover:bg-jarvis-cyan/10"
            >
              CANCEL
            </Button>
            <Button
              onClick={handleSaveApiKey}
              disabled={!tempApiKey.trim() || isSaving}
              className="bg-jarvis-cyan text-black hover:bg-jarvis-cyan/80 font-bold"
            >
              {isSaving ? "VERIFYING..." : "AUTHORIZE & LINK"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
