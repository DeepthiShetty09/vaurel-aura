export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_INDIA_SHIPPING_FEE = 79;
export const COMPLIMENTARY_SAMPLE_THRESHOLD = 1499;

const PINCODE_PREFIX_REGIONS = [
  { prefixes: ['576', '574', '575'], region: 'Udupi & Coastal Karnataka (Home Atelier)', estimate: '1–2 business days' },
  { prefixes: ['56'], region: 'Bengaluru & South Karnataka', estimate: '2–3 business days' },
  { prefixes: ['57', '58', '59'], region: 'Karnataka', estimate: '2–4 business days' },
  { prefixes: ['40'], region: 'Mumbai & Konkan, Maharashtra', estimate: '3–4 business days' },
  { prefixes: ['41', '42', '43', '44'], region: 'Maharashtra & Goa', estimate: '3–5 business days' },
  { prefixes: ['11'], region: 'Delhi NCR', estimate: '3–4 business days' },
  { prefixes: ['12', '13'], region: 'Haryana & Gurugram NCR', estimate: '3–5 business days' },
  { prefixes: ['14', '15', '16'], region: 'Punjab & Chandigarh', estimate: '3–5 business days' },
  { prefixes: ['17', '18', '19'], region: 'Himachal Pradesh, J&K & Ladakh', estimate: '4–6 business days' },
  { prefixes: ['20', '21', '22', '23', '24', '25', '26', '27', '28'], region: 'Uttar Pradesh & Uttarakhand', estimate: '3–5 business days' },
  { prefixes: ['30', '31', '32', '33', '34'], region: 'Rajasthan', estimate: '3–5 business days' },
  { prefixes: ['36', '37', '38', '39'], region: 'Gujarat, Daman & Diu', estimate: '3–5 business days' },
  { prefixes: ['45', '46', '47', '48'], region: 'Madhya Pradesh', estimate: '4–5 business days' },
  { prefixes: ['49'], region: 'Chhattisgarh', estimate: '4–5 business days' },
  { prefixes: ['50'], region: 'Hyderabad & Telangana', estimate: '2–4 business days' },
  { prefixes: ['51', '52', '53'], region: 'Andhra Pradesh & Telangana', estimate: '3–5 business days' },
  { prefixes: ['60'], region: 'Chennai & North Tamil Nadu', estimate: '2–4 business days' },
  { prefixes: ['61', '62', '63', '64'], region: 'Tamil Nadu & Puducherry', estimate: '3–5 business days' },
  { prefixes: ['67', '68', '69'], region: 'Kerala & Lakshadweep', estimate: '3–5 business days' },
  { prefixes: ['70'], region: 'Kolkata & South Bengal', estimate: '3–4 business days' },
  { prefixes: ['71', '72', '73', '74'], region: 'West Bengal & Sikkim', estimate: '4–5 business days' },
  { prefixes: ['75', '76', '77'], region: 'Odisha', estimate: '4–5 business days' },
  { prefixes: ['78', '79'], region: 'North East India', estimate: '4–6 business days' },
  { prefixes: ['80', '81', '82', '83', '84', '85'], region: 'Bihar & Jharkhand', estimate: '4–5 business days' },
];

export function validateIndianPincode(rawPincode = '') {
  const clean = String(rawPincode || '').replace(/\s+/g, '').trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return {
      valid: false,
      pincode: clean,
      region: '',
      estimate: '',
      message: 'Please enter a valid 6-digit Indian PIN code (for example, 576101 or 560001).',
    };
  }
  const prefix3 = clean.slice(0, 3);
  const prefix2 = clean.slice(0, 2);
  const match =
    PINCODE_PREFIX_REGIONS.find((entry) => entry.prefixes.includes(prefix3)) ||
    PINCODE_PREFIX_REGIONS.find((entry) => entry.prefixes.includes(prefix2));
  const region = match?.region || 'Serviceable Indian Postal Zone';
  const estimate = match?.estimate || '3–5 business days';
  return {
    valid: true,
    pincode: clean,
    region,
    estimate,
    message: `Deliverable to ${region} (${clean}) · Estimated delivery: ${estimate}`,
  };
}

export function validateIndianPhone(rawPhone = '') {
  const stripped = String(rawPhone || '').replace(/[\s\-()]/g, '').trim();
  let digits = stripped;
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      digits,
      formatted: rawPhone,
      message: 'Please enter a valid 10-digit Indian mobile number (+91).',
    };
  }
  return {
    valid: true,
    digits,
    formatted: `+91 ${digits}`,
    message: '',
  };
}
