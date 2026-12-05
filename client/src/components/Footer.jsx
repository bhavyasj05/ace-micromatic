export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-navy-900 text-slate-200">
      <div className="flex h-0.5 w-full">
        <div className="w-1/4 bg-brand-red" />
        <div className="w-3/4 bg-brand-teal" />
      </div>
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <div className="rounded bg-white px-2.5 py-1.5">
            <img
              src="/ace-micromatic-logo.png"
              alt="Ace Micromatic Group"
              className="h-5 w-auto object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Ace Micromatic Group</p>
            <p className="text-xs text-slate-300">Order Management Access Portal</p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-1 text-xs text-slate-300 sm:items-end">
          <span className="inline-flex items-center rounded border border-brand-teal/50 bg-brand-teal/20 px-2.5 py-0.5 font-medium text-teal-100">
            For Authorized Employees Only
          </span>
          <p className="mt-1 text-slate-400">
            &copy; {currentYear} Ace Micromatic Group. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
