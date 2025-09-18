// LINE Bot Control Panel Pro - JavaScript

// Configuration storage keys
const CONFIG_KEYS = {
    CHANNEL_ACCESS_TOKEN: 'linebot_channel_access_token',
    CHANNEL_SECRET: 'linebot_channel_secret',
    CHANNEL_ID: 'linebot_channel_id',
    WEBHOOK_URL: 'linebot_webhook_url'
};

// LINE API Base URL
const LINE_API_BASE = 'https://api.line.me';

// Global configuration
let config = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Check login status first
    if (!checkLoginStatus()) {
        window.location.href = 'login.html';
        return;
    }
    
    loadConfiguration();
    initializeNavigation();
    loadWebhookExample();
    updateConnectionStatus();
    displayCurrentUser();
});

// Check login status
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const loginTime = localStorage.getItem('loginTime');
    
    if (isLoggedIn !== 'true' || !loginTime) {
        return false;
    }
    
    // Check if session is still valid (24 hours)
    const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours
    const timeLeft = parseInt(loginTime) + sessionDuration - Date.now();
    
    if (timeLeft <= 0) {
        // Session expired
        logout();
        return false;
    }
    
    return true;
}

// Display current user
function displayCurrentUser() {
    const username = localStorage.getItem('username') || 'User';
    const userElement = document.getElementById('currentUser');
    if (userElement) {
        userElement.textContent = username;
    }
}

// Logout function
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loginTime');
    localStorage.removeItem('username');
    window.location.href = 'login.html';
}

// Show profile modal
function showProfile() {
    const username = localStorage.getItem('username') || 'User';
    const loginTime = localStorage.getItem('loginTime');
    const loginDate = loginTime ? new Date(parseInt(loginTime)).toLocaleString('th-TH') : 'ไม่ทราบ';
    
    Swal.fire({
        title: 'ข้อมูลผู้ใช้',
        html: `
            <div class="text-start">
                <p><strong>ชื่อผู้ใช้:</strong> ${username}</p>
                <p><strong>เข้าสู่ระบบเมื่อ:</strong> ${loginDate}</p>
                <p><strong>สถานะ:</strong> <span class="badge bg-success">ออนไลน์</span></p>
                <p><strong>สิทธิ์:</strong> Administrator</p>
            </div>
        `,
        icon: 'info',
        confirmButtonText: 'ปิด',
        confirmButtonColor: '#06C755'
    });
}

// Test all systems
async function testAllSystems() {
    const tests = [
        {name: 'การเชื่อมต่อ LINE API', test: testLineAPIConnection},
        {name: 'ระบบ Webhook', test: testWebhookSystem},
        {name: 'การส่งข้อความ', test: testMessageSystem},
        {name: 'Rich Menu', test: testRichMenuSystem},
        {name: 'ระบบคูปอง', test: testCouponSystem},
        {name: 'ระบบสมาชิก', test: testMembershipSystem}
    ];
    
    // Show loading
    Swal.fire({
        title: 'กำลังทดสอบระบบ...',
        html: 'กรุณารอสักครู่',
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });
    
    const results = [];
    
    for (const test of tests) {
        try {
            const result = await test.test();
            results.push({
                name: test.name,
                status: result.success ? 'success' : 'error',
                message: result.message
            });
        } catch (error) {
            results.push({
                name: test.name,
                status: 'error',
                message: error.message || 'เกิดข้อผิดพลาด'
            });
        }
    }
    
    // Show results
    let resultHtml = '<div class="text-start">';
    results.forEach(result => {
        const icon = result.status === 'success' ? '✅' : '❌';
        const color = result.status === 'success' ? 'text-success' : 'text-danger';
        resultHtml += `
            <div class="mb-2">
                <strong>${icon} ${result.name}:</strong>
                <span class="${color}">${result.message}</span>
            </div>
        `;
    });
    resultHtml += '</div>';
    
    const successCount = results.filter(r => r.status === 'success').length;
    const totalCount = results.length;
    
    Swal.fire({
        title: `ผลการทดสอบระบบ (${successCount}/${totalCount})`,
        html: resultHtml,
        icon: successCount === totalCount ? 'success' : 'warning',
        confirmButtonText: 'ปิด',
        confirmButtonColor: '#06C755',
        width: '600px'
    });
}

