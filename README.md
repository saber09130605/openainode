# OpenAI Proxy API 项目

## 🚀 项目概述

OpenAI Proxy API 是一个基于 Node.js + TypeScript 构建的AI代理服务，提供统一的接口来访问多个AI平台（OpenAI、Anthropic Claude），并内置了敏感词过滤、访问频率控制等安全功能。

## ✨ 核心功能

### 1. 多AI平台统一接入
- **OpenAI GPT系列**：支持GPT-3.5、GPT-4等模型
- **Anthropic Claude**：支持Claude-3.5 Sonnet等模型
- 统一的API接口设计，简化客户端调用

### 2. 智能安全防护
- **敏感词过滤系统**：实时检测用户输入的违禁内容
- **ETCD集成**：敏感词库动态管理，支持热更新
- **访问频率控制**：防止API滥用，每日次数限制

### 3. 文件处理能力
- 支持多种文档格式上传和分析（docx、pdf、txt等）
- 集成OpenAI Assistant文件搜索功能
- 自动文件类型验证和安全过滤

### 4. 完善的日志系统
- 敏感词触发日志记录
- 用户访问行为追踪
- 搜索次数使用统计

## 🛠️ 技术栈

- **后端框架**：Express.js + TypeScript
- **AI集成**：OpenAI SDK、Anthropic SDK
- **数据库**：ETCD（配置和敏感词存储）
- **文件处理**：Multer + 自定义文件过滤器
- **环境管理**：Dotenv + 环境变量配置
- **部署**：PM2进程管理

## 📦 项目结构

```
openainode/
├── anthropic/          # Anthropic Claude API模块
├── openai/            # OpenAI API模块
├── src/
│   ├── router/        # 路由层
│   │   └── CheckText.ts
│   └── utils/         # 工具函数
│       ├── checkProhibitedWords.ts  # 敏感词检查
│       └── checkSearchAiTime.ts     # 访问频率控制
├── public/            # 静态文件和日志
│   ├── log/           # 系统日志
│   ├── searchAiLog/   # AI搜索日志
│   └── upload/        # 文件上传目录
├── router/            # 主路由配置
├── index.ts           # 应用入口文件
└── package.json       # 项目依赖配置
```

## 🔧 环境配置

### 必需环境变量
创建 `.env` 文件并配置以下变量：

```env
# API密钥配置
OPENAI_API_KEY=您的OpenAI API密钥
ANTHROPIC_API_KEY=您的Anthropic API密钥

# ETCD数据库配置
ETCD3_HOSTS=etcd服务器地址:端口
ETCD3_USERNAME=etcd用户名
ETCD3_PASSWORD=etcd密码

# 服务器配置
PORT=8081
```

### 可选配置
项目还支持以下环境变量：
- `NODE_ENV`：运行环境（development/production）
- `LOG_LEVEL`：日志级别

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 环境配置
```bash
cp env.example .env
# 编辑 .env 文件填入实际配置
```

### 3. 编译运行
```bash
# 开发模式
npm start

# 生产部署（使用PM2）
pm2 start npm --name "openai-proxy" -- start
```

## 📡 API接口文档

### POST /checkText
文本内容安全检查接口

**请求体**:
```json
{
  "text": "用户输入文本",
  "username": "用户标识",
  "time": "时间戳",
  "zoomModel": "AI模型类型"
}
```

**响应**:
```json
{
  "data": false,        // 是否包含违禁词
  "message": "合法语句" // 提示信息
}
```

### 文件上传功能
支持通过multipart/form-data上传文件，系统会自动进行：
- 文件类型验证（仅允许特定格式）
- 文件名编码处理（支持中文文件名）
- 安全扫描和病毒检测

## 🔐 安全特性

### 1. 输入验证
- 内容长度限制（20MB）
- 文件类型白名单机制
- 敏感词实时检测

### 2. 访问控制
- CORS跨域安全策略
- 同源域名验证
- 请求方法限制

### 3. 数据保护
- 敏感配置环境变量化
- 日志文件权限控制
- 数据库连接加密

## 📊 监控与日志

### 日志文件
- `public/log/SensitiveWords-{日期}.log`：敏感词触发记录
- `public/searchAiLog/searchAiTime.json`：用户搜索次数统计

### 监控指标
- 实时API调用次数
- 敏感词命中率
- 用户行为分析

## 🛠️ 开发指南

### 添加新的AI平台
1. 在项目根目录创建新的平台模块
2. 实现统一的API接口
3. 在主路由中集成新模块

### 自定义敏感词规则
通过ETCD管理敏感词库：
```bash
# 添加敏感词
etcdctl put gptSensitiveWords "敏感词1|敏感词2|敏感词3"
```

### 性能优化建议
- 启用ETCD连接池
- 实现敏感词缓存机制
- 添加API响应缓存

## 🤝 贡献指南

1. Fork本项目
2. 创建功能分支
3. 提交代码变更
4. 发起Pull Request

## 📄 许可证

本项目采用 ISC 许可证 - 详见 [LICENSE] 文件

## 🆘 技术支持

如遇问题请检查：
1. 环境变量配置是否正确
2. API密钥是否有有效权限
3. 网络连接和防火墙设置
4. 查看日志文件获取详细错误信息