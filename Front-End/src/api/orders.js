import { request } from "./http";

export const getCustomerOrders = (userId) =>
  request(`/orders/customer/${encodeURIComponent(userId)}`);

export const getPendingPublisherOrders = () =>
  request("/orders/publisher/pending");

export const createPublisherOrder = (publisherId, items) =>
  request("/orders/publisher", {
    method: "POST",
    body: { publisherId, items },
  });

export const confirmPublisherOrder = (id) =>
  request(`/orders/publisher/${encodeURIComponent(id)}/confirm`, {
    method: "PUT",
  });