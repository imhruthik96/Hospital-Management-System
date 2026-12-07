export type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "select" | "radio" | "textarea" | "checkbox" | "readonly" | "patient" | "file";
  options?: string[];
  default?: string;
  full?: boolean;
  /** Only show when another field has one of these values. */
  when?: { key: string; in: string[] };
};
export type Section = { title?: string; fields: Field[] };
export type Screen = { slug: string; title: string; sections: Section[]; listCols: string[] };

const doctors = ["GOUTHAMI REDDY", "RAMESH REDDY", "SRINIVAS RAO", "LAKSHMI DEVI"];
const departments = ["General Medicine", "Gynaecology", "Paediatrics", "Orthopaedics", "Cardiology"];
const banks = ["SBI", "HDFC", "ICICI", "Axis", "Canara"];
const procedures = ["AMBULANCE CHARGES", "ANAESTHETIST CHARGES", "AUDIOLOGY SCREENING", "BABY OBSERVATION", "BED CHARGES", "BERA", "BIOPSY PROCEDURE CHARGES", "BLOOD TRANSFUSION CHARGES", "BONE MARROW ASPIRATION", "BP CHECKUP CHARGES", "BRONCHOSCOPY", "CANNULA CHARGES", "UMBILICAL CATHETERIZATION"];
const titles = ["Mr", "Mrs", "Ms", "Master", "Baby", "Dr"];
const gender: Field = { key: "gender", label: "Gender", type: "radio", options: ["Male", "Female"], default: "Male" };
const discountType: Field = { key: "discountType", label: "Discount Type", type: "select", options: ["No Discount", "Percentage", "Flat Amount"], default: "No Discount" };
const today = () => new Date().toISOString().slice(0, 10);

export const paymentFields: Field[] = [
  { key: "paymentType", label: "Payment Type", type: "select", options: ["Cash", "Credit Card/UPI", "Cheque"], default: "Cash" },
  { key: "cardType", label: "Card Type", type: "select", options: ["Visa", "MasterCard", "RuPay", "UPI"], when: { key: "paymentType", in: ["Credit Card/UPI"] } },
  { key: "cardBank", label: "Bank Name", type: "select", options: banks, when: { key: "paymentType", in: ["Credit Card/UPI"] } },
  { key: "cardNumber", label: "Card Number", when: { key: "paymentType", in: ["Credit Card/UPI"] } },
  { key: "cardDetails", label: "Card Details", when: { key: "paymentType", in: ["Credit Card/UPI"] } },
  { key: "chequeNo", label: "Cheque No", when: { key: "paymentType", in: ["Cheque"] } },
  { key: "chequeDetails", label: "Cheque details", when: { key: "paymentType", in: ["Cheque"] } },
  { key: "chequeDate", label: "Cheque Date", type: "date", when: { key: "paymentType", in: ["Cheque"] } },
  { key: "chequeValidity", label: "chq. Validity Date", type: "date", when: { key: "paymentType", in: ["Cheque"] } },
  { key: "chequeBank", label: "Bank", type: "select", options: banks, when: { key: "paymentType", in: ["Cheque"] } },
  { key: "remarks", label: "Remarks" },
];

/** Billing block: fee → discount → net → paid → due, computed in the form. */
const billing = (feeLabel: string): Section => ({
  title: "Bill Details",
  fields: [
    { key: "fee", label: feeLabel, type: "number", default: "0" },
    discountType,
    { key: "discountPct", label: "Discount %", type: "number", default: "0" },
    { key: "discountAmt", label: "Discount Amt", type: "readonly" },
    { key: "netAmount", label: "Net Amount", type: "readonly" },
    { key: "paidAmount", label: "Paid Amount", type: "number", default: "0" },
    { key: "dueAmount", label: "Due Amount", type: "readonly" },
    ...paymentFields,
  ],
});

const patientBasic: Section = {
  title: "Patient Details",
  fields: [
    { key: "title", label: "Title", type: "select", options: titles, default: "Mr" },
    { key: "firstName", label: "First Name" },
    { key: "middleName", label: "Middle Name" },
    { key: "lastName", label: "Last Name" },
    { key: "age", label: "Age(y/m/d)" },
    { key: "mobile", label: "Mobile" },
    gender,
    { key: "address", label: "Address" },
  ],
};

