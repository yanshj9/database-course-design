# 前端项目说明

## 1. 简要说明

本项目是中山大学数据库课程设计的前端部分，基于 Vue3 和 Element Plus 开发，旨在实现一个超市库存管理系统的前端界面。项目包含商品信息管理、进货管理、销售管理、库存管理等功能。

## 2. 启动项目

全部命令在 `frontend/package.json`中的 scripts 可见。

### 2.1 安装依赖

```bash
npm install
```

### 2.2 启动开发服务器

```bash
npm run dev
```

### 2.3 构建生产环境

此处暂未配置具体生产环境，可根据需要自行填写。

```bash
npm run build:prod
```

### 2.4 预览生产环境

```bash
npm run preview:prod
```

## 3. 项目结构

```plaintext
frontend/
├── certs/                      # https验证证书
├── dist/                       # build 命令后构建的包
├── node_modules/               # node 模块
├── public/                     # 公共资源目录
│   └── logo.jpg                # 项目图标
├── src/                        # 源代码目录
│   ├── assets/                 # 静态资源目录
│   │   ├── img/                # 图片资源
│   │   └── styles/             # 样式文件
│   ├── components/             # 公共组件目录
│   │   ├── AddDialog.vue       # 新增对话框组件
│   │   ├── EditDialog.vue      # 编辑对话框组件
│   │   └── DeleteDialog.vue    # 删除对话框组件
│   ├── router/                 # 路由配置
│   │   └── index.js            # 路由定义
│   ├── types/                  # 类型定义
│   ├── stores/                 # 状态管理目录
│   │   └── stockCount.ts       # 库存数量状态管理,当前查询界面的缺货、紧张商品种类数量
│   ├── utils/                  # 验证是否超级管理员，被 user.ts index.ts使用
│   ├── views/                  # 视图组件目录
│   │   ├── Home.vue            # 首页
│   │   ├── Personal.vue        # 个人信息页面
│   │   ├── Goods.vue           # 商品信息页面
│   │   ├── Purchase.vue        # 进货信息页面
│   │   ├── Sales.vue           # 销售信息页面
│   │   ├── Stock.vue           # 库存信息页面
│   │   ├── Employee.vue        # 员工信息页面
│   │   ├── Login.vue           # 登录页面
│   │   └── Layout.vue          # 布局组件
│   ├── App.vue                 # 根组件
│   └── main.ts                 # 项目入口文件
├── .env.dev                    # 开发环境配置文件
├── .env.prod                   # 生产环境配置文件，暂不使用
├── index.html                  # 项目入口 HTML 文件
├── package.json                # 项目依赖管理文件
├── tsconfig.json               # TypeScript 配置文件
└── vite.config.ts              # Vite 配置文件
```

## 4. 具体实现

### 4.1 assets

登陆页面的背景图和图片，以及项目基本样式，具体样式在具体的代码文件下也有相应定义。

### 4.2 types

类型定义，包括商品信息、库存信息、用户信息等页面的查询表单和数据库中具体实例的类型。

### 4.3 router

页面路由展示，包括登录页面和主页面。主页面需要验证登录。

### 4.4 stores

状态管理，包括用户登录状态存储和库存数量存储(库存缺货和库存紧张商品数量)。

### 4.5 components

包括新增、编辑、删除对话框。每个页面下都有这三个组件，一旦点击新增、编辑、删除按钮，会传入参数并弹出对话框。

### 4.6 views

- `Login.vue`: 登录页面，包括用户名和密码输入框，登录按钮。
- `Layout.vue`: 主页面的布局，包括顶部导航栏、侧边栏、内容区域等。
- `Home.vue`, `Personal.vue`, `Goods.vue`, `Purchase.vue`, `Sales.vue`, `Stock.vue`, `Employee.vue`: 各个页面的具体实现，包括表格、查询表单、新增、编辑、删除按钮等。嵌入 Layout 组件的 main 区域。具体实现是填入参数，点击对应按钮向后端发送请求。

## 5. API 汇总

关于API请求中的 page: 1, pageSize: 1000 参数，暂时不使用，留作备用。

### 5.1 Login

#### 5.1.1 验证账号

**URL:** `/api/login`

**方法:** `post`

**参数:**

