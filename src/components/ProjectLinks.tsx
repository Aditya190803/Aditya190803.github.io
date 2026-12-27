import type { Project } from "@/lib/data";
import { OutIcon } from "./icons";

const LINKS = [
  { key: "demo", label: "Live site" },
  { key: "github", label: "Code" },
  { key: "pypi", label: "PyPI" },
] as const;

export function ProjectLinks({
  project,
  className = "links",
}: {
  project: Project;
  className?: string;
}) {
  return (
    <div className={className}>
      {LINKS.map(({ key, label }) => {
        const href = project[key];
        return (
          href && (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener"
              aria-label={`${project.title}: ${label}`}
            >
              {label} <OutIcon />
            </a>
          )
        );
      })}
    </div>
  );
}
