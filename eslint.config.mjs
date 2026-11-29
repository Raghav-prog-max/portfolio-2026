import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/* eslint-config-next 16 ships native flat configs. Wrapping them in
   FlatCompat (the pre-16 setup) crashed config validation with a circular
   structure error before a single file was linted. */
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(["node_modules/**", ".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
