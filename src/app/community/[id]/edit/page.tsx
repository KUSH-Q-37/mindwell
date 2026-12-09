"use client";

import { use } from "react";
import { PostFormView } from "@/components/forms/PostFormView";

export default function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <PostFormView editId={id} />;
}
