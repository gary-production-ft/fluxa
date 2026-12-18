import React from "react";
export { generateStaticParams } from "@/lib/static-params";

export default function TopicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
