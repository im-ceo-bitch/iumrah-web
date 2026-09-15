"use client";

import { useParams } from "next/navigation";
import { PackageDetailPage } from "@/components/flights/PackageDetailPage";

export default function FlightPackagePage() {
  const params = useParams<{ id: string }>();
  const packageId = decodeURIComponent(String(params.id ?? ""));
  return <PackageDetailPage packageId={packageId} />;
}
