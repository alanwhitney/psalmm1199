"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { getLastPositionUrl } from "@/lib/last-position";

interface Props {
  className?: string;
  children: React.ReactNode;
}

const subscribe = () => () => {};

export default function LastPositionLink({ className, children }: Props) {
  // Cookie is only readable on the client; the server renders the default
  const href = useSyncExternalStore(subscribe, getLastPositionUrl, () => "/bible/PSA/119");

  return <Link href={href} className={className}>{children}</Link>;
}
