'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { focus } from '../lib/ui';

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/system-overview', label: 'System Overview' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/components', label: 'Components' },
  { href: '/about', label: 'About' },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const linkClass = (href) =>
    `rounded-md px-3 py-2 text-sm transition-colors hover:text-cyan ${focus} ${
      pathname === href ? 'text-cyan' : 'text-slate-300'
    }`;

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-navy-950/85 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className={`font-semibold tracking-tight ${focus}`}>
          Irrigation<span className="text-cyan">Diverter</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={linkClass(l.href)} aria-current={pathname === l.href ? 'page' : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className={`rounded-md p-2 text-slate-200 md:hidden ${focus}`}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <ul id="mobile-menu" className="border-t border-white/10 bg-navy-950 px-5 py-2 md:hidden">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className={`block py-3 text-base ${pathname === l.href ? 'text-cyan' : 'text-slate-200'}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
