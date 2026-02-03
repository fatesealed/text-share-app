# Secure Text Share Application

A secure text sharing application that allows users to create password-protected documents with customizable permissions (view-only or edit).

## Features

- Password-protected document sharing
- Two permission levels: view-only and edit+view
- Mobile-responsive design
- Secure password hashing
- Unique document IDs for sharing
- Easy sharing via generated links
- Multiple language support (English/Chinese)

## Language Documentation

- [English Documentation](README.md)
- [中文文档](README-zh.md)

## Installation

1. Clone or download this repository to your server
2. Navigate to the project directory:
```bash
cd text-share-app
```

3. Install dependencies:
```bash
npm install
```

## Configuration

The application uses the following environment variables (optional):
- `PORT`: Port number to run the application (defaults to 3000)

## Running the Application

### Production
```bash
npm start
```

### Development
```bash
npm run dev
```

The application will be accessible at `http://your-server-ip:3000` (or the port you configured).

## Usage

1. Visit the application URL in any browser (works on mobile and desktop)
2. To create a new document:
   - Enter your text content
   - Set a password
   - Choose a permission level (view-only or edit)
   - Click "Create Secure Document"
   - Copy the generated share link
3. To access a document:
   - Either click the share link directly
   - Or enter the document ID and password on the access page

## Security

- Passwords are securely hashed using bcrypt
- Document IDs are cryptographically random
- Permission controls prevent unauthorized editing

## Deployment on Your Server

### Using PM2 (Recommended for Production)

Use PM2 to manage your application in production:

```bash
# Install PM2 globally
npm install -g pm2

# Start the application using the ecosystem config
pm2 start ecosystem.config.js

# Set PM2 to start on boot
pm2 startup

# Save the PM2 configuration
pm2 save

# View application status
pm2 status

# View application logs
pm2 logs text-share-app
```

### Direct Node Execution

Alternatively, you can run the application directly:

```bash
# Production
npm start

# Development
npm run dev
```

### Reverse Proxy Setup (Optional but Recommended)

For production deployments, consider setting up a reverse proxy with nginx to serve the application on standard ports (80/443) and add SSL support:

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

To add SSL with Let's Encrypt:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Architecture

- Backend: Node.js with Express
- Frontend: Vanilla JavaScript, HTML, CSS
- Storage: In-memory (for production, consider using a database)