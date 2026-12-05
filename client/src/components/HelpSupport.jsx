import { useState } from 'react';
import { ChevronDown, Clock, Headphones, Mail, Phone } from 'lucide-react';
import { FAQ_ITEMS } from '../constants/portalData';

export function HelpSupport({ supportContact }) {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  const hasEmail = Boolean(supportContact?.email);
  const hasPhone = Boolean(supportContact?.phone);
  const hasHours = Boolean(supportContact?.hours);
  const teamName =
    supportContact?.teamName || 'Ace Micromatic Group – IT & OMS Support';

  return (
    <section id="help" className="border-t border-slate-200 bg-slate-50/70 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Expandable FAQ */}
          <div className="lg:col-span-8">
            <div className="border-l-4 border-navy-900 pl-3.5">
              <h2 className="text-lg font-semibold text-navy-900 sm:text-xl">
                Help and Support
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Frequently asked questions regarding POP Mobile App, OMS Web, and access
                requests.
              </p>
            </div>

            <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              {FAQ_ITEMS.map((item, index) => {
                const isExpanded = openIndex === index;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => toggleItem(index)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-navy-900 transition-colors hover:bg-slate-50"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isExpanded ? 'rotate-180 text-brand-teal' : ''
                        }`}
                      />
                    </button>
                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-brand-tealLight/30 px-5 py-3.5 text-sm leading-relaxed text-slate-700">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Configurable Official IT Support Contact */}
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="h-1 w-full bg-brand-teal" />
              <div className="p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-brand-teal/20 bg-brand-tealLight text-brand-teal">
                    <Headphones className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-teal">
                      Official Support
                    </p>
                    <h3 className="text-base font-semibold text-navy-900">
                      IT &amp; OMS Support Desk
                    </h3>
                  </div>
                </div>

                <p className="mt-4 text-sm font-medium text-navy-900">{teamName}</p>

                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  {hasEmail && (
                    <div className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                      <div>
                        <p className="text-xs font-medium text-slate-500">Official Email</p>
                        <a
                          href={`mailto:${supportContact.email}`}
                          className="font-medium text-navy-900 hover:text-brand-teal hover:underline"
                        >
                          {supportContact.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {hasPhone && (
                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                      <div>
                        <p className="text-xs font-medium text-slate-500">Support Desk</p>
                        <a
                          href={`tel:${supportContact.phone.replace(/\s+/g, '')}`}
                          className="font-medium text-navy-900 hover:text-brand-teal hover:underline"
                        >
                          {supportContact.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {hasHours && (
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                      <div>
                        <p className="text-xs font-medium text-slate-500">Support Hours</p>
                        <p className="text-slate-700">{supportContact.hours}</p>
                      </div>
                    </div>
                  )}

                  {!hasEmail && !hasPhone && (
                    <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                      For credential status, installation assistance, or technical support,
                      please contact your plant ISG / OMS administrator through your internal
                      corporate directory. (Official support email and phone can be configured
                      via <code className="font-mono text-navy-900">SUPPORT_EMAIL</code> and{' '}
                      <code className="font-mono text-navy-900">SUPPORT_PHONE</code> in the
                      server environment.)
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
