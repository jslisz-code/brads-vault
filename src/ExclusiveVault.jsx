export default function ExclusiveVault({ products, ProductCard, addToCart }) {
  return (
    <section className="exclusive-page" id="exclusive-vault">
      <div className="exclusive-heading">
        <span className="eyebrow">BEYOND THE ORDINARY</span>
        <h2>The Exclusive Vault</h2>
        <p>Greater mysteries. Extraordinary value.</p>
      </div>
      <div className="exclusive-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} addToCart={addToCart} />
        ))}
      </div>
      <p className="exclusive-image-note">
        Images are illustrative packaging concepts. Actual packaging and mystery contents may vary.
      </p>
    </section>
  )
}
