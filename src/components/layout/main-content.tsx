"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useUIStore } from "@/lib/store/ui-store";
import type { TabId } from "@/lib/store/ui-store";
import { DashboardTab } from "@/components/dashboard/dashboard-tab";
import { WaterfallsTab } from "@/components/waterfalls/waterfalls-tab";
import { TimeseriesTab } from "@/components/timeseries/timeseries-tab";
import { SensitivityTab } from "@/components/sensitivity/sensitivity-tab";
import { TablesTab } from "@/components/tables/tables-tab";

const TAB_ITEMS: { id: TabId; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "waterfalls", label: "Waterfalls" },
  { id: "timeseries", label: "Time Series" },
  { id: "sensitivity", label: "Sensitivity" },
  { id: "tables", label: "Tables" },
];

export function MainContent() {
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);

  return (
    <main className="flex-1 overflow-auto">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as TabId)}
        className="flex h-full flex-col"
      >
        <TabsList variant="line" className="mx-4 mt-3 border-b border-border/50">
          {TAB_ITEMS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="font-mono text-xs uppercase tracking-wider text-muted-foreground data-active:text-[#e2e8f0] after:bg-[#00ff88] after:shadow-[0_0_6px_rgba(0,255,136,0.4)]"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="flex-1 overflow-auto">
          <TabsContent value="dashboard">
            <DashboardTab />
          </TabsContent>
          <TabsContent value="waterfalls">
            <WaterfallsTab />
          </TabsContent>
          <TabsContent value="timeseries">
            <TimeseriesTab />
          </TabsContent>
          <TabsContent value="sensitivity">
            <SensitivityTab />
          </TabsContent>
          <TabsContent value="tables">
            <TablesTab />
          </TabsContent>
        </div>
      </Tabs>
    </main>
  );
}
