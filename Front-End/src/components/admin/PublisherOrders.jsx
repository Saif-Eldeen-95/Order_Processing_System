import { useEffect, useState } from "react";
import { getPublishers, searchBooks } from "../../api/books";
import {
  confirmPublisherOrder,
  createPublisherOrder,
  getPendingPublisherOrders,
} from "../../api/orders";
import { useAsync } from "../../utils/useAsync";
import Message from "../common/Message";
import PendingOrdersTable from "./PendingOrdersTable";
import "../../styles/Puborder.css";

export default function PublisherOrders() {
  const [orders, reload] = useAsync(getPendingPublisherOrders, []);
  const [message, setMessage] = useState({ type: "info", text: "" });
  const [publishers, setPublishers] = useState([]);
  const [publisherId, setPublisherId] = useState("");
  const [books, setBooks] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPublishers()
      .then(setPublishers)
      .catch((err) => setMessage({ type: "error", text: err.message }));
  }, []);

  useEffect(() => {
    if (!publisherId) {
      setBooks([]);
      setQuantities({});
      return;
    }

    const publisher = publishers.find((item) => String(item.id) === publisherId);
    if (!publisher) return;

    let active = true;
    setLoadingBooks(true);
    setBooks([]);
    setQuantities({});

    searchBooks({ publisher: publisher.name })
      .then((results) => {
        if (active) setBooks(results.filter((book) => String(book.publisherId) === publisherId));
      })
      .catch((err) => {
        if (active) setMessage({ type: "error", text: err.message });
      })
      .finally(() => {
        if (active) setLoadingBooks(false);
      });

    return () => {
      active = false;
    };
  }, [publisherId, publishers]);

  async function handleCreate(event) {
    event.preventDefault();

    const items = Object.entries(quantities)
      .filter(([, quantity]) => Number(quantity) > 0)
      .map(([isbn, quantity]) => ({ isbn, quantity: Number(quantity) }));

    if (!publisherId || items.length === 0) {
      setMessage({ type: "error", text: "Choose a publisher and enter a quantity for at least one book." });
      return;
    }

    setSaving(true);
    try {
      const result = await createPublisherOrder(Number(publisherId), items);
      setMessage({ type: "success", text: `Publisher order #${result.id} created and marked Pending.` });
      setPublisherId("");
      setQuantities({});
      reload();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirm(order) {
    try {
      await confirmPublisherOrder(order.id);
      setMessage({ type: "success", text: `Order ${order.id} confirmed. ${order.quantity} copies added to stock.` });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
    reload();
  }

  return (
    <>
      <Message type={message.type}>{message.text}</Message>

      <section className="card" style={{ marginBottom: "1.5rem", padding: "1rem" }}>
        <h3 className="pub_order_h3">Create Publisher Order</h3>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="pub_label" htmlFor="publisher-order-publisher">Publisher</label>
            <select
              id="publisher-order-publisher"
              className="form-control"
              value={publisherId}
              onChange={(event) => setPublisherId(event.target.value)}
            >
              <option value="">Select a publisher</option>
              {publishers.map((publisher) => (
                <option key={publisher.id} value={publisher.id}>{publisher.name}</option>
              ))}
            </select>
          </div>

          {publisherId && (
            <div className="form-group">
              <label>Books and quantities</label>
              {loadingBooks ? (
                <p>Loading books...</p>
              ) : books.length === 0 ? (
                <p>No books found for this publisher.</p>
              ) : (
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {books.map((book) => (
                    <div key={book.isbn} style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: "1rem", alignItems: "center" }}>
                      <label htmlFor={`publisher-order-${book.isbn}`}>
                        {book.title} <small>({book.isbn}) · Stock: {book.stock}</small>
                      </label>
                      <input
                        id={`publisher-order-${book.isbn}`}
                        type="number"
                        min="0"
                        step="1"
                        className="form-control"
                        placeholder="Quantity"
                        value={quantities[book.isbn] || ""}
                        onChange={(event) => setQuantities((current) => ({
                          ...current,
                          [book.isbn]: event.target.value,
                        }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button className="btn" type="submit" disabled={saving || loadingBooks || !publisherId}>
            {saving ? "Creating..." : "Create Order"}
          </button>
        </form>
      </section>

      <h3 className="pub_order_h3">Pending Publisher Orders</h3>
      <PendingOrdersTable orders={orders} onConfirm={handleConfirm} />
    </>
  );
}