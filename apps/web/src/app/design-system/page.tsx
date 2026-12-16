import { ComponentKitSection } from '@/components/design-system/ComponentKitSection';
import { DesignTokensSection } from '@/components/design-system/DesignTokensSection';
import { ScreenBlueprintsShowcase } from '@/components/design-system/ScreenBlueprintsShowcase';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Badge } from '@/components/ui';

export default function DesignSystemPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />
      <main className="flex-1">
        <section className="resin-pour-bg border-b border-border-warm py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Badge tone="gold">Phase 01 Deliverable · Living Design System</Badge>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink-primary sm:text-5xl">
              Art Glamour Design System &amp; Screen Blueprints
            </h1>
            <p className="mt-3 max-w-2xl text-base text-ink-secondary">
              Complete color tokens, typography scale, accessible reusable components, and
              interactive screen blueprints implemented directly in Next.js + Tailwind CSS.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-20 px-4 py-14 sm:px-6 lg:px-8">
          <DesignTokensSection />
          <ComponentKitSection />
          <ScreenBlueprintsShowcase />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
