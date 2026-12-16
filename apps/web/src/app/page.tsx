import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { StorytellingLanding } from '@/components/storytelling/StorytellingLanding';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <StorytellingLanding />
      </main>
      <SiteFooter />
    </div>
  );
}
