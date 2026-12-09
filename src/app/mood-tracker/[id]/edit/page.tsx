"use client";

import { use } from "react";
import { MoodFormView } from "@/components/forms/MoodFormView";

export default function EditMoodPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <MoodFormView editId={id} />;
}
