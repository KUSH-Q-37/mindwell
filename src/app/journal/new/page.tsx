import { Suspense } from "react";
import { JournalFormView } from "@/components/forms/JournalFormView";

export default function NewJournalPage() {
  return (
    <Suspense>
      <JournalFormView />
    </Suspense>
  );
}
