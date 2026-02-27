'use client'

import { useEffect, useRef, useState } from "react"
import { X, Loader2, Send, Bot, User, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface FormField {
  'text-input'?: {
    label: string;
    variable: string;
    required: boolean;
    default?: string;
  };
  'paragraph'?: {
    label: string;
    variable: string;
    required: boolean;
    default?: string;
  };
  'select'?: {
    label: string;
    variable: string;
    required: boolean;
    default?: string;
    options?: string[];
  };
}

interface DifyParameters {
  user_input_form: FormField[];
  opening_statement?: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thoughts?: string[];
  timestamp: Date;
  isStreaming?: boolean;
}

interface UdifyModalProps {
  isOpen: boolean
  onClose: () => void
}

type PageMode = 'form' | 'chat';

export default function UdifyModal({ isOpen, onClose }: UdifyModalProps) {
  const [pageMode, setPageMode] = useState<PageMode>('form');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [parameters, setParameters] = useState<DifyParameters | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // 聊天相关状态
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isMessageSending, setIsMessageSending] = useState(false);
  const [conversationId, setConversationId] = useState<string>('');
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 加载表单参数
  useEffect(() => {
    if (!isOpen) return;

    const fetchParameters = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/dify/parameters?user=anonymous');
        if (!response.ok) {
          let message = 'Failed to fetch form parameters';
          try {
            const errorBody = await response.json();
            if (errorBody?.error || errorBody?.details) {
              message = `${errorBody.error || ''} ${errorBody.details || ''}`.trim();
            }
          } catch {
            // ignore JSON parse error, keep default message
          }
          throw new Error(message);
        }

        const data = await response.json();
        setParameters(data);

        // 加载本地存储的数据
        const savedData = localStorage.getItem('ev_car_preferences');
        let initialData: Record<string, string> = {};

        if (savedData) {
          try {
            initialData = JSON.parse(savedData);
          } catch (e) {
            console.warn('Failed to parse saved form data:', e);
          }
        }

        // 根据默认值补全
        const defaultData: Record<string, string> = {};
        data.user_input_form?.forEach((field: FormField) => {
          const fieldData = field['text-input'] || field['paragraph'] || field['select'];
          if (fieldData && fieldData.default && !initialData[fieldData.variable]) {
            defaultData[fieldData.variable] = fieldData.default;
          }
        });

        setFormData({ ...defaultData, ...initialData });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchParameters();
  }, [isOpen]);

  // 处理表单字段变更
  const handleFieldChange = (variable: string, value: string) => {
    setFormData(prev => ({ ...prev, [variable]: value }));
    if (validationErrors[variable]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[variable];
        return newErrors;
      });
    }
  };

  // 验证表单
  const validateForm = (): boolean => {
    if (!parameters?.user_input_form) return true;

    const errors: Record<string, string> = {};

    parameters.user_input_form.forEach((field: FormField) => {
      const fieldData = field['text-input'] || field['paragraph'] || field['select'];
      if (fieldData && fieldData.required) {
        const value = formData[fieldData.variable]?.trim();
        if (!value) {
          errors[fieldData.variable] = `${fieldData.label} 是必填项`;
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 提交表单
  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    // 保存到本地存储
    localStorage.setItem('ev_car_preferences', JSON.stringify(formData));

    // 进入聊天页并初始化开场白
    initializeChatWithOpeningStatement();
    setPageMode('chat');
  };

  const initializeChatWithOpeningStatement = () => {
    if (parameters?.opening_statement && messages.length === 0) {
      const openingMessage: Message = {
        id: 'opening-' + Date.now().toString(),
        role: 'assistant',
        content: parameters.opening_statement,
        timestamp: new Date(),
        isStreaming: false,
      };
      setMessages([openingMessage]);
    }
  };

  const toggleThoughts = (messageId: string) => {
    setExpandedThoughts(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  const parseMessageContent = (content: string) => {
    const thinkRegex = /<think>([\s\S]*?)<\/think>/g;
    const thoughts: string[] = [];
    let match;

    while ((match = thinkRegex.exec(content)) !== null) {
      thoughts.push(match[1].trim());
    }

    const cleanContent = content.replace(thinkRegex, '').trim();

    return {
      content: cleanContent,
      thoughts
    };
  };

  const mergeThoughts = (a: string[] = [], b: string[] = []) => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const t of [...a, ...b]) {
      const s = (t || '').trim();
      if (!s) continue;
      if (seen.has(s)) continue;
      seen.add(s);
      out.push(s);
    }
    return out;
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  const sendMessage = async (message: string) => {
    if (!message.trim() || isMessageSending) return;

    setIsMessageSending(true);
    setInputValue('');

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      thoughts: [],
      timestamp: new Date(),
      isStreaming: true,
    };
    setMessages(prev => [...prev, aiMessage]);

    try {
      const response = await fetch('/api/dify/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: message,
          inputs: formData,
          conversation_id: conversationId,
          user: 'anonymous',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Failed to read response stream');
      }

      const decoder = new TextDecoder();
      let aiContent = '';
      const thoughts: string[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const jsonData = line.slice(6);
            if (jsonData.trim() === '') continue;

            const data = JSON.parse(jsonData);

            // 尽早保存 conversation_id，确保连续上下文
            if (data.conversation_id && !conversationId) {
              setConversationId(data.conversation_id);
            }

            switch (data.event) {
              case 'message':
              case 'agent_message':
                if (data.answer) {
                  aiContent += data.answer;
                  setMessages(prev =>
                    prev.map(msg =>
                      msg.id === aiMessage.id
                        ? { ...msg, content: aiContent }
                        : msg
                    )
                  );
                }
                break;

              case 'agent_thought':
                if (data.thought) {
                  thoughts.push(data.thought);
                  setMessages(prev =>
                    prev.map(msg =>
                      msg.id === aiMessage.id
                        ? { ...msg, thoughts: [...thoughts] }
                        : msg
                    )
                  );
                }
                break;

              case 'message_end':
                if (data.conversation_id && !conversationId) {
                  setConversationId(data.conversation_id);
                }
                setMessages(prev =>
                  prev.map(msg =>
                    msg.id === aiMessage.id
                      ? { ...msg, isStreaming: false }
                      : msg
                  )
                );
                break;

              case 'error':
                setMessages(prev =>
                  prev.map(msg =>
                    msg.id === aiMessage.id
                      ? { ...msg, content: '抱歉，发生了错误，请稍后重试。', isStreaming: false }
                      : msg
                  )
                );
                break;
            }
          } catch (e) {
            console.warn('Failed to parse SSE data:', line, e);
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMessage.id
            ? { ...msg, content: '抱歉，发送消息失败，请稍后重试。', isStreaming: false }
            : msg
        )
      );
    } finally {
      setIsMessageSending(false);
    }
  };

  // 渲染表单字段
  const renderFormField = (field: FormField, index: number) => {
    const fieldData = field['text-input'] || field['paragraph'] || field['select'];
    if (!fieldData) return null;

    const { label, variable, required } = fieldData;
    const value = formData[variable] || '';
    const hasError = validationErrors[variable];
    const fieldId = `field-${index}`;

    if (field['text-input']) {
      return (
        <div key={variable} className="space-y-2">
          <Label htmlFor={fieldId}>
            {label} {required && <span className="text-red-400">*</span>}
          </Label>
          <Input
            id={fieldId}
            value={value}
            onChange={(e) => handleFieldChange(variable, e.target.value)}
            placeholder={`请输入${label}`}
            className={hasError ? "border-red-500 focus:ring-red-500" : ""}
          />
          {hasError && (
            <p className="text-red-400 text-sm">{hasError}</p>
          )}
        </div>
      );
    }

    if (field['paragraph']) {
      return (
        <div key={variable} className="space-y-2">
          <Label htmlFor={fieldId}>
            {label} {required && <span className="text-red-400">*</span>}
          </Label>
          <Textarea
            id={fieldId}
            value={value}
            onChange={(e) => handleFieldChange(variable, e.target.value)}
            placeholder={`请输入${label}`}
            rows={3}
            className={hasError ? "border-red-500 focus:ring-red-500" : ""}
          />
          {hasError && (
            <p className="text-red-400 text-sm">{hasError}</p>
          )}
        </div>
      );
    }

    if (field['select']) {
      return (
        <div key={variable} className="space-y-2">
          <Label htmlFor={fieldId}>
            {label} {required && <span className="text-red-400">*</span>}
          </Label>
          <Select
            value={value}
            onValueChange={(nextValue) => handleFieldChange(variable, nextValue)}
          >
            <SelectTrigger
              id={fieldId}
              className={
                hasError
                  ? "border-red-500 focus:ring-red-500/40 focus:border-red-500"
                  : ""
              }
            >
              <SelectValue placeholder={`请选择${label}`} />
            </SelectTrigger>
            <SelectContent>
              {field['select'].options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasError && (
            <p className="text-red-400 text-sm">{hasError}</p>
          )}
        </div>
      );
    }

    return null;
  };

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-[80vw] max-w-[80vw] h-[90vh] min-h-[80vh] bg-gray-900 rounded-lg shadow-2xl overflow-hidden border border-gray-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800 bg-gray-900">
          <h2 className="text-xl font-semibold text-white">
            {pageMode === 'form' ? '告诉我你心仪的车？' : 'AI智能新能源汽车助手'}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="rounded-full w-8 h-8 p-0 text-white hover:bg-gray-800"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="w-full flex-1 bg-gray-900 overflow-hidden">
          {pageMode === 'form' ? (
            <div className="h-full overflow-y-auto p-6">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="flex items-center gap-3 text-gray-300">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>加载表单中...</span>
                  </div>
                </div>
              ) : error ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-red-400">
                    <p className="text-lg">加载失败</p>
                    <p className="text-sm mt-2">{error}</p>
                    <Button
                      onClick={() => window.location.reload()}
                      className="mt-4 bg-green-600 hover:bg-green-700"
                    >
                      重试
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {(() => {
                    const opening =
                      parameters?.opening_statement
                        ?.replace("你好，我是你的智能推荐新能源汽车Agent！", "")
                        .trim() || ""

                    if (!opening) return null

                    return (
                      <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                        <p className="text-gray-300 text-sm leading-relaxed">
                          {opening}
                        </p>
                      </div>
                    )
                  })()}

                  <div className="space-y-4">
                    {parameters?.user_input_form?.map((field, index) =>
                      renderFormField(field, index)
                    )}
                  </div>

                  <div className="sticky bottom-0 pt-4 pb-2 bg-gray-900/90 backdrop-blur flex justify-end">
                    <Button
                      onClick={handleSubmit}
                      className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 px-8"
                    >
                      开始选车
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {/* 聊天消息列表 */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-4 space-y-4">
                  {messages.length === 0 ? (
                    (() => {
                      if (parameters?.opening_statement) {
                        setTimeout(() => initializeChatWithOpeningStatement(), 0);
                      }
                      return (
                        <div className="text-center text-gray-400 py-8">
                          <Bot className="mx-auto w-12 h-12 mb-4" />
                          <p>您好！我是新能源汽车智能助手</p>
                          <p className="text-sm">基于您的购车需求，我可以为您提供专业建议</p>
                        </div>
                      );
                    })()
                  ) : (
                    messages.map((message) => (
                      <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                          <div className={`flex items-start gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            {/* 头像 */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              message.role === 'user'
                                ? 'bg-blue-600'
                                : 'bg-green-600'
                            }`}>
                              {message.role === 'user' ? (
                                <User className="w-5 h-5 text-white" />
                              ) : (
                                <Bot className="w-5 h-5 text-white" />
                              )}
                            </div>

                            {/* 消息内容 */}
                            <div className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                              <div className={`rounded-lg px-4 py-2 max-w-full ${
                                message.role === 'user'
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-800 text-white border border-gray-700'
                              }`}>
                                {message.role === 'user' ? (
                                  <p className="whitespace-pre-wrap">{message.content}</p>
                                ) : (
                                  (() => {
                                    const parsed = parseMessageContent(message.content || '');
                                    const mergedThoughts = mergeThoughts(message.thoughts || [], parsed.thoughts);

                                    return (
                                      <div>
                                        {/* 思考过程块 */}
                                        {mergedThoughts.length > 0 && (
                                          <div className="mb-3">
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              onClick={() => toggleThoughts(message.id)}
                                              className="text-xs text-gray-400 hover:text-white h-6 px-2 mb-2"
                                            >
                                              {expandedThoughts[message.id] ? (
                                                <>
                                                  <ChevronUp className="w-3 h-3 mr-1" />
                                                  隐藏思考过程
                                                </>
                                              ) : (
                                                <>
                                                  <ChevronDown className="w-3 h-3 mr-1" />
                                                  显示思考过程 ({mergedThoughts.length})
                                                </>
                                              )}
                                            </Button>

                                            {expandedThoughts[message.id] && (
                                              <div className="space-y-2">
                                                {mergedThoughts.map((thought, index) => (
                                                  <div key={index} className="p-3 bg-gray-800/50 border border-gray-700/50 rounded-lg">
                                                    <div className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                                                      <Bot className="w-3 h-3" />
                                                      思考过程 {index + 1}
                                                    </div>
                                                    <div className="text-sm text-gray-300 whitespace-pre-wrap">{thought}</div>
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        )}

                                        {/* 普通消息内容 */}
                                        <div className="prose prose-invert max-w-none">
                                          <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                              code: ({ children }) => (
                                                <code className="bg-gray-700 px-1 py-0.5 rounded text-sm">{children}</code>
                                              ),
                                              pre: ({ children }) => (
                                                <pre className="bg-gray-700 p-3 rounded-lg overflow-x-auto">{children}</pre>
                                              ),
                                            }}
                                          >
                                            {parsed.content || ''}
                                          </ReactMarkdown>
                                          {message.isStreaming && !message.content && (
                                            <div className="flex items-center gap-1">
                                              <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })()
                                )}
                              </div>

                              <span className="text-xs text-gray-500 mt-1">
                                {message.timestamp.toLocaleTimeString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* 输入框 */}
              <div className="border-t border-gray-800 p-4">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleInputKeyDown}
                      placeholder="输入您的问题..."
                      disabled={isMessageSending}
                      className="resize-none min-h-[44px] border-gray-600"
                      style={{ height: 'auto' }}
                    />
                  </div>
                  <Button
                    onClick={() => sendMessage(inputValue)}
                    disabled={!inputValue.trim() || isMessageSending}
                    className="bg-green-600 hover:bg-green-700 px-3 h-[44px]"
                  >
                    {isMessageSending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                <div className="flex justify-between items-center mt-2">
                  <Button
                    onClick={() => setPageMode('form')}
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-white"
                  >
                    返回表单
                  </Button>
                  <span className="text-xs text-gray-500">
                    按 Enter 发送
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
