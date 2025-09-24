"use client"

import { RefObject, useEffect, useRef, useState } from "react"
import {
  Configuration,
  NewSessionData,
  StreamingAvatarApi,
} from "@heygen/streaming-avatar"
import { useAtom } from "jotai"
import { PlayIcon, RefreshCcw, SquareIcon } from "lucide-react"

import {
  avatarAtom,
  avatarIdAtom,
  debugAtom,
  mediaCanvasRefAtom,
  mediaStreamActiveAtom,
  mediaStreamRefAtom,
  qualityAtom,
  sessionDataAtom,
  streamAtom,
  voiceIdAtom,
} from "@/lib/atoms"
import { cn } from "@/lib/utils"
import { useToast } from "@/lib/use-toast"

import { Button } from "../ui/button"
import { LoadingSpinner } from "../ui/loading"

export function StartStop() {
  const [mediaStreamActive, setMediaStreamActive] = useAtom(
    mediaStreamActiveAtom
  )
  const [quality, setQuality] = useAtom(qualityAtom)
  const [avatarId, setAvatarId] = useAtom(avatarIdAtom)
  const [voiceId, setVoiceId] = useAtom(voiceIdAtom)
  const [mediaStreamRef] = useAtom(mediaStreamRefAtom)
  const [mediaCanvasRef] = useAtom(mediaCanvasRefAtom)
  const [sessionData, setSessionData] = useAtom(sessionDataAtom) as [
    NewSessionData | undefined,
    (sessionData: NewSessionData | undefined) => void,
  ]
  const [stream, setStream] = useAtom(streamAtom) as [
    MediaStream | undefined,
    (stream: MediaStream | undefined) => void,
  ]
  const [, setDebug] = useAtom(debugAtom)
  const { toast } = useToast()

  // Loading states for production-ready UX
  const [isStarting, setIsStarting] = useState(false)
  const [isStopping, setIsStopping] = useState(false)

  const [avatar, setAvatar] = useAtom(avatarAtom) as [
    { current: StreamingAvatarApi | undefined },
    (value: { current: StreamingAvatarApi | undefined }) => void,
  ]
  const avatarRef = useRef<StreamingAvatarApi | undefined>()
  useEffect(() => {
    setAvatar(avatarRef)
  }, [setAvatar])

  useEffect(() => {
    if (stream && mediaStreamRef?.current) {
      mediaStreamRef.current.srcObject = stream
      mediaStreamRef.current.onloadedmetadata = () => {
        mediaStreamRef.current!.play()
        setDebug("Playing")
        setMediaStreamActive(true)

        // Get video dimensions
        const videoWidth = mediaStreamRef.current!.videoWidth
        const videoHeight = mediaStreamRef.current!.videoHeight
        console.log("Video dimensions:", videoWidth, videoHeight)
      }
    }
  }, [mediaStreamRef, stream])

  async function grab() {
    if (!avatarId) {
      toast({
        title: "Configuration Required",
        description: "Please select an avatar before starting the session.",
        variant: "warning",
      })
      return
    }

    if (!voiceId) {
      toast({
        title: "Configuration Required", 
        description: "Please select a voice before starting the session.",
        variant: "warning",
      })
      return
    }

    setIsStarting(true)
    setDebug("Initializing avatar session...")

    try {
      const response = await fetch("/api/grab", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.data?.data?.token) {
        throw new Error("Invalid API response: Missing access token")
      }

      setDebug("Creating avatar API instance...")
      avatarRef.current = new StreamingAvatarApi(
        new Configuration({
          accessToken: data.data.data.token,
        })
      )

      setDebug("Starting avatar session...")
      const res = await avatarRef.current.createStartAvatar(
        {
          newSessionRequest: {
            quality: quality,
            avatarName: avatarId,
            voice: { voiceId: voiceId },
          },
        },
        setDebug
      )

      setSessionData(res)
      setStream(avatarRef.current.mediaStream)

      toast({
        title: "Session Started",
        description: "Avatar session initialized successfully!",
        variant: "success",
      })

      setDebug("Avatar session ready")
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      console.error("Failed to start avatar session:", error)
      
      setDebug(`Error: ${errorMessage}`)
      toast({
        title: "Failed to Start Session",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsStarting(false)
    }
  }

  async function stop() {
    if (!avatarRef.current || !sessionData?.sessionId) {
      toast({
        title: "No Active Session",
        description: "There's no active session to stop.",
        variant: "warning",
      })
      return
    }

    setIsStopping(true)
    setDebug("Stopping avatar session...")

    try {
      setMediaStreamActive(false)
      await avatarRef.current.stopAvatar(
        { stopSessionRequest: { sessionId: sessionData.sessionId } },
        setDebug
      )

      // Clean up
      setSessionData(undefined)
      setStream(undefined)

      toast({
        title: "Session Stopped",
        description: "Avatar session ended successfully.",
        variant: "success",
      })

      setDebug("Session stopped")
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to stop session"
      console.error("Failed to stop avatar session:", error)
      
      setDebug(`Error stopping session: ${errorMessage}`)
      toast({
        title: "Failed to Stop Session",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsStopping(false)
    }
  }

  return (
    <div className="flex items-center justify-center gap-2 md:gap-3">
      <Button 
        onClick={grab} 
        disabled={!!mediaStreamActive || isStarting}
        className={cn(
          "h-10 w-10 md:h-12 md:w-12 rounded-lg md:rounded-xl transition-all duration-200 shadow-md hover:shadow-lg",
          !mediaStreamActive && !isStarting
            ? "btn-gradient hover:scale-110" 
            : "bg-muted text-muted-foreground cursor-not-allowed"
        )}
        title={isStarting ? "Starting session..." : "Start avatar session"}
      >
        {isStarting ? (
          <LoadingSpinner size="sm" />
        ) : (
          <PlayIcon className="size-4 md:size-5" />
        )}
      </Button>
      
      <Button 
        onClick={stop} 
        disabled={!mediaStreamActive || isStopping}
        variant="outline"
        className={cn(
          "h-10 w-10 md:h-12 md:w-12 rounded-lg md:rounded-xl transition-all duration-200 border-border/60",
          !!mediaStreamActive && !isStopping
            ? "border-destructive/50 hover:bg-destructive/10 hover:border-destructive hover:text-destructive hover:scale-105" 
            : "opacity-50 cursor-not-allowed"
        )}
        title={isStopping ? "Stopping session..." : "Stop avatar session"}
      >
        {isStopping ? (
          <LoadingSpinner size="sm" />
        ) : (
          <SquareIcon className="size-4 md:size-5" />
        )}
      </Button>
      
      <Button 
        onClick={() => {
          // Refresh page for clean reset
          window.location.reload()
        }} 
        variant="outline"
        disabled={isStarting || isStopping}
        className="h-10 w-10 md:h-12 md:w-12 rounded-lg md:rounded-xl transition-all duration-200 border-border/60 hover:bg-muted/80 hover:border-muted hover:scale-105"
        title="Reset application"
      >
        <RefreshCcw className="size-3.5 md:size-4" />
      </Button>
    </div>
  )
}
