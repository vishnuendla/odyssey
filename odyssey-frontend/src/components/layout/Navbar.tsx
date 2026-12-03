import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Check, Desktop, Moon, Sun } from '@phosphor-icons/react';
import LogoMark from '@/components/brand/LogoMark';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { THEME_FONTS, THEME_PALETTES, useTheme } from '@/contexts/ThemeContext';
import type { ThemeMode } from '@/types';
import EmailVerificationBanner from '@/components/auth/EmailVerificationBanner';
import NotificationBell from '@/components/notifications/NotificationBell';

import { cn } from '@/lib/utils';

const desktopPill = ({ isActive }: { isActive: boolean }) =>
  cn('nav-pill-link', isActive && 'bg-secondary text-foreground');

const mobileLink = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-secondary'
  }`;

const MODE_OPTIONS: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Desktop },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, resolvedTheme, palette, font, setTheme, setPalette, setFont } = useTheme();

  return (
    <>
    <nav className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
      <div className="relative mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center">
          <Link to="/" className="flex flex-shrink-0 items-center" aria-label="Odyssey home">
            <LogoMark className="h-7 w-7" />
            <span className="ml-2 font-display text-lg font-semibold tracking-tight">Odyssey</span>
          </Link>
        </div>

        {/* Desktop menu — centered on the bar */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <div className="nav-pill-bar">
            <NavLink to="/explore" className={desktopPill}>
              Explore
            </NavLink>
            <NavLink to="/gallery" className={desktopPill}>
              Gallery
            </NavLink>
            <NavLink to="/map" className={desktopPill}>
              Map
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/timeline" className={desktopPill}>
                  Timeline
                </NavLink>
                <NavLink to="/journals" className={desktopPill}>
                  Journals
                </NavLink>
              </>
            ) : null}
          </div>
        </div>

        {/* Right cluster — consistent h-9 controls */}
        <div className="flex items-center gap-1">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full" aria-label="Account menu">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user?.avatar} alt={user?.name} />
                      <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/bookmarks">Saved Journals</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/notifications">Notifications</Link>
                  </DropdownMenuItem>
                  {user?.role === 'ADMIN' && (
                    <DropdownMenuItem asChild>
                      <Link to="/admin">Moderation</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link to="/settings">Settings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden items-center gap-1 md:flex">
              <Button variant="ghost" className="h-9 px-3" asChild>
                <Link to="/login">Log in</Link>
              </Button>
              <Button className="h-9 px-3" asChild>
                <Link to="/register">Sign up</Link>
              </Button>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hidden h-9 w-9 md:inline-flex"
                aria-label="Appearance and theme"
              >
                {resolvedTheme === 'dark' ? (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52" align="end">
              <DropdownMenuLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Appearance
              </DropdownMenuLabel>
              {MODE_OPTIONS.map(({ value, label, icon: Icon }) => (
                <DropdownMenuItem
                  key={value}
                  onClick={() => setTheme(value)}
                  className="justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    {label}
                  </span>
                  {theme === value && <Check className="h-4 w-4 text-primary" />}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Palette
              </DropdownMenuLabel>
              {THEME_PALETTES.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  onClick={() => setPalette(item.id)}
                  className="justify-between"
                >
                  <span className="flex items-center gap-2">
                    <span className="flex -space-x-1">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-border"
                        style={{ backgroundColor: item.swatches.primary }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-border"
                        style={{ backgroundColor: item.swatches.accent }}
                      />
                    </span>
                    {item.label}
                  </span>
                  {palette === item.id && <Check className="h-4 w-4 text-primary" />}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Typography
              </DropdownMenuLabel>
              {THEME_FONTS.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  onClick={() => setFont(item.id)}
                  className="justify-between"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="w-5 text-center text-sm font-semibold"
                      style={{ fontFamily: item.displayFamily }}
                    >
                      Aa
                    </span>
                    {item.label}
                  </span>
                  {font === item.id && <Check className="h-4 w-4 text-primary" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile menu button — morphing hamburger */}
          <div className="flex items-center pl-1 md:hidden">
            <label className="nav-burger" aria-label="Toggle menu">
              <input
                type="checkbox"
                checked={isOpen}
                onChange={(event) => setIsOpen(event.target.checked)}
                aria-expanded={isOpen}
              />
              <span></span>
              <span></span>
              <span></span>
            </label>
          </div>
        </div>
      </div>

      {/* Mobile menu — a clean sheet under the bar */}
      {isOpen && (
        <div className="border-t border-border/70 bg-background/95 backdrop-blur-md md:hidden">
          <div className="space-y-1 px-4 pb-4 pt-2">
            <NavLink to="/explore" className={mobileLink} onClick={() => setIsOpen(false)}>
              Explore
            </NavLink>
            <NavLink to="/gallery" className={mobileLink} onClick={() => setIsOpen(false)}>
              Gallery
            </NavLink>
            <NavLink to="/map" className={mobileLink} onClick={() => setIsOpen(false)}>
              Map
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/timeline" className={mobileLink} onClick={() => setIsOpen(false)}>
                  Timeline
                </NavLink>
                <NavLink to="/journals" className={mobileLink} onClick={() => setIsOpen(false)}>
                  My Journals
                </NavLink>
                <NavLink to="/bookmarks" className={mobileLink} onClick={() => setIsOpen(false)}>
                  Saved Journals
                </NavLink>
                <NavLink to="/profile" className={mobileLink} onClick={() => setIsOpen(false)}>
                  Profile
                </NavLink>
                <NavLink to="/notifications" className={mobileLink} onClick={() => setIsOpen(false)}>
                  Notifications
                </NavLink>
                {user?.role === 'ADMIN' && (
                  <NavLink to="/admin" className={mobileLink} onClick={() => setIsOpen(false)}>
                    Moderation
                  </NavLink>
                )}
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="space-y-2 px-3 py-2">
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/login" onClick={() => setIsOpen(false)}>Log in</Link>
                </Button>
                <Button className="w-full" asChild>
                  <Link to="/register" onClick={() => setIsOpen(false)}>Sign up</Link>
                </Button>
              </div>
            )}

            <div className="mt-2 space-y-2 border-t border-border/60 px-3 pt-3">
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-secondary/70 p-1">
                {MODE_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTheme(value)}
                    aria-pressed={theme === value}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors',
                      theme === value
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {THEME_PALETTES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPalette(item.id)}
                    aria-pressed={palette === item.id}
                    className={cn(
                      'flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors',
                      palette === item.id
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border/70 bg-card text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.swatches.primary }}
                    />
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {THEME_FONTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFont(item.id)}
                    aria-pressed={font === item.id}
                    className={cn(
                      'flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors',
                      font === item.id
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border/70 bg-card text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span style={{ fontFamily: item.displayFamily }}>Aa</span>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
    <EmailVerificationBanner />
    </>
  );
}
