import { ConfiguratorModeNav } from "@/components/generator/ConfiguratorModeNav";
import { AppShell } from "@/components/app/AppShell";
import { FixedDatesGenerator } from "@/components/generator/FixedDatesGenerator";

export default function GeneratorPage() {
  return <AppShell><ConfiguratorModeNav active="official"/><FixedDatesGenerator /></AppShell>;
}
