import React, { useEffect, useState } from 'react';
import API from '../../utils/api';
import './shop.scss';
import ColorSizeSelector from './ColorSizeSelector'; // путь подкорректируй, если нужно


export default function Shop() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    API.get('/fcshop/products-with-stock')
      .then(res => {
        const enriched = res.data.map(p => ({
          ...p,
          selectedSize: null,
          currentImageIndex: 0
        }));
        setProducts(enriched);
      })
      .catch(err => console.error("Ошибка загрузки товаров:", err));
  }, []);

  const handleSizeSelect = (productId, size) => {
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, selectedSize: size } : p)
    );
  };

  const changeImage = (productId, dir) => {
    setProducts(prev =>
      prev.map(p => {
        if (p.id !== productId) return p;
        const total = p.images?.length || 1;
        const nextIndex = (p.currentImageIndex + dir + total) % total;
        return { ...p, currentImageIndex: nextIndex };
      })
    );
  };

  return (
    <div className="shop-container">
      <h2>🛍 Fun Catchers Shop</h2>
      <div className="shop-grid">
        {products.map(product => {
          const selected = product.stock?.find(s => s.size === product.selectedSize);
          const imagePath = product.images?.[product.currentImageIndex]
            ? `https://fc-server.zapto.org${product.images[product.currentImageIndex]}`
            : '/default.jpg';
          const defaultPrice = product.stock?.length
            ? Math.max(...product.stock.map(s => s.price))
            : product.price;
            console.log(product);

          return (
            <div key={product.id} className="shop-card">
              <div className="image-carousel">
                <img src={imagePath} alt={product.name} />
                <div className='image-controls'>
                  <button onClick={() => changeImage(product.id, -1)}>◀</button>
                  <button onClick={() => changeImage(product.id, 1)}>▶</button>
                </div>
              </div>
              <div>
                <h3>{product.name}</h3>
              <p className="selected-price">
                {product.selectedSize
                  ? `${product.selectedSize}: ${selected?.price ?? defaultPrice} €`
                  : `Цена: ${defaultPrice} €`}
              </p>
              <ColorSizeSelector
                stock={product.stock}
                selectedSize={product.selectedSize}
                onSizeSelect={(size) => handleSizeSelect(product.id, size)}
              />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
