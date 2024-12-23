const express = require('express');
const app = express();
const port = 3001;
const Super_administrator_model = require('./text4');

// 使 express 可以解析 JSON 请求体
app.use(express.json());

//goods表的查询、插入、更新、删除
//查询
app.get('/goods', (req, res) => {
  Super_administrator_model.getGoods()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//插入
app.post('/goods', (req, res) => {
  Super_administrator_model.createGood(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//更新
app.put('/goods/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.updateGood(id, req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//删除
app.delete('/goods/:id', (req, res) => {
  const id = parseInt(req.params.id);
  Super_administrator_model.deleteGood(id)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//purchase表的查询、插入、更新
//查询
app.get('/purchase', (req, res) => {
  Super_administrator_model.getPurchases()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//插入
app.post('/purchase1', (req, res) => {
  Super_administrator_model.createPurchase(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 插入 purchase 时同时更新 stock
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


//更新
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

// 更新进货并更新库存数量和库存状态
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
//查询
app.get('/sales', (req, res) => {
  Super_administrator_model.getSales()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//插入
app.post('/sales1', (req, res) => {
  Super_administrator_model.createSale(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

// 插入 sales 时同时更新 stock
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

//更新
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

// 更新进货并更新库存数量和库存状态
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

//stock表的查询、插入、更新
//查询
app.get('/stock', (req, res) => {
  Super_administrator_model.getStock()
    .then(response => {
      res.status(200).json(response);
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//插入
app.post('/stock', (req, res) => {
  Super_administrator_model.createStock(req.body)
    .then(response => {
      res.status(200).json({ message: response });
    })
    .catch(error => {
      res.status(500).json({ error: error.message });
    });
});

//更新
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

//删除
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

app.listen(port, () => {
  console.log(`App running on port ${port}.`);
});
