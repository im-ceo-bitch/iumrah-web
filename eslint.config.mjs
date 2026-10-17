import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.{ts,tsx,js,jsx}", "components/**/*.{ts,tsx,js,jsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["lucide-react", "lucide-react/*"], message: "Iumrah UI uses Cupertino Symbols only. Import Symbol from @/components/design/Symbol." },
            { group: ["@heroicons/react", "@heroicons/react/*"], message: "Iumrah UI uses Cupertino Symbols only." },
            { group: ["@mui/icons-material", "@mui/icons-material/*"], message: "Iumrah UI uses Cupertino Symbols only." },
            { group: ["react-icons", "react-icons/*"], message: "Iumrah UI uses Cupertino Symbols only." },
            { group: ["@fortawesome/*"], message: "Iumrah UI uses Cupertino Symbols only." }
          ]
        }
      ]
    }
  },
  {
    files: ["app/**/*.{ts,tsx,js,jsx}", "components/**/*.{ts,tsx,js,jsx}"],
    ignores: ["app/design-lab/**", "components/design-system/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["lucide-react", "lucide-react/*", "@heroicons/react", "@heroicons/react/*", "@mui/icons-material", "@mui/icons-material/*", "react-icons", "react-icons/*", "@fortawesome/*"], message: "Iumrah UI uses Cupertino Symbols only." },
            { group: ["@/components/design-system", "@/components/design-system/*"], message: "Legacy design-lab components are not allowed in product UI. Use @/components/public-ui or @/components/ui." }
          ]
        }
      ]
    }
  },
  {
    files: ["scripts/**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  globalIgnores([
    ".next/**",
    ".open-next/**",
    ".wrangler/**",
    "out/**",
    "build/**",
    "next-env.d.ts"
  ])
]);

export default eslintConfig;
