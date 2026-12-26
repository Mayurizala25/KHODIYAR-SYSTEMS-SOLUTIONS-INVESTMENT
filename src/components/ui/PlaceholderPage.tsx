import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/ui/Container";

interface PlaceholderPageProps {
  badge: string;
  title: string;
  description: string;
}

export function PlaceholderPage({
  badge,
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <Container className="py-12">
      <div className="rounded-xl border border-border-subtle bg-surface-muted p-8">
        <span className="inline-block rounded-full bg-brand-red/10 px-3 py-1 text-xs font-semibold text-brand-red">
          {badge}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-brand-charcoal">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-charcoal/75">
          {description}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-md bg-brand-red px-4 py-2 text-xs font-semibold text-brand-white hover:bg-brand-red-dark"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Homepage
        </Link>
      </div>
    </Container>
  );
}
