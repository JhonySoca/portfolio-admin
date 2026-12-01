import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { sections } from "@/lib/sections";

export const metadata: Metadata = { title: "Infrastructure" };

export default function Page() {
  return <ComingSoon section={sections[1]} />;
}
