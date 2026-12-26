import { isCardNumber, isFutureMonth } from "../../utils/validation";
import { useForm } from "../../utils/useForm";
import Field from "../common/Field";
import "../../styles/CheckoutForm.css";

const digits = (value) => value.replace(/\s/g, "");

function validate(v) {
  const errors = {};
  if (!isCardNumber(digits(v.card))) errors.card = "Card number must be 13 to 19 digits.";
  if (!isFutureMonth(v.expiry)) errors.expiry = "Enter a date that hasn't expired.";
  return errors;
}

export default function CheckoutForm({ onPay }) {
  const { values, bind, check } = useForm({ card: "", expiry: "" });

  function handleSubmit(e) {
    e.preventDefault();
    if (check(validate)) onPay({ card: digits(values.card), expiry: values.expiry });
  }

  return (
    <form className="checkout-form" onSubmit={handleSubmit} noValidate>
      <h2>Checkout</h2>
      <Field label="Credit card number" inputMode="numeric" autoComplete="cc-number" maxLength={23} {...bind("card")} />
      <Field label="Expiry date" type="month" autoComplete="cc-exp" {...bind("expiry")} />
      <button type="submit" className="btn">Place order</button>
    </form>
  );
}
