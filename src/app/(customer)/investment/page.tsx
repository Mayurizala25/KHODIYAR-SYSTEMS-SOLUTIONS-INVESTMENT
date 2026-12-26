import { getSiteSettings } from "@/features/settings/siteSettings.server";
import { InvestmentBanner } from "@/components/home/InvestmentBanner";
import { Container } from "@/components/ui/Container";

export const revalidate = 300;

export default async function InvestmentPage() {
  const siteSettings = await getSiteSettings();
  const { investmentPageTitle, investmentPageSubtitle } = siteSettings.homepageContent;

  return (
    <div className="bg-surface-muted/40 py-6 sm:py-10">
      <Container>
        <div className="mb-2 max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-red">
            {siteSettings.businessName} Investment
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-brand-charcoal sm:text-3xl">
            {investmentPageTitle}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-charcoal/70 sm:text-sm">
            {investmentPageSubtitle}
          </p>
        </div>
      </Container>
      <InvestmentBanner />
    </div>
  );
}
