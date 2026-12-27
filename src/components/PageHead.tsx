import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon } from "./icons";
import { Field } from "./ScrollFx";
import { delay } from "./Site";

/** Title block for the sub-pages. `back` is the parent page, the home page unless given. */
export function PageHead({
  title,
  children,
  back = { href: "/", label: "Home" },
}: {
  title: string;
  children: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <section className="page-head">
      <Field />
      <Link className="crumb mono rv" href={back.href}>
        <ArrowIcon />
        {back.label}
      </Link>
      <h1 className="h1p rv mask" style={delay(1)}>
        <span>{title}</span>
      </h1>
      <p className="page-sub rv" style={delay(2)}>
        {children}
      </p>
    </section>
  );
}
