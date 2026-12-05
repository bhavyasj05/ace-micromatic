export const POP_APK_DOWNLOAD_URL =
  'https://drive.google.com/uc?export=download&id=1ZlbT985EL4yTMeFCEOQ6oUrXFTIH5qfb';

export const OMS_WEB_URL = 'https://gunaastra.acemicromatic.com:8026/dashboard1';

export const DEPARTMENTS = [
  'Planning',
  'Production',
  'Assembly',
  'TSG',
  'Dispatch',
  'Quality',
  'SCM',
  'ISG',
  'Marketing',
  'Product Design',
  'Others',
];

export const BUSINESS_DIVISIONS = ['TCD', 'MCD'];

export const PLANTS_BY_DIVISION = {
  TCD: ['P001', 'P002', 'P003', 'P004', 'P500'],
  MCD: ['P100', 'P104', 'P500'],
};

export const APPLICATION_ACCESS_OPTIONS = [
  'POP Mobile Application',
  'OMS Web Application',
  'Both POP App and OMS Web',
];

export const GETTING_STARTED_STEPS = [
  {
    step: 'Step 1',
    title: 'Request Access',
    description: 'Submit the login request form directly through the website.',
  },
  {
    step: 'Step 2',
    title: 'Receive Credentials',
    description:
      'The concerned team will review your request and provide authorized login credentials.',
  },
  {
    step: 'Step 3',
    title: 'Access the Application',
    description:
      'Download the POP mobile application or open the OMS web application and log in using the provided credentials.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How do I download the POP App?',
    answer:
      'Click the "Download Android App" button on the POP Mobile Application card above, or scan the QR code directly using your Android device camera to download the APK installer.',
  },
  {
    question: 'How do I access the OMS Web application?',
    answer:
      'Click the "Open OMS Web" button on the OMS Web Application card. The Order Management System portal will open in a new browser tab where you can sign in using your authorized credentials.',
  },
  {
    question: 'How do I request new login credentials?',
    answer:
      'Click "Request New Login" on the Request Login Credentials card (or select "Request Access" in the top navigation bar), complete all required employee details in the built-in form, and click "Submit Request".',
  },
  {
    question: 'Can I request access to both applications?',
    answer:
      'Yes. In the "Application Access Required" section of the login request form, select "Both POP App and OMS Web" to submit a single combined request.',
  },
  {
    question: 'What should I do if I have not received my login credentials?',
    answer:
      'Login credentials are issued only after verification and approval by the concerned administration team. If your request remains pending beyond normal processing hours, contact the official IT / OMS support team listed below with your Request ID.',
  },
  {
    question: 'What should I do if I am unable to install the application?',
    answer:
      'Ensure you are using an Android device and permit APK installation from your browser in Android security settings when prompted. If installation still fails, contact IT support with your device model and error message.',
  },
];
