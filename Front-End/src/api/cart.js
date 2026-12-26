import { request } from "./http";

export const getCart = (userId) =>
  request(`/cart/${encodeURIComponent(userId)}`);

export const addToCart = (userId, isbn) =>
  request(`/cart/${encodeURIComponent(userId)}/items/${encodeURIComponent(isbn)}`, {
    method: "POST",
  });

export const removeFromCart = (userId, isbn) =>
  request(`/cart/${encodeURIComponent(userId)}/items/${encodeURIComponent(isbn)}`, {
    method: "DELETE",
  });

export const checkout = (userId, paymentDetails) =>
  request(`/cart/${encodeURIComponent(userId)}/checkout`, {
    method: "POST",
    body: paymentDetails,
  });
