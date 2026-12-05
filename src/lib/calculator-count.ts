import { CALCULATORS } from "@/data/calculators";
import { US_STATES } from "@/data/states";
import { STATE_CALCULATORS } from "@/data/stateCalculators";

/** Total number of calculators listed in the sitemap (core + state-specific). */
export const TOTAL_CALCULATORS =
  CALCULATORS.length + US_STATES.length * STATE_CALCULATORS.length;
