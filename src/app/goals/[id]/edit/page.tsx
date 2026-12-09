"use client";

import { use } from "react";
import { GoalFormView } from "@/components/forms/GoalFormView";

export default function EditGoalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <GoalFormView editId={id} />;
}
