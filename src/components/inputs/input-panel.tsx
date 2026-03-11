"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProjectGeneralSection } from "./sections/project-general";
import { CapExSection } from "./sections/capex-inputs";
import { OpExSection } from "./sections/opex-inputs";
import { RevenueSection } from "./sections/revenue-inputs";
import { ProductionSection } from "./sections/production-inputs";
import { FinancingSection } from "./sections/financing-inputs";
import { TaxSection } from "./sections/tax-inputs";
import { TaxEquitySection } from "./sections/tax-equity-inputs";
import { GeneralSection } from "./sections/general-inputs";
import { SECTION_HELP } from "@/lib/finance/help-texts";

const sections = [
  { value: "project", label: "Project", helpKey: "project", component: ProjectGeneralSection },
  { value: "capex", label: "CapEx", helpKey: "capex", component: CapExSection },
  { value: "opex", label: "OpEx", helpKey: "opex", component: OpExSection },
  { value: "revenue", label: "Revenue", helpKey: "revenue", component: RevenueSection },
  { value: "production", label: "Production", helpKey: "production", component: ProductionSection },
  { value: "financing", label: "Financing", helpKey: "financing", component: FinancingSection },
  { value: "tax-credits", label: "Tax Credits", helpKey: "tax", component: TaxSection },
  { value: "tax-equity", label: "Tax Equity", helpKey: "taxEquity", component: TaxEquitySection },
  { value: "general", label: "General", helpKey: "general", component: GeneralSection },
] as const;

const defaultOpen = sections.map((s) => s.value);

export function InputPanel() {
  return (
    <Accordion multiple defaultValue={defaultOpen}>
      {sections.map(({ value, label, helpKey, component: Section }) => {
        const help = SECTION_HELP[helpKey];
        return (
          <AccordionItem key={value} value={value} className="not-last:border-b not-last:border-[rgba(0,255,136,0.1)]">
            <AccordionTrigger className="font-mono text-xs uppercase tracking-widest text-[#e2e8f0]">{label}</AccordionTrigger>
            <AccordionContent>
              {help && (
                <p className="mb-3 text-xs text-muted-foreground font-mono">
                  {help.tooltip}
                  {help.source && (
                    <span className="ml-1 italic text-[#00d4ff]/60">
                      — {help.source}
                      {help.sourceYear && ` (${help.sourceYear})`}
                    </span>
                  )}
                </p>
              )}
              <Section />
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
