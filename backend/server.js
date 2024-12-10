const express = require('express');
const app = express();
const cors = require('cors');
const port = 8000; // 设置后端服务器监听的端口号

//cors跨域
const corsOptions = {
    origin: function (origin, callback) {
        const regex = /^http:\/\/localhost/;
        if (!origin || regex.test(origin)) {
          callback(null, true);  // 允许 localhost 和 null 来源
        } else {
          callback(new Error('Not allowed by CORS'), false);  // 拒绝其他来源
        }
    },
};
app.use(cors(corsOptions));

// 测试 API
app.get('/', (req, res) => {
    console.log("api ...")
    res.send({ message: 'Hello from backend!' });
});
  
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});