```ts
const form = reactive({  
  username: '',
  password: ''
});
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

### 5.2 Personal

#### 5.2.1 获取账号信息

**URL:** `/api/account`

**方法:** `get`

**参数：**

```json
params: {
        username: localStorage.getItem('username'),
        password: localStorage.getItem('password')
}
```

**响应：**

```
{
    account_id: null as any,
    account_nickname: '',
    account_password: '',
    permission_level: null ,
    full_name: '',
    gender: null,
    contact_info: '',
    remarks: ''
}
```

#### 5.2.2 更新账号信息

**URL:** `/api/account`

**方法:** `put`

**参数:**

```ts
const accountForm = reactive({
  account_id: 1,
  account_nickname: '用户A',
  // ...其他字段
});
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

### 5.3 Goods

#### 5.3.1 获取商品信息

**URL:** `/api/goods`

**方法:** `get`

**参数:**

```ts
const queryForm = reactive({
  goods_id: null,
  goods_name: '',
  goods_type: '',
  remarks: ''
});
params: {
	..queryForm,
        page: 1,
        pageSize: 1000 // 假设最大查询1000条数据
}
```

**响应：**

```json
{
  items: [
    { goods_id: 1, goods_name: '商品A', goods_type: '类型1', remarks: '备注A' },
    // ...其他商品
  ],
  total: 100
}
```

#### 5.3.2 新建商品信息

**URL:** `/api/goods`

**方法:** `post`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  goods_type: '类型1',
  remarks: '备注A'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.3.3 编辑商品信息

**URL:** `/api/goods/{goods_id}`

**方法:** `put`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  goods_type: '类型1',
  remarks: '备注A'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.3.4 删除商品信息

**URL:** `/api/goods/{goods_id}`

**方法:** `delete`

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.3.5 获取商品信息建议

**URL:** `/api/goods/suggestions`

**方法:** `get`

**参数:**

```ts
const field = 'goods_name';
const queryString = '商品A';
params: { field, query: queryString }
```

**响应：**

```json
[
  '商品A',
  '商品B',
  // ...其他建议
]
```

### 5.4 Purchase

#### 5.4.1 获取进货信息

**URL:** `/api/purchase`

**方法:** `get`

**参数:**

```ts
const queryForm = reactive({
  purchase_id: null,
  goods_id: null,
  goods_name: '',
  purchase_price: null,
  purchase_quantity: null,
  purchase_time: [new Date(), new Date()],
  remarks: ''
});
```

**响应：**

```json
{
  items: [
    {
      purchase_id: 1,
      goods_id: 101,
      goods_name: '商品A',
      purchase_price: 10.5,
      purchase_quantity: 100,
      purchase_cost: 1050,
      purchase_time: '2023-10-01T00:00:00Z',
      remarks: '测试数据1'
    },
    // ...其他进货信息
  ],
  total: 100
}
```

#### 5.4.2 新建进货信息

**URL:** `/api/purchase`

**方法:** `post`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  purchase_price: 10.5,
  purchase_quantity: 100,
  purchase_time: '2023-10-01T00:00:00Z',
  remarks: '测试数据1'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.4.3 编辑进货信息

**URL:** `/api/purchase/{purchase_id}`

**方法:** `put`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  purchase_price: 10.5,
  purchase_quantity: 100,
  purchase_time: '2023-10-01T00:00:00Z',
  remarks: '测试数据1'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.4.4 删除进货信息

**URL:** `/api/purchase/{purchase_id}`

**方法:** `delete`

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.4.5 获取进货信息建议

**URL:** `/api/purchase/suggestions`

**方法:** `get`

**参数:**

```ts
const field = 'goods_name';
const queryString = '商品A';
```

**响应：**

```json
[
  '商品A',
  '商品B',
  // ...其他建议
]
```

### 5.5 Sales

#### 5.5.1 获取销售信息

**URL:** `/api/sales`

**方法:** `get`

**参数:**

```ts
const queryForm = reactive({
  sales_id: null,
  goods_id: null,
  goods_name: '',
  sales_price: null,
  sales_quantity: null,
  sales_time: [new Date(), new Date()],
  remarks: ''
});
```

**响应：**

