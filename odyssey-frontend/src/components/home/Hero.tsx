import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { MapPin, CalendarBlank } from '@phosphor-icons/react';
import { useAuth } from '@/contexts/AuthContext';

export default function Hero() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="relative overflow-hidden px-4 py-14 md:py-24">
      <div className="absolute inset-0 z-0 bg-[url('https://images.unsplash.com/photo-1488085061387-422e29b40080?q=70&w=1600&auto=format&fit=crop')] bg-cover bg-center opacity-[0.07] dark:opacity-[0.05]" />
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="space-y-6">
            <p className="eyebrow text-primary">Field notes &amp; route maps</p>
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[3.35rem]">
              Every mile deserves a story worth returning to
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Write photo-first entries from the road, pin every stop to an interactive map, and share trips publicly or keep them private.
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:gap-4">
              <Button size="lg" asChild>
                <Link to={isAuthenticated ? '/create' : '/register'}>
                  {isAuthenticated ? 'Write today’s entry' : 'Start your journal'}
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/explore">Browse public journals</Link>
              </Button>
            </div>
          </div>

          {/* Grounded editorial preview instead of rotated mockup tiles */}
          <div className="hidden lg:block">
            <div className="overflow-hidden rounded-2xl border border-border/80 bg-card" style={{ boxShadow: 'var(--shadow-card-hover)' }}>
              <div className="relative h-64 overflow-hidden bg-secondary">
                <img
                  src="https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?q=75&w=900&auto=format&fit=crop"
                  alt="Coastal cliffs at sunset"
                  width={900}
                  height={600}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-[1fr_auto] items-center gap-4 p-5">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-primary">
                      <MapPin weight="fill" className="h-3.5 w-3.5" aria-hidden="true" />
                      Amalfi Coast, Italy
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarBlank className="h-3.5 w-3.5" aria-hidden="true" />
                      Day 4 · 6 photos
                    </span>
                  </div>
                  <p className="font-display text-lg font-semibold leading-snug text-foreground">
                    Early ferry from Positano before the streets woke up
                  </p>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    Coffee on the pier while fishing boats cleared the harbour, then the coastal path north toward Ravello.
                  </p>
                </div>
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-secondary">
                  <img
                    src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=70&w=400&auto=format&fit=crop"
                    alt="Mountain lake along the route"
                    width={400}
                    height={300}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
