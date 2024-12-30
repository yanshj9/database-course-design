const pool = require('../models/db');
const stockService = require('./stockService');

// 获取进货信息
const getPurchases = async (query) => {
  const { purchase_id, goods_id, goods_name, purchase_price, purchase_quantity, purchase_time, remarks } = query;

  let sqlQuery = 'SELECT p.*, g.goods_name FROM purchase p JOIN goods g ON p.goods_id = g.goods_id';
  let conditions = [];
  let values = [];

  if (purchase_id) {
    conditions.push('p.purchase_id = $' + (conditions.length + 1));
    values.push(purchase_id);
  }
  if (goods_id) {
    conditions.push('p.goods_id = $' + (conditions.length + 1));
    values.push(goods_id);
  }
  if (goods_name) {
    conditions.push('g.goods_name ILIKE $' + (conditions.length + 1));
    values.push(`%${goods_name}%`);
  }
  if (purchase_price) {
    conditions.push('p.purchase_price = $' + (conditions.length + 1));
    values.push(purchase_price);
  }
  if (purchase_quantity) {
    conditions.push('p.purchase_quantity = $' + (conditions.length + 1));
    values.push(purchase_quantity);
  }
  if (purchase_time) {
    const startTime = new Date(new Date(purchase_time[0]).getTime() + 8 * 3600 * 1000).toISOString();
    const endTime = new Date(new Date(purchase_time[1]).getTime() + 8 * 3600 * 1000).toISOString();
    conditions.push('p.purchase_time BETWEEN $' + (conditions.length + 1) + ' AND $' + (conditions.length + 2));
    values.push(startTime, endTime);
  }
  if (remarks) {
    conditions.push('p.remarks ILIKE $' + (conditions.length + 1));
    values.push(`%${remarks}%`);
  }

  if (conditions.length > 0) {
    sqlQuery += ' WHERE ' + conditions.join(' AND ');
  }

  const results = await pool.query(sqlQuery, values);
  return { items: results.rows, total: results.rowCount };
};

// 新建进货信息
const addPurchase = async (data) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { goods_name, purchase_price, purchase_quantity, purchase_time, remarks } = data;
    const goodsResult = await client.query('SELECT goods_id FROM goods WHERE goods_name = $1', [goods_name]);
    if (goodsResult.rowCount === 0) {
      throw new Error('No goods found with this name');
    }
    const goods_id = goodsResult.rows[0].goods_id;

    const results = await client.query(
      'INSERT INTO purchase (goods_id, purchase_price, purchase_quantity, purchase_time, remarks) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [goods_id, purchase_price, purchase_quantity, new Date(new Date(purchase_time).getTime() + 8 * 3600 * 1000).toISOString(), remarks || null]
    );
    await stockService.updateStockByTrans(client, goods_id, purchase_quantity);
    await client.query('COMMIT');
    return results.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// 更新进货信息
const updatePurchase = async (id, data) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { goods_name, purchase_price, purchase_quantity, purchase_time, remarks } = data;
    const goodsResult = await client.query('SELECT goods_id FROM goods WHERE goods_name = $1', [goods_name]);
    if (goodsResult.rowCount === 0) {
      throw new Error('No goods found with this name');
    }
    const goods_id = goodsResult.rows[0].goods_id;

    const oldPurchase = await client.query('SELECT * FROM purchase WHERE purchase_id = $1', [id]);
    if (oldPurchase.rowCount === 0) {
      throw new Error('No purchase found with this ID');
    }
    const oldQuantity = oldPurchase.rows[0].purchase_quantity;

    const results = await client.query(
      'UPDATE purchase SET goods_id = $1, purchase_price = $2, purchase_quantity = $3, purchase_time = $4, remarks = $5 WHERE purchase_id = $6 RETURNING *',
      [goods_id, purchase_price, purchase_quantity, new Date(new Date(purchase_time).getTime() + 8 * 3600 * 1000).toISOString(), remarks || null, id]
    );
    await stockService.updateStockByTrans(client, goods_id, purchase_quantity - oldQuantity);
    await client.query('COMMIT');
    return results.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// 删除进货信息
const deletePurchase = async (id) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const oldPurchase = await client.query('SELECT * FROM purchase WHERE purchase_id = $1', [id]);
    if (oldPurchase.rowCount === 0) {
      throw new Error('No purchase found with this ID');
    }
    const oldQuantity = oldPurchase.rows[0].purchase_quantity;

    const results = await client.query('DELETE FROM purchase WHERE purchase_id = $1 RETURNING *', [id]);
    await stockService.updateStockByTrans(client, oldPurchase.rows[0].goods_id, -oldQuantity);
    await client.query('COMMIT');
    if (results.rowCount === 0) {
      throw new Error('No purchase found with this ID');
    }
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// 获取进货信息建议
const getSuggestions = async (query) => {
  const { field, query: searchString } = query;
  let results;
  if (field === 'goods_name') {
    results = await pool.query(
      `SELECT DISTINCT ${field} FROM goods WHERE ${field} ILIKE $1`,
      [`%${searchString}%`]
    );
  } else {
    results = await pool.query(
      `SELECT DISTINCT ${field} FROM purchase WHERE ${field} ILIKE $1`,
      [`%${searchString}%`]
    );
  }
  return results.rows.map(row => row[field]);
};

module.exports = {
  getPurchases,
  addPurchase,
  updatePurchase,
  deletePurchase,
  getSuggestions,
};
