import React from "react";

export function generateStaticParams() {
  return [
    { battleId: "boss-dart-guardian" },
    { battleId: "boss-collection-sentinel" },
  ];
}

export default function BossLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