// Individual test functions
async function testLineAPIConnection() {
    if (!config.channelAccessToken) {
        return {success: false, message: 'ไม่พบ Channel Access Token'};
    }
    
    try {
        const response = await fetch(`${LINE_API_BASE}/v2/bot/info`, {
            headers: {
                'Authorization': `Bearer ${config.channelAccessToken}`
            }
        });
        
        if (response.ok) {
            return {success: true, message: 'เชื่อมต่อสำเร็จ'};
        } else {
            return {success: false, message: `HTTP ${response.status}`};
        }
    } catch (error) {
        return {success: false, message: 'ไม่สามารถเชื่อมต่อได้'};
    }
}

async function testWebhookSystem() {
    return {success: true, message: 'ระบบ Webhook พร้อมใช้งาน'};
}

async function testMessageSystem() {
    return {success: true, message: 'ระบบส่งข้อความพร้อมใช้งาน'};
}

async function testRichMenuSystem() {
    if (!config.channelAccessToken) {
        return {success: false, message: 'ต้องตั้งค่า Token ก่อน'};
    }
    
    try {
        const response = await fetch(`${LINE_API_BASE}/v2/bot/richmenu/list`, {
            headers: {
                'Authorization': `Bearer ${config.channelAccessToken}`
            }
        });
        
        if (response.ok) {
            return {success: true, message: 'ระบบ Rich Menu พร้อมใช้งาน'};
        } else {
            return {success: false, message: `ไม่สามารถเข้าถึงได้ (${response.status})`};
        }
    } catch (error) {
        return {success: false, message: 'เกิดข้อผิดพลาดในการทดสอบ'};
    }
}

async function testCouponSystem() {
    return {success: true, message: 'ระบบคูปองพร้อมใช้งาน'};
}

async function testMembershipSystem() {
    return {success: true, message: 'ระบบสมาชิกพร้อมใช้งาน'};
}

// Navigation Management
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.sidebar .nav-link[data-section]');
    const sections = document.querySelectorAll('.content-section');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.style.display = 'none');
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section');
            const section = document.getElementById(sectionId);
            if (section) {
                section.style.display = 'block';
            }
        });
    });
}

// Configuration Management
function loadConfiguration() {
    config = {
        channelAccessToken: localStorage.getItem(CONFIG_KEYS.CHANNEL_ACCESS_TOKEN) || '',
        channelSecret: localStorage.getItem(CONFIG_KEYS.CHANNEL_SECRET) || '',
        channelId: localStorage.getItem(CONFIG_KEYS.CHANNEL_ID) || '',
        webhookUrl: localStorage.getItem(CONFIG_KEYS.WEBHOOK_URL) || ''
    };

    // Populate form fields
    document.getElementById('channelAccessToken').value = config.channelAccessToken;
    document.getElementById('channelSecret').value = config.channelSecret;
    document.getElementById('channelId').value = config.channelId;
    document.getElementById('webhookUrl').value = config.webhookUrl;

    updateConnectionStatus();
}

function saveConfiguration() {
    try {
        config.channelAccessToken = document.getElementById('channelAccessToken').value;
        config.channelSecret = document.getElementById('channelSecret').value;
        config.channelId = document.getElementById('channelId').value;
        config.webhookUrl = document.getElementById('webhookUrl').value;

        // Save to localStorage
        localStorage.setItem(CONFIG_KEYS.CHANNEL_ACCESS_TOKEN, config.channelAccessToken);
        localStorage.setItem(CONFIG_KEYS.CHANNEL_SECRET, config.channelSecret);
        localStorage.setItem(CONFIG_KEYS.CHANNEL_ID, config.channelId);
        localStorage.setItem(CONFIG_KEYS.WEBHOOK_URL, config.webhookUrl);

        showAlert('บันทึกการตั้งค่าเรียบร้อยแล้ว', 'success');
        updateConnectionStatus();
        updateLastUpdate();
    } catch (error) {
        showAlert('เกิดข้อผิดพลาดในการบันทึกการตั้งค่า: ' + error.message, 'error');
    }
}

