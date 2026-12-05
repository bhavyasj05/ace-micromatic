import {
  Download,
  ExternalLink,
  KeyRound,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { OMS_WEB_URL, POP_APK_DOWNLOAD_URL } from '../constants/portalData';

export function ApplicationCards({ onOpenRequestForm }) {
  return (
    <section id="applications" className="bg-white py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-1 border-l-4 border-brand-teal pl-3.5">
          <h2 className="text-lg font-semibold text-navy-900 sm:text-xl">
            Application Access
          </h2>
          <p className="text-sm text-slate-600">
            Select an application or submit a login credentials request below.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {/* Card 1: POP Mobile Application */}
          <article className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className="h-1 w-full bg-brand-teal" />
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md border border-brand-teal/20 bg-brand-tealLight text-brand-teal">
                    <Smartphone className="h-6 w-6" />
                  </div>
                  <span className="inline-flex items-center rounded border border-brand-teal/25 bg-brand-tealLight px-2.5 py-0.5 text-xs font-medium text-brand-tealDark">
                    Available for Android
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-navy-900">
                  POP Mobile Application
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Download and install the POP Android application to access order management
                  activities, assembly milestones, machine details and dispatch information.
                </p>

                {/* Functional QR Code */}
                <div className="mt-5 flex items-center gap-4 rounded-md border border-slate-200 bg-slate-50/80 p-3.5">
                  <div className="shrink-0 rounded border border-slate-200 bg-white p-2">
                    <QRCodeSVG
                      value={POP_APK_DOWNLOAD_URL}
                      size={90}
                      level="M"
                      bgColor="#ffffff"
                      fgColor="#0b2239"
                      title="QR Code to download POP Android APK"
                    />
                  </div>
                  <div className="text-xs leading-relaxed text-slate-600">
                    <p className="font-semibold text-navy-900">Scan to Download APK</p>
                    <p className="mt-1">
                      Scan with your Android camera to download the POP installer directly.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-2">
                <a
                  href={POP_APK_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-brand-teal px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-tealDark focus:outline-none focus:ring-2 focus:ring-brand-teal focus:ring-offset-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Android App</span>
                </a>
              </div>
            </div>
          </article>

          {/* Card 2: OMS Web Application */}
          <article className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className="h-1 w-full bg-navy-900" />
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md border border-navy-200 bg-navy-50 text-navy-900">
                    <Monitor className="h-6 w-6" />
                  </div>
                  <span className="inline-flex items-center rounded border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    Web Application
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-navy-900">
                  OMS Web Application
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Access the Order Management System to manage and monitor orders, production
                  activities, material availability and operational reports.
                </p>

                <div className="mt-5 rounded-md border border-slate-200 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-navy-900">Direct Portal Access</p>
                  <p className="mt-1">
                    Launches the OMS dashboard in a new browser tab. Requires authorized OMS
                    employee login credentials.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-2">
                <a
                  href={OMS_WEB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-navy-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-900 focus:ring-offset-2"
                >
                  <span>Open OMS Web</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </article>

          {/* Card 3: Request New Login Credentials */}
          <article className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className="h-1 w-full bg-brand-red" />
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md border border-brand-red/20 bg-brand-redLight text-brand-red">
                    <KeyRound className="h-6 w-6" />
                  </div>
                  <span className="inline-flex items-center rounded border border-brand-red/25 bg-brand-redLight px-2.5 py-0.5 text-xs font-medium text-brand-redDark">
                    Verification Required
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-navy-900">
                  Request Login Credentials
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Submit a new login request for the POP mobile application, OMS web application
                  or both.
                </p>

                <div className="mt-5 rounded-md border border-brand-red/20 bg-brand-redLight/60 p-3.5 text-xs leading-relaxed text-slate-700">
                  <p className="font-semibold text-navy-900">Approval Policy</p>
                  <p className="mt-1">
                    Access will be provided after verification and approval.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={onOpenRequestForm}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-brand-red px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-redDark focus:outline-none focus:ring-2 focus:ring-brand-red focus:ring-offset-2"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>Request New Login</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
