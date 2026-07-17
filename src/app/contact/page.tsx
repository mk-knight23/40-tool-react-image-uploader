import type { Metadata } from "next";
import { Mail, Github, Bug } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { PageShell } from "@/components/layout/page-shell";
import { CONTACT_EMAIL, REPO_ISSUES_URL, REPO_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description:
    "How to reach the maintainer of MK VisualVault: email for direct questions, or a GitHub issue for bugs and feature requests.",
  path: "/contact",
});

const SECURITY_ADVISORY_URL = `${REPO_URL}/security/advisories/new`;

export default function ContactPage() {
  return (
    <PageShell
      title="Contact"
      intro="Questions, bugs, and ideas are all welcome. Pick whichever is easiest."
    >
      <div className="space-y-4">
        <ContactCard
          icon={Bug}
          title="Report a bug or request a feature"
          body="The best place for anything about how the tool works. Issues are public and get a faster response than email."
          href={REPO_ISSUES_URL}
          cta="Open a GitHub issue"
        />
        <ContactCard
          icon={Mail}
          title="Email the maintainer"
          body="For direct questions, partnerships, or anything you would rather not post in public."
          href={`mailto:${CONTACT_EMAIL}?subject=MK%20VisualVault`}
          cta={CONTACT_EMAIL}
        />
        <ContactCard
          icon={Github}
          title="Browse the source"
          body="Read the code, check open issues, or send a pull request. It is MIT-licensed and open to contributions."
          href={REPO_URL}
          cta="View the repository"
        />
      </div>

      <p className="mt-8 text-sm text-ink-muted">
        Found a security problem? Please report it privately through a{" "}
        <a
          href={SECURITY_ADVISORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-accent hover:underline"
        >
          GitHub security advisory
        </a>{" "}
        rather than a public issue, so it can be fixed before it is disclosed.
      </p>
    </PageShell>
  );
}

interface ContactCardProps {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string; "aria-hidden"?: boolean }>;
  title: string;
  body: string;
  href: string;
  cta: string;
}

function ContactCard({ icon: Icon, title, body, href, cta }: ContactCardProps) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="group flex gap-4 rounded-surface border border-line bg-surface p-5 shadow-1 hover:bg-surface-sunken"
    >
      <Icon size={22} strokeWidth={1.75} className="mt-0.5 shrink-0 text-accent" aria-hidden={true} />
      <div>
        <p className="font-semibold text-ink">{title}</p>
        <p className="mt-1 text-sm text-ink-muted">{body}</p>
        <p className="text-data mt-2 text-sm font-medium text-accent group-hover:underline">{cta}</p>
      </div>
    </a>
  );
}
