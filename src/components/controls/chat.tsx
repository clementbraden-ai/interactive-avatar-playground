"use client"

import { useEffect, useRef, useState } from "react"
import { generateText } from "ai"
import { useChat } from "ai/react"
import { chromeai } from "chrome-ai"
import { AnimatePresence, motion } from "framer-motion"
import { useAtom } from "jotai"
import {
  ArrowUp,
  BotMessageSquareIcon,
  Mic,
  Paperclip,
  PauseIcon,
  SpeechIcon,
} from "lucide-react"

import {
  avatarAtom,
  chatModeAtom,
  debugAtom,
  inputTextAtom,
  mediaStreamActiveAtom,
  providerModelAtom,
  sessionDataAtom,
} from "@/lib/atoms"
import { cn } from "@/lib/utils"

import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Switch } from "../ui/switch"
import { Textarea } from "../ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

export function Chat() {
  const [avatar] = useAtom(avatarAtom)
  const [inputText, setInputText] = useAtom(inputTextAtom)
  const [sessionData] = useAtom(sessionDataAtom)
  const [mediaStreamActive] = useAtom(mediaStreamActiveAtom)
  const [, setDebug] = useAtom(debugAtom)
  const [chatMode, setChatMode] = useAtom(chatModeAtom)
  const [providerModel, setProviderModel] = useAtom(providerModelAtom)
  const [isLoadingChat, setIsLoadingChat] = useState(false)

  const {
    input,
    setInput,
    handleSubmit,
    handleInputChange,
    messages,
    isLoading,
    error,
    stop,
  } = useChat({
    onResponse: (response) => {
      console.log("ChatGPT Response:", response)
    },
    onFinish: async () => {
      setIsLoadingChat(false)
    },
    onError: (error) => {
      console.error("Error:", error)
    },
    initialMessages: [
      {
        id: "1",
        role: "system",
        content: "You are a helpful assistant.",
      },
    ],
  })

  async function handleSpeak() {
    if (!avatar.current) {
      setDebug("Avatar API not initialized")
      return
    }

    await avatar.current
      .speak({
        taskRequest: { text: input, sessionId: sessionData?.sessionId },
      })
      .catch((e) => {
        setDebug(e.message)
      })
  }

  const sentenceBuffer = useRef("")
  const processedSentences = useRef(new Set())

  useEffect(() => {
    const lastMsg = messages[messages.length - 1]

    if (lastMsg.role === "assistant" && lastMsg.content) {
      // Update buffer with the latest message content
      sentenceBuffer.current += ` ${lastMsg.content}`.trim()

      // Split by sentence-ending punctuation
      const sentences = sentenceBuffer.current.split(/(?<=[.!?])/)

      // Process sentences
      sentences.forEach((sentence) => {
        const trimmedSentence = sentence.trim()
        if (
          trimmedSentence &&
          /[.!?]$/.test(trimmedSentence) &&
          !processedSentences.current.has(trimmedSentence)
        ) {
          console.log("Complete Sentence:", trimmedSentence)
          processedSentences.current.add(trimmedSentence) // Mark as logged

          avatar.current!.speak({
            taskRequest: {
              text: trimmedSentence,
              sessionId: sessionData?.sessionId,
            },
          })
        }
      })

      sentenceBuffer.current = "" // Reset buffer after processing
    }
  }, [messages])

  async function handleInterrupt() {
    if (!avatar.current) {
      setDebug("Avatar API not initialized")
      return
    }
    stop()
    await avatar.current
      .interrupt({ interruptRequest: { sessionId: sessionData?.sessionId } })
      .catch((e) => {
        setDebug(e.message)
      })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
      <div className="flex items-center justify-center">
        <div className="flex items-center gap-2 md:gap-4 px-3 md:px-4 py-2 rounded-full bg-surface-elevated/50 border border-border/50 backdrop-blur-sm">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm">
                <SpeechIcon className="size-3 md:size-4 text-muted-foreground" />
                <span className={cn("font-medium transition-colors hidden sm:inline", !chatMode ? "text-primary" : "text-muted-foreground")}>
                  Repeat
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-popover/95 backdrop-blur-sm">
              <p className="font-medium">Repeat the input text</p>
            </TooltipContent>
          </Tooltip>

          <Switch
            id="chat-mode"
            className="data-[state=unchecked]:bg-primary data-[state=checked]:bg-info scale-90 md:scale-100"
            checked={chatMode}
            onCheckedChange={() => setChatMode(!chatMode)}
          />

          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm">
                <span className={cn("font-medium transition-colors hidden sm:inline", chatMode ? "text-info" : "text-muted-foreground")}>
                  Chat
                </span>
                <BotMessageSquareIcon className="size-3 md:size-4 text-muted-foreground" />
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-popover/95 backdrop-blur-sm">
              <p className="font-medium">AI Chat Mode</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex w-full items-center">
        <div className="glass-subtle flex w-full flex-col gap-2 rounded-xl md:rounded-2xl p-2.5 md:p-3 transition-all duration-200 hover:shadow-elevated focus-within:shadow-elevated focus-within:border-primary/50">
          <div className="flex items-end gap-2 md:gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 md:h-10 md:w-10 rounded-lg md:rounded-xl hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-all duration-200 hidden sm:flex"
                >
                  <Paperclip className="size-4 md:size-5" />
                  <Input multiple={false} type="file" className="hidden" />
                  <span className="sr-only">Attach file</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-popover/95 backdrop-blur-sm">
                <p className="font-medium">Attach File</p>
              </TooltipContent>
            </Tooltip>

            <div className="flex-1">
              <Textarea
                id="prompt-textarea"
                data-id="root"
                name="prompt"
                value={input}
                onChange={handleInputChange}
                dir="auto"
                rows={1}
                placeholder={chatMode ? "Type your message..." : "Enter text to speak..."}
                className="min-h-[40px] md:min-h-[44px] resize-none border-0 bg-transparent px-0 py-2 text-sm md:text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>

            <div className="flex items-center gap-1.5 md:gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 md:h-10 md:w-10 rounded-lg md:rounded-xl hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-all duration-200 hidden sm:flex"
                  >
                    <Mic className="size-4 md:size-5" />
                    <span className="sr-only">Use Microphone</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-popover/95 backdrop-blur-sm">
                  <p className="font-medium">Voice Input</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    type="button"
                    variant="outline"
                    className="h-9 w-9 md:h-10 md:w-10 rounded-lg md:rounded-xl border-border/50 hover:bg-destructive/10 hover:border-destructive/50 hover:text-destructive transition-all duration-200"
                    onClick={handleInterrupt}
                  >
                    <PauseIcon className="size-3.5 md:size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-popover/95 backdrop-blur-sm">
                  <p className="font-medium">Stop</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    type={chatMode ? "submit" : "button"}
                    className={cn(
                      "h-9 w-9 md:h-10 md:w-10 rounded-lg md:rounded-xl transition-all duration-200 shadow-md hover:shadow-lg",
                      input.trim() 
                        ? "btn-gradient hover:scale-105" 
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                    disabled={!input.trim()}
                    onClick={() => {
                      if (!chatMode) {
                        handleSpeak()
                      }
                    }}
                  >
                    <ArrowUp className="size-3.5 md:size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-popover/95 backdrop-blur-sm">
                  <p className="font-medium">{chatMode ? "Send Message" : "Speak Text"}</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
