
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cva, type VariantProps } from "class-variance-authority"
import { PanelLeft, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface SidebarContextProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  navItems: NavItem[]
}

export type NavItem = {
  href: string;
  icon: React.ElementType;
  label: string;
}

const SidebarContext = React.createContext<SidebarContextProps | undefined>(
  undefined
)

export function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}

export function SidebarProvider({
  children,
  initialOpen = false,
  navItems,
}: {
  children: React.ReactNode
  initialOpen?: boolean
  navItems: NavItem[],
}) {
  const [isOpen, setIsOpen] = React.useState(initialOpen)
  return (
    <SidebarContext.Provider value={{ isOpen, setIsOpen, navItems }}>
      <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
    </SidebarContext.Provider>
  )
}

const sidebarVariants = cva("flex h-full flex-col bg-card text-foreground", {
  variants: {
    isOpen: {
      true: "w-72",
      false: "w-[52px]",
    },
  },
  defaultVariants: {
    isOpen: false,
  },
})

export const Sidebar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen } = useSidebar()
  return (
    <div
      ref={ref}
      className={cn(
        "hidden md:flex md:transition-all md:duration-300",
        sidebarVariants({ isOpen }),
        className
      )}
      {...props}
    />
  )
})
Sidebar.displayName = "Sidebar"

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen } = useSidebar()
  return (
    <div
      ref={ref}
      className={cn(
        "flex h-16 items-center border-b",
        isOpen ? "px-4" : "justify-center",
        className
      )}
      {...props}
    />
  )
})
SidebarHeader.displayName = "SidebarHeader"

export const SidebarMenu = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("flex-1", className)} {...props} />
})
SidebarMenu.displayName = "SidebarMenu"

const sidebarMenuItemVariants = cva(
  "flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
  {
    variants: {
      isOpen: {
        true: "justify-start px-3 py-2",
        false: "h-10 w-10 justify-center",
      },
      isActive: {
        true: "bg-accent text-accent-foreground",
        false:
          "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
      },
    },
    defaultVariants: {
      isOpen: false,
      isActive: false,
    },
  }
)

export const SidebarMenuItem = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> &
    Omit<VariantProps<typeof sidebarMenuItemVariants>, "isOpen"> & {
      tooltip?: string
    }
>(({ className, isActive, href, tooltip, ...props }, ref) => {
  const { isOpen } = useSidebar()

  const content = (
    <Link
      ref={ref}
      href={href || "#"}
      className={cn(sidebarMenuItemVariants({ isOpen, isActive }), className)}
      {...props}
    />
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

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("mt-auto border-t p-2", className)}
    {...props}
  />
))
SidebarFooter.displayName = "SidebarFooter"

export const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  Omit<React.ComponentPropsWithRef<typeof Button>, "asChild">
>(({ className, ...props }, ref) => {
  const [isMobile, setIsMobile] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const { isOpen, setIsOpen } = useSidebar()

  const handleToggle = () => {
    setIsOpen(!isOpen)
  }

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            ref={ref}
            variant="ghost"
            size="icon"
            className={cn("shrink-0", className)}
            {...props}
          >
            <PanelLeft />
            <span className="sr-only">Toggle Sidebar</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col p-0">
          <SheetHeader className="border-b p-4">
             <SheetTitle className="sr-only">Main Navigation</SheetTitle>
             <Link href="/" className="flex items-center gap-2 font-semibold">
              <PanelLeft className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold tracking-tight">Wingman AI</span>
            </Link>
          </SheetHeader>
          <div className="flex-1 p-2">
            <MobileNav close={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      className={cn("hidden shrink-0 md:flex", className)}
      onClick={handleToggle}
      {...props}
    >
      {isOpen ? <X /> : <PanelLeft />}
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
})
SidebarTrigger.displayName = "SidebarTrigger"

// Dummy components for API compatibility
export const SidebarInset = () => null

function MobileNav({ close }: { close: () => void }) {
  const { navItems } = useSidebar();
  const pathname = usePathname();
  
  return (
    <nav className="grid gap-2 text-lg font-medium">
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          onClick={close}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 transition-all",
            pathname.startsWith(item.href)
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
          )}
        >
          <item.icon className="h-5 w-5" />
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

// Ensure you export all the components you've defined.
export {
  type SidebarContextProps as SidebarProps,
  type VariantProps as SidebarVariantProps,
  sidebarVariants as sidebarItemVariants,
}
