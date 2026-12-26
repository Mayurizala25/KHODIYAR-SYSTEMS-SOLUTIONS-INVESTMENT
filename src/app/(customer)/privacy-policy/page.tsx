import { getSiteSettings } from "@/features/settings/siteSettings.server";
import { Container } from "@/components/ui/Container";


export default async function PrivacyPolicyPage() {
  const siteSettings = await getSiteSettings();
  const { privacyPolicyBadge, privacyPolicyTitle, privacyPolicyBody } = siteSettings.homepageContent;

  return (
    <Container className="py-10 sm:py-12">
      <article className="rounded-xl border border-border-subtle bg-brand-white p-6 shadow-xs sm:p-8">
        <span className="inline-block rounded-full bg-brand-red/10 px-3 py-1 text-xs font-semibold text-brand-red">
          {privacyPolicyBadge}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-brand-charcoal">
          {privacyPolicyTitle}
        </h1>
        <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-brand-charcoal/80">
          {privacyPolicyBody}
        </p>
      </article>
    </Container>
  );
}
