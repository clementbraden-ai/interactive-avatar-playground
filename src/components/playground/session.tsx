"use client"

import { useEffect, useState } from "react"
import { NewSessionRequestQualityEnum } from "@heygen/streaming-avatar"
import { useAtom } from "jotai"

import {
  avatarIdAtom,
  publicAvatarsAtom,
  qualityAtom,
  voiceIdAtom,
} from "@/lib/atoms"
import { cn } from "@/lib/utils"

import { Label } from "../ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

export function Session() {
  const [publicAvatars, setPublicAvatars] = useAtom(publicAvatarsAtom)
  const [quality, setQuality] = useAtom(qualityAtom)
  const [avatarId, setAvatarId] = useAtom(avatarIdAtom)
  const [voiceId, setVoiceId] = useAtom(voiceIdAtom)

  useEffect(() => {
    const fetchAvatars = async () => {
      try {
        const response = await fetch("/public-streaming-avatars.json")
        const data = await response.json()
        setPublicAvatars(data.data.avatar)
      } catch (error) {
        console.error("Error fetching avatars:", error)
      }
    }
    fetchAvatars()
  }, [])

  useEffect(() => {
    if (avatarId !== "") {
      const default_voice = publicAvatars.find(
        (avatar) => avatar.pose_id === avatarId
      )["default_voice"]["free"]

      setVoiceId(default_voice)
      console.log(default_voice)
    }
  }, [avatarId])

  return (
    <fieldset className="grid gap-4 md:gap-6 rounded-lg md:rounded-xl border border-border/50 p-4 md:p-6 bg-surface-elevated/30 shadow-elegant">
      <legend className="-ml-1 px-2 text-sm font-semibold text-foreground bg-background">Session Configuration</legend>
      <div className="grid gap-3">
        <Label htmlFor="model" className="text-sm font-medium text-foreground">Avatar ID</Label>
        <Select onValueChange={(x) => setAvatarId(x)}>
          <SelectTrigger
            id="model"
            className="items-start [&_[data-description]]:hidden h-11 rounded-lg border-border/60 bg-background/50 hover:bg-background/80 transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          >
            <SelectValue placeholder="Select an avatar..." />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-border/50 max-h-64 overflow-y-auto">
            {publicAvatars.map((avatar) => (
              <SelectItem
                value={avatar.pose_id}
                key={avatar.pose_id}
                className="cursor-pointer hover:bg-muted/80 focus:bg-muted/80 rounded-md transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-primary/60" />
                  </div>
                  <div className="grid gap-1">
                    <p className="font-medium text-foreground">
                      {avatar.pose_name}
                      <span className="ml-2 text-sm text-muted-foreground font-normal">
                        {avatar.gender}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {avatar.pose_id}
                    </p>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3">
        <Label htmlFor="voice-select" className="text-sm font-medium text-foreground">Voice ID</Label>
        <Select onValueChange={(x) => setVoiceId(x)}>
          <SelectTrigger
            id="voice-select"
            className="items-start [&_[data-description]]:hidden h-11 rounded-lg border-border/60 bg-background/50 hover:bg-background/80 transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          >
            <SelectValue placeholder="Select a voice..." />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-border/50">
            <div className="p-3 text-sm text-muted-foreground">
              Voice selection will be available after choosing an avatar
            </div>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3">
        <Label htmlFor="quality-select" className="text-sm font-medium text-foreground">Stream Quality</Label>
        <Select
          onValueChange={(x: NewSessionRequestQualityEnum) => setQuality(x)}
          defaultValue={quality}
        >
          <SelectTrigger 
            id="quality-select"
            className="items-start [&_[data-description]]:hidden h-11 rounded-lg border-border/60 bg-background/50 hover:bg-background/80 transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          >
            <SelectValue placeholder={quality} defaultValue={quality} />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-border/50">
            {[
              { value: "high", label: "High", description: "Best quality, higher bandwidth" },
              { value: "medium", label: "Medium", description: "Balanced quality and bandwidth" },
              { value: "low", label: "Low", description: "Lower bandwidth usage" }
            ].map((qualityOption) => (
              <SelectItem
                value={qualityOption.value}
                key={qualityOption.value}
                className="cursor-pointer hover:bg-muted/80 focus:bg-muted/80 rounded-md transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    qualityOption.value === "high" && "bg-success/20",
                    qualityOption.value === "medium" && "bg-warning/20", 
                    qualityOption.value === "low" && "bg-info/20"
                  )}>
                    <div className={cn(
                      "w-3 h-3 rounded-full",
                      qualityOption.value === "high" && "bg-success/60",
                      qualityOption.value === "medium" && "bg-warning/60",
                      qualityOption.value === "low" && "bg-info/60"
                    )} />
                  </div>
                  <div className="grid gap-1">
                    <p className="font-medium text-foreground">
                      {qualityOption.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {qualityOption.description}
                    </p>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </fieldset>
  )
}
