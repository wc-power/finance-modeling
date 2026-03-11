"use client";

import { useModelStore } from "@/lib/store/model-store";
import { FieldGroup } from "@/components/shared/field-group";

export function ProjectGeneralSection() {
  const project = useModelStore((s) => s.inputs.project);
  const updateInputs = useModelStore((s) => s.updateInputs);

  return (
    <div className="space-y-0.5">
      <FieldGroup
        label="Project Size"
        value={project.nameplateMW}
        onChange={(v) => updateInputs((d) => { d.project.nameplateMW = v; })}
        unit="MW"
        min={0}
        step={10}
        tooltip="Total nameplate capacity in MW. Typical utility-scale: 50-500 MW (solar), 100-500 MW (wind), 50-300 MW (BESS)."
      />
      <FieldGroup
        label="Project Life"
        value={project.projectLifeYears}
        onChange={(v) => updateInputs((d) => { d.project.projectLifeYears = v; })}
        unit="years"
        min={1}
        max={40}
        step={1}
        tooltip="Expected operational lifetime. Source: NREL ATB 2024. Solar: 30-35 years, Wind: 25-30 years, BESS: 15-20 years (with augmentation)."
      />
      <FieldGroup
        label="Construction Period"
        value={project.constructionMonths}
        onChange={(v) => updateInputs((d) => { d.project.constructionMonths = v; })}
        unit="months"
        min={1}
        max={60}
        step={1}
        tooltip="Months from Notice to Proceed (NTP) to Commercial Operation Date (COD). Source: NREL ATB 2024. Solar: 6-18 mo, Wind: 12-24 mo, BESS: 6-12 mo."
      />
    </div>
  );
}
