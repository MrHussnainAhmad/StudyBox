'use client'

import MuxPlayerReact from '@mux/mux-player-react'

interface MuxPlayerProps {
  playbackId: string
  title?: string
  onEnded?: () => void
  onTimeUpdate?: (currentTime: number) => void
}

export default function MuxPlayer({ playbackId, title, onEnded, onTimeUpdate }: MuxPlayerProps) {
  return (
    <MuxPlayerReact
      playbackId={playbackId}
      metadata={{ video_title: title }}
      onEnded={onEnded}
      onTimeUpdate={(e: any) => {
        if (onTimeUpdate) {
          onTimeUpdate(e.target.currentTime)
        }
      }}
      streamType="on-demand"
      controls
      className="w-full rounded-lg shadow-lg"
    />
  )
}