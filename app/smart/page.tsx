import type { Metadata } from "next";
import { SmartConfigurator } from "@/components/smart/SmartConfigurator";
export const metadata: Metadata = {title:"Smart Configurator · Iumrah",description:"Build a personalised Umrah with published direct flights and live package pricing."};
export default function SmartPage() {return <SmartConfigurator/>;}
