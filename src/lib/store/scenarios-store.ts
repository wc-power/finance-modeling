import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ModelInputs } from "@/lib/finance/types";

export interface SavedScenario {
  id: string;
  name: string;
  description: string;
  inputs: ModelInputs;
  savedAt: number;
}

interface ScenariosStore {
  scenarios: SavedScenario[];
  saveScenario: (name: string, description: string, inputs: ModelInputs) => void;
  loadScenario: (id: string) => ModelInputs | null;
  deleteScenario: (id: string) => void;
  renameScenario: (id: string, name: string) => void;
  exportScenario: (id: string) => string;
  importScenario: (json: string) => boolean;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export const useScenariosStore = create<ScenariosStore>()(
  persist(
    (set, get) => ({
      scenarios: [],

      saveScenario: (name: string, description: string, inputs: ModelInputs) => {
        const scenario: SavedScenario = {
          id: generateId(),
          name,
          description,
          inputs: structuredClone(inputs),
          savedAt: Date.now(),
        };
        set((state) => ({
          scenarios: [...state.scenarios, scenario],
        }));
      },

      loadScenario: (id: string) => {
        const scenario = get().scenarios.find((s) => s.id === id);
        return scenario ? structuredClone(scenario.inputs) : null;
      },

      deleteScenario: (id: string) => {
        set((state) => ({
          scenarios: state.scenarios.filter((s) => s.id !== id),
        }));
      },

      renameScenario: (id: string, name: string) => {
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === id ? { ...s, name } : s
          ),
        }));
      },

      exportScenario: (id: string) => {
        const scenario = get().scenarios.find((s) => s.id === id);
        if (!scenario) return "";
        return JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            technology: scenario.inputs.project.technology,
            name: scenario.name,
            inputs: scenario.inputs,
          },
          null,
          2
        );
      },

      importScenario: (json: string) => {
        try {
          const data = JSON.parse(json);
          if (!data.inputs?.project?.technology) return false;

          const scenario: SavedScenario = {
            id: generateId(),
            name: data.name || "Imported Scenario",
            description: `Imported on ${new Date().toLocaleDateString()}`,
            inputs: data.inputs,
            savedAt: Date.now(),
          };
          set((state) => ({
            scenarios: [...state.scenarios, scenario],
          }));
          return true;
        } catch {
          return false;
        }
      },
    }),
    {
      name: "re-finance-scenarios",
    }
  )
);
