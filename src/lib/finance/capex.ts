import type { ProjectInputs, CapExInputs, CapExBreakdown } from "./types";
import { KW_PER_MW } from "./constants";
import { calculateConstructionLoan } from "./construction";

export function calculateCapEx(
  project: ProjectInputs,
  capex: CapExInputs
): CapExBreakdown {
  const capacityKW = project.nameplateMW * KW_PER_MW;
  const toWatts = capacityKW * 1000;

  const componentDetail: Record<string, number> = {};

  let technologyCosts = 0;

  switch (project.technology) {
    case "solar":
      componentDetail["modules"] = capex.modules * toWatts;
      componentDetail["inverters"] = capex.inverters * toWatts;
      componentDetail["racking"] = capex.racking * toWatts;
      technologyCosts =
        componentDetail["modules"] +
        componentDetail["inverters"] +
        componentDetail["racking"];
      break;
    case "wind":
      componentDetail["turbines"] = capex.turbines * toWatts;
      componentDetail["towers"] = capex.towers * toWatts;
      technologyCosts =
        componentDetail["turbines"] + componentDetail["towers"];
      break;
    case "bess":
      componentDetail["batteryModules"] = capex.batteryModules * toWatts;
      componentDetail["powerConversionSystem"] =
        capex.powerConversionSystem * toWatts;
      technologyCosts =
        componentDetail["batteryModules"] +
        componentDetail["powerConversionSystem"];
      break;
  }

  componentDetail["balanceOfSystem"] = capex.balanceOfSystem * toWatts;
  componentDetail["interconnection"] = capex.interconnection * toWatts;
  componentDetail["development"] = capex.development * toWatts;

  const hardCosts =
    technologyCosts +
    componentDetail["balanceOfSystem"] +
    componentDetail["interconnection"];

  const softCosts = componentDetail["development"];

  const contingency = hardCosts * (capex.contingencyPercent / 100);

  const totalHardAndSoftCosts = hardCosts + softCosts + contingency;

  const loanResult = calculateConstructionLoan(capex, project, totalHardAndSoftCosts);
  const constructionFinancing = loanResult.totalFinancingCost;

  const totalCapex = hardCosts + softCosts + contingency + constructionFinancing;
  const perKW = totalCapex / capacityKW;

  return {
    componentDetail,
    hardCosts,
    softCosts,
    contingency,
    constructionFinancing,
    totalCapex,
    perKW,
  };
}
