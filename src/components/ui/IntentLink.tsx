"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

export default function IntentLink(props: ComponentProps<typeof Link>) {
  const [active, setActive] = useState(false);
  const prepare = () => setActive(true);
  return <Link {...props} prefetch={active ? true : "auto"} onMouseEnter={prepare} onFocus={prepare} onTouchStart={prepare} />;
}
