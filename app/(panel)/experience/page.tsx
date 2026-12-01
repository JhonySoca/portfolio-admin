import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { sections } from "@/lib/sections";

export const metadata: Metadata = { title: "Experience" };

export default function Page() {
  return <ComingSoon section={sections[4]} />;
}
