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
