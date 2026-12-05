import {
  APPLICATION_ACCESS_OPTIONS,
  BUSINESS_DIVISIONS,
  DEPARTMENTS,
  PLANTS_BY_DIVISION,
} from '../constants/portalData';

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

export function validateFormFields(values, allowedEmailDomains = ['acemicromatic.com']) {
  const errors = {};

  const employeeName = values.employeeName.trim();
  const employeeId = values.employeeId.trim();
  const designation = values.designation.trim();
  const companyEmail = values.companyEmail.trim().toLowerCase();
  const phoneNumber = values.phoneNumber.trim();
  const department = values.department;
  const otherDepartment = values.otherDepartment.trim();
  const businessDivision = values.businessDivision;
  const plantUnit = values.plantUnit;
  const applicationAccess = values.applicationAccess;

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
    errors.companyEmail = `Please use an approved company email domain (${allowedEmailDomains.join(', ')}).`;
  }

  if (!phoneNumber) {
    errors.phoneNumber = 'Please enter your phone number.';
  } else if (!isValidPhoneNumber(phoneNumber)) {
    errors.phoneNumber = 'Please enter a valid 10 to 15 digit phone number.';
  }

  if (!DEPARTMENTS.includes(department)) {
    errors.department = 'Please select your department.';
  } else if (department === 'Others' && (!otherDepartment || otherDepartment.length < 2)) {
    errors.otherDepartment = 'Please specify your department name.';
  }

  if (!BUSINESS_DIVISIONS.includes(businessDivision)) {
    errors.businessDivision = 'Please select a business division (TCD or MCD).';
  }

  const validPlants = PLANTS_BY_DIVISION[businessDivision] || [];
  if (!plantUnit) {
    errors.plantUnit = businessDivision
      ? 'Please select your Plant / Unit.'
      : 'Select a business division first.';
  } else if (!validPlants.includes(plantUnit)) {
    errors.plantUnit = 'Please select a valid Plant / Unit for the chosen business division.';
  }

  if (!APPLICATION_ACCESS_OPTIONS.includes(applicationAccess)) {
    errors.applicationAccess = 'Please select the required application access.';
  }

  return errors;
}
