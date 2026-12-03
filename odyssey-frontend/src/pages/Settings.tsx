import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import AccountLayout from '@/components/layout/AccountLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { THEME_FONTS, THEME_PALETTES, useTheme } from '@/contexts/ThemeContext';
import { ThemeMode } from '@/types';
import { Check, MapPin, Desktop, Moon, Sun, UserCircle, ShieldCheck, SignOut, Trash, WarningCircle, CircleNotch } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { authApi } from '@/services/api';
import { cn } from '@/lib/utils';

const Settings = () => {
  const { user, isLoading, logout, clearSession } = useAuth();
  const { theme, palette, font, setTheme, setPalette, setFont } = useTheme();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login', { state: { from: { pathname: '/settings' } } });
    }
  }, [user, isLoading, navigate]);

  const themeOptions: { value: ThemeMode; label: string; hint: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Light', hint: 'Bright paper for daytime reading', icon: <Sun className="h-4 w-4" /> },
    { value: 'dark', label: 'Dark', hint: 'Low-glare charcoal for night', icon: <Moon className="h-4 w-4" /> },
    { value: 'system', label: 'System', hint: 'Match your device setting', icon: <Desktop className="h-4 w-4" /> },
  ];

  const handleDeleteAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setDeleteError(null);
    try {
      setIsDeleting(true);
      await authApi.deleteAccount(deletePassword, deleteConfirmation);
      clearSession();
      toast({ description: 'Your account and its data have been deleted.' });
      navigate('/', { replace: true });
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete your account.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="route-loader" aria-hidden="true" />
      </div>
    );
  }

  return (
    <AccountLayout
      title="Preferences"
      description="Theme, account details, and irreversible actions for your Odyssey account."
    >
        <Tabs defaultValue="appearance" className="space-y-6">
          <TabsList className="w-full md:w-fit grid grid-cols-2 md:inline-flex">
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
          </TabsList>

          <TabsContent value="appearance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Colour mode</CardTitle>
                <CardDescription>Choose whether Odyssey uses light, dark, or your system appearance.</CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Colour mode">
                  {themeOptions.map((option) => {
                    const selected = theme === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setTheme(option.value)}
                        className={cn(
                          'flex flex-col items-start gap-3 rounded-xl border p-3.5 text-left transition-colors',
                          selected
                            ? 'border-primary bg-primary/5 ring-1 ring-primary'
                            : 'border-border bg-card hover:bg-secondary/60'
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-foreground">
                            {option.icon}
                          </span>
                          {selected && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{option.label}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground">{option.hint}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Palette</CardTitle>
                <CardDescription>Pick the paper tone and accent colours used across the whole app.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 p-5 pt-0">
                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Color palette">
                  {THEME_PALETTES.map((item) => {
                    const selected = palette === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setPalette(item.id)}
                        className={cn(
                          'flex flex-col items-start gap-3 rounded-xl border p-3.5 text-left transition-colors',
                          selected
                            ? 'border-primary bg-primary/5 ring-1 ring-primary'
                            : 'border-border bg-card hover:bg-secondary/60'
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="h-5 w-5 rounded-full border border-black/10"
                              style={{ backgroundColor: item.swatches.bgLight }}
                              title="Light paper"
                            />
                            <span
                              className="h-5 w-5 rounded-full border border-white/15"
                              style={{ backgroundColor: item.swatches.bgDark }}
                              title="Dark canvas"
                            />
                            <span
                              className="h-5 w-5 rounded-full"
                              style={{ backgroundColor: item.swatches.primary }}
                              title="Primary"
                            />
                            <span
                              className="h-5 w-5 rounded-full"
                              style={{ backgroundColor: item.swatches.accent }}
                              title="Accent"
                            />
                          </div>
                          {selected && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{item.label}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground">{item.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Typography</CardTitle>
                <CardDescription>Choose the heading and reading font pairing used across journals and navigation.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 p-5 pt-0">
                <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Font pairing">
                  {THEME_FONTS.map((item) => {
                    const selected = font === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setFont(item.id)}
                        className={cn(
                          'flex flex-col items-start gap-2.5 rounded-xl border p-3.5 text-left transition-colors',
                          selected
                            ? 'border-primary bg-primary/5 ring-1 ring-primary'
                            : 'border-border bg-card hover:bg-secondary/60'
                        )}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span
                            className="text-xl font-semibold leading-none"
                            style={{ fontFamily: item.displayFamily }}
                          >
                            Odyssey
                          </span>
                          {selected && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{item.label}</div>
                          <div className="text-xs font-medium text-muted-foreground" style={{ fontFamily: item.sansFamily }}>
                            {item.pairing}
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">{item.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live preview */}
                <div className="rounded-xl border border-border/80 bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1 font-medium text-accent">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          Kyoto, Japan
                        </span>
                        <span>·</span>
                        <span>4 min read</span>
                      </div>
                      <p className="font-display text-base font-semibold">
                        Morning mist along the Philosopher’s Path
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Stone bridges, temple lanterns, and quiet canals before sunrise.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                        #autumn
                      </span>
                      <span className="rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                        Read story
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>View and manage your basic account details.</CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <div className="settings-row">
                  <div className="settings-row-label">
                    <span className="settings-row-title">Name</span>
                  </div>
                  <div className="settings-row-control">
                    <span className="text-sm font-medium">{user.name}</span>
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-row-label">
                    <span className="settings-row-title">Email</span>
                  </div>
                  <div className="settings-row-control">
                    <span className="break-all text-sm font-medium">{user.email}</span>
                    {user.emailVerified ? (
                      <Badge variant="secondary">Verified</Badge>
                    ) : (
                      <Badge variant="destructive">Unverified</Badge>
                    )}
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-row-label">
                    <span className="settings-row-title">Member Since</span>
                  </div>
                  <div className="settings-row-control">
                    <span className="text-sm font-medium">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {!user.emailVerified && (
                  <Alert className="mt-4">
                    <WarningCircle className="h-4 w-4" />
                    <AlertDescription>
                      Your email is not verified. Publishing and commenting are locked until you confirm
                      the link sent to your inbox. Use the banner at the top of any page to resend it.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
              <CardFooter className="flex flex-col sm:flex-row items-start gap-2">
                <Button variant="outline" onClick={() => navigate('/profile')}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
                <Button variant="outline" onClick={() => navigate('/security')}>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Password &amp; Sessions
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="settings-row">
                  <div className="settings-row-label">
                    <span className="settings-row-title">Security</span>
                    <span className="settings-row-description">
                      Change your password and review the devices signed in to your account.
                    </span>
                  </div>
                  <div className="settings-row-control">
                    <Button variant="outline" asChild size="sm">
                      <Link to="/security">
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Open security settings
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-destructive/30">
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                  <Trash className="h-4 w-4 text-destructive" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  <CardDescription>Irreversible account actions.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <div className="settings-row">
                  <div className="settings-row-label">
                    <span className="settings-row-title flex items-center gap-2">
                      <SignOut className="h-4 w-4" aria-hidden="true" /> Logout
                    </span>
                    <span className="settings-row-description">
                      Sign out from your current session
                    </span>
                  </div>
                  <div className="settings-row-control">
                    <Button variant="outline" size="sm" onClick={() => void logout()}>
                      Logout
                    </Button>
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-row-label">
                    <span className="settings-row-title flex items-center gap-2 text-destructive">
                      <Trash className="h-4 w-4" aria-hidden="true" /> Delete Account
                    </span>
                    <span className="settings-row-description">
                      Permanently remove your account, journals, comments, and reactions.
                    </span>
                  </div>
                  {!showDelete && (
                    <div className="settings-row-control">
                      <Button variant="destructive" size="sm" onClick={() => setShowDelete(true)}>
                        Delete Account
                      </Button>
                    </div>
                  )}
                </div>

                {showDelete && (
                  <form onSubmit={handleDeleteAccount} className="space-y-3 border-t pt-4">
                    {deleteError && (
                      <Alert variant="destructive">
                        <AlertDescription>{deleteError}</AlertDescription>
                      </Alert>
                    )}
                    <div className="space-y-1.5">
                      <Label htmlFor="delete-password">Confirm your password</Label>
                      <Input
                        id="delete-password"
                        type="password"
                        autoComplete="current-password"
                        value={deletePassword}
                        onChange={(event) => setDeletePassword(event.target.value)}
                        disabled={isDeleting}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="delete-confirmation">
                        Type <span className="font-mono font-semibold">DELETE</span> to confirm
                      </Label>
                      <Input
                        id="delete-confirmation"
                        value={deleteConfirmation}
                        onChange={(event) => setDeleteConfirmation(event.target.value)}
                        placeholder="DELETE"
                        disabled={isDeleting}
                        required
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button type="submit" variant="destructive" disabled={isDeleting}>
                        {isDeleting ? (
                          <>
                            <CircleNotch className="mr-2 h-4 w-4 animate-spin" /> Deleting...
                          </>
                        ) : (
                          'Permanently delete account'
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isDeleting}
                        onClick={() => {
                          setShowDelete(false);
                          setDeletePassword('');
                          setDeleteConfirmation('');
                          setDeleteError(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
    </AccountLayout>
  );
};

export default Settings;
