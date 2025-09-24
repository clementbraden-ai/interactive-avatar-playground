"use client"

import { useAtom } from "jotai"
import { ImageUpIcon, UploadIcon } from "lucide-react"

import { customBgPicAtom, removeBGAtom } from "@/lib/atoms"

import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Switch } from "../ui/switch"

export function Background() {
  const [removeBG, setRemoveBG] = useAtom(removeBGAtom)
  const [customBgPic, setCustomBgPic] = useAtom(customBgPicAtom)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files[0] // Assuming only one file is selected
    if (file) {
      const imageUrl = URL.createObjectURL(file)
      setCustomBgPic(imageUrl)
    }
  }

  return (
    <fieldset className="grid gap-4 md:gap-6 rounded-lg md:rounded-xl border border-border/50 p-4 md:p-6 bg-surface-elevated/30 shadow-elegant">
      <legend className="-ml-1 px-2 text-sm font-semibold text-foreground bg-background">Background Options</legend>
      <div className="flex flex-col space-y-4 md:space-y-6">
        <div className="flex items-center justify-between">
          <Label htmlFor="remove-bg-switch" className="text-sm font-medium text-foreground">
            Remove Background
          </Label>
          <Switch
            id="remove-bg-switch"
            checked={removeBG}
            onCheckedChange={() => setRemoveBG(!removeBG)}
            className="data-[state=checked]:bg-primary"
          />
        </div>

        <div className="grid w-full items-center gap-4">
          <Label htmlFor="picture" className="flex items-center gap-2 text-sm font-medium text-foreground">
            <ImageUpIcon className="size-4" /> 
            <span>Custom Background</span>
          </Label>
          <Input 
            id="picture" 
            type="file" 
            accept="image/*"
            onChange={handleFileChange}
            className="h-11 rounded-lg border-border/60 bg-background/50 file:border-0 file:bg-transparent file:text-sm file:font-medium hover:bg-background/80 transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          />
          {customBgPic && (
            <div className="relative">
              <img
                src={customBgPic}
                alt="Custom Background"
                className="w-full h-32 object-cover rounded-xl shadow-md border border-border/50"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl" />
              <div className="absolute bottom-2 left-2 text-xs text-white bg-black/50 px-2 py-1 rounded-md backdrop-blur-sm">
                Preview
              </div>
            </div>
          )}
        </div>
      </div>
    </fieldset>
  )
}
