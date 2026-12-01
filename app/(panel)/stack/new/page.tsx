import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import StackForm from "../StackForm";
import { saveStack } from "../actions";

export const metadata: Metadata = { title: "Nueva tecnología" };

export default function NewStackPage() {
  return (
    <>
      <PageHeader title="Nueva tecnología" description="Se agregará al final de la lista." />
      <StackForm action={saveStack.bind(null, null)} />
    </>
  );
}
