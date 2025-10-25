
import { cn } from "@/lib/utils"
import React from "react";

interface InfoBlockProps {
    label: string;
    value: string | React.ReactNode;
    icon?: React.ElementType;
    className?: string;
}

export function InfoBlock({ label, value, icon: Icon, className }: InfoBlockProps) {
    return (
        <div className={cn("flex flex-col gap-1 rounded-md border bg-background p-3", className)}>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                {Icon && <Icon className="h-3 w-3" />}
                {label}
            </div>
            <div className="text-sm font-semibold truncate">{value}</div>
        </div>
    )
}