const refund: Section = {
  title: "Refund Details",
  fields: [
    { key: "totalRefund", label: "Total Refund Amount", type: "number" },
    { key: "discountAdjusted", label: "Discount Adjusted", type: "number" },
    { key: "netRefundable", label: "Net Refundable Amount", type: "number" },
    { key: "adjustments", label: "Adjustments", type: "number" },
    { key: "payableAmount", label: "Payable Amount", type: "number" },
    { key: "refundPaid", label: "Paid Amount", type: "number" },
    { key: "balanceAmount", label: "Balance Amount", type: "number" },
    { key: "authorizedBy", label: "Authorization", type: "select", options: doctors, default: "RAMESH REDDY" },
    { key: "paymentType", label: "Payment Type", type: "select", options: ["Cash", "Credit Card/UPI", "Cheque"], default: "Cash" },
    { key: "remarks", label: "Remarks" },
  ],
};

const billSummary = (search: string): Section => ({
  title: "Bill Details",
  fields: [
    { key: "search", label: search, type: "patient" },
    { key: "date", label: "Date", type: "date", default: today() },
    { key: "billNo", label: "Bill No" },
    { key: "totalAmount", label: "Total Amount", type: "number" },
    { key: "discountAmount", label: "Discount Amount", type: "number" },
    { key: "netAmount", label: "Net Amount", type: "number" },
    { key: "amountReceived", label: "Total Amt Received", type: "number" },
    { key: "dueAmount", label: "Due Amount", type: "number" },
  ],
});

