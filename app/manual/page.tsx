import { redirect } from "next/navigation";
/** Manual selections use the same price-sealed quote pipeline as the guided journey. */
export default function ManualPage() {redirect("/generator?mode=manual");}
