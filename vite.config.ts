/// <reference types="vitest/config" />
// https://vite.dev/config/

import { fileURLToPath } from "node:url";
import path from "path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { glob } from "glob";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import { libInjectCss } from "vite-plugin-lib-inject-css";
import tsconfigPaths from "vite-tsconfig-paths";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const IGNORE_STORIES = ["lib/**/*.stories.tsx", "lib/stories/**/*"];

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [
    tsconfigPaths(),
    libInjectCss(),
    react(),
    dts({
      include: ["lib"],
      exclude: IGNORE_STORIES,
      tsconfigPath: "./tsconfig.app.json",
    }),
  ],
  build: {
    minify: "esbuild",
    lib: {
      entry: {
        index: path.resolve(__dirname, "lib/index.ts"),
      },
      formats: ["es"],
    },
    assetsInlineLimit: 0,
    rollupOptions: {
      external: ["react", "react/jsx-runtime", "react-dom"],
      input: Object.fromEntries(
        glob
          .sync(["lib/**/!(*.d).{ts,tsx}", "lib/styles/*.css"], {
            ignore: IGNORE_STORIES,
          })
          .map((file) => [
            path.relative(
              "lib",
              file.substring(0, file.length - path.extname(file).length),
            ),
            path.resolve(__dirname, file),
          ]),
      ),
      output: {
        // for Next.js support
        // https://github.com/vitejs/vite/issues/1579
        intro: (chunk) => {
          if (chunk.facadeModuleId?.includes("/components/")) {
            return `"use client";`;
          }
          return "";
        },
        globals: {
          react: "React",
          "react/jsx-runtime": "react/jsx-runtime",
          "react-dom": "ReactDOM",
        },
      },
    },
    copyPublicDir: false,
  },
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(__dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              {
                browser: "chromium",
              },
            ],
          },
          setupFiles: [".storybook/vitest.setup.ts"],
        },
      },
    ],
  },
});
