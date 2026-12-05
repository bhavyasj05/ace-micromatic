import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import {
  APPLICATION_ACCESS_OPTIONS,
  BUSINESS_DIVISIONS,
  DEPARTMENTS,
  PLANTS_BY_DIVISION,
} from '../constants/portalData';
import { validateFormFields } from '../utils/validation';

function createInitialValues() {
  return {
    employeeName: '',
    employeeId: '',
    designation: '',
    companyEmail: '',
    phoneNumber: '',
    department: '',
    otherDepartment: '',
    businessDivision: '',
    plantUnit: '',
    applicationAccess: '',
    remarks: '',
    website: '', // honeypot anti-spam field
  };
}

function createClientRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function AccessRequestForm({
  isOpen,
  onOpen,
  onClose,
  allowedEmailDomains,
  apiBaseUrl = '',
}) {
  const [values, setValues] = useState(createInitialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submissionResult, setSubmissionResult] = useState(null);
  const [clientRequestId, setClientRequestId] = useState(createClientRequestId);

  const firstInputRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (isOpen && !submissionResult && firstInputRef.current) {
      const timer = setTimeout(() => {
        firstInputRef.current?.focus({ preventScroll: true });
      }, 250);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, submissionResult]);

  const availablePlants = values.businessDivision
    ? PLANTS_BY_DIVISION[values.businessDivision] || []
    : [];

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => {
      const updated = { ...prev, [field]: nextValue };
      if (field === 'businessDivision') {
        // Always reset Plant / Unit when Business Division changes
        updated.plantUnit = '';
      }
      if (field === 'department' && nextValue !== 'Others') {
        updated.otherDepartment = '';
      }
      return updated;
    });

    setErrors((prev) => {
      if (!prev[field] && !(field === 'businessDivision' && prev.plantUnit) && !(field === 'department' && prev.otherDepartment)) {
        return prev;
      }
      const nextErrors = { ...prev };
      delete nextErrors[field];
      if (field === 'businessDivision') {
        delete nextErrors.plantUnit;
      }
      if (field === 'department') {
        delete nextErrors.otherDepartment;
      }
      return nextErrors;
    });

    if (submitError) {
      setSubmitError('');
    }
  };

  const handleReset = () => {
    setValues(createInitialValues());
    setErrors({});
    setSubmitError('');
    setSubmissionResult(null);
    setClientRequestId(createClientRequestId());
  };

  const handleCancel = () => {
    setErrors({});
    setSubmitError('');
    setSubmissionResult(null);
    setValues(createInitialValues());
    setClientRequestId(createClientRequestId());
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validationErrors = validateFormFields(values, allowedEmailDomains);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }

    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/access-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          clientRequestId,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.success) {
        if (payload?.errors && typeof payload.errors === 'object') {
          setErrors(payload.errors);
        }
        setSubmitError(
          payload?.message ||
            'Unable to submit your request at the moment. Please verify your details and try again.'
        );
        return;
      }

      setSubmissionResult({
        message: payload.message,
        requestId: payload.requestId,
        submittedAtIST: payload.submittedAtIST,
        acknowledgementEmailSent: payload.acknowledgementEmailSent,
        employeeEmail: values.companyEmail.trim().toLowerCase(),
        applicationAccess: values.applicationAccess,
      });
      setValues(createInitialValues());
      setClientRequestId(createClientRequestId());
    } catch {
      setSubmitError(
        'Network error while connecting to the access portal server. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="request-access"
      ref={sectionRef}
      className="border-t border-slate-200 bg-slate-50/70 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {!isOpen ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-red-200 bg-brand-redLight text-brand-red">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-navy-900 sm:text-lg">
                  POP App / OMS Web – New Login Request
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Submit a new login credentials request directly through this portal. Access
                  is provided after verification and approval.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-brand-red px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-redDark focus:outline-none focus:ring-2 focus:ring-brand-red focus:ring-offset-2"
            >
              <span>Open Request Form</span>
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            {/* Form Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-navy-900 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                  Built-In Access Request
                </p>
                <h2 className="mt-1 text-lg font-semibold sm:text-xl">
                  POP App / OMS Web – New Login Request
                </h2>
                <p className="mt-1 text-sm text-slate-200">
                  Please enter your employee details to request new login credentials. Your
                  request will be reviewed by the concerned team.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-md p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close login request form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submissionResult ? (
              <div className="p-6 sm:p-8" role="status" aria-live="polite">
                <div className="rounded-lg border border-teal-200 bg-teal-50/80 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-brand-teal" />
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-navy-900">
                        Login Request Submitted
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {submissionResult.message}
                      </p>

                      <dl className="mt-4 grid grid-cols-1 gap-3 rounded-md border border-teal-200/80 bg-white p-4 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Request ID
                          </dt>
                          <dd className="mt-0.5 font-mono font-semibold text-brand-tealDark">
                            {submissionResult.requestId}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Submitted Date &amp; Time
                          </dt>
                          <dd className="mt-0.5 font-medium text-navy-900">
                            {submissionResult.submittedAtIST}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Application Requested
                          </dt>
                          <dd className="mt-0.5 font-medium text-navy-900">
                            {submissionResult.applicationAccess}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Acknowledgement Email
                          </dt>
                          <dd className="mt-0.5 text-slate-700">
                            {submissionResult.acknowledgementEmailSent
                              ? `Sent to ${submissionResult.employeeEmail}`
                              : 'Admin notified; confirmation email could not be delivered.'}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={handleReset}
                          className="inline-flex h-10 items-center justify-center rounded-md bg-brand-teal px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-tealDark"
                        >
                          Submit Another Request
                        </button>
                        <button
                          type="button"
                          onClick={handleCancel}
                          className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8">
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={(e) => handleFieldChange('website', e.target.value)}
                  />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-3 rounded-md border border-red-200 bg-brand-redLight px-4 py-3 text-sm text-brand-redDark"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Employee Name */}
                  <div>
                    <label
                      htmlFor="employeeName"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Employee Name <span className="text-brand-red">*</span>
                    </label>
                    <input
                      ref={firstInputRef}
                      id="employeeName"
                      name="employeeName"
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Enter your full name"
                      value={values.employeeName}
                      onChange={(e) => handleFieldChange('employeeName', e.target.value)}
                      aria-invalid={Boolean(errors.employeeName)}
                      className={`mt-1.5 block h-10 w-full rounded-md border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.employeeName
                          ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                          : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    />
                    {errors.employeeName && (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.employeeName}
                      </p>
                    )}
                  </div>

                  {/* Employee ID */}
                  <div>
                    <label
                      htmlFor="employeeId"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Employee ID <span className="text-brand-red">*</span>
                    </label>
                    <input
                      id="employeeId"
                      name="employeeId"
                      type="text"
                      required
                      maxLength={40}
                      placeholder="e.g., AMG1024"
                      value={values.employeeId}
                      onChange={(e) => handleFieldChange('employeeId', e.target.value)}
                      aria-invalid={Boolean(errors.employeeId)}
                      className={`mt-1.5 block h-10 w-full rounded-md border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.employeeId
                          ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                          : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    />
                    {errors.employeeId && (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.employeeId}
                      </p>
                    )}
                  </div>

                  {/* Designation */}
                  <div>
                    <label
                      htmlFor="designation"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Designation <span className="text-brand-red">*</span>
                    </label>
                    <input
                      id="designation"
                      name="designation"
                      type="text"
                      required
                      maxLength={100}
                      placeholder="e.g., Senior Engineer"
                      value={values.designation}
                      onChange={(e) => handleFieldChange('designation', e.target.value)}
                      aria-invalid={Boolean(errors.designation)}
                      className={`mt-1.5 block h-10 w-full rounded-md border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.designation
                          ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                          : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    />
                    {errors.designation && (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.designation}
                      </p>
                    )}
                  </div>

                  {/* Company Email ID */}
                  <div>
                    <label
                      htmlFor="companyEmail"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Company Email ID <span className="text-brand-red">*</span>
                    </label>
                    <input
                      id="companyEmail"
                      name="companyEmail"
                      type="email"
                      required
                      maxLength={150}
                      placeholder={`name@${allowedEmailDomains[0] || 'acemicromatic.com'}`}
                      value={values.companyEmail}
                      onChange={(e) => handleFieldChange('companyEmail', e.target.value)}
                      aria-invalid={Boolean(errors.companyEmail)}
                      className={`mt-1.5 block h-10 w-full rounded-md border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.companyEmail
                          ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                          : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    />
                    {errors.companyEmail ? (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.companyEmail}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-slate-500">
                        Approved domains: {allowedEmailDomains.join(', ')}
                      </p>
                    )}
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label
                      htmlFor="phoneNumber"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Phone Number <span className="text-brand-red">*</span>
                    </label>
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      required
                      maxLength={25}
                      placeholder="10-digit mobile number"
                      value={values.phoneNumber}
                      onChange={(e) => handleFieldChange('phoneNumber', e.target.value)}
                      aria-invalid={Boolean(errors.phoneNumber)}
                      className={`mt-1.5 block h-10 w-full rounded-md border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.phoneNumber
                          ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                          : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    />
                    {errors.phoneNumber && (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.phoneNumber}
                      </p>
                    )}
                  </div>

                  {/* Department */}
                  <div>
                    <label
                      htmlFor="department"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Department <span className="text-brand-red">*</span>
                    </label>
                    <select
                      id="department"
                      name="department"
                      required
                      value={values.department}
                      onChange={(e) => handleFieldChange('department', e.target.value)}
                      aria-invalid={Boolean(errors.department)}
                      className={`mt-1.5 block h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.department
                          ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                          : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    >
                      <option value="">Select Department</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    {errors.department && (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.department}
                      </p>
                    )}
                  </div>

                  {/* Conditional Specify Department when Others is selected */}
                  {values.department === 'Others' && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="otherDepartment"
                        className="block text-sm font-medium text-navy-900"
                      >
                        Specify Department <span className="text-brand-red">*</span>
                      </label>
                      <input
                        id="otherDepartment"
                        name="otherDepartment"
                        type="text"
                        required
                        maxLength={80}
                        placeholder="Enter your department name"
                        value={values.otherDepartment}
                        onChange={(e) => handleFieldChange('otherDepartment', e.target.value)}
                        aria-invalid={Boolean(errors.otherDepartment)}
                        className={`mt-1.5 block h-10 w-full rounded-md border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                          errors.otherDepartment
                            ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                            : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                        }`}
                      />
                      {errors.otherDepartment && (
                        <p className="mt-1 text-xs text-brand-red" role="alert">
                          {errors.otherDepartment}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Business Division */}
                  <div>
                    <label
                      htmlFor="businessDivision"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Business Division <span className="text-brand-red">*</span>
                    </label>
                    <select
                      id="businessDivision"
                      name="businessDivision"
                      required
                      value={values.businessDivision}
                      onChange={(e) => handleFieldChange('businessDivision', e.target.value)}
                      aria-invalid={Boolean(errors.businessDivision)}
                      className={`mt-1.5 block h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                        errors.businessDivision
                          ? 'border-brand-red focus:border-brand-red focus:ring-red-200'
                          : 'border-slate-300 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    >
                      <option value="">Select Business Division</option>
                      {BUSINESS_DIVISIONS.map((division) => (
                        <option key={division} value={division}>
                          {division}
                        </option>
                      ))}
                    </select>
                    {errors.businessDivision && (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.businessDivision}
                      </p>
                    )}
                  </div>

                  {/* Plant / Unit (Dependent Dropdown) */}
                  <div>
                    <label
                      htmlFor="plantUnit"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Plant / Unit <span className="text-brand-red">*</span>
                    </label>
                    <select
                      id="plantUnit"
                      name="plantUnit"
                      required
                      disabled={!values.businessDivision}
                      value={values.plantUnit}
                      onChange={(e) => handleFieldChange('plantUnit', e.target.value)}
                      aria-invalid={Boolean(errors.plantUnit)}
                      className={`mt-1.5 block h-10 w-full rounded-md border px-3 text-sm focus:outline-none focus:ring-2 ${
                        !values.businessDivision
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500'
                          : errors.plantUnit
                            ? 'border-brand-red bg-white text-slate-900 focus:border-brand-red focus:ring-red-200'
                            : 'border-slate-300 bg-white text-slate-900 focus:border-brand-teal focus:ring-teal-100'
                      }`}
                    >
                      <option value="">
                        {values.businessDivision
                          ? `Select ${values.businessDivision} Plant / Unit`
                          : 'Select Business Division first'}
                      </option>
                      {availablePlants.map((plant) => (
                        <option key={plant} value={plant}>
                          {plant}
                        </option>
                      ))}
                    </select>
                    {errors.plantUnit && (
                      <p className="mt-1 text-xs text-brand-red" role="alert">
                        {errors.plantUnit}
                      </p>
                    )}
                  </div>

                  {/* Application Access Required */}
                  <fieldset className="sm:col-span-2">
                    <legend className="block text-sm font-medium text-navy-900">
                      Application Access Required <span className="text-brand-red">*</span>
                    </legend>
                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {APPLICATION_ACCESS_OPTIONS.map((option) => {
                        const isSelected = values.applicationAccess === option;
                        return (
                          <label
                            key={option}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-sm transition-colors ${
                              isSelected
                                ? 'border-brand-teal bg-brand-tealLight/70 font-medium text-navy-900'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                            }`}
                          >
                            <input
                              type="radio"
                              name="applicationAccess"
                              value={option}
                              checked={isSelected}
                              onChange={(e) =>
                                handleFieldChange('applicationAccess', e.target.value)
                              }
                              className="h-4 w-4 accent-brand-teal"
                            />
                            <span>{option}</span>
                          </label>
                        );
                      })}
                    </div>
                    {errors.applicationAccess && (
                      <p className="mt-1.5 text-xs text-brand-red" role="alert">
                        {errors.applicationAccess}
                      </p>
                    )}
                  </fieldset>

                  {/* Additional Remarks */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="remarks"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Additional Remarks{' '}
                      <span className="font-normal text-slate-500">(Optional)</span>
                    </label>
                    <textarea
                      id="remarks"
                      name="remarks"
                      rows={3}
                      maxLength={500}
                      placeholder="Specify any role, plant section, or access context if applicable"
                      value={values.remarks}
                      onChange={(e) => handleFieldChange('remarks', e.target.value)}
                      className="mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-teal focus:outline-none focus:ring-2 focus:ring-teal-100"
                    />
                    <p className="mt-1 text-right text-xs text-slate-400">
                      {values.remarks.length}/500
                    </p>
                  </div>
                </div>

                {/* Form Action Buttons */}
                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={isSubmitting}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Reset Form</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isSubmitting}
                      className="inline-flex h-10 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-brand-teal px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-tealDark focus:outline-none focus:ring-2 focus:ring-brand-teal focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting Request...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit Request</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
