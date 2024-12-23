const { Pool } = require('pg');  // 导入pg库中的Pool对象
const pool = new Pool({
  user: 'postgres',        // PostgreSQL 用户名
  host: 'localhost',      // PostgreSQL 主机
  database: '超市库存管理系统数据库', // 数据库名称
  password: '1314YOUXIUY',       // 用户密码
  port: 5432,             // PostgreSQL 默认端口
});

//goods表的查询、插入、更新、删除
//查询
const getGoods = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM goods ORDER BY goods_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

//插入
const createGood = (body) => {
  return new Promise((resolve, reject) => {
    const { goods_name, goods_type, remarks } = body;
    pool.query(
      'INSERT INTO goods (goods_name, goods_type, remarks) VALUES ($1, $2, $3) RETURNING *',
      [goods_name, goods_type, remarks || null],
      (error, results) => {
        if (error) {
          reject(error);
        }
        resolve(`A new good has been added: ${results.rows[0].goods_name}`);
      }
    );
  });
};

// 更新
const updateGood = (id, body) => {
  return new Promise((resolve, reject) => {
    const { goods_name, goods_type, remarks } = body;
    pool.query(
      'UPDATE goods SET goods_name = $1, goods_type = $2, remarks = $3 WHERE goods_id = $4 RETURNING *',
      [goods_name, goods_type, remarks || null, id],
      (error, results) => {
        if (error) {
          reject(error);
        }
        if (results.rowCount === 0) {
          reject('No goods found with this ID');
        }
        resolve(`Good updated with ID: ${id}`);
      }
    );
  });
};

//删除
const deleteGood = (id) => {
  return new Promise((resolve, reject) => {
    pool.query('DELETE FROM goods WHERE goods_id = $1', [id], (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(`Good deleted with ID: ${id}`);
    });
  });
};

//purchase表的查询、插入、更新
//查询
const getPurchases = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM purchase ORDER BY purchase_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

//插入
const createPurchase = (body) => {
  return new Promise((resolve, reject) => {
    const { goods_id, purchase_price, purchase_quantity, remarks } = body;
    pool.query(
      'INSERT INTO purchase (goods_id, purchase_price, purchase_quantity, remarks) VALUES ($1, $2, $3, $4) RETURNING *',
      [goods_id, purchase_price, purchase_quantity, remarks || null],
      (error, results) => {
        if (error) {
          reject(error);
        }
        resolve(`A new purchase has been added: ${results.rows[0].purchase_id}`);
      }
    );
  });
};

//更新
//可修改时间戳
const updatePurchase1 = (id, body) => {
  return new Promise((resolve, reject) => {
    const { goods_id, purchase_price, purchase_quantity, purchase_time, remarks } = body;
    //const timeToUpdate = purchase_time || 'CURRENT_TIMESTAMP';
    //let timeToUpdate = purchase_time ||'purchase_time';
    //if (purchase_time) {
    //  timeToUpdate = purchase_time;
    //}
    pool.query(
      'UPDATE purchase SET goods_id = $1, purchase_price = $2, purchase_quantity = $3, purchase_time = $4, remarks = $5 WHERE purchase_id = $6 RETURNING *',
      [goods_id, purchase_price, purchase_quantity, purchase_time, remarks || null, id],
      (error, results) => {
        if (error) {
          reject(error);
        }
        if (!results || results.rowCount === 0) {
          reject('No purchase found with this ID');
        }
        resolve(`Purchase updated with ID: ${id}`);
      }
    );
  });
};

//不可修改时间戳
const updatePurchase = (id, body) => {
  return new Promise((resolve, reject) => {
    const { goods_id, purchase_price, purchase_quantity, remarks } = body;
    pool.query(
      'UPDATE purchase SET goods_id = $1, purchase_price = $2, purchase_quantity = $3, remarks = $4 WHERE purchase_id = $5 RETURNING *',
      [goods_id, purchase_price, purchase_quantity, remarks || null, id],
      (error, results) => {
        if (error) {
          reject(error);
        }
        if (results.rowCount === 0) {
          reject('No purchase found with this ID');
        }
        resolve(`Purchase updated with ID: ${id}`);
      }
    );
  });
};


