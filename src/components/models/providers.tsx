"use client"

import { useState } from "react"
import Image from "next/image"
import { generateText } from "ai"
import { chromeai } from "chrome-ai"
import { useAtom } from "jotai"
import { Bird, Rabbit, Turtle } from "lucide-react"

import { maxTokensAtom, providerModelAtom, temperatureAtom } from "@/lib/atoms"

import { models } from "."
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import { Slider } from "../ui/slider"
import { Textarea } from "../ui/textarea"

const chromeModel = chromeai("text", {
  temperature: 0.5,
  topK: 5,
})

export function Providers() {
  const [providerModel, setProviderModel] = useAtom(providerModelAtom)
  const [temperature, setTemperature] = useAtom(temperatureAtom)
  const [maxTokens, setMaxTokens] = useAtom(maxTokensAtom)
  const [result, setResult] = useState("")
  const [prompt, setPrompt] = useState("")

  function handleModelChange(value: string): void {
    setProviderModel(value)
  }

  async function handleChat() {
    if (providerModel === "chromeai:text") {
      const { text } = await generateText({
        model: chromeai() as any,
        prompt: "Who are you?",
      })
      setResult(text)
      return
    }

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        providerModel: providerModel,
        prompt: prompt,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText}`)
    }

    const result = await response.json()
    setResult(result.data)
  }

  return (
    <div className="grid w-full items-start gap-4 md:gap-6">
      <fieldset className="grid gap-4 md:gap-6 rounded-lg md:rounded-xl border border-border/50 p-4 md:p-6 bg-surface-elevated/30 shadow-elegant">
        <legend className="-ml-1 px-2 text-sm font-semibold text-foreground bg-background">Model Configuration</legend>
        <div className="grid gap-3">
          <Label htmlFor="model" className="text-sm font-medium text-foreground">Language Model</Label>
          <Select
            defaultValue={providerModel}
            onValueChange={(x) => handleModelChange(x)}
          >
            <SelectTrigger
              id="model"
              className="h-12 rounded-lg border-border/60 bg-background/50 hover:bg-background/80 transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
            >
              <SelectValue placeholder="Select a model" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border-border/50 max-h-64 overflow-y-auto">
              {models.map((item) => (
                <SelectItem
                  value={item.provider + ":" + item.model}
                  key={item.model}
                  className="cursor-pointer hover:bg-muted/80 focus:bg-muted/80 rounded-md transition-colors py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-background border border-border/50 p-1.5 flex items-center justify-center">
                      <Image
                        src={`/icons/${item.icon}.svg`}
                        alt="logo-provider"
                        width={16}
                        height={16}
                        className="object-contain"
                      />
                    </div>
                    <div className="grid gap-1">
                      <p className="font-medium text-foreground">
                        {item.company} {item.model}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.model} by {item.company}
                      </p>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-4">
          <div className="flex w-full items-center justify-between">
            <Label htmlFor="temperature" className="text-sm font-medium text-foreground">Temperature</Label>
            <Input
              id="temperature"
              type="number"
              placeholder="1.0"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value) || 0)}
              className="w-20 h-9 rounded-lg border-border/60 bg-background/50 text-center font-mono"
              step="0.1"
              min="0"
              max="2"
            />
          </div>
          <Slider
            defaultValue={[1]}
            max={2}
            step={0.1}
            onValueChange={(x) => setTemperature(x[0])}
            value={[temperature]}
            onDoubleClick={() => setTemperature(1)}
            className="cursor-pointer"
          />
          <div className="text-xs text-muted-foreground">
            Controls randomness: 0 = deterministic, 2 = very creative
          </div>
        </div>
        
        <div className="grid gap-4">
          <div className="flex w-full items-center justify-between">
            <Label htmlFor="max-tokens" className="text-sm font-medium text-foreground">Maximum Tokens</Label>
            <Input
              id="max-tokens"
              type="number"
              placeholder="256"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value) || 0)}
              className="w-20 h-9 rounded-lg border-border/60 bg-background/50 text-center font-mono"
              step="1"
              min="1"
              max="4095"
            />
          </div>
          <Slider
            defaultValue={[256]}
            max={4095}
            min={1}
            step={1}
            onValueChange={(x) => setMaxTokens(x[0])}
            value={[maxTokens]}
            onDoubleClick={() => setMaxTokens(256)}
            className="cursor-pointer"
          />
          <div className="text-xs text-muted-foreground">
            Maximum length of the model's response
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-3">
            <Label htmlFor="top-p" className="text-sm font-medium text-foreground">Top P</Label>
            <Input 
              id="top-p" 
              type="number" 
              placeholder="0.7" 
              className="h-10 rounded-lg border-border/60 bg-background/50 text-center font-mono"
              step="0.1"
              min="0"
              max="1"
            />
          </div>
          <div className="grid gap-3">
            <Label htmlFor="top-k" className="text-sm font-medium text-foreground">Top K</Label>
            <Input 
              id="top-k" 
              type="number" 
              placeholder="40" 
              className="h-10 rounded-lg border-border/60 bg-background/50 text-center font-mono"
              step="1"
              min="0"
            />
          </div>
        </div>
      </fieldset>
      
      <fieldset className="grid gap-4 md:gap-6 rounded-lg md:rounded-xl border border-border/50 p-4 md:p-6 bg-surface-elevated/30 shadow-elegant">
        <legend className="-ml-1 px-2 text-sm font-semibold text-foreground bg-background">Test Playground</legend>
        <div className="grid gap-3">
          <Label htmlFor="role" className="text-sm font-medium text-foreground">Message Role</Label>
          <Select defaultValue="system">
            <SelectTrigger className="h-11 rounded-lg border-border/60 bg-background/50 hover:bg-background/80 transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20">
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent className="rounded-lg border-border/50">
              <SelectItem value="system" className="hover:bg-muted/80 focus:bg-muted/80 rounded-md transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-md bg-info/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-info/60" />
                  </div>
                  <span className="font-medium">System</span>
                </div>
              </SelectItem>
              <SelectItem value="user" className="hover:bg-muted/80 focus:bg-muted/80 rounded-md transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-primary/60" />
                  </div>
                  <span className="font-medium">User</span>
                </div>
              </SelectItem>
              <SelectItem value="assistant" className="hover:bg-muted/80 focus:bg-muted/80 rounded-md transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-md bg-success/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-success/60" />
                  </div>
                  <span className="font-medium">Assistant</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-3">
          <Label htmlFor="content" className="text-sm font-medium text-foreground">Message Content</Label>
          <Textarea
            id="content"
            placeholder="Enter your message or system prompt..."
            className="min-h-[120px] rounded-lg border-border/60 bg-background/50 focus:bg-background/80 transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20 resize-none"
            value={prompt}
            onChange={(x) => setPrompt(x.target.value)}
          />
        </div>
        <Button 
          onClick={handleChat}
          className="btn-gradient h-11 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
        >
          Run Test
        </Button>
        {result && (
          <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
            <div className="text-sm font-medium text-foreground mb-2">Response:</div>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">{result}</div>
          </div>
        )}
      </fieldset>
    </div>
  )
}
