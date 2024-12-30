const { Pool } = require('pg');  // 导入pg库中的Pool对象
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = new Pool({
  user: 'postgres',        // PostgreSQL 用户名
  host: 'localhost',      // PostgreSQL 主机
  database: '超市库存管理系统数据库', // 数据库名称
  password: '1314YOUXIUY',       // 用户密码
  port: 5432,             // PostgreSQL 默认端口
});

const JWT_SECRET_KEY = 'your_secret_key';  // 用于签发JWT的密钥

// 用户登录并生成JWT Token
const loginUser = (account_nickname, account_password) => {
  return new Promise((resolve, reject) => {
    const query = 'SELECT * FROM accounts WHERE account_nickname = $1';
    pool.query(query, [account_nickname], (error, results) => {
      if (error) {
        return reject('Error fetching user from database');
      }
      if (results.rowCount === 0) {
        return reject('No such user');
      }

      const user = results.rows[0];

      // 打印调试信息
      console.log('User:', user);
      console.log('Input password:', account_password);  // 用户输入的密码
      console.log('Stored hashed password:', user.account_password);  // 存储的加密密码

      // 使用 bcrypt 比对加密后的密码
      bcrypt.compare(account_password, user.account_password, (err, isMatch) => {
        if (err) {
          return reject('Error comparing passwords');
        }

        if (!isMatch) {
          return reject('Invalid credentials');
        }

        // 密码匹配成功，生成 JWT token
        const token = jwt.sign({ account_id: user.account_id, account_nickname: user.account_nickname, permission_level: user.permission_level }, 'your_secret_key', { expiresIn: '1h' });
        
        resolve({ message: 'Login successful', token: token });
      });
    });
  });
};

//goods表的查询、插入、更新、删除
//查询全部的商品信息
const getGoodsall = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM goods ORDER BY goods_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

// 根据商品ID、商品名称、商品类别、备注等条件过滤，查询商品信息
const getGoods = (body) => {
  return new Promise((resolve, reject) => {
    // 从请求体中提取筛选条件
    const { goods_id, goods_name, goods_type, remarks } = body;

    let query = 'SELECT * FROM goods';  // 基础查询
    let conditions = [];  // 用于存储查询条件
    let values = [];  // 用于存储参数的值

    // 动态构建查询条件
    if (goods_id) {
      conditions.push('goods_id = $' + (conditions.length + 1));  // 动态生成条件
      values.push(goods_id);  // 将参数值推送到 values 数组
    }
    if (goods_name) {
      conditions.push('goods_name = $' + (conditions.length + 1));
      values.push(goods_name);
    }
    if (goods_type) {
      conditions.push('goods_type = $' + (conditions.length + 1));
      values.push(goods_type);
    }
    if (remarks) {
      conditions.push('remarks = $' + (conditions.length + 1));
      values.push(remarks);
    }

    // 如果有查询条件，拼接 WHERE 子句
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // 执行查询
    pool.query(query, values)
      .then((results) => {
        resolve(results.rows);  // 返回查询结果
      })
      .catch((error) => {
        reject(error);  // 错误处理
      });
  });
};

