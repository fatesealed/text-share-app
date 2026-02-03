const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const fs = require('fs').promises;
const app = express();
const PORT = process.env.PORT || 3000;

// 存储文档的数据结构（在实际生产中，应该使用数据库）
let documents = {};

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 加密密码函数
const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

// 验证密码函数
const verifyPassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

// 生成文档ID
const generateDocumentId = () => {
  return crypto.randomBytes(16).toString('hex');
};

// 创建新文档
app.post('/api/documents', async (req, res) => {
  try {
    const { content, password, permission } = req.body;

    if (!content || !password) {
      return res.status(400).json({ error: 'Content and password are required' });
    }

    const docId = generateDocumentId();
    const hashedPassword = await hashPassword(password);

    documents[docId] = {
      content,
      password: hashedPassword,
      permission,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.json({ docId });
  } catch (error) {
    console.error('Error creating document:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 获取文档（需要密码验证）
app.post('/api/documents/:docId', async (req, res) => {
  try {
    const { docId } = req.params;
    const { password } = req.body;

    const doc = documents[docId];
    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const isValidPassword = await verifyPassword(password, doc.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // 返回文档信息，包括内容和权限
    res.json({
      content: doc.content,
      permission: doc.permission
    });
  } catch (error) {
    console.error('Error retrieving document:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 更新文档（需要编辑权限和正确密码）
app.put('/api/documents/:docId', async (req, res) => {
  try {
    const { docId } = req.params;
    const { password, content } = req.body;

    const doc = documents[docId];
    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const isValidPassword = await verifyPassword(password, doc.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    if (doc.permission !== 'edit') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    documents[docId].content = content;
    documents[docId].updatedAt = new Date();

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating document:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 提供主页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Text Share App listening at http://localhost:${PORT}`);
});