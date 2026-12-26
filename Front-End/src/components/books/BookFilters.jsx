import { CATEGORIES } from "../../api/books";
import { useForm } from "../../utils/useForm";
import Field from "../common/Field";
import "../../styles/BookFilters.css";

const EMPTY = { isbn: "", title: "", author: "", publisher: "", category: "", year: "", maxPrice: "" };

export default function BookFilters({ onSearch }) {
  const { values, setValues, bind } = useForm(EMPTY);

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(values);
  }

  function handleCategoryChange(e) {
    const next = { ...values, category: e.target.value };
    setValues(next);
    onSearch(next);
  }

  function handleClear() {
    setValues(EMPTY);
    onSearch(EMPTY);
  }

  return (
    <form className="book-filters" onSubmit={handleSubmit}>
      <Field label="ISBN" {...bind("isbn")} />
      <Field label="Title" {...bind("title")} />
      <Field label="Author" {...bind("author")} />
      <Field label="Publisher" {...bind("publisher")} />
      <Field
        label="Category"
        as="select"
        {...bind("category")}
        onChange={handleCategoryChange}
      >
        <option value="">All</option>
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>{category}</option>
        ))}
      </Field>
      <Field label="Year" type="number" {...bind("year")} />
      <Field label="Max price" type="number" min="0" {...bind("maxPrice")} />
      <div className="book-filters-actions">
        <button type="submit" className="btn">Search</button>
        <button type="button" className="btn btn-secondary" onClick={handleClear}>Clear</button>
      </div>
    </form>
  );
}
