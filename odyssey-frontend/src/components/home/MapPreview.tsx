import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from '@phosphor-icons/react';

const PLACES = [
  { x: 130, y: 155, label: 'Lisbon', date: 'May 04', d: '0s' },
  { x: 300, y: 92, label: 'Reykjavík', date: 'May 11', d: '0.35s' },
  { x: 475, y: 192, label: 'Petra', date: 'May 19', d: '0.7s' },
  { x: 655, y: 128, label: 'Kyoto', date: 'May 27', d: '1.05s' },
];

export default function MapPreview() {
  return (
    <section className="py-16">
      <div className="container">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          <div className="order-2 md:order-1">
            {/* Cartographic atlas panel: subtle contour strata, dashed route, and stop callout */}
            <div
              className="relative h-[380px] overflow-hidden rounded-2xl border border-border/80 bg-card"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <svg
                viewBox="0 0 800 320"
                className="h-full w-full"
                role="img"
                aria-label="A travel route crossing a map, with four pinned places"
              >
                {/* Soft topographic strata */}
                <path
                  d="M -20 260 Q 140 210 290 250 T 620 220 T 830 260 L 830 340 L -20 340 Z"
                  fill="hsl(var(--secondary) / 0.65)"
                />
                <path
                  d="M -20 80 Q 190 130 380 70 T 820 95 L 820 -20 L -20 -20 Z"
                  fill="hsl(var(--secondary) / 0.45)"
                />
                {/* Faint latitude / meridian arcs */}
                <g stroke="hsl(var(--border) / 0.7)" strokeWidth="1" fill="none">
                  <path d="M 0 90 Q 400 115 800 90" />
                  <path d="M 0 170 Q 400 195 800 170" />
                  <path d="M 0 250 Q 400 270 800 250" />
                  <line x1="200" y1="0" x2="200" y2="320" strokeDasharray="3 5" />
                  <line x1="400" y1="0" x2="400" y2="320" strokeDasharray="3 5" />
                  <line x1="600" y1="0" x2="600" y2="320" strokeDasharray="3 5" />
                </g>

                <path
                  d="M 130 155 C 205 220, 260 45, 300 92 S 405 255, 475 192 S 595 65, 655 128"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                  className="animate-route-dash"
                />

                {PLACES.map((place) => (
                  <g key={place.label} className="animate-pin-drop" style={{ animationDelay: place.d }}>
                    <circle cx={place.x} cy={place.y} r="12" fill="hsl(var(--accent) / 0.14)" />
                    <circle cx={place.x} cy={place.y} r="6" fill="hsl(var(--accent))" />
                    <circle cx={place.x} cy={place.y} r="2.2" fill="hsl(var(--card))" />
                    <text
                      x={place.x}
                      y={place.y - 17}
                      textAnchor="middle"
                      className="fill-foreground font-medium"
                      fontSize="12"
                    >
                      {place.label}
                    </text>
                    <text
                      x={place.x}
                      y={place.y + 24}
                      textAnchor="middle"
                      className="fill-muted-foreground"
                      fontSize="10"
                      fontFamily="ui-monospace, monospace"
                    >
                      {place.date}
                    </text>
                  </g>
                ))}
              </svg>

              <div className="absolute bottom-3.5 left-3.5 flex items-center gap-2 rounded-xl border border-border/80 bg-background/95 px-3 py-2 text-xs shadow-sm backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span className="font-medium text-foreground">4 stops pinned</span>
                <span className="text-muted-foreground">· Interactive Leaflet map</span>
              </div>
            </div>
          </div>

          <div className="order-1 md:order-2">
            <h2 className="mb-4 text-3xl font-semibold">Your travels on one map</h2>
            <p className="mb-6 text-lg text-muted-foreground">
              Every journal entry is pinned to where it happened. Open the map and follow the route you actually took.
            </p>
            <p className="mb-6 text-muted-foreground">
              Click a marker to open the entry for that place, or filter by country and date to focus on one journey.
            </p>
            <Button asChild>
              <Link to="/map" className="flex items-center">
                Open the map <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
