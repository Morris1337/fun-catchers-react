import React, { useState, useEffect } from 'react';
import API from '../../../utils/api';
import DropdownCheckbox from './DropdownCheckbox';
import './ShopPanel.scss';


export default function ShopPanel() {
  const [form, setForm] = useState({
    name: '',
    price: '',
    article: '',
    barcode: '',
    category: '',
    subcategories: [],
    colors: [],
    available_sizes: [],
    images: []
  });


   const sizeOptions  = ['Child', 'Youth', 'Youth S', 'Youth M', 'Youth L',  'XS', 'S', 'S/M', 'M', 'M/L', 'L','L/XL', 'XL', 'XXL', 'XXXL',
    '10oz'
  ];  
  const colorOptions = ['None', 'Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'BLACK', 'PINK',
    'BLK/BLU', 'BLU/BLK', 'BLK/RED', 'RED/BLK', 'BLK/GRN', 'BLK/WHT', 'BLK/WHT', 'WHT/BLK', 'WHT/TEAL', 'BLK/GRY', 'TEAL', 'Red/Blue',
  ];
    const categories = {
    'Экипировка': ['gloves', 'Leg Guardion', 'Headguard', 'ELBOW GUARD', 'FACE GUARD', 'Wraps', 'Bandaz'],
    'Одежда': ['Fitness', 'Kikboxing'],
    'Спортпит': []
  };

  const [imageFiles, setImageFiles] = useState([null]);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [stockForm, setStockForm] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/fcshop/products-with-stock');
      setProducts(res.data);
    } catch (err) {
      console.error('Ошибка загрузки товаров:', err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setForm(prev => ({
      ...prev,
      category,
      subcategories: [],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('price', form.price);
    formData.append('article', form.article);
    formData.append('barcode', form.barcode);
    formData.append('category', form.category);
    form.subcategories.forEach(sub => formData.append('subcategories', sub));
    form.colors.forEach(color => formData.append('colors', color));
    form.available_sizes.forEach(size => formData.append('available_sizes', size));
    Array.from(form.images).forEach(img => formData.append('images', img));
    imageFiles.filter(Boolean).forEach(file => formData.append('images', file));

    try {
      await API.post('/fcshop/create-product', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Товар создан!');
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Ошибка при создании товара');
    }
  };

  const handleImageChange = (index, file) => {
    const newImages = [...imageFiles];
    newImages[index] = file;
    if (index === imageFiles.length - 1 && file) {
      newImages.push(null);
    }
    setImageFiles(newImages);
  };

  const handleSelectProduct = (productId) => {
    const product = products.find(p => p.id === parseInt(productId));
    setSelectedProduct(product);
    setSelectedColor('');
    setStockForm([]);
  };

  const handleColorStockSelect = (color) => {
    setSelectedColor(color);
    const stockItems = (selectedProduct.stock || []).filter(s => s.color === color);
    const sizes = selectedProduct.available_sizes || [];

    const stockMap = new Map(stockItems.map(s => [s.size, s]));

    const formArray = sizes.map(size => ({
      size,
      quantity: stockMap.get(size)?.quantity || 0,
      price: stockMap.get(size)?.price || selectedProduct.price || 0
    }));

    setStockForm(formArray);
  };

  const handleStockChange = (idx, field, value) => {
    const updated = [...stockForm];
    updated[idx][field] = value;
    setStockForm(updated);
  };

  const handleUpdateStock = async () => {
    try {
      await API.put('/fcshop/update-stock', {
        product_id: selectedProduct.id,
        color: selectedColor,
        stock: stockForm
      });
      alert('Остатки обновлены!');
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Ошибка обновления');
    }
  };

  return (
    <div className="shop-panel-container">
      <h2>🛠 Админ-панель магазина</h2>
      <form onSubmit={handleSubmit} className='shop-panel-form'>
        <input name="name" placeholder="Название" onChange={handleChange} />
        <input name="price" placeholder="Цена" type="number" onChange={handleChange} />
        <input name="article" placeholder="Артикул" onChange={handleChange} />
        <input name="barcode" placeholder="Штрихкод" onChange={handleChange} />

        {imageFiles.map((file, index) => (
          <div key={index}>
            <input type="file" onChange={e => handleImageChange(index, e.target.files[0])} />
            {file && <span>{file.name}</span>}
          </div>
        ))}

        <label>Категория:</label>
        <select value={form.category} onChange={handleCategoryChange}>
          <option value="">-- Выберите категорию --</option>
          {Object.keys(categories).map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {categories[form.category]?.length > 0 && (
          <DropdownCheckbox
            label="Подкатегории"
            options={categories[form.category]}
            selected={form.subcategories}
            onChange={(val) => setForm(prev => ({ ...prev, subcategories: val }))}
          />
        )}

        <DropdownCheckbox
          label="Цвета"
          options={colorOptions}
          selected={form.colors}
          onChange={(val) => setForm(prev => ({ ...prev, colors: val }))}
        />

        <DropdownCheckbox
          label="Размеры"
          options={sizeOptions}
          selected={form.available_sizes}
          onChange={(val) => setForm(prev => ({ ...prev, available_sizes: val }))}
        />

        <button type="submit">Создать</button>
      </form>

      <hr />
      <h3>Редактировать товар</h3>
      <select onChange={e => handleSelectProduct(e.target.value)}>
        <option value="">-- Выберите товар --</option>
        {products.map(p => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>

      {selectedProduct && (
        <>
          <label>Выберите цвет для редактирования:</label>
          <select value={selectedColor} onChange={e => handleColorStockSelect(e.target.value)}>
            <option value="">-- Выберите цвет --</option>
            {(selectedProduct.colors || colorOptions).map((c, idx) => (
              <option key={idx} value={c}>{c}</option>
            ))}
          </select>
        </>
      )}

      {selectedColor && (
        <div>
          <h4>Остатки ({selectedColor})</h4>
          {stockForm.map((entry, idx) => (
            <div key={idx}>
              <strong>{entry.size}</strong>:
              <input
                type="number"
                value={entry.quantity}
                onChange={e => handleStockChange(idx, 'quantity', parseInt(e.target.value))}
              />
              <input
                type="number"
                value={entry.price}
                onChange={e => handleStockChange(idx, 'price', parseFloat(e.target.value))}
              /> €
            </div>
          ))}
          <button onClick={handleUpdateStock}>💾 Сохранить изменения</button>
        </div>
      )}
    </div>
  );
}
