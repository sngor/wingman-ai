'use client';

import { useState, useEffect } from 'react';
import type { Checklist, ChecklistItem } from '@/lib/checklists';
import { Button } from '@/components/ui/button';
import { Check, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InteractiveChecklistProps {
  checklist: Checklist;
}

export function InteractiveChecklist({ checklist }: InteractiveChecklistProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  // Load checked state from local storage when the component mounts
  useEffect(() => {
    try {
      const storedChecked = localStorage.getItem(`checklist-state-${checklist.id}`);
      if (storedChecked) {
        setCheckedItems(new Set(JSON.parse(storedChecked)));
      }
    } catch (error) {
      console.error("Failed to load checklist state from localStorage", error);
    }
  }, [checklist.id]);

  // Save checked state to local storage whenever it changes
  useEffect(() => {
    try {
        localStorage.setItem(`checklist-state-${checklist.id}`, JSON.stringify(Array.from(checkedItems)));
    } catch (error) {
        console.error("Failed to save checklist state to localStorage", error);
    }
  }, [checkedItems, checklist.id]);

  const toggleItem = (itemId: string) => {
    setCheckedItems(prev => {
      const newChecked = new Set(prev);
      if (newChecked.has(itemId)) {
        newChecked.delete(itemId);
      } else {
        newChecked.add(itemId);
      }
      return newChecked;
    });
  };

  const handleReset = () => {
    setCheckedItems(new Set());
  }

  const allItemsCompleted = checkedItems.size === checklist.items.length;

  return (
    <div className="space-y-3">
        <div className="flex justify-between items-center mb-4">
            <div className="text-muted-foreground text-sm">
                {checkedItems.size} / {checklist.items.length} completed
            </div>
             <Button variant="ghost" size="sm" onClick={handleReset} disabled={checkedItems.size === 0}>
                <Undo2 className="mr-2 h-4 w-4" />
                Reset
            </Button>
        </div>
        <ul className="space-y-2">
            {checklist.items.map((item) => {
            const isChecked = checkedItems.has(item.id);
            return (
                <li
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={cn(
                    "flex items-center gap-4 rounded-lg border p-4 cursor-pointer transition-colors",
                    isChecked ? "bg-primary/10 border-primary/50" : "hover:bg-muted/50"
                )}
                >
                <div className={cn(
                    "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2",
                    isChecked ? "bg-primary border-primary text-primary-foreground" : "bg-transparent border-muted-foreground"
                )}>
                    {isChecked && <Check className="h-4 w-4" />}
                </div>
                <div className="flex-1">
                    <p className={cn("font-medium", isChecked && "line-through text-muted-foreground")}>{item.title}</p>
                    <p className={cn("text-sm text-muted-foreground", isChecked && "line-through")}>{item.action}</p>
                </div>
                </li>
            );
            })}
        </ul>
        {allItemsCompleted && (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-green-500/10 p-4 text-center text-green-400 border border-green-500/20">
                <Check className="h-5 w-5"/>
                <p className="font-semibold">Checklist complete!</p>
            </div>
        )}
    </div>
  );
}