```json
{
  items: [
    {
      sales_id: 1,
      goods_id: 101,
      goods_name: '商品A',
      sales_price: 15.0,
      sales_quantity: 50,
      sales_revenue: 750,
      sales_time: '2023-10-01T00:00:00Z',
      remarks: '测试数据1'
    },
    // ...其他销售信息
  ],
  total: 100
}
```

#### 5.5.2 新建销售信息

**URL:** `/api/sales`

**方法:** `post`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  sales_price: 15.0,
  sales_quantity: 50,
  sales_time: '2023-10-01T00:00:00Z',
  remarks: '测试数据1'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.5.3 编辑销售信息

**URL:** `/api/sales/{sales_id}`

**方法:** `put`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  sales_price: 15.0,
  sales_quantity: 50,
  sales_time: '2023-10-01T00:00:00Z',
  remarks: '测试数据1'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.5.4 删除销售信息

**URL:** `/api/sales/{sales_id}`

**方法:** `delete`

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.5.5 获取销售信息建议

**URL:** `/api/sales/suggestions`

**方法:** `get`

**参数:**

```ts
const field = 'goods_name';
const queryString = '商品A';
```

**响应：**

```json
[
  '商品A',
  '商品B',
  // ...其他建议
]
```

### 5.6 Stock

#### 5.6.1 获取库存信息

**URL:** `/api/stock`

**方法:** `get`

**参数:**

```ts
const queryForm = reactive({
  goods_id: null,
  goods_name: '',
  warning_threshold: null,
  stock_status: '',
  remarks: ''
});
```

**响应：**

```json
{
  items: [
    { goods_id: 1, goods_name: '商品A', warning_threshold: 10, stock_quantity: 100, stock_status: '充足', remarks: '备注A' },
    // ...其他库存信息
  ],
  total: 100
}
```

#### 5.6.2 新建库存信息

**URL:** `/api/stock`

**方法:** `post`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  warning_threshold: 10,
  stock_quantity: 100,
  remarks: '备注A'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.6.3 编辑库存信息

**URL:** `/api/stock/{goods_id}`

**方法:** `put`

**参数:**

```ts
const formData = {
  goods_name: '商品A',
  warning_threshold: 10,
  stock_quantity: 100,
  remarks: '备注A'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.6.4 删除库存信息

**URL:** `/api/stock/{goods_id}`

**方法:** `delete`

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.6.5 获取库存信息建议

**URL:** `/api/stock/suggestions`

**方法:** `get`

**参数:**

```ts
const field = 'goods_name';
const queryString = '商品A';
```

**响应：**

```json
[
  '商品A',
  '商品B',
  // ...其他建议
]
```

### 5.7 Employee

#### 5.7.1 获取员工信息

**URL:** `/api/employee`

**方法:** `get`

**参数:**

```ts
const queryForm = reactive({
  account_id: null,
  account_nickname: '',  permission_level: null,
  full_name: '',
  gender: null,
  contact_info: '',
  remarks: ''
});
```

**响应：**

```json
{
  items: [
    { account_id: 1, account_nickname: '用户A', account_password: '密码A', permission_level: 0, full_name: '姓名A', gender: true, contact_info: '联系方式A', remarks: '备注A' },
    // ...其他员工信息
  ],
  total: 100
}
```

#### 5.7.2 新建员工信息

**URL:** `/api/employee`

**方法:** `post`

**参数:**

```ts
const formData = {
  account_nickname: '用户A',
  account_password: '密码A',
  permission_level: 0,
  full_name: '姓名A',
  gender: true,
  contact_info: '联系方式A',
  remarks: '备注A'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.7.3 编辑员工信息

**URL:** `/api/employee/{account_id}`

**方法:** `put`

**参数:**

```ts
const formData = {
  account_nickname: '用户A',
  account_password: '密码A',
  permission_level: 0,
  full_name: '姓名A',
  gender: true,
  contact_info: '联系方式A',
  remarks: '备注A'
};
```

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.7.4 删除员工信息

**URL:** `/api/employee/{account_id}`

**方法:** `delete`

**响应：**

```json
{
  code: '',
  message: ""
}
```

#### 5.7.5 获取员工信息建议

**URL:** `/api/employee/suggestions`

**方法:** `get`

**参数:**

```ts
const field = 'account_nickname';
const queryString = '用户A';
```

**响应：**

```json
[
  '用户A',
  '用户B',
  // ...其他建议
]
```
