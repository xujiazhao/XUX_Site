"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

// Only projects listed in both collections need to read the entry point.
export function ArchiveBreadcrumbs({ archive, project }: { archive: ReactNode; project: ReactNode }) {
  return useSearchParams().get("from") === "visual" ? archive : project;
}
