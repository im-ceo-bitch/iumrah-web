import { ConfiguratorModeNav } from "@/components/generator/ConfiguratorModeNav";
import type { Metadata } from "next";
import { ManualConfigurator } from "@/components/manual/ManualConfigurator";
export const metadata: Metadata = { title: "Manual Configurator · iumrah", description:"Самостоятельно выберите прямые рейсы, отели, номера и услуги с обязательным серверным расчётом." };
export default function ManualPage(){return <><ConfiguratorModeNav active="manual"/><ManualConfigurator/></>;}