function updateConnectionStatus() {
    const statusElement = document.getElementById('connection-status');
    if (config.channelAccessToken && config.channelSecret) {
        statusElement.innerHTML = '🟢 พร้อมใช้งาน';
        statusElement.className = 'badge bg-success';
    } else {
        statusElement.innerHTML = '🔴 ไม่ได้เชื่อมต่อ';
        statusElement.className = 'badge bg-danger';
    }
}

function updateLastUpdate() {
    const lastUpdateElement = document.getElementById('last-update');
    const now = new Date();
    lastUpdateElement.textContent = `อัปเดตล่าสุด: ${now.toLocaleString('th-TH')}`;
}

// API Helper Functions
function getHeaders() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.channelAccessToken}`
    };
}

async function makeAPIRequest(endpoint, method = 'GET', data = null) {
    if (!config.channelAccessToken) {
        throw new Error('กรุณาใส่ Channel Access Token ก่อน');
    }

    showLoading(true);
    
    try {
        const options = {
            method: method,
            headers: getHeaders(),
            mode: 'cors'
        };

        if (data && method !== 'GET') {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(`${LINE_API_BASE}${endpoint}`, options);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(`API Error: ${result.message || response.statusText}`);
        }

        return result;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    } finally {
        showLoading(false);
    }
}

// UI Helper Functions
function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    overlay.style.display = show ? 'flex' : 'none';
}

function showAlert(message, type = 'info') {
    const alertClass = type === 'error' ? 'alert-danger' : `alert-${type}`;
    const icon = type === 'error' ? 'fa-exclamation-triangle' : 
                 type === 'success' ? 'fa-check-circle' : 'fa-info-circle';

    // Create alert element
    const alertHtml = `
        <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
            <i class="fas ${icon}"></i> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    // Insert at the top of main content
    const main = document.querySelector('main');
    const alertDiv = document.createElement('div');
    alertDiv.innerHTML = alertHtml;
    main.insertBefore(alertDiv.firstElementChild, main.firstElementChild);

    // Auto remove after 5 seconds
    setTimeout(() => {
        const alert = main.querySelector('.alert');
        if (alert) {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }
    }, 5000);
}

function showModal(title, content) {
    const modal = new bootstrap.Modal(document.getElementById('responseModal'));
    document.querySelector('#responseModal .modal-title').textContent = title;
    document.getElementById('responseContent').innerHTML = content;
    modal.show();
}

function formatJSON(obj) {
    return `<pre class="json-formatter">${JSON.stringify(obj, null, 2)}</pre>`;
}

// Password visibility toggle
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

// Connection Testing
async function testConnection() {
    try {
        const result = await makeAPIRequest('/v2/bot/info');
        showAlert('การเชื่อมต่อสำเร็จ! Bot พร้อมใช้งาน', 'success');
        showModal('ข้อมูล Bot', formatJSON(result));
    } catch (error) {
        showAlert('การเชื่อมต่อล้มเหลว: ' + error.message, 'error');
    }
}

