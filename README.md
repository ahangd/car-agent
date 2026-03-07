# 新能源汽车智能推荐系统

基于 AI 的新能源汽车推荐和咨询平台，集成 Supabase 认证、Dify Agent 对话、飞书通知等功能。

## 🚀 快速开始

```bash
# 安装依赖
pnpm install

# 配置环境变量（参考下方）
cp .env.example .env.local

# 推送数据库 schema
pnpm drizzle-kit push

# 启动开发服务器
pnpm dev
```

访问 http://localhost:3000

## 📋 环境变量配置

### .env.local
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
DIFY_EV_AGENT=your_dify_agent_id
```

### .env
```env
DATABASE_URL=your_postgresql_url
DIFY_EV_AGENT=your_dify_agent_id
```

## ✨ 核心功能

### 🔐 用户认证系统
- **邮箱注册/登录**: 使用 Supabase Auth 提供安全的用户认证
- **会话持久化**: 刷新页面后自动保持登录状态
- **路由保护**: 未登录用户无法访问表单和对话功能
- **一键退出**: 右上角快速退出登录

### 🚗 智能推荐系统
- **多维度筛选**: 根据预算、车型、续航、动力类型等条件筛选
- **精准匹配**: 从数据库中筛选最符合用户需求的车型
- **详细展示**: 以 Markdown 格式展示车辆的详细配置信息
- **自动推荐**: 提交表单后自动展示推荐结果，无需额外操作

**支持的筛选条件**:
- 预算范围：10万以下、10-20万、20-35万、35万以上
- 车身类型：轿车、SUV、MPV、跑车
- 续航里程：300公里以下、300-400公里、400-500公里、500公里以上
- 动力类型：纯电动、插电混动、增程式

### 🤖 AI 智能对话助手
- **Dify Agent 集成**: 基于大语言模型的智能对话系统
- **流式输出**: 实时显示 AI 回复，提供流畅的对话体验
- **思考过程可视化**: 
  - 自动展示 AI 的思考过程
  - 生成完成后 1 秒自动折叠
  - 用户可手动展开/折叠查看
- **上下文连续**: 保持对话上下文，支持多轮对话
- **专业咨询**: 提供车辆配置、性能对比、用户评价等专业信息

**对话功能**:
- 车辆详细配置查询
- 多车型性能对比
- 充电时间和续航分析
- 智能驾驶功能介绍
- 用户口碑和评价
- 购车建议和推荐

### 💬 对话历史管理
- **自动保存**: 对话内容自动保存到数据库，延迟 1 秒避免频繁写入
- **历史记录侧边栏**: 
  - 显示最近 10 条对话记录
  - 展示对话预览、时间和表单标签
  - 当前对话高亮显示
- **快速切换**: 点击历史记录即可切换到该对话，保留完整上下文
- **对话管理**: 
  - 一键删除不需要的对话（带确认提示）
  - 快速创建新对话
  - 对话数据持久化存储
- **刷新保留**: 刷新页面后自动恢复最近的对话

**历史记录功能**:
- 查看所有历史对话列表
- 切换到任意历史对话继续聊天
- 删除无用的对话记录
- 新建对话返回表单页面
- 对话按更新时间排序

### 📱 飞书集成
- **预约试驾**: 在车辆详情页点击"预约试驾"按钮
- **自动通知**: 用户信息自动发送到飞书群
- **交互式卡片**: 飞书群收到格式化的预约信息卡片
- **实时反馈**: 显示发送状态和成功/失败提示

**发送信息包含**:
- 用户邮箱
- 车辆品牌和型号
- 车辆配置信息
- 预约时间戳

### 🎨 现代化 UI 设计
- **响应式布局**: 适配桌面端和移动端
- **深色主题**: 护眼的深色配色方案
- **流畅动画**: 平滑的过渡和交互效果
- **直观操作**: 清晰的按钮和提示信息
- **美观展示**: 
  - Markdown 格式的车辆信息展示
  - Emoji 图标增强可读性
  - 卡片式布局清晰美观

### 🔍 车辆详情页
- **完整信息**: 展示车辆的所有配置和参数
- **高清图片**: 车辆外观和内饰图片
- **详细参数**: 
  - 价格区间
  - 续航里程
  - 电池容量
  - 动力类型
  - 智能驾驶等级
  - 市场定位
- **快捷操作**: 
  - 预约试驾按钮
  - 返回列表按钮

## 📚 文档

- **[完整文档](./DOCS.md)** - 详细的功能说明、API 文档、测试指南
- **[数据库迁移](./migrations/)** - 数据库表结构和迁移脚本

## 🛠️ 技术栈

- **前端**: Next.js 15, React 19, TypeScript
- **UI**: Tailwind CSS, Radix UI, Lucide Icons
- **认证**: Supabase Auth
- **数据库**: PostgreSQL (Supabase)
- **ORM**: Drizzle ORM
- **AI**: Dify Agent
- **通知**: 飞书 Webhook

## 📦 项目结构

```
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── conversations/ # 对话历史 API
│   │   ├── dify/         # Dify Agent API
│   │   ├── ev-models/    # 车辆数据 API
│   │   └── feishu/       # 飞书集成 API
│   ├── ev/               # 车辆详情页面
│   └── page.tsx          # 首页
├── components/            # React 组件
│   ├── ui/               # UI 基础组件
│   ├── auth-modal.tsx    # 登录注册模态框
│   ├── chatbot-modal.tsx # AI 对话模态框
│   └── ...
├── lib/                   # 工具库
│   └── supabase/         # Supabase 客户端配置
├── src/db/               # 数据库配置
│   ├── index.ts          # Drizzle 实例
│   └── schema.ts         # 数据库表结构
├── migrations/           # 数据库迁移脚本
└── DOCS.md              # 完整文档
```

## 🧪 测试

查看 [DOCS.md](./DOCS.md#测试指南) 了解完整的测试流程。

### 快速测试
1. 注册/登录
2. 填写购车需求表单
3. 查看 AI 推荐结果
4. 与 AI 助手对话
5. 查看历史记录
6. 预约试驾

## 🔧 开发命令

```bash
# 开发
pnpm dev

# 构建
pnpm build

# 启动生产服务器
pnpm start

# 代码检查
pnpm lint

# 数据库管理
pnpm drizzle-kit push      # 推送 schema 变更
pnpm drizzle-kit studio    # 打开数据库管理界面
```

## 📝 API 端点

### 车辆相关
- `GET /api/ev-models` - 获取车辆列表
- `GET /api/ev-models/[id]` - 获取车辆详情
- `POST /api/ev-models/recommend` - 获取推荐车辆

### 对话相关
- `GET /api/conversations?userId={id}` - 获取对话历史
- `POST /api/conversations` - 保存对话
- `DELETE /api/conversations?id={id}` - 删除对话
- `POST /api/dify/chat` - 发送消息到 AI
- `GET /api/dify/parameters` - 获取表单参数

### 飞书相关
- `POST /api/feishu/test-drive` - 发送试驾预约

## 🐛 故障排查

常见问题和解决方案请查看 [DOCS.md](./DOCS.md#故障排查)

## 📄 许可证

MIT

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

---

**最后更新**: 2026年2月27日
