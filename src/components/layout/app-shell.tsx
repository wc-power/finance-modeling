"use client";

import { Header } from "./header";
import { SidebarInputs } from "./sidebar-inputs";
import { MainContent } from "./main-content";
import { InputPanel } from "@/components/inputs/input-panel";

export function AppShell() {
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <SidebarInputs>
          <InputPanel />
        </SidebarInputs>
        <MainContent />
      </div>
    </div>
  );
}
