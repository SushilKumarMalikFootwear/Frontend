// Checkout field checks. Rules and messages copy the backend
// (utils/validation.js, db/services/website_orders.js) so the form never
// accepts what the server rejects. No imports: tested with node --test.

export type CheckoutField = "name" | "phone" | "line1" | "city" | "pincode";

function validPhone(value: string): boolean {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits);
}

/** The message to show for a field, or null when the value is fine. */
export function fieldError(field: CheckoutField, value: string): string | null {
  const v = value.trim();
  switch (field) {
    case "name":
      return v.length < 2 ? "Enter your name." : null;
    case "phone":
      return validPhone(v) ? null : "Enter a valid 10-digit mobile number.";
    case "line1":
      return v ? null : "Enter your house number and street.";
    case "city":
      return v ? null : "Enter your city.";
    case "pincode":
      return /^[1-9]\d{5}$/.test(v.replace(/\D/g, "")) ? null : "Enter a valid 6-digit pincode.";
  }
}