//插入新的商品信息
const createGoods = (body) => {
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

//更新某个商品信息
const updateGoods = (id, body) => {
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

//删除某个商品信息
const deleteGoods = (id) => {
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
//查询全部的进货单
const getPurchasesall = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM purchase ORDER BY purchase_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

// 根据进货单、商品ID、进货价格、进货数量、进货总价、进货时间、备注等条件过滤，查询进货单信息
const getPurchases = (body) => {
  return new Promise((resolve, reject) => {
    // 从请求体中提取筛选条件
    const { purchase_id, goods_id, purchase_price, purchase_quantity, purchase_cost, purchase_time, remarks} = body;

    let query = 'SELECT * FROM purchase';  // 基础查询
    let conditions = [];  // 用于存储查询条件
    let values = [];  // 用于存储参数的值

    // 动态构建查询条件
    if (purchase_id) {
      conditions.push('purchase_id = $' + (conditions.length + 1));  // 动态生成条件
      values.push(purchase_id);  // 将参数值推送到 values 数组
    }
    if (goods_id) {
      conditions.push('goods_id = $' + (conditions.length + 1));
      values.push(goods_id);
    }
    if (purchase_price) {
      conditions.push('purchase_price = $' + (conditions.length + 1));
      values.push(purchase_price);
    }
    if (purchase_quantity) {
      conditions.push('purchase_quantity = $' + (conditions.length + 1));
      values.push(purchase_quantity);
    }
    if (purchase_cost) {
      conditions.push('purchase_cost = $' + (conditions.length + 1));
      values.push(purchase_cost);
    }
    if (purchase_time) {
      conditions.push('purchase_time = $' + (conditions.length + 1));
      values.push(purchase_time);
    }
    if (remarks) {
      conditions.push('remarks = $' + (conditions.length + 1));
      values.push(remarks);
    }

    // 如果有查询条件，拼接 WHERE 子句
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // 执行查询
    pool.query(query, values)
      .then((results) => {
        resolve(results.rows);  // 返回查询结果
      })
      .catch((error) => {
        reject(error);  // 错误处理
      });
  });
};

//仅插入新的进货单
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

// 插入新的进货单导致更新库存数量并同时更新库存状态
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


//仅更新某个进货单信息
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

// 更新进货单导致更新库存数量并同时更新库存状态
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

//sales表的查询、插入、更新
//查询全部的销售单
const getSalesall = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM sales ORDER BY sales_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

// 根据销售单、商品ID、销售价格、销售数量、销售总价、销售时间、备注等条件过滤，查询销售单信息
const getSales = (body) => {
  return new Promise((resolve, reject) => {
    // 从请求体中提取筛选条件
    const { sales_id, goods_id, sales_price, sales_quantity, sales_cost, sales_time, remarks } = body;

    let query = 'SELECT * FROM sales';  // 基础查询
    let conditions = [];  // 用于存储查询条件
    let values = [];  // 用于存储参数的值

    // 动态构建查询条件
    if (sales_id) {
      conditions.push('sales_id = $' + (conditions.length + 1));  // 动态生成条件
      values.push(sales_id);  // 将参数值推送到 values 数组
    }
    if (goods_id) {
      conditions.push('goods_id = $' + (conditions.length + 1));
      values.push(goods_id);
    }
    if (sales_price) {
      conditions.push('sales_price = $' + (conditions.length + 1));
      values.push(sales_price);
    }
    if (sales_quantity) {
      conditions.push('sales_quantity = $' + (conditions.length + 1));
      values.push(sales_quantity);
    }
    if (sales_cost) {
      conditions.push('sales_cost = $' + (conditions.length + 1));
      values.push(sales_cost);
    }
    if (sales_time) {
      conditions.push('sales_time = $' + (conditions.length + 1));
      values.push(sales_time);
    }
    if (remarks) {
      conditions.push('remarks = $' + (conditions.length + 1));
      values.push(remarks);
    }

    // 如果有查询条件，拼接 WHERE 子句
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // 执行查询
    pool.query(query, values)
      .then((results) => {
        resolve(results.rows);  // 返回查询结果
      })
      .catch((error) => {
        reject(error);  // 错误处理
      });
  });
};

//仅插入新的销售单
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

// 插入新的销售单导致更新库存数量并同时更新库存状态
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

//仅更新某个销售单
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

// 更新销售单导致更新库存数量并同时更新库存状态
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

//stock表的查询、插入、更新、删除
//查询全部的库存信息
const getStockall = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM stock ORDER BY goods_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

// 根据商品ID、库存数量、预警阈值、库存状态、备注等条件过滤，查询库存信息
const getStock = (body) => {
  return new Promise((resolve, reject) => {
    // 从请求体中提取筛选条件
    const { goods_id, stock_quantity, warning_threshold, stock_status, remarks } = body;

    let query = 'SELECT * FROM stock';  // 基础查询
    let conditions = [];  // 用于存储查询条件
    let values = [];  // 用于存储参数的值

    // 动态构建查询条件
    if (goods_id) {
      conditions.push('goods_id = $' + (conditions.length + 1));  // 动态生成条件
      values.push(goods_id);  // 将参数值推送到 values 数组
    }
    if (stock_quantity) {
      conditions.push('stock_quantity = $' + (conditions.length + 1));
      values.push(stock_quantity);
    }
    if (warning_threshold) {
      conditions.push('warning_threshold = $' + (conditions.length + 1));
      values.push(warning_threshold);
    }
    if (stock_status) {
      conditions.push('stock_status = $' + (conditions.length + 1));
      values.push(stock_status);
    }
    if (remarks) {
      conditions.push('remarks = $' + (conditions.length + 1));
      values.push(remarks);
    }

    // 如果有查询条件，拼接 WHERE 子句
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // 执行查询
    pool.query(query, values)
      .then((results) => {
        resolve(results.rows);  // 返回查询结果
      })
      .catch((error) => {
        reject(error);  // 错误处理
      });
  });
};

//插入新的库存信息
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

//更新某个库存信息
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

//删除某个库存信息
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

//根据库存数量和预警阈值设定库存状态
const calculateStockStatus = (stock_quantity, warning_threshold) => {
  if (stock_quantity == 0) {
    return '缺货';
  } else if (stock_quantity - warning_threshold < 0) {
    return '紧张';
  } else {
    return '充足';
  }
};

// accounts表的查询、插入、更新、删除
// 查询所有账户信息
const getAccountsall = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM accounts ORDER BY account_id ASC', (error, results) => {
      if (error) {
        reject(error);
      }
      resolve(results.rows);
    });
  });
};

