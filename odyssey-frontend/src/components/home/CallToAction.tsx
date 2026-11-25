import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { journalApi } from '@/services/api';

export default function CallToAction() {
  const { isAuthenticated } = useAuth();
  const [journalCount, setJournalCount] = useState<number | null>(null);

  useEffect(() => {
    const fetchJournals = async () => {
      try {
        if (isAuthenticated) {
          const data = await journalApi.getUserJournals();
          setJournalCount(data.length);
        }
      } catch (error) {
        console.error('Error fetching journals:', error);
        setJournalCount(0);
      }
    };

    fetchJournals();
  }, [isAuthenticated]);

  const ctaText = () => {
    if (!isAuthenticated) return 'Create an account';
    if (journalCount === null) return 'Loading…';
    if (journalCount === 0) return 'Write your first entry';
    return 'Write another entry';
  };

  const isLoadingCount = isAuthenticated && journalCount === null;

  return (
    <section className="py-16">
      <div className="container">
        <div
          className="mx-auto max-w-3xl rounded-2xl border border-border/80 bg-card px-6 py-12 text-center"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="mb-4 text-3xl font-semibold">Put your next trip on the map</h2>

          <p className="mx-auto mb-6 max-w-xl text-lg text-muted-foreground">
            Write entries as you travel, pin each place and share the story when you are ready.
          </p>

          {isAuthenticated && journalCount !== null && (
            <p className="mb-6 text-sm text-muted-foreground">
              You have written {journalCount} {journalCount === 1 ? 'entry' : 'entries'} so far
            </p>
          )}

          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            {isLoadingCount ? (
              <Button size="lg" disabled>
                {ctaText()}
              </Button>
            ) : (
              <Button size="lg" asChild>
                <Link to={isAuthenticated ? '/create' : '/register'}>
                  {ctaText()}
                </Link>
              </Button>
            )}

            <Button size="lg" variant="outline" asChild>
              <Link to="/explore">Explore journals</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
