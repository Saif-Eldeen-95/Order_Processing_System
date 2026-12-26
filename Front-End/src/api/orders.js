import { request } from "./http";

export const getCustomerOrders = (userId) =>
  request(`/orders/customer/${encodeURIComponent(userId)}`);

export const getPendingPublisherOrders = () =>
  request("/orders/publisher/pending");

export const confirmPublisherOrder = (id) =>
  request(`/orders/publisher/${encodeURIComponent(id)}/confirm`, {
    method: "PUT",
  });
