const { Pool } = require('pg');  // 引入pg模块
const bcrypt = require('bcryptjs');

// 数据库连接池配置
const pool = new Pool({
  user: 'postgres',  // 数据库用户名
  host: 'localhost',  // 数据库主机
  database: '超市库存管理系统数据库',  // 数据库名称
  password: '1314YOUXIUY',  // 数据库密码
  port: 5432,  // 数据库端口
});

// 设置加密的盐值轮数
const saltRounds = 10;

// 创建超级管理员账号的函数
const createSuperAdmin = () => {
  const account_nickname = 'superadmin';
  const plainPassword = '789456123';  // 初始密码
  const full_name = 'Super Admin';
  const gender = true;  // 性别
  const contact_info = '1234567890';
  const remarks = 'Initial superadmin account';
  const permission_level = 0;  // 超级管理员权限等级为 0

  bcrypt.hash(plainPassword, saltRounds, (err, hashedPassword) => {
    if (err) {
      console.error('Error hashing password:', err);
      return;
    }

    const query = `
      INSERT INTO accounts (account_nickname, account_password, full_name, gender, contact_info, remarks, permission_level) 
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    
    pool.query(query, [account_nickname, hashedPassword, full_name, gender, contact_info, remarks, permission_level], (error, results) => {
      if (error) {
        console.error('Error creating superadmin:', error);
      } else {
        console.log('Superadmin created:', results.rows[0]);
      }
    });
  });
};

// 检查是否已存在超级管理员账号，如果没有则创建
const createSuperAdminIfNotExists = () => {
  const account_nickname = 'superadmin';
  const query = 'SELECT * FROM accounts WHERE account_nickname = $1';
  
  pool.query(query, [account_nickname], (error, results) => {
    if (error) {
      console.error('Error checking for existing superadmin:', error);
      return;
    }

    if (results.rowCount === 0) {
      // 如果没有超级管理员，则创建
      createSuperAdmin();
    } else {
      console.log('Superadmin already exists.');
    }
  });
};

// 在应用启动时执行超级管理员检查
createSuperAdminIfNotExists();

// 启动 Express 应用
const express = require('express');
const app = express();
const port = 3001;

app.listen(port, () => {
  console.log(`App running on port ${port}.`);
});