//sales表的查询、插入、更新
//查询
const getSales = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM sales ORDER BY sales_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

//插入
const createSale = (body) => {
  return new Promise((resolve, reject) => {
    const { goods_id, sales_price, sales_quantity, remarks } = body;
    pool.query(
      'INSERT INTO sales (goods_id, sales_price, sales_quantity, remarks) VALUES ($1, $2, $3, $4) RETURNING *',
      [goods_id, sales_price, sales_quantity, remarks || null],
      (error, results) => {
        if (error) {
          reject(error);
        }
        resolve(`A new sales has been added: ${results.rows[0].sales_id}`);
      }
    );
  });
};

//更新
const updateSale = (id, body) => {
  return new Promise((resolve, reject) => {
    const { goods_id, sales_price, sales_quantity, remarks } = body;
    pool.query(
      'UPDATE sales SET goods_id = $1, sales_price = $2, sales_quantity = $3, remarks = $4 WHERE sales_id = $5 RETURNING *',
      [goods_id, sales_price, sales_quantity, remarks || null, id],
      (error, results) => {
        if (error) {
          reject(error);
        }
        if (results.rowCount === 0) {
          reject('No sales found with this ID');
        }
        resolve(`Sales updated with ID: ${id}`);
      }
    );
  });
}

//stock表的查询、插入、更新
//查询
const getStock = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM stock ORDER BY goods_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

// 插入新的库存记录
const createStock = (body) => {
  return new Promise((resolve, reject) => {
    const { goods_id, stock_quantity, warning_threshold, remarks } = body;

    // 根据库存数量和预警阈值来计算库存状态
    const stock_status = calculateStockStatus(stock_quantity, warning_threshold);

    pool.query(
      'INSERT INTO stock (goods_id, stock_quantity, warning_threshold, stock_status, remarks) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [goods_id, stock_quantity, warning_threshold, stock_status, remarks || null],
      (error, results) => {
        if (error) {
          console.error('Error executing query', error);
          reject(error);
        }
        resolve(results.rows[0]);
      }
    );
  });
};

// 更新库存记录
const updateStock = (goods_id, body) => {
  return new Promise((resolve, reject) => {
    const { stock_quantity, warning_threshold, remarks } = body;

    // 根据库存数量和预警阈值来计算库存状态
    const stock_status = calculateStockStatus(stock_quantity, warning_threshold);

    pool.query(
      'UPDATE stock SET stock_quantity = $1, warning_threshold = $2, stock_status = $3, remarks = $4 WHERE goods_id = $5 RETURNING *',
      [stock_quantity, warning_threshold, stock_status, remarks || null, goods_id],
      (error, results) => {
        if (error) {
          console.error('Error executing query', error);
          reject(error);
        }

        if (results.rowCount === 0) {
          reject('No stock found with this Goods ID');
        } else {
          resolve(`Stock updated for Goods ID: ${goods_id}`);
        }
      }
    );
  });
};

const deleteStock = (id) => {
  return new Promise((resolve, reject) => {
    pool.query('DELETE FROM stock WHERE goods_id = $1', [id], (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(`Good deleted with ID: ${id}`);
    });
  });
};

const calculateStockStatus = (stock_quantity, warning_threshold) => {
  if (stock_quantity == 0) {
    return '缺货';
  } else if (stock_quantity - warning_threshold < 0) {
    return '紧张';
  } else {
    return '充足';
  }
};

