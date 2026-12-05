import { ShieldCheck } from 'lucide-react';

export function WelcomeSection() {
  return (
    <section id="home" className="border-b border-slate-200 bg-slate-50/80">
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-11 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-teal/25 bg-white px-3 py-1 text-xs font-semibold text-brand-tealDark shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-teal" />
            <span>Ace Micromatic Group • Authorized Employee Portal</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl lg:text-[2rem]">
            Welcome to Order Management
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Access the POP mobile application, OMS web application and request new login
            credentials from a single platform.
          </p>
        </div>
      </div>
    </section>
  );
}
