import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["__tests__/**/*.test.ts"],
    restoreMocks: true,
    reporters: ["default", "junit"],
    outputFile: { junit: "test-results/junit-report.xml" },
  },
});
