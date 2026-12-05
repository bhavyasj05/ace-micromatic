import { ClipboardList, MailCheck, Smartphone } from 'lucide-react';
import { GETTING_STARTED_STEPS } from '../constants/portalData';

const STEP_ICONS = [ClipboardList, MailCheck, Smartphone];
const STEP_BADGE_COLORS = [
  'bg-brand-red text-white',
  'bg-brand-teal text-white',
  'bg-navy-900 text-white',
];

export function GettingStarted() {
  return (
    <section className="border-t border-slate-200 bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 border-l-4 border-brand-teal pl-3.5">
          <h2 className="text-lg font-semibold text-navy-900 sm:text-xl">
            Getting Started
          </h2>
          <p className="text-sm text-slate-600">
            Follow these three steps to obtain credentials and access the applications.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {GETTING_STARTED_STEPS.map((item, idx) => {
            const Icon = STEP_ICONS[idx];
            return (
              <div
                key={item.step}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-5"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${STEP_BADGE_COLORS[idx]}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-teal">
                      {item.step}
                    </p>
                    <h3 className="text-sm font-semibold text-navy-900 sm:text-base">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
