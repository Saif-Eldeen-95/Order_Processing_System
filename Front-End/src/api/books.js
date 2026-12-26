import { request, queryString } from "./http";

export const CATEGORIES = ["Science", "Art", "Religion", "History", "Geography"];

export const getPublishers = () => request("/books/publishers");

export const searchBooks = (filters = {}) =>
  request(`/books${queryString(filters)}`);

export const addBook = (book) =>
  request("/books", {
    method: "POST",
    body: book,
  });

export const updateBook = (isbn, changes) =>
  request(`/books/${encodeURIComponent(isbn)}`, {
    method: "PUT",
    body: changes,
  });
