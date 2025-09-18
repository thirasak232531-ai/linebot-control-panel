// ตัวอย่าง Webhook Server สำหรับ LINE Bot
// ใช้ Node.js + Express

const express = require('express');
const line = require('@line/bot-sdk');
const app = express();
const PORT = process.env.PORT || 3000;

// ตั้งค่า LINE Bot
const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || 'YOUR_CHANNEL_ACCESS_TOKEN',
  channelSecret: process.env.LINE_CHANNEL_SECRET || 'YOUR_CHANNEL_SECRET',
};

// สร้าง LINE client
const client = new line.Client(config);

// Middleware
app.use('/webhook', line.middleware(config));

// Root endpoint - แสดงหน้า status
app.get('/', (req, res) => {
  const html = `
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>LINE Bot Backend Server</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            margin: 0;
            padding: 20px;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container {
            background: white;
            border-radius: 15px;
            padding: 40px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            text-align: center;
            max-width: 500px;
            width: 100%;
        }
        .status-icon {
            font-size: 60px;
            margin-bottom: 20px;
        }
        .title {
            color: #2c3e50;
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .subtitle {
            color: #7f8c8d;
            font-size: 16px;
            margin-bottom: 30px;
        }
        .status-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 15px;
            margin: 10px 0;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #27ae60;
        }
        .status-label {
            font-weight: 600;
            color: #2c3e50;
        }
        .status-value {
            color: #27ae60;
            font-weight: bold;
        }
        .footer {
            margin-top: 30px;
            color: #95a5a6;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="status-icon">🤖</div>
        <div class="title">LINE Bot Backend Server</div>
        <div class="subtitle">Webhook Server กำลังทำงานปกติ</div>
        
        <div class="status-item">
            <span class="status-label">🟢 สถานะ:</span>
            <span class="status-value">Online</span>
        </div>
        
        <div class="status-item">
            <span class="status-label">📡 Webhook:</span>
            <span class="status-value">Ready</span>
        </div>
        
        <div class="status-item">
            <span class="status-label">⚡ Framework:</span>
            <span class="status-value">Express.js</span>
        </div>
        
        <div class="status-item">
            <span class="status-label">🔗 Endpoint:</span>
            <span class="status-value">/webhook</span>
        </div>
        
        <div class="status-item">
            <span class="status-label">⏰ เวลา:</span>
            <span class="status-value">${new Date().toLocaleString('th-TH')}</span>
        </div>
        
        <div class="footer">
            🚀 Deployed on Vercel • LINE Bot Control Panel Pro
        </div>
    </div>
</body>
</html>`;
  res.send(html);
});

// Webhook endpoint
app.post('/webhook', (req, res) => {
  Promise
    .all(req.body.events.map(handleEvent))
    .then((result) => res.json(result))
    .catch((err) => {
      console.error(err);
      res.status(500).end();
    });
});

// ฟังก์ชันจัดการ events
function handleEvent(event) {
  if (event.type !== 'message' || event.message.type !== 'text') {
    return Promise.resolve(null);
  }

  // สร้างข้อความตอบกลับ
  const echo = {
    type: 'text',
    text: `คุณส่งข้อความมาว่า: "${event.message.text}"`
  };

  // ส่งข้อความกลับ
  return client.replyMessage(event.replyToken, echo);
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).send('Server is running!');
});

// เริ่มต้น server
app.listen(PORT, () => {
  console.log(`🚀 Webhook server is running on port ${PORT}`);
  console.log(`📡 Webhook URL: https://yourdomain.com/webhook`);
});

// Export สำหรับใช้กับ serverless platforms
module.exports = app;
