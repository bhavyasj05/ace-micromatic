import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export function Header({ onOpenRequestForm }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (event, targetId, openForm = false) => {
    setMobileMenuOpen(false);
    if (openForm) {
      event.preventDefault();
      onOpenRequestForm();
      return;
    }
    const element = document.getElementById(targetId);
    if (element) {
      event.preventDefault();
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navItems = [
    { label: 'Home', href: '#home', targetId: 'home', openForm: false },
    { label: 'Applications', href: '#applications', targetId: 'applications', openForm: false },
    { label: 'Request Access', href: '#request-access', targetId: 'request-access', openForm: true },
    { label: 'Help', href: '#help', targetId: 'help', openForm: false },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      {/* Tri-band corporate bar matching Ace Micromatic Red, Micromatic Teal, and Corporate Navy */}
      <div className="flex h-1 w-full">
        <div className="w-1/4 bg-brand-red" />
        <div className="w-2/4 bg-brand-teal" />
        <div className="w-1/4 bg-navy-900" />
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home', false)}
          className="flex min-w-0 items-center gap-3.5 focus:outline-none"
        >
          <img
            src="/ace-micromatic-logo.png"
            alt="Ace Micromatic Group"
            className="h-8 w-auto shrink-0 object-contain sm:h-9"
          />
          <span className="hidden h-7 w-px shrink-0 bg-slate-200 sm:block" aria-hidden="true" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-navy-900 sm:text-base">
              Order Management Access Portal
            </p>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden shrink-0 items-center gap-1 md:flex" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.targetId, item.openForm)}
              className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                item.openForm
                  ? 'ml-2 bg-brand-teal text-white shadow-sm hover:bg-brand-tealDark'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center rounded-md border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.targetId, item.openForm)}
                className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  item.openForm
                    ? 'mt-1 bg-brand-teal text-center text-white hover:bg-brand-tealDark'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
