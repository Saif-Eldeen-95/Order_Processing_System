import { request, queryString } from "./http";

export const getSales = (from, to) =>
  request(`/reports/sales${queryString({ from, to })}`);

export const getTopCustomers = () =>
  request("/reports/top-customers");

export const getTopBooks = (category) =>
  request(`/reports/top-books${queryString({ category })}`);

export const getTimesOrdered = (isbn) =>
  request(`/reports/times-ordered/${encodeURIComponent(isbn)}`);