export const screens: Screen[] = [
  {
    slug: "doctor-review-schedule", title: "Doctor Review Schedule", listCols: ["doctor", "maxDays", "maxVisits"],
    sections: [{ fields: [
      { key: "doctor", label: "Consultant Doctor", type: "select", options: doctors, default: "GOUTHAMI REDDY" },
      { key: "maxDays", label: "Max Days", type: "number", default: "14" },
      { key: "maxVisits", label: "Max Visits (Including Consultation)", type: "number", default: "2" },
    ] }],
  },
  {
    slug: "disease-list", title: "Disease List", listCols: ["diseaseName", "active"],
    sections: [{ fields: [
      { key: "diseaseName", label: "Disease Name" },
      { key: "active", label: "Active", type: "checkbox", default: "Yes" },
    ] }],
  },
  {
    slug: "registration", title: "Registration", listCols: ["mrNo", "firstName", "lastName", "mobile", "gender", "netAmount"],
    sections: [
      { fields: [
        { key: "regDate", label: "Registration Date", type: "date", default: today() },
        { key: "regExpiry", label: "Reg Expiry Date", type: "date" },
        { key: "title", label: "Title", type: "select", options: titles, default: "Mr" },
        { key: "firstName", label: "First Name" },
        { key: "middleName", label: "Middle Name" },
        { key: "lastName", label: "Last Name" },
        { key: "religion", label: "Religion", type: "select", options: ["Hindu", "Muslim", "Christian", "Sikh", "Other"] },
        { key: "dob", label: "Date of Birth", type: "date" },
        { key: "age", label: "Age(y/m/d)", type: "readonly" },
        gender,
        { key: "bloodGroup", label: "Blood Group", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
        { key: "mobile", label: "Mobile No" },
        { key: "landline", label: "Land Line" },
        { key: "email", label: "E-Mail" },
        { key: "maritalStatus", label: "Marital Status", type: "select", options: ["Single", "Married", "Widowed", "Divorced"] },
        { key: "address", label: "Address", type: "textarea", default: "ARMOOR" },
        { key: "zip", label: "Zip Code" },
        { key: "country", label: "Country", type: "select", options: ["INDIA"], default: "INDIA" },
        { key: "state", label: "State", type: "select", options: ["TELANGANA", "ANDHRA PRADESH", "KARNATAKA", "MAHARASHTRA"], default: "TELANGANA" },
        { key: "city", label: "City", type: "select", options: ["ARMOOR", "NIZAMABAD", "HYDERABAD"], default: "ARMOOR" },
        { key: "area", label: "Area", type: "select", options: ["ARMOOR", "PERKIT", "MAMIDIPALLY"], default: "ARMOOR" },
        { key: "education", label: "Education Level", type: "select", options: ["None", "Primary", "Secondary", "Graduate", "Post Graduate"] },
        { key: "occupation", label: "Occupation", type: "select", options: ["Farmer", "Business", "Employee", "Student", "Homemaker", "Other"] },
        { key: "birthMark", label: "Birth Mark" },
      ] },
      { title: "Medical History", fields: [
        { key: "photo", label: "Photograph", type: "file" },
        { key: "comments", label: "Comments" },
      ] },
      billing("Registration Fee"),
    ],
  },
  {
    slug: "registration-cancellation", title: "Registration Cancellation", listCols: ["search", "date", "totalRefund", "authorizedBy"],
    sections: [billSummary("Name|MR|Mobile No"), patientBasic, refund],
  },
  {
    slug: "referral-doctor-allocation", title: "Referral Doctor Allocation", listCols: ["refDoctor", "allocFor", "mode", "service", "value"],
    sections: [{ fields: [
      { key: "refDoctor", label: "Ref Doctor Name", type: "select", options: ["DR. SURESH (RMP)", "DR. ANIL KUMAR", "DR. PADMA"] },
      { key: "allocFor", label: "Allocation For", type: "radio", options: ["Consultation", "Procedure"], default: "Procedure" },
      { key: "mode", label: "Commission", type: "radio", options: ["Percentage", "FlatAmount"], default: "Percentage" },
      { key: "service", label: "Procedure", type: "select", options: ["All", ...procedures], default: "All", when: { key: "allocFor", in: ["Procedure"] } },
      { key: "value", label: "Value", type: "number" },
    ] }],
  },
  {
    slug: "consultation", title: "Consultation", listCols: ["opNo", "patientName", "doctor", "department", "netAmount", "dueAmount"],
    sections: [
      { fields: [
        { key: "search", label: "Name|MR|Mobile", type: "patient" },
        { key: "opNo", label: "Out Patient No", type: "readonly" },
        { key: "patientName", label: "Patient Name" },
        { key: "age", label: "Age(y/m/d)" },
        { key: "dob", label: "DOB", type: "date" },
        gender,
        { key: "visitNo", label: "Visit No", type: "readonly" },
        { key: "attendantMobile", label: "Attendant Mobile" },
        { key: "attendantRelation", label: "Attendant Relation", type: "select", options: ["Father", "Mother", "Spouse", "Son", "Daughter", "Other"] },
        { key: "attendantName", label: "Attendant Name" },
        { key: "doctor", label: "Consultant Doctor", type: "select", options: doctors },
        { key: "patientType", label: "Patient Type", type: "select", options: ["General", "Staff", "Insurance", "Corporate"] },
        { key: "department", label: "Medical Department", type: "select", options: departments },
        { key: "referralName", label: "Referral Name", type: "select", options: ["Self", "Doctor", "Hospital"] },
        { key: "specialization", label: "Specialization", type: "select", options: departments },
        { key: "insurance", label: "Insurance Covered", type: "select", options: ["No", "Yes"] },
        { key: "referralDoctor", label: "Referral Doctor", type: "select", options: ["DR. SURESH (RMP)", "DR. ANIL KUMAR", "DR. PADMA"] },
        { key: "pro", label: "PRO", type: "select", options: ["RAVI", "MAHESH"] },
        { key: "weight", label: "Weight (Kg.)", type: "number" },
        { key: "bp", label: "BP (mmHg)" },
        { key: "temperature", label: "Temperature (°F)", type: "number" },
      ] },
      billing("Consultation Fee"),
    ],
  },
  {
    slug: "consultation-cancellation", title: "Consultation Cancellation", listCols: ["search", "date", "totalRefund", "authorizedBy"],
    sections: [billSummary("Name|MR|OP|Mobile"), patientBasic, refund],
  },
  {
    slug: "procedure-cancellation", title: "Procedure Cancellation", listCols: ["search", "billNo", "totalRefund", "authorizedBy"],
    sections: [billSummary("Name|MR|OP|BillNo|Mobile"), patientBasic, refund],
  },
  {
    slug: "procedure", title: "Procedure", listCols: ["billNo", "firstName", "procedures", "doctor", "netAmount", "dueAmount"],
    sections: [
      { fields: [
        { key: "search", label: "Name|MR|OP|Mobile", type: "patient" },
        { key: "billNo", label: "Bill No", type: "readonly" },
        ...patientBasic.fields,
        { key: "patientType", label: "Patient Type", type: "select", options: ["General", "Staff", "Insurance", "Corporate"] },
        { key: "referralName", label: "Referral Name", type: "select", options: ["Self", "Doctor", "Hospital"] },
        { key: "doctor", label: "Consultant Doctor", type: "select", options: doctors },
        { key: "procedures", label: "Procedures", type: "select", options: procedures },
        { key: "referralDoctor", label: "Referral Doctor", type: "select", options: ["DR. SURESH (RMP)", "DR. ANIL KUMAR", "DR. PADMA"] },
        { key: "pro", label: "PRO", type: "select", options: ["RAVI", "MAHESH"] },
      ] },
      billing("Total Amount"),
    ],
  },
  {
    slug: "cash-transaction", title: "Cash Transaction", listCols: ["transType", "partyName", "amount", "paymentType"],
    sections: [{ fields: [
      { key: "transType", label: "Transaction Type", type: "radio", options: ["Receipt", "Payment"], default: "Receipt" },
      { key: "date", label: "Date", type: "date", default: today() },
      { key: "partyName", label: "Party Name" },
      { key: "address", label: "Address" },
      { key: "amount", label: "Amount", type: "number" },
      ...paymentFields,
    ] }],
  },
  {
    slug: "due-collection", title: "Due Collection", listCols: ["patientName", "mrNo", "dueAmount", "paidAmount", "balanceAmount"],
    sections: [
      { title: "Bill Details", fields: [
        { key: "search", label: "Name|MR|OP|Bill|Mobile", type: "patient" },
        { key: "totalAmount", label: "Total Amount", type: "number" },
        { key: "discountPct", label: "Disc(%)", type: "number" },
        { key: "discount", label: "Discount", type: "number" },
        { key: "netAmount", label: "Net Amount", type: "number" },
        { key: "amountReceived", label: "Total Amount Received", type: "number" },
        { key: "dueAmount", label: "Due Amount", type: "number" },
      ] },
      { title: "Patient Details", fields: [
        { key: "patientName", label: "Patient Name" },
        { key: "mrNo", label: "MR NO" },
        { key: "mobile", label: "Mobile No." },
        { key: "gender", label: "Gender" },
        { key: "address", label: "Address" },
      ] },
      { title: "Collection", fields: [
        { key: "partyType", label: "Party Type", type: "select", options: ["Patient", "Insurance", "Corporate"], default: "Patient" },
        { key: "paidAmount", label: "Paid Amount", type: "number" },
        { key: "balanceAmount", label: "Balance Amount", type: "readonly" },
        ...paymentFields,
      ] },
    ],
  },
  {
    slug: "link-to-ip", title: "LinktoIP", listCols: ["search", "ward", "doctor", "admitDate"],
    sections: [{ fields: [
      { key: "search", label: "Name|MR|OP|Mobile", type: "patient" },
      { key: "patientName", label: "Patient Name" },
      { key: "admitDate", label: "Admission Date", type: "date", default: today() },
      { key: "ward", label: "Ward / Room Type", type: "select", options: ["General Ward", "Semi Private", "Private", "ICU", "NICU"] },
      { key: "doctor", label: "Admitting Doctor", type: "select", options: doctors },
      { key: "remarks", label: "Remarks" },
    ] }],
  },
];

export const findScreen = (slug: string) => screens.find((s) => s.slug === slug);
export const allFields = (s: Screen) => s.sections.flatMap((x) => x.fields);