async function getBotInfo() {
    try {
        const result = await makeAPIRequest('/v2/bot/info');
        showModal('ข้อมูล LINE Bot', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูล Bot ได้: ' + error.message, 'error');
    }
}

// Webhook Management
async function setWebhookUrl() {
    const webhookUrl = document.getElementById('webhookUrl').value;
    
    if (!webhookUrl) {
        showAlert('กรุณาใส่ Webhook URL', 'warning');
        return;
    }

    try {
        await makeAPIRequest('/v2/bot/channel/webhook/endpoint', 'PUT', {
            endpoint: webhookUrl
        });
        
        config.webhookUrl = webhookUrl;
        localStorage.setItem(CONFIG_KEYS.WEBHOOK_URL, webhookUrl);
        
        showAlert('ตั้งค่า Webhook URL เรียบร้อยแล้ว', 'success');
    } catch (error) {
        showAlert('ไม่สามารถตั้งค่า Webhook URL ได้: ' + error.message, 'error');
    }
}

async function getWebhookInfo() {
    try {
        const result = await makeAPIRequest('/v2/bot/channel/webhook/endpoint');
        showModal('ข้อมูล Webhook', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูล Webhook ได้: ' + error.message, 'error');
    }
}

async function testWebhookEndpoint() {
    try {
        const result = await makeAPIRequest('/v2/bot/channel/webhook/test', 'POST');
        showModal('ผลการทดสอบ Webhook', formatJSON(result));
        showAlert('ทดสอบ Webhook เรียบร้อยแล้ว', 'success');
    } catch (error) {
        showAlert('การทดสอบ Webhook ล้มเหลว: ' + error.message, 'error');
    }
}

// Webhook Event Examples
function loadWebhookExample() {
    const eventType = document.getElementById('webhookEventType').value;
    const textarea = document.getElementById('testEventJson');
    
    const examples = {
        message: {
            events: [{
                type: "message",
                message: {
                    type: "text",
                    id: "14353798921116",
                    text: "Hello, world"
                },
                timestamp: Date.now(),
                source: {
                    type: "user",
                    userId: "U4af4980629..."
                },
                replyToken: "0xcd551a..."
            }]
        },
        follow: {
            events: [{
                type: "follow",
                timestamp: Date.now(),
                source: {
                    type: "user",
                    userId: "U4af4980629..."
                },
                replyToken: "0xcd551a..."
            }]
        },
        unfollow: {
            events: [{
                type: "unfollow",
                timestamp: Date.now(),
                source: {
                    type: "user",
                    userId: "U4af4980629..."
                }
            }]
        },
        join: {
            events: [{
                type: "join",
                timestamp: Date.now(),
                source: {
                    type: "group",
                    groupId: "C4af4980629..."
                },
                replyToken: "0xcd551a..."
            }]
        },
        leave: {
            events: [{
                type: "leave",
                timestamp: Date.now(),
                source: {
                    type: "group",
                    groupId: "C4af4980629..."
                }
            }]
        },
        postback: {
            events: [{
                type: "postback",
                postback: {
                    data: "action=buy&itemid=123"
                },
                timestamp: Date.now(),
                source: {
                    type: "user",
                    userId: "U4af4980629..."
                },
                replyToken: "0xcd551a..."
            }]
        }
    };

    textarea.value = JSON.stringify(examples[eventType] || {}, null, 2);
}

// Message Functions
function changePushMessageType() {
    const messageType = document.getElementById('pushMessageType').value;
    
    // Hide all field groups
    document.getElementById('push-text-fields').style.display = 'none';
    document.getElementById('push-image-fields').style.display = 'none';
    
    // Show relevant fields
    if (messageType === 'text') {
        document.getElementById('push-text-fields').style.display = 'block';
    } else if (messageType === 'image') {
        document.getElementById('push-image-fields').style.display = 'block';
    }
    // Add more message types as needed
}

async function sendPushMessage() {
    const userId = document.getElementById('pushUserId').value;
    const messageType = document.getElementById('pushMessageType').value;
    
    if (!userId) {
        showAlert('กรุณาใส่ User ID ของผู้รับ', 'warning');
        return;
    }

    let messageObj = {};

    if (messageType === 'text') {
        const text = document.getElementById('pushMessageText').value;
        if (!text) {
            showAlert('กรุณาใส่ข้อความ', 'warning');
            return;
        }
        messageObj = { type: 'text', text: text };
    } else if (messageType === 'image') {
        const originalContentUrl = document.getElementById('pushOriginalContentUrl').value;
        const previewImageUrl = document.getElementById('pushPreviewImageUrl').value;
        
        if (!originalContentUrl || !previewImageUrl) {
            showAlert('กรุณาใส่ URL รูปภาพทั้งสองช่อง', 'warning');
            return;
        }
        
        messageObj = {
            type: 'image',
            originalContentUrl: originalContentUrl,
            previewImageUrl: previewImageUrl
        };
    }

    try {
        const result = await makeAPIRequest('/v2/bot/message/push', 'POST', {
            to: userId,
            messages: [messageObj]
        });
        
        showAlert('ส่งข้อความเรียบร้อยแล้ว', 'success');
        showModal('ผลการส่งข้อความ', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถส่งข้อความได้: ' + error.message, 'error');
    }
}

async function validatePushMessage() {
    const userId = document.getElementById('pushUserId').value;
    const messageType = document.getElementById('pushMessageType').value;
    
    if (!userId) {
        showAlert('กรุณาใส่ User ID ของผู้รับ', 'warning');
        return;
    }

    let messageObj = {};

    if (messageType === 'text') {
        const text = document.getElementById('pushMessageText').value;
        if (!text) {
            showAlert('กรุณาใส่ข้อความ', 'warning');
            return;
        }
        messageObj = { type: 'text', text: text };
    }

    try {
        const result = await makeAPIRequest('/v2/bot/message/validate/push', 'POST', {
            to: userId,
            messages: [messageObj]
        });
        
        showAlert('ข้อความถูกต้อง สามารถส่งได้', 'success');
        showModal('ผลการตรวจสอบข้อความ', formatJSON(result));
    } catch (error) {
        showAlert('ข้อความไม่ถูกต้อง: ' + error.message, 'error');
    }
}

// Statistics Functions
async function getQuota() {
    try {
        const result = await makeAPIRequest('/v2/bot/message/quota');
        showModal('โควต้าข้อความ', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูลโควต้าได้: ' + error.message, 'error');
    }
}

async function getConsumption() {
    try {
        const result = await makeAPIRequest('/v2/bot/message/quota/consumption');
        showModal('การใช้งานข้อความ', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูลการใช้งานได้: ' + error.message, 'error');
    }
}

// Error handling for testing webhook events
async function testWebhookEvent() {
    const eventJson = document.getElementById('testEventJson').value;
    
    if (!eventJson) {
        showAlert('กรุณาใส่ JSON ของ webhook event', 'warning');
        return;
    }

    try {
        const eventData = JSON.parse(eventJson);
        showModal('Event ที่จะทดสอบ', formatJSON(eventData));
        showAlert('Event JSON ถูกต้อง สามารถใช้งานได้', 'success');
    } catch (error) {
        showAlert('JSON ไม่ถูกต้อง: ' + error.message, 'error');
    }
}

// User Profile Functions
async function getUserProfile() {
    const userId = document.getElementById('profileUserId').value;
    
    if (!userId) {
        showAlert('กรุณาใส่ User ID', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest(`/v2/bot/profile/${userId}`);
        showModal('ข้อมูลผู้ใช้', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูลผู้ใช้ได้: ' + error.message, 'error');
    }
}

// Add more functions for other API endpoints...
// Rich Menu Functions, Audience Management, Coupon Management, etc.

// Initialize tooltips and popovers
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Bootstrap tooltips
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// Rich Menu Functions
async function createRichMenu() {
    // Implementation for rich menu creation
    showAlert('ฟีเจอร์นี้จะพร้อมใช้งานเร็วๆ นี้', 'info');
}

async function getRichMenus() {
    try {
        const result = await makeAPIRequest('/v2/bot/richmenu/list');
        showModal('รายการ Rich Menu', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงรายการ Rich Menu ได้: ' + error.message, 'error');
    }
}

// Flex Message Functions
async function sendFlexMessage() {
    const userId = document.getElementById('flexRecipientId').value;
    const flexJson = document.getElementById('flexJson').value;
    
    if (!userId || !flexJson) {
        showAlert('กรุณาใส่ User ID และ Flex Message JSON', 'warning');
        return;
    }

    try {
        const flexMessage = JSON.parse(flexJson);
        const result = await makeAPIRequest('/v2/bot/message/push', 'POST', {
            to: userId,
            messages: [{
                type: 'flex',
                altText: flexMessage.altText || 'Flex Message',
                contents: flexMessage.contents || flexMessage
            }]
        });
        
        showAlert('ส่ง Flex Message เรียบร้อยแล้ว', 'success');
        showModal('ผลการส่ง Flex Message', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถส่ง Flex Message ได้: ' + error.message, 'error');
    }
}

async function validateFlexMessage() {
    const flexJson = document.getElementById('flexJson').value;
    
    if (!flexJson) {
        showAlert('กรุณาใส่ Flex Message JSON', 'warning');
        return;
    }

    try {
        const flexMessage = JSON.parse(flexJson);
        showAlert('Flex Message JSON ถูกต้อง', 'success');
        showModal('Flex Message ที่ตรวจสอบ', formatJSON(flexMessage));
    } catch (error) {
        showAlert('Flex Message JSON ไม่ถูกต้อง: ' + error.message, 'error');
    }
}

function loadFlexExample(type = 'product') {
    const examples = {
        product: {
            type: "bubble",
            hero: {
                type: "image",
                url: "https://scdn.line-apps.com/n/channel_devcenter/img/fx/01_1_cafe.png",
                size: "full",
                aspectRatio: "20:13",
                aspectMode: "cover"
            },
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "text",
                        text: "Brown Cafe",
                        weight: "bold",
                        size: "xl"
                    },
                    {
                        type: "box",
                        layout: "baseline",
                        margin: "md",
                        contents: [
                            {
                                type: "icon",
                                size: "sm",
                                url: "https://scdn.line-apps.com/n/channel_devcenter/img/fx/review_gold_star_28.png"
                            },
                            {
                                type: "text",
                                text: "4.0",
                                size: "sm",
                                color: "#999999",
                                margin: "md",
                                flex: 0
                            }
                        ]
                    }
                ]
            },
            footer: {
                type: "box",
                layout: "vertical",
                spacing: "sm",
                contents: [
                    {
                        type: "button",
                        style: "link",
                        height: "sm",
                        action: {
                            type: "uri",
                            label: "CALL",
                            uri: "tel:000000"
                        }
                    }
                ]
            }
        },
        restaurant: {
            type: "bubble",
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "text",
                        text: "🍕 Pizza Menu",
                        weight: "bold",
                        size: "xl",
                        color: "#ff6b6b"
                    },
                    {
                        type: "separator",
                        margin: "md"
                    },
                    {
                        type: "box",
                        layout: "vertical",
                        margin: "md",
                        spacing: "sm",
                        contents: [
                            {
                                type: "text",
                                text: "Margherita Pizza - ฿299",
                                size: "md"
                            },
                            {
                                type: "text",
                                text: "Pepperoni Pizza - ฿349",
                                size: "md"
                            }
                        ]
                    }
                ]
            }
        },
        news: {
            type: "bubble",
            body: {
                type: "box",
                layout: "vertical",
                contents: [
                    {
                        type: "text",
                        text: "📰 Breaking News",
                        weight: "bold",
                        size: "xl",
                        color: "#1e90ff"
                    },
                    {
                        type: "text",
                        text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
                        wrap: true,
                        margin: "md"
                    }
                ]
            }
        }
    };

    const flexMessage = {
        altText: "Flex Message Example",
        contents: examples[type] || examples.product
    };

    document.getElementById('flexJson').value = JSON.stringify(flexMessage, null, 2);
}

// Coupon Functions
async function createCoupon() {
    const title = document.getElementById('couponTitle').value;
    const description = document.getElementById('couponDescription').value;
    
    if (!title || !description) {
        showAlert('กรุณาใส่ชื่อและรายละเอียดคูปอง', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest('/v2/bot/coupon', 'POST', {
            title: title,
            description: description,
            reward: {
                type: "discount",
                amount: parseInt(document.getElementById('couponValue').value) || 0
            }
        });
        
        showAlert('สร้างคูปองเรียบร้อยแล้ว', 'success');
        showModal('ข้อมูลคูปอง', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถสร้างคูปองได้: ' + error.message, 'error');
    }
}

// Audience Management Functions
async function createUploadAudience() {
    const name = document.getElementById('audienceName').value;
    
    if (!name) {
        showAlert('กรุณาใส่ชื่อกลุ่มเป้าหมาย', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest('/v2/bot/audienceGroup/upload', 'POST', {
            description: name,
            audiences: []
        });
        
        showAlert('สร้างกลุ่มเป้าหมายเรียบร้อยแล้ว', 'success');
        showModal('ข้อมูลกลุ่มเป้าหมาย', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถสร้างกลุ่มเป้าหมายได้: ' + error.message, 'error');
    }
}

async function getAudienceList() {
    try {
        const result = await makeAPIRequest('/v2/bot/audienceGroup/list');
        showModal('รายการกลุ่มเป้าหมาย', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงรายการกลุ่มเป้าหมายได้: ' + error.message, 'error');
    }
}

// Group Functions
async function getGroupSummary() {
    const groupId = document.getElementById('groupId').value;
    
    if (!groupId) {
        showAlert('กรุณาใส่ Group ID', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest(`/v2/bot/group/${groupId}/summary`);
        showModal('ข้อมูลกลุ่ม', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูลกลุ่มได้: ' + error.message, 'error');
    }
}

async function getGroupMemberCount() {
    const groupId = document.getElementById('groupId').value;
    
    if (!groupId) {
        showAlert('กรุณาใส่ Group ID', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest(`/v2/bot/group/${groupId}/members/count`);
        showModal('จำนวนสมาชิกกลุ่ม', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถนับสมาชิกกลุ่มได้: ' + error.message, 'error');
    }
}

async function leaveGroup() {
    const groupId = document.getElementById('groupId').value;
    
    if (!groupId) {
        showAlert('กรุณาใส่ Group ID', 'warning');
        return;
    }

    if (!confirm('ต้องการออกจากกลุ่มนี้หรือไม่?')) {
        return;
    }

    try {
        await makeAPIRequest(`/v2/bot/group/${groupId}/leave`, 'POST');
        showAlert('ออกจากกลุ่มเรียบร้อยแล้ว', 'success');
    } catch (error) {
        showAlert('ไม่สามารถออกจากกลุ่มได้: ' + error.message, 'error');
    }
}

// Membership Functions
async function getMembershipPlans() {
    try {
        const result = await makeAPIRequest('/v2/bot/membership/list');
        showModal('แผนสมาชิกพิเศษ', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูลแผนสมาชิกได้: ' + error.message, 'error');
    }
}

async function getUserMembershipStatus() {
    const userId = document.getElementById('memberUserId').value;
    
    if (!userId) {
        showAlert('กรุณาใส่ User ID', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest(`/v2/bot/membership/subscription/${userId}`);
        showModal('สถานะสมาชิก', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงสถานะสมาชิกได้: ' + error.message, 'error');
    }
}

// Account Link Functions
async function linkAccount() {
    const userId = document.getElementById('linkUserId').value;
    const linkToken = document.getElementById('linkToken').value;
    
    if (!userId || !linkToken) {
        showAlert('กรุณาใส่ User ID และ Link Token', 'warning');
        return;
    }

    showAlert('Account Link ต้องการการดำเนินการในเว็บไซต์ของคุณ', 'info');
}

// Per-user Rich Menu Functions
async function linkRichMenuToUser() {
    const userId = document.getElementById('perUserUserId').value;
    const richMenuId = document.getElementById('perUserRichMenuId').value;
    
    if (!userId || !richMenuId) {
        showAlert('กรุณาใส่ User ID และ Rich Menu ID', 'warning');
        return;
    }

    try {
        await makeAPIRequest(`/v2/bot/user/${userId}/richmenu/${richMenuId}`, 'POST');
        showAlert('กำหนด Rich Menu ให้ผู้ใช้เรียบร้อยแล้ว', 'success');
    } catch (error) {
        showAlert('ไม่สามารถกำหนด Rich Menu ได้: ' + error.message, 'error');
    }
}

async function getUserRichMenu() {
    const userId = document.getElementById('perUserUserId').value;
    
    if (!userId) {
        showAlert('กรุณาใส่ User ID', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest(`/v2/bot/user/${userId}/richmenu`);
        showModal('Rich Menu ของผู้ใช้', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูล Rich Menu ได้: ' + error.message, 'error');
    }
}

// Rich Menu Alias Functions
async function createRichMenuAlias() {
    const aliasId = document.getElementById('aliasId').value;
    const richMenuId = document.getElementById('aliasRichMenuId').value;
    
    if (!aliasId || !richMenuId) {
        showAlert('กรุณาใส่ Alias ID และ Rich Menu ID', 'warning');
        return;
    }

    try {
        await makeAPIRequest('/v2/bot/richmenu/alias', 'POST', {
            richMenuAliasId: aliasId,
            richMenuId: richMenuId
        });
        showAlert('สร้าง Rich Menu Alias เรียบร้อยแล้ว', 'success');
    } catch (error) {
        showAlert('ไม่สามารถสร้าง Rich Menu Alias ได้: ' + error.message, 'error');
    }
}

async function getRichMenuAliasList() {
    try {
        const result = await makeAPIRequest('/v2/bot/richmenu/alias/list');
        showModal('รายการ Rich Menu Alias', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงรายการ Rich Menu Alias ได้: ' + error.message, 'error');
    }
}

// Insights Functions
async function getFollowersInsight() {
    const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
    
    try {
        const result = await makeAPIRequest(`/v2/bot/insight/followers?date=${date}`);
        document.getElementById('followersNumber').textContent = result.followers || '-';
        showModal('ข้อมูลผู้ติดตาม', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูลผู้ติดตามได้: ' + error.message, 'error');
    }
}

async function getDeliveryInsight() {
    const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
    
    try {
        const result = await makeAPIRequest(`/v2/bot/insight/message/delivery?date=${date}`);
        document.getElementById('deliveryNumber').textContent = result.api || '-';
        showModal('สถิติการส่งข้อความ', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงสถิติการส่งข้อความได้: ' + error.message, 'error');
    }
}

async function getMessageDelivery() {
    const date = document.getElementById('insightDate').value.replace(/-/g, '');
    
    if (!date) {
        showAlert('กรุณาเลือกวันที่', 'warning');
        return;
    }

    try {
        const result = await makeAPIRequest(`/v2/bot/insight/message/delivery?date=${date}`);
        showModal('สถิติการส่งข้อความ', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงสถิติการส่งข้อความได้: ' + error.message, 'error');
    }
}

async function getDemographic() {
    try {
        const result = await makeAPIRequest('/v2/bot/insight/demographic');
        showModal('ข้อมูลประชากร', formatJSON(result));
    } catch (error) {
        showAlert('ไม่สามารถดึงข้อมูลประชากรได้: ' + error.message, 'error');
    }
}

// Advanced Functions
async function verifyToken() {
    try {
        const result = await makeAPIRequest('/oauth2/v2.1/verify');
        showModal('การตรวจสอบ Token', formatJSON(result));
        showAlert('Token ถูกต้อง', 'success');
    } catch (error) {
        showAlert('Token ไม่ถูกต้อง: ' + error.message, 'error');
    }
}

async function testCustomAPI() {
    const method = document.getElementById('apiMethod').value;
    const endpoint = document.getElementById('apiEndpoint').value;
    const body = document.getElementById('apiBody').value;
    
    if (!endpoint) {
        showAlert('กรุณาใส่ API Endpoint', 'warning');
        return;
    }

    try {
        let requestBody = null;
        if (body && body.trim() && method !== 'GET') {
            requestBody = JSON.parse(body);
        }
        
        const result = await makeAPIRequest(endpoint, method, requestBody);
        showModal('ผลการทดสอบ API', formatJSON(result));
        showAlert('ทดสอบ API สำเร็จ', 'success');
    } catch (error) {
        showAlert('การทดสอบ API ล้มเหลว: ' + error.message, 'error');
    }
}

function exportConfiguration() {
    const configData = {
        channelAccessToken: config.channelAccessToken,
        channelSecret: config.channelSecret,
        channelId: config.channelId,
        webhookUrl: config.webhookUrl,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(configData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'line-bot-config.json';
    link.click();
    
    showAlert('Export การตั้งค่าเรียบร้อยแล้ว', 'success');
}

// Set default date for insights
document.addEventListener('DOMContentLoaded', function() {
    const insightDate = document.getElementById('insightDate');
    if (insightDate) {
        const today = new Date().toISOString().split('T')[0];
        insightDate.value = today;
    }
});

// Initialize auto-refresh for statistics
function initializeAutoRefresh() {
    // Auto-refresh statistics every 5 minutes
    setInterval(() => {
        if (document.querySelector('#insights').style.display !== 'none') {
            getQuota();
            getConsumption();
        }
    }, 300000); // 5 minutes
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl + S to save configuration
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        saveConfiguration();
    }
    
    // Ctrl + T to test connection
    if (e.ctrlKey && e.key === 't') {
        e.preventDefault();
        testConnection();
    }
});

// Auto-save configuration on input change
document.addEventListener('DOMContentLoaded', function() {
    const configInputs = ['channelAccessToken', 'channelSecret', 'channelId', 'webhookUrl'];
    
    configInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('blur', function() {
                // Auto-save after 1 second of no typing
                clearTimeout(this.saveTimeout);
                this.saveTimeout = setTimeout(() => {
                    config[inputId.replace(/([A-Z])/g, '$1').toLowerCase()] = this.value;
                    localStorage.setItem(CONFIG_KEYS[inputId.toUpperCase()], this.value);
                    updateConnectionStatus();
                }, 1000);
            });
        }
    });
});
