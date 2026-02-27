-- 创建对话历史表
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  conversation_id TEXT,
  form_data JSONB,
  messages JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON conversations(created_at);

-- 添加注释
COMMENT ON TABLE conversations IS '用户对话历史记录表';
COMMENT ON COLUMN conversations.id IS '对话记录ID';
COMMENT ON COLUMN conversations.user_id IS '用户ID（来自Supabase Auth）';
COMMENT ON COLUMN conversations.conversation_id IS 'Dify对话ID';
COMMENT ON COLUMN conversations.form_data IS '表单数据（JSON格式）';
COMMENT ON COLUMN conversations.messages IS '消息列表（JSON格式）';
COMMENT ON COLUMN conversations.created_at IS '创建时间';
COMMENT ON COLUMN conversations.updated_at IS '更新时间';
