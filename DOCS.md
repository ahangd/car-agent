# 新能源汽车推荐系统 - 完整文档

## 📖 目录

1. [快速开始](#快速开始)
2. [功能说明](#功能说明)
3. [测试指南](#测试指南)
4. [API 文档](#api-文档)
5. [部署状态](#部署状态)
6. [故障排查](#故障排查)

---

## 快速开始

### 环境要求
- Node.js 18+
- pnpm
- PostgreSQL (Supabase)

### 安装步骤

```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量（.env.local）
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
DIFY_EV_AGENT=your_dify_agent_id

# 3. 配置数据库（.env）
DATABASE_URL=your_database_url

# 4. 推送数据库 schema
pnpm drizzle-kit push

# 5. 启动开发服务器
pnpm dev
```

访问 http://localhost:3000

---

## 功能说明

### 1. 用户认证系统
- **登录/注册**: 使用 Supabase Auth
- **会话持久化**: 刷新页面后保持登录
- **路由保护**: 未登录用户无法访问表单和对话

### 2. 智能推荐系统
- **表单填写**: 预算、车型、续航、动力等选项
- **自动推荐（免输入首句）**: 用户填写完表单并点击“开始选车”后，Agent 会自动根据表单内容发起首轮对话并推荐车型，无需用户先主动提问。
- **详细展示**: Markdown 格式展示车辆信息

### 3. AI 对话助手
- **Dify Agent 集成**: 智能对话功能
- **流式输出**: 实时显示 AI 回复
- **思考过程优化**: AI 的链式思考内容以小号灰色文本形式显示在每条回复气泡上方，默认在生成时展开、结束后可自动折叠并支持手动展开/收起，避免干扰主回复内容阅读。
- **上下文连续**: 保持对话上下文

### 4. 对话历史功能
- **自动保存（云端）**: 主对话弹窗（ChatbotModal）中的对话自动保存到数据库
- **自动保存（本地）**: 首页“开始寻找”入口对应的弹窗（UdifyModal）会将对话保存到浏览器 localStorage，适合未登录或轻量使用场景
- **历史记录**: 侧边栏显示最近的对话列表，支持关键字搜索
- **对话切换**: 点击切换到任意历史对话
- **对话管理**: 删除、新建对话
- **刷新保留**: 刷新页面后自动恢复最近一次对话并直接进入聊天界面

### 5. 飞书集成
- **预约试驾**: 点击按钮发送用户信息到飞书
- **交互式卡片**: 飞书群收到格式化消息

### 6. 车辆详情
- **详细信息**: 车辆配置、性能参数
- **预约试驾**: 一键预约试驾

---

## 测试指南

### 完整用户流程测试

#### 步骤 1: 用户注册/登录
1. 打开首页
2. 点击"开始寻找"
3. 输入邮箱和密码
4. 完成登录/注册
5. ✅ 验证：登录成功，显示用户信息

#### 步骤 2: 填写表单
1. 选择预算范围（如：35万以上）
2. 选择车型（如：SUV）
3. 选择续航要求（如：500公里以上）
4. 选择动力类型（如：纯电动）
5. 点击"开始选车"
6. ✅ 验证：进入对话页面

#### 步骤 3: 查看推荐
1. 等待 2 秒
2. ✅ 验证：自动显示推荐车型
3. ✅ 验证：显示车辆详细信息
4. ✅ 验证：Markdown 格式正确

#### 步骤 4: AI 对话
1. 输入问题（如："第一款车的详细配置"）
2. 按 Enter 发送
3. ✅ 验证：AI 回复流式显示
4. ✅ 验证：思考过程自动折叠
5. 发送多条消息测试上下文

#### 步骤 5: 历史记录
1. 点击"历史记录"按钮
2. ✅ 验证：侧边栏显示对话列表
3. 点击"新对话"按钮
4. ✅ 验证：返回表单页面
5. 填写不同的表单创建新对话
6. 点击历史记录切换对话
7. ✅ 验证：对话内容正确切换

#### 步骤 6: 删除对话
1. 在历史记录中点击删除按钮
2. ✅ 验证：弹出确认提示
3. 确认删除
4. ✅ 验证：对话从列表移除

#### 步骤 7: 刷新测试
1. 刷新浏览器页面
2. ✅ 验证：登录状态保持
3. 打开对话框
4. ✅ 验证：最近的对话自动加载

#### 步骤 8: 预约试驾
1. 点击车辆卡片查看详情
2. 点击"预约试驾"按钮
3. ✅ 验证：显示加载状态
4. ✅ 验证：显示成功提示
5. ✅ 验证：飞书群收到消息

### 功能测试清单

#### 认证功能
- [ ] 用户注册
- [ ] 用户登录
- [ ] 登录状态持久化
- [ ] 退出登录
- [ ] 未登录拦截

#### 推荐功能
- [ ] 表单验证
- [ ] 推荐结果正确
- [ ] 无结果提示
- [ ] 推荐展示格式

#### 对话功能
- [ ] 消息发送
- [ ] 流式输出
- [ ] 思考过程折叠
- [ ] 上下文连续
- [ ] 错误处理

#### 历史记录
- [ ] 历史列表显示
- [ ] 对话切换
- [ ] 对话删除
- [ ] 新建对话
- [ ] 自动保存
- [ ] 刷新保留

#### 飞书集成
- [ ] 预约试驾发送
- [ ] 消息格式正确
- [ ] 错误处理

---

## API 文档

### 认证相关
使用 Supabase Auth API（自动处理）

### 车辆相关

#### 获取车辆列表
```
GET /api/ev-models
```

#### 获取车辆详情
```
GET /api/ev-models/[id]
```

#### 获取推荐车辆
```
POST /api/ev-models/recommend
Body: {
  preferences: {
    budget: string,
    bodyType: string,
    range: string,
    powerType: string
  }
}
```

### 对话相关

#### 获取对话历史
```
GET /api/conversations?userId={userId}
Response: {
  success: boolean,
  data: ConversationHistory[]
}
```

#### 保存对话
```
POST /api/conversations
Body: {
  id?: string,
  userId: string,
  conversationId: string,
  formData: object,
  messages: array
}
```

#### 删除对话
```
DELETE /api/conversations?id={conversationId}
Response: {
  success: boolean
}
```

#### 发送消息到 Agent
```
POST /api/dify/chat
Body: {
  query: string,
  inputs: object,
  conversation_id: string,
  user: string
}
Response: Server-Sent Events (SSE)
```

#### 获取表单参数
```
GET /api/dify/parameters?user={userId}
Response: {
  user_input_form: FormField[],
  opening_statement: string
}
```

### 飞书相关

#### 发送试驾预约
```
POST /api/feishu/test-drive
Body: {
  userEmail: string,
  carInfo: {
    brand: string,
    model: string,
    variant: string
  }
}
```

---

## 部署状态

### ✅ 已完成功能

1. **用户认证系统** - Supabase 集成完成
2. **智能推荐系统** - 根据表单筛选车辆
3. **Agent 对话功能** - Dify Agent 集成
4. **对话历史功能** - 完整的历史记录管理
5. **飞书集成** - 预约试驾通知
6. **UI 优化** - 响应式设计

### 🗄️ 数据库

#### Supabase 数据库
- **连接**: ✅ 正常
- **认证**: ✅ 配置完成

#### 数据表
1. `ev_models` - 车辆信息表
2. `favorites` - 收藏表
3. `conversations` - 对话历史表

### 🔧 环境变量

#### .env.local (前端)
```env
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
DIFY_EV_AGENT=your_agent_id
```

#### .env (后端)
```env
DATABASE_URL=your_database_url
DIFY_EV_AGENT=your_agent_id
```

### 🚀 启动命令

```bash
# 开发环境
pnpm dev

# 生产构建
pnpm build
pnpm start

# 数据库管理
pnpm drizzle-kit push
pnpm drizzle-kit studio
```

---

## 故障排查

### 问题 1: 登录失败
**症状**: 无法登录或注册
**原因**: Supabase 配置错误
**解决**:
1. 检查 `.env.local` 中的 Supabase URL 和 Key
2. 确认 Supabase 项目状态正常
3. 查看浏览器控制台错误

### 问题 2: 推荐不显示
**症状**: 提交表单后没有推荐结果
**原因**: API 调用失败或数据库无数据
**解决**:
1. 检查 `/api/ev-models/recommend` 端点
2. 确认数据库中有车辆数据
3. 查看网络请求响应

### 问题 3: 对话不保存
**症状**: 刷新后对话丢失
**原因**: 数据库连接失败
**解决**:
1. 检查 `DATABASE_URL` 环境变量
2. 确认 `conversations` 表已创建
3. 查看服务器日志错误

### 问题 4: 历史记录不显示
**症状**: 侧边栏为空
**原因**: 用户未登录或数据加载失败
**解决**:
1. 确认用户已登录
2. 检查 `/api/conversations` API
3. 查看浏览器控制台

### 问题 5: 飞书通知失败
**症状**: 点击预约试驾无响应
**原因**: Webhook URL 错误
**解决**:
1. 检查飞书 Webhook URL
2. 确认网络可以访问飞书 API
3. 查看 API 响应错误

### 问题 6: 思考过程不折叠
**症状**: 思考过程一直展开
**原因**: 状态更新逻辑问题
**解决**:
1. 检查 `isStreaming` 状态
2. 确认 `expandedThoughts` 状态更新
3. 查看组件渲染逻辑

### 调试技巧

#### 浏览器控制台
```javascript
// 查看当前用户
console.log(await supabase.auth.getUser())

// 查看本地存储
console.log(localStorage.getItem('ev_car_preferences'))

// 查看对话历史
console.log(await fetch('/api/conversations?userId=xxx').then(r => r.json()))
```

#### 服务器日志
```bash
# 查看 Next.js 日志
pnpm dev

# 查看数据库连接
pnpm drizzle-kit studio
```

---

## 技术栈

- **前端**: Next.js 15, React 19, TypeScript
- **UI**: Tailwind CSS, Radix UI
- **认证**: Supabase Auth
- **数据库**: PostgreSQL (Supabase)
- **ORM**: Drizzle ORM
- **AI**: Dify Agent
- **通知**: 飞书 Webhook

---

## 下一步优化

### 短期（1-2 周）
1. 添加对话搜索功能
2. 支持对话重命名
3. 优化移动端体验
4. 添加加载状态提示

### 中期（1-2 月）
1. 对话导出功能
2. 车辆对比功能
3. 用户偏好学习
4. 数据分析面板

### 长期（3-6 月）
1. 智能对话分类
2. 全文搜索
3. 跨设备同步
4. 对话备份恢复

---

## 联系支持

如有问题或建议：
1. 查看本文档
2. 检查浏览器控制台
3. 查看服务器日志
4. 联系开发团队

---

**最后更新**: 2026年2月27日
**版本**: v1.0.0
