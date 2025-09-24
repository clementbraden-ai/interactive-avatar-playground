"use client"

import React, { RefObject, useEffect, useRef } from "react"
import { useAtom } from "jotai"
import { ChevronRightIcon } from "lucide-react"

import { customBgPicAtom, debugAtom, mediaStreamActiveAtom } from "@/lib/atoms"
import { cn } from "@/lib/utils"

import { MediaControls } from "./controls/media-controls"
import { StartStop } from "./controls/start-stop"
import ImageWrap from "./image-wrap"
import VideoWrap from "./video-wrap"

function MediaPlayer() {
  const [customBgPic] = useAtom(customBgPicAtom)
  const [debug, setDebug] = useAtom(debugAtom)
  const [mediaStreamActive] = useAtom(mediaStreamActiveAtom)

  return (
    <div className="flex h-full w-full flex-col items-center justify-center space-y-4 md:space-y-6">
      <div className="w-full max-w-sm md:max-w-md">
        <StartStop />
      </div>
      
      <div className="relative flex-1 w-full max-w-full md:max-w-2xl">
        <div
          className="relative flex flex-none flex-col justify-end overflow-hidden rounded-xl md:rounded-2xl border border-border/50 text-white shadow-floating min-h-[280px] sm:min-h-[350px] md:min-h-[400px] bg-gradient-to-br from-muted/20 to-muted/5"
          style={{
            backgroundImage: customBgPic ? `url(${customBgPic})` : "none",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Overlay for better contrast */}
          {customBgPic && (
            <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" />
          )}
          
          <VideoWrap />
          <ImageWrap />
          
          {/* Video overlay UI */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-4 md:p-6">
            <div className="flex items-end justify-between">
              <div className="text-white/90">
                <div className="text-xs md:text-sm opacity-75 mb-1">Avatar Status</div>
                <div className="text-sm md:text-base font-medium">
                  {mediaStreamActive ? "Streaming Active" : "Ready to Start"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="w-full max-w-sm md:max-w-md">
        <MediaControls />
      </div>
      
      {debug && (
        <div className="w-full max-w-full md:max-w-2xl px-2 md:px-0">
          <div className="flex items-center gap-2 md:gap-3 rounded-lg md:rounded-xl bg-surface-elevated/50 border border-border/50 px-3 md:px-4 py-2 md:py-3 font-mono text-xs md:text-sm backdrop-blur-sm">
            <ChevronRightIcon className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground flex-shrink-0" />
            <p className="text-muted-foreground flex-1 truncate">{debug}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default MediaPlayer
