interface SearchBarProps {
  query: string
  hideOutOfStock: boolean
  onQueryChange: (query: string) => void
  onHideOutOfStockChange: (hide: boolean) => void
}

function SearchBar({
  query,
  hideOutOfStock,
  onQueryChange,
  onHideOutOfStockChange,
}: SearchBarProps) {
  return (
    <>
      <input
        type="search"
        placeholder="Search products"
        aria-label="Search products"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      <label>
        <input
          type="checkbox"
          checked={hideOutOfStock}
          onChange={(e) => onHideOutOfStockChange(e.target.checked)}
        />
        Hide out-of-stock products
      </label>
    </>
  )
}

export default SearchBar
