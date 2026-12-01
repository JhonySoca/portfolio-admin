import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import StackForm from "../StackForm";
import { saveStack } from "../actions";
import { createClient } from "@/lib/supabase/server";
import type { Stack } from "@/lib/types";

export const metadata: Metadata = { title: "Editar tecnología" };

export default async function EditStackPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.from("stacks").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  const stack = data as Stack;

  return (
    <>
      <PageHeader title="Editar tecnología" description={stack.name} />
      <StackForm stack={stack} action={saveStack.bind(null, id)} />
    </>
  );
}
