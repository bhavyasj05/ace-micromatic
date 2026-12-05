import {
  APPLICATION_ACCESS_OPTIONS,
  BUSINESS_DIVISIONS,
  DEPARTMENTS,
  PLANTS_BY_DIVISION,
} from '../constants/accessOptions.js';
import { cleanMultilineString, cleanString, stripHeaderInjection } from './sanitize.js';

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const EMPLOYEE_ID_REGEX = /^[A-Za-z0-9/_-]{2,40}$/;

export function isApprovedCompanyEmail(email, allowedDomains = []) {
  if (!EMAIL_REGEX.test(email)) {
    return false;
  }
  if (!Array.isArray(allowedDomains) || allowedDomains.length === 0) {
    return true;
  }
  const domain = email.split('@')[1].toLowerCase();
  return allowedDomains.some((allowed) => {
    const normalized = allowed.trim().toLowerCase();
    return domain === normalized || domain.endsWith(`.${normalized}`);
  });
}

export function isValidPhoneNumber(phone) {
  const stripped = phone.replace(/[\s()-]/g, '');
  if (!/^\+?[0-9]+$/.test(stripped)) {
    return false;
  }
  const digitsOnly = stripped.replace(/\D/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

export function validateAccessRequest(payload, allowedEmailDomains = []) {
  const errors = {};
  const body = payload && typeof payload === 'object' ? payload : {};

  // Honeypot anti-spam field must stay blank
  const honeypot = cleanString(body.website, 100);
  if (honeypot) {
    return {
      isValid: false,
      isSpam: true,
      errors: { form: 'Request could not be processed.' },
      sanitized: null,
    };
  }

  const employeeName = stripHeaderInjection(cleanString(body.employeeName, 100));
  const employeeId = stripHeaderInjection(cleanString(body.employeeId, 40));
  const designation = cleanString(body.designation, 100);
  const companyEmail = stripHeaderInjection(cleanString(body.companyEmail, 150)).toLowerCase();
  const phoneNumber = cleanString(body.phoneNumber, 25);
  const department = cleanString(body.department, 60);
  const otherDepartment = cleanString(body.otherDepartment, 80);
  const businessDivision = cleanString(body.businessDivision, 20);
  const plantUnit = cleanString(body.plantUnit, 20);
  const applicationAccess = cleanString(body.applicationAccess, 60);
  const remarks = cleanMultilineString(body.remarks, 500);
  const clientRequestId = cleanString(body.clientRequestId, 80);

  if (!employeeName || employeeName.length < 2) {
    errors.employeeName = 'Please enter your full employee name (minimum 2 characters).';
  }

  if (!employeeId || !EMPLOYEE_ID_REGEX.test(employeeId)) {
    errors.employeeId = 'Please enter a valid Employee ID (2–40 alphanumeric characters).';
  }

  if (!designation || designation.length < 2) {
    errors.designation = 'Please enter your designation.';
  }

  if (!companyEmail) {
    errors.companyEmail = 'Please enter your company email ID.';
  } else if (!EMAIL_REGEX.test(companyEmail)) {
    errors.companyEmail = 'Please enter a valid email address.';
  } else if (!isApprovedCompanyEmail(companyEmail, allowedEmailDomains)) {
    const domainsDisplay = allowedEmailDomains.join(', ');
    errors.companyEmail = `Please use an approved company email domain (${domainsDisplay}).`;
  }

  if (!phoneNumber) {
    errors.phoneNumber = 'Please enter your phone number.';
  } else if (!isValidPhoneNumber(phoneNumber)) {
    errors.phoneNumber = 'Please enter a valid 10 to 15 digit phone number.';
  }

  if (!DEPARTMENTS.includes(department)) {
    errors.department = 'Please select a valid department.';
  } else if (department === 'Others' && (!otherDepartment || otherDepartment.length < 2)) {
    errors.otherDepartment = 'Please specify your department name.';
  }

  if (!BUSINESS_DIVISIONS.includes(businessDivision)) {
    errors.businessDivision = 'Please select a valid business division (TCD or MCD).';
  }

  const validPlants = PLANTS_BY_DIVISION[businessDivision] || [];
  if (!plantUnit) {
    errors.plantUnit = 'Please select your Plant / Unit.';
  } else if (!validPlants.includes(plantUnit)) {
    errors.plantUnit = 'Selected Plant / Unit is invalid for the chosen business division.';
  }

  if (!APPLICATION_ACCESS_OPTIONS.includes(applicationAccess)) {
    errors.applicationAccess = 'Please select the required application access.';
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    isSpam: false,
    errors,
    sanitized: isValid
      ? {
          employeeName,
          employeeId,
          designation,
          companyEmail,
          phoneNumber,
          department,
          otherDepartment: department === 'Others' ? otherDepartment : '',
          displayDepartment:
            department === 'Others' ? `Others (${otherDepartment})` : department,
          businessDivision,
          plantUnit,
          applicationAccess,
          remarks,
          clientRequestId,
        }
      : null,
  };
}
