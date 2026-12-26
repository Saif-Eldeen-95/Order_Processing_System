import { useState } from "react";
import { signup } from "../api/auth";
import Field from "../components/common/Field";
import { cleanPhone, isEmail, isPhone } from "../utils/validation";
import "../styles/SignupForm.css";

const INITIAL_VALUES = {
  username: "",
  password: "",
  confirmPassword: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  shippingAddress: "",
};

function validate(v) {
  const errors = {};

  if (!/^\w{3,30}$/.test(v.username.trim()))
    errors.username = "3-30 characters: letters, numbers or _.";
  if (v.password.length < 8)
    errors.password = "At least 8 characters.";
  if (v.confirmPassword !== v.password)
    errors.confirmPassword = "Passwords do not match.";
  if (!v.firstName.trim()) errors.firstName = "First name is required.";
  if (!v.lastName.trim()) errors.lastName = "Last name is required.";
  if (!isEmail(v.email))
    errors.email = "Enter a valid email address.";
  if (!isPhone(v.phone))
    errors.phone = "Enter a valid phone number (8-15 digits).";
  if (!v.shippingAddress.trim()) errors.shippingAddress = "Shipping address is required.";

  return errors;
}

export default function SignupForm({ onSuccess, onBack }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "idle", message: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus({ type: "loading", message: "" });
    try {
      const user = await signup({
        username: values.username.trim(),
        password: values.password, // the server must hash it, never store plain text
        fname: values.firstName.trim(),
        lname: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: cleanPhone(values.phone),
        address: values.shippingAddress.trim(),
      });
      setStatus({ type: "success", message: "Account created successfully." });
      setValues(INITIAL_VALUES);
      onSuccess?.(user);
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    }
  }

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  });

  return (
    <form className="su-form" onSubmit={handleSubmit} noValidate>
      <h1>Create an account</h1>

      <div className="su-row">
        <Field label="First name" autoComplete="given-name" maxLength={50} {...bind("firstName")} />
        <Field label="Last name" autoComplete="family-name" maxLength={50} {...bind("lastName")} />
      </div>
      <Field label="Username" autoComplete="username" maxLength={30} {...bind("username")} />
      <Field label="Email" type="email" autoComplete="email" maxLength={100} {...bind("email")} />
      <Field label="Phone number" type="tel" autoComplete="tel" maxLength={20} {...bind("phone")} />
      <div className="su-row">
        <Field label="Password" type="password" autoComplete="new-password" {...bind("password")} />
        <Field label="Confirm password" type="password" autoComplete="new-password" {...bind("confirmPassword")} />
      </div>
      <Field
        label="Shipping address"
        as="textarea"
        rows={3}
        className="shippingAddress"
        autoComplete="street-address"
        maxLength={255}
        {...bind("shippingAddress")}
      />

      <button type="submit" disabled={status.type === "loading"}>
        {status.type === "loading" ? "Creating account..." : "Sign up"}
      </button>

      <button type="button" className="su-secondary" onClick={onBack}>
        Back to login
      </button>

      {status.message && (
        <p role="status" className={`su-status su-${status.type}`}>
          {status.message}
        </p>
      )}
    </form>
  );
}
