import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { ModelInputs, ModelResults, Technology } from "@/lib/finance/types";
import { getDefaultInputs } from "@/lib/finance/defaults";
import { runModel } from "@/lib/finance/engine";

interface ModelStore {
  inputs: ModelInputs;
  results: ModelResults | null;
  setTechnology: (tech: Technology) => void;
  updateInputs: (updater: (draft: ModelInputs) => void) => void;
  loadInputs: (newInputs: ModelInputs) => void;
  recalculate: () => void;
  resetToDefaults: () => void;
}

const useModelStore = create<ModelStore>()(
  immer((set, get) => ({
    inputs: getDefaultInputs("solar"),
    results: runModel(getDefaultInputs("solar")),

    setTechnology: (tech: Technology) => {
      const defaults = getDefaultInputs(tech);
      set((state) => {
        state.inputs = defaults;
        state.results = runModel(defaults);
      });
    },

    updateInputs: (updater: (draft: ModelInputs) => void) => {
      set((state) => {
        updater(state.inputs);
        state.results = runModel(state.inputs);
      });
    },

    loadInputs: (newInputs: ModelInputs) => {
      set((state) => {
        state.inputs = newInputs;
        state.results = runModel(newInputs);
      });
    },

    recalculate: () => {
      const { inputs } = get();
      set((state) => {
        state.results = runModel(inputs);
      });
    },

    resetToDefaults: () => {
      const { inputs } = get();
      const defaults = getDefaultInputs(inputs.project.technology);
      set((state) => {
        state.inputs = defaults;
        state.results = runModel(defaults);
      });
    },
  }))
);

export { useModelStore };
export type { ModelStore };
