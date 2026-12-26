import { useCallback, useState } from "react";
import { checkout, getCart, removeFromCart } from "../../api/cart";
import { orderTotal } from "../../api/helpers";
import { money } from "../../utils/format";
import { useAsync } from "../../utils/useAsync";
import DataTable from "../common/DataTable";
import Message from "../common/Message";
import CheckoutForm from "./CheckoutForm";
import "../../styles/ShoppingCart.css";

export default function ShoppingCart({ user }) {
  const [items, reload] = useAsync(useCallback(() => getCart(user.id), [user.id]), []);
  const [message, setMessage] = useState({ type: "info", text: "" });

  async function handleRemove(isbn) {
    await removeFromCart(user.id, isbn);
    reload();
  }

  async function handlePay(paymentDetails) {
    try {
      const order = await checkout(user.id, paymentDetails);
      setMessage({ type: "success", text: `Order ${order.id} placed successfully.` });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
    reload();
  }

  const columns = [
    { label: "Title", render: (i) => i.title },
    { label: "Price", render: (i) => money(i.unitPrice) },
    { label: "Quantity", render: (i) => i.quantity },
    { label: "Subtotal", render: (i) => money(i.unitPrice * i.quantity) },
    {
      label: "Action",
      render: (i) => (
        <button type="button" className="btn btn-small btn-secondary" onClick={() => handleRemove(i.isbn)}>
          Remove
        </button>
      ),
    },
  ];

  return (
    <>
      <Message type={message.type}>{message.text}</Message>
      <DataTable columns={columns} rows={items} rowKey="isbn" empty="Your cart is empty." />
      {items.length > 0 && (
        <>
          <p className="cart-total">Total: {money(orderTotal(items))}</p>
          <CheckoutForm onPay={handlePay} />
        </>
      )}
    </>
  );
}
