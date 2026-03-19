"use client"

import { useState, useEffect } from "react"
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"

interface DataPoint {
  time: string
  cpu: number
  network: number
  core: number
}

function generateInitialData(): DataPoint[] {
  const data: DataPoint[] = []
  const now = Date.now()
  for (let i = 20; i >= 0; i--) {
    const time = new Date(now - i * 5000)
    data.push({
      time: time.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit' }),
      cpu: 40 + Math.random() * 20,
      network: 20 + Math.random() * 40,
      core: 30 + Math.random() * 30
    })
  }
  return data
}

export function SystemMetrics() {
  const [data, setData] = useState<DataPoint[]>(() => generateInitialData())

  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const newData = [...prev.slice(1)]
        const last = prev[prev.length - 1]
        const time = new Date()

        newData.push({
          time: time.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit' }),
          cpu: Math.max(10, Math.min(90, last.cpu + (Math.random() - 0.5) * 10)),
          network: Math.max(10, Math.min(95, last.network + (Math.random() - 0.5) * 15)),
          core: Math.max(10, Math.min(85, last.core + (Math.random() - 0.5) * 12))
        })
        return newData
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full h-[300px] mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorCore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#22d3ee20" vertical={false} />
          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#22d3ee50', fontSize: 10 }}
            minTickGap={30}
          />
          <YAxis
            hide
            domain={[0, 100]}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#000', border: '1px solid #22d3ee50', fontSize: '10px', fontFamily: 'monospace' }}
            itemStyle={{ color: '#22d3ee' }}
          />
          <Area
            type="monotone"
            dataKey="cpu"
            stroke="#22d3ee"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorCpu)"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="network"
            stroke="#10b981"
            strokeWidth={1.5}
            fillOpacity={1}
            fill="url(#colorNet)"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="core"
            stroke="#f59e0b"
            strokeWidth={1.5}
            fillOpacity={1}
            fill="url(#colorCore)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
