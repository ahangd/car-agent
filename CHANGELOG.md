# 更新日志

## [1.1.0] - 2026-02-27

### ✨ 新增 / 优化功能
- 表单完成后，Agent 会**自动根据用户填写的预算、用途、智能需求等信息发起首轮对话并推荐车型**，用户无需再手动输入第一句话。
- 新增本地历史对话功能（`UdifyModal` 版本）：对话结束后自动保存到浏览器 `localStorage`，可通过侧边栏搜索、切换历史记录，并支持一键新建对话。
- 优化 AI 思考过程展示：思考过程统一放在**每条 AI 回复气泡的上方**，采用小号灰色文字与虚线边框样式，默认在生成时展开，结束后支持自动折叠和手动展开/收起，主回复内容视觉上更突出。
- 优化表单→对话衔接体验：用户在完成一次表单并产生对话后，再次点击“开始寻找”或刷新页面时，会自动恢复最近一次对话并直接进入聊天页。

---

## [1.0.0] - 2026-2-27

### ✨ 新增功能
- 用户认证系统（Supabase Auth）
- 智能推荐系统（基于用户需求）
- AI 对话助手（Dify Agent 集成）
- 对话历史功能（自动保存、查看、切换、删除）
- 飞书集成（预约试驾通知）
- 响应式 UI 设计

### 📚 文档优化
- 合并 20+ 个文档为 2 个核心文档
- 创建 README.md（项目概览）
- 创建 DOCS.md（完整文档）
- 添加 CONTRIBUTING.md（贡献指南）
- 添加 .env.example（环境变量模板）

### 🗑️ 删除的文档
- DEPLOYMENT_STATUS.md
- HISTORY_FEATURE_SUMMARY.md
- QUICK_TEST.md
- TEST_AUTO_COLLAPSE.md
- IMPLEMENTATION_SUMMARY.md
- QUICK_TEST_HISTORY.md
- OPTIMIZATION_NOTES.md
- SETUP.md
- FEISHU_INTEGRATION.md
- TESTING_CHECKLIST.md
- CONVERSATION_HISTORY_TEST.md
- TEST_FEISHU.md
- USER_FLOW.md
- QUICKSTART.md
- DEMO_GUIDE.md
- START_HERE.md
- THOUGHT_PROCESS_OPTIMIZATION.md
- CONVERSATION_HISTORY.md
- FEATURES.md
- HISTORY_FEATURE_GUIDE.md

### 🎯 保留的文档
- README.md - 项目入口和快速开始
- DOCS.md - 完整的功能、API、测试文档
- CONTRIBUTING.md - 贡献指南
- CHANGELOG.md - 更新日志

---

## 文档结构说明

### 之前（20+ 个文档）
```
├── DEPLOYMENT_STATUS.md
├── HISTORY_FEATURE_SUMMARY.md
├── QUICK_TEST.md
├── TEST_AUTO_COLLAPSE.md
├── IMPLEMENTATION_SUMMARY.md
├── QUICK_TEST_HISTORY.md
├── OPTIMIZATION_NOTES.md
├── SETUP.md
├── FEISHU_INTEGRATION.md
├── TESTING_CHECKLIST.md
├── CONVERSATION_HISTORY_TEST.md
├── TEST_FEISHU.md
├── USER_FLOW.md
├── QUICKSTART.md
├── DEMO_GUIDE.md
├── START_HERE.md
├── THOUGHT_PROCESS_OPTIMIZATION.md
├── CONVERSATION_HISTORY.md
├── FEATURES.md
├── HISTORY_FEATURE_GUIDE.md
└── README.md
```

### 现在（4 个文档）
```
├── README.md          # 项目概览、快速开始
├── DOCS.md           # 完整文档（功能、API、测试）
├── CONTRIBUTING.md   # 贡献指南
└── CHANGELOG.md      # 更新日志
```

### 优化效果
- 文档数量：20+ → 4（减少 80%）
- 内容整合：所有功能说明、测试指南、API 文档合并到 DOCS.md
- 查找效率：从多个文档查找 → 单一文档快速定位
- 维护成本：大幅降低文档维护工作量

---

## 下一版本计划

### v1.1.0（计划中）
- [ ] 对话搜索功能
- [ ] 对话重命名
- [ ] 移动端优化
- [ ] 性能优化

### v1.2.0（计划中）
- [ ] 对话导出（PDF/文本）
- [ ] 车辆对比功能
- [ ] 用户偏好学习
- [ ] 数据分析面板

---

**维护者**: 开发团队
**最后更新**: 2026年2月27日
