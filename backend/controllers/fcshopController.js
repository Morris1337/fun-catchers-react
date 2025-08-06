const pool = require('../db');
const fs = require('fs');
const path = require('path');

    // Создание товара
// 👇 ПРИ СОЗДАНИИ ТОВАРА:
exports.createProduct = async (req, res) => {
  let { name, price, article, barcode, available_sizes, category, subcategories, colors  } = req.body;
  // Ensure correct types
  available_sizes = Array.isArray(available_sizes) ? available_sizes : (available_sizes ? [available_sizes] : []);
  colors = Array.isArray(colors) ? colors : (colors ? [colors] : []);
  subcategories = Array.isArray(subcategories) ? subcategories : [];

  const files = req.files?.images;

  const imagePaths = [];

  // Сохраняем изображения
  if (files) {
    const imagesArray = Array.isArray(files) ? files : [files];
    for (const img of imagesArray) {
      const filename = Date.now() + '-' + img.name.replace(/\s/g, '');
      const savePath = path.join(__dirname, '../uploads/shopImg', filename);
      await img.mv(savePath);
      imagePaths.push(`/uploads/shopImg/${filename}`);
    }
  }

  // Обрабатываем размеры
  if (!Array.isArray(available_sizes)) {
    if (typeof available_sizes === 'string') {
      available_sizes = [available_sizes];
    } else {
      available_sizes = [];
    }
  }

  try {
    // Вставка товара
    const result = await pool.query(`
      INSERT INTO fcshop.products (name, price, article, barcode, available_sizes, images, category, colors)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id;
    `, [
      name,
      price,
      article,
      barcode,
      available_sizes, // <== массив sizes
      imagePaths,
      category,
      colors
    ]);
    

    const newProductId = result.rows[0].id;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Создание записей в stock
      for (const size of available_sizes) {
       for (const color of colors) {
        for (const subcategory of subcategories.length ? subcategories : ['']) {
          await client.query(`
            INSERT INTO fcshop.product_stock (product_id, size, quantity, price, color, subcategory)
            VALUES ($1, $2, 0, $3, $4, $5)
          `, [newProductId, size, price, color, subcategory]);
        }
      }
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    res.status(201).json({ message: 'Товар создан', productId: newProductId });
  } catch (error) {
    console.error('Ошибка при создании товара:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


// Получить все товары с размерами
exports.getProductsWithStock = async (req, res) => {
  try {
    const productsQuery = await pool.query('SELECT * FROM fcshop.products');

    const productIds = productsQuery.rows.map(p => p.id);
    if (productIds.length === 0) return res.json([]);

    const stockQuery = await pool.query(`
      SELECT * FROM fcshop.product_stock
      WHERE product_id = ANY($1)
    `, [productIds]);

    const stockByProduct = {};
    stockQuery.rows.forEach(stock => {
      if (!stockByProduct[stock.product_id]) stockByProduct[stock.product_id] = [];
      stockByProduct[stock.product_id].push(stock);
    });

    const enrichedProducts = productsQuery.rows.map(p => ({
      ...p,
      stock: stockByProduct[p.id] || []
    }));

    res.json(enrichedProducts);
  } catch (error) {
    console.error('Ошибка получения товаров:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.updateProductStock = async (req, res) => {
  const { product_id, color, stock } = req.body; // теперь берем цвет
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    // удаляем только записи с этим цветом
    await client.query(`DELETE FROM fcshop.product_stock WHERE product_id = $1 AND color = $2`, [product_id, color]);

    for (const entry of stock) {
      if (!entry.size || entry.quantity === null) continue;
      await client.query(`
        INSERT INTO fcshop.product_stock (product_id, size, quantity, price, color)
        VALUES ($1, $2, $3, $4, $5)
      `, [product_id, entry.size, entry.quantity, entry.price || null, color]);
    }

    await client.query('COMMIT');
    res.status(200).json({ message: 'Остатки обновлены' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Ошибка обновления остатков:', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  } finally {
    client.release();
  }
};