// 插入新的purchase导致更新库存数量并同时更新库存状态
const updateStockQuantity1 = (goods_id, purchase_quantity) => {
  return new Promise((resolve, reject) => {
    // 查询当前库存信息
    pool.query('SELECT stock_quantity, warning_threshold FROM stock WHERE goods_id = $1', [goods_id], (error, results) => {
      if (error) {
        reject(error);
        return;
      }
      if (results.rowCount === 0) {
        reject('No stock found with this Goods ID');
        return;
      }

      const currentStock = results.rows[0].stock_quantity;
      const warningThreshold = results.rows[0].warning_threshold;

      const cha = warningThreshold - currentStock;
      const newStockStatus = calculateStockStatus(purchase_quantity, cha);

      // 更新库存数量和状态
      pool.query(
        'UPDATE stock SET stock_quantity = stock_quantity + $1, stock_status = $2 WHERE goods_id = $3 RETURNING *',
        [purchase_quantity, newStockStatus, goods_id],
        (updateError, updateResults) => {
          if (updateError) {
            reject(updateError);
          } else if (updateResults.rowCount === 0) {
            reject('No stock found with this Goods ID');
          } else {
            //resolve(`Stock updated for Goods ID: ${goods_id}. New quantity: ${stock_quantity}, New status: ${newStockStatus}`);
            resolve(`Stock updated for Goods ID: ${goods_id}. New status: ${newStockStatus}`);
          }
        }
      );
    });
  });
};

// 插入新的sales导致更新库存数量并同时更新库存状态
const updateStockQuantity2 = (goods_id, sales_quantity) => {
  return new Promise((resolve, reject) => {
    // 查询当前库存信息
    pool.query('SELECT stock_quantity, warning_threshold FROM stock WHERE goods_id = $1', [goods_id], (error, results) => {
      if (error) {
        reject(error);
        return;
      }
      if (results.rowCount === 0) {
        reject('No stock found with this Goods ID');
        return;
      }

      const currentStock = results.rows[0].stock_quantity;
      const warningThreshold = results.rows[0].warning_threshold;

      const newStockQuantity = currentStock - sales_quantity;
      const newStockStatus = calculateStockStatus(newStockQuantity, warningThreshold);

      // 更新库存数量和状态
      pool.query(
        'UPDATE stock SET stock_quantity = stock_quantity - $1, stock_status = $2 WHERE goods_id = $3 RETURNING *',
        [sales_quantity, newStockStatus, goods_id],
        (updateError, updateResults) => {
          if (updateError) {
            reject(updateError);
          } else if (updateResults.rowCount === 0) {
            reject('No stock found with this Goods ID');
          } else {
            //resolve(`Stock updated for Goods ID: ${goods_id}. New quantity: ${stock_quantity}, New status: ${newStockStatus}`);
            resolve(`Stock updated for Goods ID: ${goods_id}. New status: ${newStockStatus}`);
          }
        }
      );
    });
  });
};

// 更新purchase导致更新库存数量并同时更新库存状态
const updateStockQuantity3 = (purchase_id, goods_id, new_purchase_quantity) => {
  return new Promise((resolve, reject) => {
    // Step 1: 查询旧的进货单信息
    pool.query('SELECT purchase_quantity FROM purchase WHERE purchase_id = $1', [purchase_id], (error, results) => {
      if (error) {
        reject(error);
        return;
      }
      if (results.rowCount === 0) {
        reject('No purchase found with this Purchase ID');
        return;
      }

      // 获取旧的进货数量
      const old_purchase_quantity = results.rows[0].purchase_quantity;

      // Step 2: 计算新旧进货数量的差异
      const quantity_difference = new_purchase_quantity - old_purchase_quantity;

      // Step 3: 查询当前库存信息
      pool.query('SELECT stock_quantity, warning_threshold FROM stock WHERE goods_id = $1', [goods_id], (stockError, stockResults) => {
        if (stockError) {
          reject(stockError);
          return;
        }
        if (stockResults.rowCount === 0) {
          reject('No stock found with this Goods ID');
          return;
        }

        // 获取当前库存数量和预警阈值
        const currentStock = stockResults.rows[0].stock_quantity;
        const warningThreshold = stockResults.rows[0].warning_threshold;

        // Step 4: 更新库存数量和库存状态
        const newStockQuantity = currentStock + quantity_difference;
        const stockStatus = calculateStockStatus(newStockQuantity, warningThreshold);  // 根据新的库存数量计算库存状态

        // 更新库存
        pool.query(
          'UPDATE stock SET stock_quantity = $1, stock_status = $2 WHERE goods_id = $3 RETURNING *',
          [newStockQuantity, stockStatus, goods_id],
          (updateError, updateResults) => {
            if (updateError) {
              reject(updateError);
            } else if (updateResults.rowCount === 0) {
              reject('No stock found with this Goods ID');
            } else {
              // 更新进货单的数量
              pool.query(
                'UPDATE purchase SET purchase_quantity = $1 WHERE purchase_id = $2 RETURNING *',
                [new_purchase_quantity, purchase_id],
                (purchaseUpdateError, purchaseUpdateResults) => {
                  if (purchaseUpdateError) {
                    reject(purchaseUpdateError);
                  } else if (purchaseUpdateResults.rowCount === 0) {
                    reject('No purchase found with this Purchase ID');
                  } else {
                    resolve(`Purchase and Stock updated for Goods ID: ${goods_id}. Quantity difference: ${quantity_difference}, New stock quantity: ${newStockQuantity}, New stock status: ${stockStatus}`);
                  }
                }
              );
            }
          }
        );
      });
    });
  });
};

