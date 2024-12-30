const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
const port = 3001;
const Super_administrator_model = require('./function');

// 使 express 可以解析 JSON 请求体
app.use(express.json());
  
//用户登录并获得token
app.post('/login', (req, res) => {
    const { account_nickname, account_password } = req.body;
    Super_administrator_model.loginUser(account_nickname, account_password)
      .then(token => {
        res.status(200).json({ token });
      })
      .catch(error => {
        res.status(500).json({ error: error.message });
    });
});

//goods表的查询、插入、更新、删除
//查询全部的商品信息
app.get('/goodsall', (req, res) => {
  Super_administrator_model.getGoodsall()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 根据商品ID、商品名称、商品类别、备注等条件过滤，查询商品信息
app.get('/goods', (req, res) => {
  Super_administrator_model.getGoods(req.body)
    .then(response => {
      res.status(200).json( response );
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//插入新的商品信息
app.post('/goods', (req, res) => {
  Super_administrator_model.createGoods(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//更新某个商品信息
app.put('/goods/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.updateGoods(id, req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//删除某个商品信息
app.delete('/goods/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.deleteGoods(id)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//purchase表的查询、插入、更新
//查询全部的进货单
app.get('/purchaseall', (req, res) => {
  Super_administrator_model.getPurchasesall()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 根据进货单、商品ID、进货价格、进货数量、进货总价、进货时间、备注等条件过滤，查询进货单信息
app.get('/purchase', (req, res) => {
  Super_administrator_model.getPurchases(req.body)
    .then(response => {
      res.status(200).json( response );
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//仅插入新的进货单
app.post('/purchase1', (req, res) => {
  Super_administrator_model.createPurchase(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 插入新的进货单导致更新库存数量并同时更新库存状态
app.post('/purchase', async (req, res) => {
  const { goods_id, purchase_quantity } = req.body;

  try {
    // Step 1: 创建新进货记录
    const purchaseResponse = await Super_administrator_model.createPurchase(req.body);
    
    // Step 2: 更新 stock 表的库存数量
    const stockResponse = await Super_administrator_model.updateStockQuantity1(goods_id, purchase_quantity);
    
    // 返回成功响应
    res.status(200).json({ 
      message: `Purchase added successfully. ${purchaseResponse}. Stock updated. ${stockResponse}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//仅更新某个进货单信息
app.put('/purchase1/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.updatePurchase(id, req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 更新进货单导致更新库存数量并同时更新库存状态
app.put('/purchase/:id', async (req, res) => {
  const purchase_id = parseInt(req.params.id);
  const { goods_id, purchase_quantity } = req.body;

  try {
    // 调用更新进货并更新库存数量和状态的函数
    const response = await Super_administrator_model.updateStockQuantity3(purchase_id, goods_id, purchase_quantity);

    // 返回成功响应
    res.status(200).json({ message: response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//sales表的查询、插入、更新
//查询全部的销售单
app.get('/salesall', (req, res) => {
  Super_administrator_model.getSalesall()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 根据销售单、商品ID、销售价格、销售数量、销售总价、销售时间、备注等条件过滤，查询销售单信息
app.get('/sales', (req, res) => {
  Super_administrator_model.getSales(req.body)
    .then(response => {
      res.status(200).json( response );
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//仅插入新的销售单
app.post('/sales1', (req, res) => {
  Super_administrator_model.createSale(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 插入新的销售单导致更新库存数量并同时更新库存状态
app.post('/sales', async (req, res) => {
  const { goods_id, sales_quantity } = req.body;

  try {
    // Step 1: 创建新进货记录
    const salesResponse = await Super_administrator_model.createSale(req.body);
    
    // Step 2: 更新 stock 表的库存数量
    const stockResponse = await Super_administrator_model.updateStockQuantity2(goods_id, sales_quantity);
    
    // 返回成功响应
    res.status(200).json({ 
      message: `Sales added successfully. ${salesResponse}. Stock updated. ${stockResponse}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//仅更新某个销售单
app.put('/sales1/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.updateSale(id, req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 更新销售单导致更新库存数量并同时更新库存状态
app.put('/sales/:id', async (req, res) => {
  const sales_id = parseInt(req.params.id);
  const { goods_id, sales_quantity } = req.body;

  try {
    // 调用更新进货并更新库存数量和状态的函数
    const response = await Super_administrator_model.updateStockQuantity4(sales_id, goods_id, sales_quantity);

    // 返回成功响应
    res.status(200).json({ message: response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//stock表的查询、插入、更新、删除
//查询全部的库存信息
app.get('/stockall', (req, res) => {
  Super_administrator_model.getStockall()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 根据商品ID、库存数量、预警阈值、库存状态、备注等条件过滤，查询库存信息
app.get('/stock', (req, res) => {
  Super_administrator_model.getStock(req.body)
    .then(response => {
      res.status(200).json( response );
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//插入新的库存信息
app.post('/stock', (req, res) => {
  Super_administrator_model.createStock(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//更新某个库存信息
app.put('/stock/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.updateStock(id, req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//删除某个库存信息
app.delete('/stock/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.deleteStock(id)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// accounts表的查询、插入、更新、删除
//验证 JWT Token 并解析用户信息（身份检验：仅超级管理员）
const authenticateJWT = (req, res, next) => {
    const token = req.header('Authorization') && req.header('Authorization').split(' ')[1];  // 获取 Token
    if (!token) {
      return res.status(403).json({ error: 'Access Denied' });
    }
  
    jwt.verify(token, 'your_secret_key', (err, user) => {
      if (err) {
        return res.status(403).json({ error: 'Invalid Token' });
      }
      req.user = user;
      next();
    });
};

// 查询所有账户信息
app.get('/accountsall', authenticateJWT, (req, res) => {
  if (req.user.permission_level !== 0) {
    return res.status(403).json({ error: 'You do not have permission to access this resource' });
  }

  Super_administrator_model.getAccountsall()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 根据账号ID、账号昵称、权限等级、姓名、性别、联系方式、备注等条件过滤，查询账号信息
app.get('/accounts', authenticateJWT, (req, res) => {
  if (req.user.permission_level !== 0) {
    return res.status(403).json({ error: 'You do not have permission to access this resource' });
  }

  Super_administrator_model.getAccounts(req.body)
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 插入新的账号
app.post('/accounts', authenticateJWT, (req, res) => {
  if (req.user.permission_level !== 0) {
    return res.status(403).json({ error: 'You do not have permission to access this resource' });
  }

  const { account_nickname, account_password, permission_level, full_name, gender, contact_info, remarks } = req.body;

  Super_administrator_model.createAccounts(account_nickname, account_password, permission_level, full_name, gender, contact_info, remarks)
    .then(response => {
      res.status(200).json({ message: 'Admin account created successfully', data: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 更新某个账号信息
app.put('/accounts/:id', authenticateJWT, (req, res) => {
  if (req.user.permission_level !== 0) {
    return res.status(403).json({ error: 'You do not have permission to update this resource' });
  }

  const accountId = parseInt(req.params.id);
  const data = req.body;

  Super_administrator_model.updateAccounts(accountId, data)
    .then(response => {
      res.status(200).json({ message: 'Account updated successfully', data: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 删除某个账户信息
app.delete('/accounts/:id', authenticateJWT, (req, res) => {
  if (req.user.permission_level !== 0) {
    return res.status(403).json({ error: 'You do not have permission to delete this resource' });
  }

  const accountId = parseInt(req.params.id);

  Super_administrator_model.deleteAccounts(accountId)
    .then(response => {
      res.status(200).json({ message: 'Account deleted successfully' });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

app.listen(port, () => {
  console.log(`App running on port ${port}.`);
});
