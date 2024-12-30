# 后端项目说明

## 1. 简要说明

这是一个超市库存管理系统的后端项目，使用Node.js和Express框架构建，提供了对商品、进货、销售、库存和账号管理的API接口。

## 2. 启动项目

1. 克隆项目到本地：

   ```bash
   git clone https://gitee.com/yanshj9/database-course-design.git

   cd ./backend

   ```
2. 安装依赖：

   ```bash

   npm install 

   ```
3. 配置环境变量：

   在 `config`文件夹下创建 `default.js`文件，并根据需要配置数据库连接、HTTPS证书路径等信息。

   此处我将数据库配置填入；使用mkcert生成证书，证书放在certs文件下，这也同时作为密码加密的密钥；由于本地测试，对于来自前端的需求只 cors 跨域 localhost 和 127.0.0.1 两个地址。

   值得一提的是，我并没有使用 postgres 作为数据的用户，因此要赋予此用户很多权限才能进行相应操作，命令如下所示。

   ```pgsql
   -- 注意创建用户统一转化小写
   CREATE ROLE sysuadmin with login password 'sysuAdmin';
   GRANT ALL PRIVILEGES ON DATABASE supermarket_inventory_management TO sysuadmin;
   GRANT ALL PRIVILEGES ON SCHEMA public TO sysuadmin;
   GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO sysuadmin;
   GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO sysuadmin;

   -- 在后续清空数据库遇到问题,不是序列所有者，因此还要将表格权限转为用户所有
   -- SELECT * FROM pg_roles WHERE rolname = current_user;
   -- SELECT * FROM pg_catalog.pg_class WHERE relname = 'accounts';
   -- ALTER TABLE accounts OWNER TO sysuadmin;
   ```
4. 生成初始数据：

   生成的数据放在data文件夹下。

   ```bash

   node data/generateData.js

   ```
5. 插入初始数据到数据库：
   插入数据、清空数据库命令都在这个文件下。根据需要注释和调用。

   ```bash

   node data/insertData.js

   ```
6. 启动服务器：
   其他命令详见package.json。

   ```bash

   npm start

   ```

## 3. 项目结构

```

backend/

├── config/                 # 配置文件

│   └── default.js          # 默认配置

├── data/                   # 数据生成和插入脚本

│   ├── generateData.js     # 生成初始数据

│   ├── insertData.js       # 插入初始数据到数据库

│   ├── schema.sql          # 数据库表结构

│   └── *.txt               # 生成的初始数据文件

├── models/                 # 数据库模型

│   └── db.js               # 数据库连接配置

├── routes/                 # 路由定义

│   └── index.js            # API路由入口

├── controllers/            # 从路由调用控制器处理逻辑

├── services/               # 从控制器调用具体业务处理逻辑。

├── app.js                  # 应用入口文件

├── package.json            # 项目配置文件

└── README.md               # 项目说明文件

```

## 4. 具体实现

### 4.1 数据库模型

数据库模型定义在 `models/db.js`文件中，使用 `pg`模块连接PostgreSQL数据库。

### 4.2 路由定义

API路由定义在 `routes/index.js`文件中，提供了对商品、进货、销售、库存和账号管理的CRUD操作。

从路由转到控制器，再从控制器转到业务层代码。

### 4.3 数据生成和插入

-`data/generateData.js`：生成初始数据并保存到 `data`文件夹下的txt文件中。

-`data/insertData.js`：读取schema文件生成表格，读取生成的txt文件数据，并插入到数据库表格中。

### 4.4 启动服务器

服务器启动入口文件为 `app.js`，使用Express框架，配置了CORS和HTTPS，提供了API接口。