// 根据账号ID、账号昵称、权限等级、姓名、性别、联系方式、备注等条件过滤，查询账号信息
const getAccounts = (body) => {
  return new Promise((resolve, reject) => {
    const {account_id, account_nickname, permission_level, full_name, gender, contact_info, remarks} = body;

    let query = 'SELECT * FROM accounts';  // 基础查询
    let conditions = [];  // 用于存储查询条件
    let values = [];  // 用于存储参数的值

    // 动态构建查询条件
    if (account_id) {
      conditions.push('account_id = $' + (conditions.length + 1));  // 动态生成条件
      values.push(account_id); // 将参数值推送到 values 数组
    }
    if (account_nickname) {
      conditions.push('account_nickname = $' + (conditions.length + 1));
      values.push(account_nickname);
    }
    if (permission_level != null) {
      conditions.push('permission_level = $' + (conditions.length + 1));
      values.push(permission_level);
    }
    if (full_name) {
      conditions.push('full_name = $' + (conditions.length + 1));
      values.push(full_name);
    }
    if (gender != null) {
      conditions.push('gender = $' + (conditions.length + 1));
      values.push(gender);
    }
    if (contact_info) {
      conditions.push('contact_info = $' + (conditions.length + 1));
      values.push(contact_info);
    }
    if (remarks) {
      conditions.push('remarks = $' + (conditions.length + 1));
      values.push(remarks);
    }

    // 如果有查询条件，拼接 WHERE 子句
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // 执行查询
    pool.query(query, values)
      .then((results) => {
        resolve(results.rows);  // 返回查询结果
      })
      .catch((error) => {
        reject(error);  // 错误处理
    });
  });
};

// 插入新的账号
const createAccounts = (account_nickname, account_password, permission_level, full_name, gender, contact_info, remarks) => {
  return new Promise((resolve, reject) => {
    bcrypt.hash(account_password, 10, (err, hashedPassword) => {
      if (err) {
        return reject('Error hashing password');
      }
      const query = 'INSERT INTO accounts (account_nickname, account_password, permission_level, full_name, gender, contact_info, remarks) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *';
      pool.query(query, [account_nickname, hashedPassword, permission_level, full_name, gender, contact_info, remarks], (error, results) => {
        if (error) {
          reject(error);
        } else {
          resolve(results.rows[0]);
        }
      });
    });
  });
};

// 更新某个账号信息
const updateAccounts = (accountId, data) => {
  return new Promise((resolve, reject) => {
    const { account_nickname, account_password, full_name, gender, contact_info, remarks, permission_level } = data;
    const hashedPassword = bcrypt.hashSync(account_password, 10);
    pool.query(
      'UPDATE accounts SET account_nickname = $1, account_password = $2, permission_level = $3, full_name = $4, gender = $5, contact_info = $6, remarks = $7 WHERE account_id = $8 RETURNING *',
      [account_nickname, hashedPassword, permission_level, full_name, gender, contact_info, remarks, accountId],
      (error, results) => {
        if (error) {
          reject(error);
        }
        if (results.rowCount === 0) {
          reject('Account not found');
        }
        resolve(results.rows[0]);
      }
    );
  });
};

// 删除某个账户信息
const deleteAccounts = (accountId) => {
  return new Promise((resolve, reject) => {
    pool.query('DELETE FROM accounts WHERE account_id = $1 RETURNING *', [accountId], (error, results) => {
      if (error) {
        reject(error);
      }
      if (results.rowCount === 0) {
        reject('Account not found');
      }
      resolve(results.rows[0]);
    });
  });
};

// 导出所有操作函数
module.exports = {
  loginUser,
  //goods
  getGoodsall,
  getGoods,
  createGoods,
  updateGoods,
  deleteGoods,
  //purchase
  getPurchasesall,
  getPurchases,
  createPurchase,
  updateStockQuantity1,
  updatePurchase,
  updateStockQuantity3,
  //sales
  getSalesall,
  getSales,
  createSale,
  updateStockQuantity2,
  updateSale,
  updateStockQuantity4,
  //stock
  getStockall,
  getStock,
  createStock,
  updateStock,
  deleteStock,
  //accounts
  getAccountsall,
  getAccounts,
  createAccounts,
  updateAccounts,
  deleteAccounts,
};
