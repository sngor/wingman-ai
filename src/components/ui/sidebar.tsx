"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { PanelLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface SidebarContextProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  isMobile: boolean
}

const SidebarContext = React.createContext<SidebarContextProps | undefined>(
  undefined
)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}

interface SidebarProviderProps {
  children: React.ReactNode
  initialOpen?: boolean
}

function SidebarProvider({
  children,
  initialOpen = true,
}: SidebarProviderProps) {
  const [isOpen, setIsOpen] = React.useState(initialOpen)
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const contextValue = {
    isOpen,
    setIsOpen,
    isMobile,
  }

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
    </SidebarContext.Provider>
  )
}

const sidebarVariants = cva(
  "h-full flex-col bg-sidebar text-sidebar-foreground",
  {
    variants: {
      isMobile: {
        true: "w-72",
        false: "transition-all duration-300 ease-in-out",
      },
      isOpen: {
        true: "w-72",
        false: "w-14",
      },
    },
    compoundVariants: [
      {
        isMobile: false,
        isOpen: true,
        className: "w-72",
      },
      {
        isMobile: false,
        isOpen: false,
        className: "w-14",
      },
    ],
  }
)

const Sidebar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen, isMobile } = useSidebar()

  const desktopSidebar = (
    <div
      ref={ref}
      className={cn(sidebarVariants({ isOpen, isMobile }), "hidden md:flex", className)}
      {...props}
    />
  )

  const mobileSidebar = (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <PanelLeft />
          <span className="sr-only">Toggle Sidebar</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className={cn(sidebarVariants({isMobile: true}), className)} {...props} ref={ref} />
    </Sheet>
  )

  return isMobile ? mobileSidebar : desktopSidebar
})
Sidebar.displayName = "Sidebar"

const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen } = useSidebar()
  return (
    <div
      ref={ref}
      className={cn(
        "flex h-16 items-center px-4",
        !isOpen && "justify-center",
        className
      )}
      {...props}
    />
  )
})
SidebarHeader.displayName = "SidebarHeader"

const SidebarMenu = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex-1 overflow-y-auto", className)} {...props} />
))
SidebarMenu.displayName = "SidebarMenu"

const SidebarMenuItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    isActive?: boolean
    tooltip?: string
    asChild?: boolean
  }
>(({ className, children, isActive, tooltip, asChild, ...props }, ref) => {
  const { isOpen } = useSidebar()
  const Comp = asChild ? Slot : 'div';

  const content = (
    <Comp
      ref={ref}
      className={cn(
        "flex items-center gap-3 rounded-md p-2 text-sm font-medium",
        "transition-colors",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        !isOpen && "justify-center",
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  )

  if (!isOpen && tooltip) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent side="right">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return content
})
SidebarMenuItem.displayName = "SidebarMenuItem"


const SidebarMenuButton = React.forwardRef<
  HTMLButtonElement,
  ButtonProps & {
    isActive?: boolean
    tooltip?: string
  }
>(({ className, children, isActive, tooltip, ...props }, ref) => {
  const { isOpen } = useSidebar()

  const buttonContent = (
    <Button
      ref={ref}
      variant="ghost"
      className={cn(
        "flex w-full items-center gap-3 justify-start p-2 text-sm font-medium",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        !isOpen && "justify-center",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )

  if (!isOpen && tooltip) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
        <TooltipContent side="right">
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return buttonContent
})
SidebarMenuButton.displayName = "SidebarMenuButton"

const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("mt-auto border-t border-sidebar-border p-4", className)}
    {...props}
  />
))
SidebarFooter.displayName = "SidebarFooter"

// Dummy components for API compatibility with the old sidebar
const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, ...props }, ref) => {
  const { isMobile } = useSidebar();
  if (isMobile) {
    return (
      <SheetTrigger asChild>
        <Button ref={ref} variant="ghost" size="icon" className={cn("md:hidden", className)} {...props}>
          <PanelLeft />
        </Button>
      </SheetTrigger>
    )
  }
  return null;
});
SidebarTrigger.displayName = "SidebarTrigger";


const SidebarInset = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen, isMobile } = useSidebar();
  return (
    <div
      ref={ref}
      className={cn(
        "flex-1 transition-all duration-300 ease-in-out",
        !isMobile && (isOpen ? "md:ml-72" : "md:ml-14"),
        className
      )}
      {...props}
    />
  )
});
SidebarInset.displayName = "SidebarInset";


export {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
  SidebarTrigger,
  SidebarInset,
}
