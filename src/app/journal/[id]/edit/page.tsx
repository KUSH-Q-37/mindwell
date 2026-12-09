"use client";

import { Suspense, use } from "react";
import { JournalFormView } from "@/components/forms/JournalFormView";

export default function EditJournalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense>
      <JournalFormView editId={id} />
    </Suspense>
  );
}
