import React from "react";
export { generateStaticParams } from "@/lib/static-params";

export default function ResultsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
