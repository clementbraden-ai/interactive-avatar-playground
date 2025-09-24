"use client"

import React, { useEffect, useState, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { useAtom } from "jotai"
import {
  Bird,
  Book,
  BookOpenTextIcon,
  Bot,
  ChevronRightIcon,
  Code2,
  Settings2Icon,
  SettingsIcon,
  Share,
  SquareTerminal,
  SquareUser,
  AlertTriangle,
  Wifi,
  WifiOff,
} from "lucide-react"

import {
  debugAtom,
  mediaStreamActiveAtom,
  selectedNavItemAtom,
} from "@/lib/atoms"
import { NavItem } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useToast } from "@/lib/use-toast"
import { ErrorBoundary } from "@/components/error-boundary"
import { LoadingOverlay } from "@/components/ui/loading"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { Chat } from "./controls/chat"
import MediaPlayer from "./media-player"
import ModeToggle from "./mode-toggle"
import { Models } from "./models"
import { Playground } from "./playground"
import { Settings } from "./settings"
import { Badge } from "./ui/badge"

export function Dashboard() {
  const [mediaStreamActive] = useAtom(mediaStreamActiveAtom)
  const [debug] = useAtom(debugAtom)
  const { toast } = useToast()
  
  // Production-ready state management
  const [isLoading, setIsLoading] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [hasErrors, setHasErrors] = useState(false)

  const navItems: NavItem[] = [
    {
      label: "Playground",
      icon: <SquareTerminal className="size-5" />,
      ariaLabel: "Playground",
      content: (
        <ErrorBoundary>
          <LoadingOverlay isLoading={isLoading} loadingText="Loading session...">
            <Playground />
          </LoadingOverlay>
        </ErrorBoundary>
      ),
    },
    {
      label: "LLM Models",
      icon: <Bot className="size-5" />,
      ariaLabel: "Models",
      content: (
        <ErrorBoundary>
          <LoadingOverlay isLoading={isLoading} loadingText="Loading models...">
            <Models />
          </LoadingOverlay>
        </ErrorBoundary>
      ),
    },
    {
      label: "API",
      icon: <Code2 className="size-5" />,
      ariaLabel: "API",
      content: (
        <ErrorBoundary>
          <div className="p-4 text-center text-muted-foreground">
            <Code2 className="size-8 mx-auto mb-2 opacity-50" />
            API documentation coming soon
          </div>
        </ErrorBoundary>
      ),
    },
    {
      label: "Settings",
      icon: <Settings2Icon className="size-5" />,
      ariaLabel: "Settings",
      content: (
        <ErrorBoundary>
          <Settings />
        </ErrorBoundary>
      ),
    },
  ]

  const [selectedNavItem, setSelectedNavItem] =
    useAtom<NavItem>(selectedNavItemAtom)

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      toast({
        title: "Connection Restored",
        description: "You're back online!",
        variant: "success",
      })
    }

    const handleOffline = () => {
      setIsOnline(false)
      toast({
        title: "Connection Lost",
        description: "Please check your internet connection.",
        variant: "warning",
      })
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [toast])

  // Debug error monitoring
  useEffect(() => {
    if (debug && debug.toLowerCase().includes('error')) {
      setHasErrors(true)
      toast({
        title: "System Error",
        description: debug,
        variant: "destructive",
      })
    } else {
      setHasErrors(false)
    }
  }, [debug, toast])

  useEffect(() => setSelectedNavItem(navItems[0]), [])

  const handleNavItemClick = useCallback((item: NavItem) => {
    try {
      setIsLoading(true)
      setSelectedNavItem(item)
      
      // Simulate loading delay for better UX
      setTimeout(() => setIsLoading(false), 300)
    } catch (error) {
      console.error('Navigation error:', error)
      toast({
        title: "Navigation Error",
        description: "Failed to switch sections. Please try again.",
        variant: "destructive",
      })
      setIsLoading(false)
    }
  }, [setSelectedNavItem, toast])

  return (
    <div className="grid h-screen w-full md:pl-[60px]">
      <aside className="inset-y fixed left-0 z-20 hidden md:flex h-full w-[60px] flex-col border-r border-border/80 bg-surface-elevated/50 backdrop-blur-xl">
        <div className="flex h-[60px] items-center justify-center border-b border-border/50 bg-gradient-to-b from-background/80 to-surface-elevated/80">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Home"
            className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:scale-105 transition-all duration-200"
            onClick={() => (window.location.href = "/")}
          >
            <Image src="/logo.png" alt="logo" width={26} height={26} className="rounded-lg" />
          </Button>
        </div>

        <nav className="flex-1 grid gap-2 p-3 py-6">
          {navItems.map((item, index) => (
            <Tooltip key={index}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-11 w-11 rounded-xl transition-all duration-200 hover:scale-105",
                    selectedNavItem.ariaLabel === item.ariaLabel 
                      ? "bg-primary/15 text-primary shadow-md border border-primary/20" 
                      : "hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                  )}
                  aria-label={item.ariaLabel}
                  onClick={() => handleNavItemClick(item)}
                >
                  {item.icon}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={12} className="bg-popover/95 backdrop-blur-sm">
                <p className="font-medium">{item.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </nav>
        <div className="mt-auto grid gap-2 p-3 pb-4 border-t border-border/50">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-xl hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105"
                aria-label="SDK Reference"
              >
                <Link
                  href="https://docs.heygen.com/docs/streaming-avatar-sdk-reference"
                  target="_blank"
                >
                  <BookOpenTextIcon className="size-5" />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={12} className="bg-popover/95 backdrop-blur-sm">
              <p className="font-medium">SDK Reference</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-xl hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105"
                aria-label="API Documentation"
              >
                <Link
                  href="https://docs.heygen.com/docs/streaming-avatars-api"
                  target="_blank"
                >
                  <Book className="size-5" />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={12} className="bg-popover/95 backdrop-blur-sm">
              <p className="font-medium">API Documentation</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </aside>
      <div className="flex flex-col">
        <header className="sticky top-0 z-10 flex h-[60px] items-center gap-3 border-b border-border/80 bg-background/80 backdrop-blur-xl px-4 md:px-6">
          <div className="flex items-center gap-4 flex-1">
            {/* Mobile menu button */}
            <Drawer>
              <DrawerTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden h-10 w-10 rounded-xl">
                  <SquareTerminal className="size-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DrawerTrigger>
              <DrawerContent className="max-h-[85vh] glass">
                <DrawerHeader className="text-left pb-4">
                  <DrawerTitle className="flex items-center gap-2">
                    <Image src="/logo.png" alt="logo" width={24} height={24} className="rounded-md" />
                    <span>Avatar Playground</span>
                  </DrawerTitle>
                  <DrawerDescription>
                    Interactive Avatar Configuration
                  </DrawerDescription>
                </DrawerHeader>
                <div className="px-4 pb-4">
                  {/* Mobile navigation */}
                  <div className="grid gap-2 mb-6">
                    {navItems.map((item, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        className={cn(
                          "justify-start gap-3 h-12 rounded-xl",
                          selectedNavItem.ariaLabel === item.ariaLabel 
                            ? "bg-primary/15 text-primary" 
                            : "hover:bg-muted/80"
                        )}
                        onClick={() => handleNavItemClick(item)}
                      >
                        {item.icon}
                        <span className="font-medium">{item.label}</span>
                      </Button>
                    ))}
                  </div>
                  {selectedNavItem.content}
                </div>
              </DrawerContent>
            </Drawer>
            
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h1 className="text-lg md:text-xl font-semibold gradient-text">
                  {selectedNavItem.label}
                </h1>
                
                {/* Status indicators */}
                <div className="flex items-center gap-2">
                  {!isOnline && (
                    <span title="Offline">
                      <WifiOff className="size-4 text-destructive animate-pulse" />
                    </span>
                  )}
                  {hasErrors && (
                    <span title="System Errors">
                      <AlertTriangle className="size-4 text-warning animate-pulse" />
                    </span>
                  )}
                  {isOnline && !hasErrors && (
                    <span title="Online">
                      <Wifi className="size-4 text-success" />
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">
                Interactive Avatar Playground
                {!isOnline && (
                  <span className="text-destructive font-medium"> • Offline Mode</span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 md:gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-lg border-border/50 hover:bg-muted/80 transition-all duration-200 hidden sm:flex"
            >
              <Share className="size-4" />
            </Button>

            <ModeToggle />
          </div>
        </header>
        <main className="flex flex-1 flex-col overflow-auto p-4 md:p-6 lg:grid lg:grid-cols-3 lg:gap-6">
          {/* Desktop sidebar - hidden on mobile/tablet */}
          <div className="relative hidden lg:flex flex-col items-start gap-6">
            <div className="card-elevated w-full p-6 bg-surface-elevated/30">
              {selectedNavItem.content}
            </div>
          </div>
          
          {/* Main content area - full width on mobile/tablet, 2 columns on large screens */}
          <div className="relative flex flex-1 flex-col rounded-2xl lg:col-span-2 shadow-floating overflow-hidden bg-gradient-to-br from-surface-elevated/50 to-background/50 border border-border/50 min-h-[calc(100vh-140px)] md:min-h-[calc(100vh-160px)]">
            <div className="absolute inset-0 bg-repeating-radial-light opacity-30 [background-size:20px_20px] dark:bg-repeating-radial-dark" />
            
            <Badge
              variant="outline"
              className={cn(
                "absolute right-3 top-3 md:right-4 md:top-4 font-mono text-xs font-medium z-10 backdrop-blur-sm",
                mediaStreamActive 
                  ? "border-success/50 bg-success/10 text-success" 
                  : "border-muted/50 bg-muted/10 text-muted-foreground"
              )}
            >
              {mediaStreamActive ? (
                <div className="flex items-center space-x-1.5 md:space-x-2">
                  <div className="relative">
                    <svg
                      className="text-success animate-pulse"
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill="currentColor"
                        d="M6.343 4.938a1 1 0 0 1 0 1.415a8.003 8.003 0 0 0 0 11.317a1 1 0 1 1-1.414 1.414c-3.907-3.906-3.907-10.24 0-14.146a1 1 0 0 1 1.414 0m12.732 0c3.906 3.907 3.906 10.24 0 14.146a1 1 0 0 1-1.415-1.414a8.003 8.003 0 0 0 0-11.317a1 1 0 0 1 1.415-1.415M9.31 7.812a1 1 0 0 1 0 1.414a3.92 3.92 0 0 0 0 5.544a1 1 0 1 1-1.415 1.414a5.92 5.92 0 0 1 0-8.372a1 1 0 0 1 1.415 0m6.958 0a5.92 5.92 0 0 1 0 8.372a1 1 0 0 1-1.414-1.414a3.92 3.92 0 0 0 0-5.544a1 1 0 0 1 1.414-1.414m-4.186 2.77a1.5 1.5 0 1 1 0 3a1.5 1.5 0 0 1 0-3"
                      />
                    </svg>
                    <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 md:w-2 md:h-2 bg-success rounded-full animate-ping" />
                  </div>
                  <span className="text-xs">Live</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 md:space-x-2">
                  <svg
                    className="text-muted-foreground"
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M3.28 2.22a.75.75 0 1 0-1.06 1.06l2.203 2.203c-3.393 3.93-3.224 9.872.506 13.602a1 1 0 0 0 1.414-1.415a8.004 8.004 0 0 1-.501-10.768l1.52 1.52a5.92 5.92 0 0 0 .533 7.763A1 1 0 0 0 9.31 14.77a3.92 3.92 0 0 1-.513-4.913l1.835 1.836a1.503 1.503 0 0 0 1.45 1.889q.201 0 .388-.051l8.25 8.25a.75.75 0 1 0 1.06-1.061zm15.748 13.626l1.462 1.462c2.414-3.861 1.942-9.012-1.415-12.37a1 1 0 1 0-1.415 1.415a8.01 8.01 0 0 1 1.368 9.493m-3.098-3.098l1.591 1.591a5.92 5.92 0 0 0-1.253-6.527a1 1 0 1 0-1.414 1.414a3.92 3.92 0 0 1 1.076 3.522"
                    />
                  </svg>
                  <span className="text-xs">Offline</span>
                </div>
              )}
            </Badge>
            
            <div className="flex-1 relative z-[1] p-4 md:p-6">
              <MediaPlayer />
            </div>
            
            <div className="relative z-[1] p-4 md:p-6 md:pt-0">
              <Chat />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
