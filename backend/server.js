const express = require('express');
const cors = require('cors');
const https = require('https');
const fs = require('fs');
const app = express();
const port = 3000; // 设置后端服务器监听的端口号

// https
const httpsOptions = {
  key: fs.readFileSync('./certs/localhost+2-key.pem'),
  cert: fs.readFileSync('./certs/localhost+2.pem'),
};

//cors跨域
const corsOptions = {
  origin: function (origin, callback) {
    const regex = /^https:\/\/localhost/;
    const regex2 = /^https:\/\/127.0.0.1/;
    if (!origin || regex.test(origin) || regex2.test(origin)) {
      callback(null, true); // 允许 localhost 和 null 来源
    } else {
      callback(new Error('Not allowed by CORS'), false); // 拒绝其他来源
    }
  },
};

app.use(express.json()); // 解析 JSON 请求体
app.use(cors(corsOptions));

const httpsServer = https.createServer(httpsOptions, app);

// 测试 API
app.get('/data', (req, res) => {
  console.log("api ...")
  console.log(req.query)
  res.send({ message: 'Hello from backend!' });
});

app.post('/data', (req, res) => {
  console.log("Received data from frontend:", req.body, req.query);
  const { name, age } = req.body;
  // 在这里对获取到的数据进行处理，比如添加一些新信息
  const processedData = {
    name,
    age,
    additionalInfo: "This is some additional information added by the backend.",
    currentTime: new Date().toISOString() // 添加当前时间信息示例
  };
  console.log("Processed data:", processedData);
  res.send(processedData); // 将处理后的数据返回给前端
});

httpsServer.listen(port, () => {
  console.log(`Server is running on https://localhost:${port}`);
});

