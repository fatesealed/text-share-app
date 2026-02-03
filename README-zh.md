# 安全文本共享系统

一个安全的文本共享应用程序，允许用户创建受密码保护的文档，并设置自定义权限（仅查看或编辑+查看）。

## 功能特点

- 密码保护的文档共享
- 两种权限级别：仅查看和编辑+查看
- 移动端响应式设计
- 安全的密码哈希处理
- 用于分享的唯一文档链接
- 简单易用的界面

## 安装

1. 克隆或下载此仓库到您的服务器
2. 进入项目目录：
```bash
cd text-share-app
```

3. 安装依赖：
```bash
npm install
```

## 配置

该应用程序使用以下环境变量（可选）：
- `PORT`：运行应用程序的端口号（默认为 3000）

## 运行应用

### 生产环境
```bash
npm start
```

### 开发环境
```bash
npm run dev
```

应用程序将在 `http://your-server-ip:3000`（或您配置的端口）上访问。

## 使用说明

1. 在任何浏览器中访问应用程序URL（支持移动设备和桌面）
2. 创建新文档：
   - 输入文本内容
   - 设置密码
   - 选择权限级别（仅查看或编辑）
   - 点击"创建安全文档"
   - 复制生成的共享链接
3. 访问文档：
   - 直接点击共享链接
   - 或在访问页面输入文档ID和密码

## 安全性

- 密码使用 bcrypt 安全哈希
- 文档ID使用加密随机数生成
- 权限控制防止未授权编辑

## 服务器部署

1. 将整个应用程序文件夹上传到您的服务器
2. 如尚未安装，请在服务器上安装 Node.js
3. 运行 `npm install` 安装依赖
4. 使用 PM2 等进程管理器保持应用程序运行：
```bash
# 全局安装 PM2
npm install -g pm2

# 使用生态系统配置启动应用程序
pm2 start ecosystem.config.js

# 设置 PM2 在启动时运行
pm2 startup

# 保存 PM2 配置
pm2 save

# 查看应用程序状态
pm2 status

# 查看应用程序日志
pm2 logs text-share-app
```

### 直接 Node 执行

或者，您可以直接运行应用程序：

```bash
# 生产环境
npm start

# 开发环境
npm run dev
```

### 反向代理设置（可选但推荐）

对于生产部署，建议使用 nginx 设置反向代理，在标准端口（80/443）上提供应用程序并添加 SSL 支持：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

使用 Let's Encrypt 添加 SSL：
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 架构

- 后端：Node.js 和 Express
- 前端：原生 JavaScript、HTML、CSS
- 存储：内存存储（生产环境建议使用数据库）