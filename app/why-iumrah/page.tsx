import type { Metadata } from "next";
import { WhyIumrahExperience } from "@/components/home/WhyIumrahExperience";

export const metadata: Metadata = {
  title: "Почему iumrah — индивидуальная Умра",
  description: "Сравнение индивидуальной и групповой умры: маршрут, личный гид, трансфер, прозрачность стоимости и поддержка.",
};
export default function Page(){return <WhyIumrahExperience/>;}
