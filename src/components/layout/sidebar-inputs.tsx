"use client";

import type { ReactNode } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useUIStore } from "@/lib/store/ui-store";

interface SidebarInputsProps {
  children: ReactNode;
}

export function SidebarInputs({ children }: SidebarInputsProps) {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-[360px] shrink-0 border-r border-border/50 bg-[#0f1219] lg:block relative">
        {/* Glowing green top line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-[#00ff88] shadow-[0_0_6px_rgba(0,255,136,0.4)]" />
        <ScrollArea className="h-full">
          <div className="p-4">{children}</div>
        </ScrollArea>
      </aside>

      {/* Mobile: hamburger trigger + sheet */}
      <div className="fixed bottom-4 left-4 z-40 lg:hidden">
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger
            render={<Button variant="outline" size="icon" />}
          >
            <Menu className="size-5" />
            <span className="sr-only">Open inputs</span>
          </SheetTrigger>
          <SheetContent side="left" className="w-[360px] p-0 bg-[#0f1219] border-r border-border/50">
            {/* Glowing green top line */}
            <div className="absolute top-0 left-0 right-0 h-px bg-[#00ff88] shadow-[0_0_6px_rgba(0,255,136,0.4)]" />
            <SheetHeader className="border-b border-border/50">
              <SheetTitle className="font-mono text-xs uppercase tracking-widest text-[#e2e8f0]">Model Inputs</SheetTitle>
            </SheetHeader>
            <ScrollArea className="h-[calc(100%-3.5rem)]">
              <div className="p-4">{children}</div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