// 更新sales导致更新库存数量并同时更新库存状态
const updateStockQuantity4 = (sales_id, goods_id, new_sales_quantity) => {
  return new Promise((resolve, reject) => {
    // Step 1: 查询旧的进货单信息
    pool.query('SELECT sales_quantity FROM sales WHERE sales_id = $1', [sales_id], (error, results) => {
      if (error) {
        reject(error);
        return;
      }
      if (results.rowCount === 0) {
        reject('No purchase found with this Purchase ID');
        return;
      }

      // 获取旧的进货数量
      const old_sales_quantity = results.rows[0].sales_quantity;

      // Step 2: 计算新旧进货数量的差异
      const quantity_difference = new_sales_quantity - old_sales_quantity;

      // Step 3: 查询当前库存信息
      pool.query('SELECT stock_quantity, warning_threshold FROM stock WHERE goods_id = $1', [goods_id], (stockError, stockResults) => {
        if (stockError) {
          reject(stockError);
          return;
        }
        if (stockResults.rowCount === 0) {
          reject('No stock found with this Goods ID');
          return;
        }

        // 获取当前库存数量和预警阈值
        const currentStock = stockResults.rows[0].stock_quantity;
        const warningThreshold = stockResults.rows[0].warning_threshold;

        // Step 4: 更新库存数量和库存状态
        const newStockQuantity = currentStock - quantity_difference;
        const stockStatus = calculateStockStatus(newStockQuantity, warningThreshold);  // 根据新的库存数量计算库存状态

        // 更新库存
        pool.query(
          'UPDATE stock SET stock_quantity = $1, stock_status = $2 WHERE goods_id = $3 RETURNING *',
          [newStockQuantity, stockStatus, goods_id],
          (updateError, updateResults) => {
            if (updateError) {
              reject(updateError);
            } else if (updateResults.rowCount === 0) {
              reject('No stock found with this Goods ID');
            } else {
              // 更新销售单的数量
              pool.query(
                'UPDATE sales SET sales_quantity = $1 WHERE sales_id = $2 RETURNING *',
                [new_sales_quantity, sales_id],
                (salesUpdateError, salesUpdateResults) => {
                  if (salesUpdateError) {
                    reject(salesUpdateError);
                  } else if (salesUpdateResults.rowCount === 0) {
                    reject('No sales found with this sales ID');
                  } else {
                    resolve(`sales and Stock updated for Goods ID: ${goods_id}. Quantity difference: ${quantity_difference}, New stock quantity: ${newStockQuantity}, New stock status: ${stockStatus}`);
                  }
                }
              );
            }
          }
        );
      });
    });
  });
};

// 导出所有操作函数
module.exports = {
  getGoods,
  createGood,
  updateGood,
  deleteGood,
  getPurchases,
  createPurchase,
  updatePurchase,
  getSales,
  createSale,
  updateSale,
  getStock,
  createStock,
  updateStock,
  deleteStock,
  updateStockQuantity1,
  updateStockQuantity2,
  updateStockQuantity3,
  updateStockQuantity4,
};
