'use client'

import { useState, useEffect, useRef } from "react"
import { X, Loader2, Send, Bot, User, ChevronDown, ChevronUp, History, Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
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

interface ConversationHistory {
  id: string;
  userId: string;
  conversationId: string | null;
  formData: Record<string, string>;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

interface RecommendedCar {
  brand?: string;
  model?: string;
  variant?: string;
  bodyType?: string;
  priceMin?: string;
  priceMax?: string;
  rangeKm?: string;
  powerType?: string;
  batteryCapacityKwh?: string;
  autonomousLevel?: string;
  marketPosition?: string;
}

interface ChatbotModalProps {
  isOpen: boolean
  onClose: () => void
}

type PageMode = 'form' | 'chat';

export default function ChatbotModal({ isOpen, onClose }: ChatbotModalProps) {
  const [pageMode, setPageMode] = useState<PageMode>('form');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [parameters, setParameters] = useState<DifyParameters | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [userId, setUserId] = useState<string>('anonymous');
  
  // 聊天相关状态
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isMessageSending, setIsMessageSending] = useState(false);
  const [conversationId, setConversationId] = useState<string>('');
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});
  const [currentConversationDbId, setCurrentConversationDbId] = useState<string | null>(null);
  
  // 历史记录相关状态
  const [showHistory, setShowHistory] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<ConversationHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyQuery, setHistoryQuery] = useState('');
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const supabase = createClient();

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 自动折叠思考过程（当消息生成完成后）
  useEffect(() => {
    messages.forEach(message => {
      // 如果消息有思考过程且不再流式输出，自动折叠
      if (message.role === 'assistant' && 
          (message.thoughts && message.thoughts.length > 0) && 
          !message.isStreaming &&
          expandedThoughts[message.id] !== false) {
        // 延迟折叠，让用户看到完整内容
        setTimeout(() => {
          setExpandedThoughts(prev => ({
            ...prev,
            [message.id]: false
          }));
        }, 1000); // 1秒后自动折叠
      }
    });
  }, [messages]);

  // 自动保存对话（当消息更新且不在流式输出时）
  useEffect(() => {
    if (messages.length === 0) return;
    
    // 检查是否有正在流式输出的消息
    const hasStreamingMessage = messages.some(m => m.isStreaming);
    
    // 只在没有流式输出时保存
    if (!hasStreamingMessage && pageMode === 'chat') {
      const timeoutId = setTimeout(() => {
        saveConversation(messages);
      }, 1000); // 延迟1秒保存，避免频繁保存
      
      return () => clearTimeout(timeoutId);
    }
  }, [messages, pageMode]);

  // 清理 EventSource
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // 获取用户信息并加载历史对话
  useEffect(() => {
    if (!isOpen) return;

    const loadUserAndHistory = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        
        // 加载最近的对话历史
        try {
          const response = await fetch(`/api/conversations?userId=${user.id}`);
          if (response.ok) {
            const result = await response.json();
            if (result.success && result.data.length > 0) {
              // 保存所有历史记录
              setConversationHistory(result.data);
              
              const latestConversation = result.data[0];
              // 恢复对话状态
              setCurrentConversationDbId(latestConversation.id);
              setConversationId(latestConversation.conversationId || '');
              setFormData(latestConversation.formData || {});
              setMessages(latestConversation.messages || []);
              // 如果有消息，直接进入聊天页面
              if (latestConversation.messages && latestConversation.messages.length > 0) {
                setPageMode('chat');
              }
            }
          }
        } catch (err) {
          console.error('Failed to load conversation history:', err);
        }
      }
    };

    loadUserAndHistory();
  }, [isOpen]);

  // 加载表单参数
  useEffect(() => {
    if (!isOpen || !userId) return;

    const fetchParameters = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/dify/parameters?user=${userId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch form parameters');
        }
        
        const data = await response.json();
        setParameters(data);
        
        // 加载本地存储的数据
        const savedData = localStorage.getItem('ev_car_preferences');
        if (savedData) {
          try {
            const parsedData = JSON.parse(savedData);
            setFormData(parsedData);
          } catch (e) {
            console.warn('Failed to parse saved form data:', e);
          }
        }
        
        // 设置默认值
        const defaultData: Record<string, string> = {};
        data.user_input_form?.forEach((field: FormField) => {
          const fieldData = field['text-input'] || field['paragraph'] || field['select'];
          if (fieldData && fieldData.default && !formData[fieldData.variable]) {
            defaultData[fieldData.variable] = fieldData.default;
          }
        });
        
        if (Object.keys(defaultData).length > 0) {
          setFormData(prev => ({ ...defaultData, ...prev }));
        }
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchParameters();
  }, [isOpen, userId]);

  // 处理表单字段变更
  const handleFieldChange = (variable: string, value: string) => {
    setFormData(prev => ({ ...prev, [variable]: value }));
    // 清除该字段的验证错误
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
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    // 保存到本地存储
    localStorage.setItem('ev_car_preferences', JSON.stringify(formData));
    
    // 切换到聊天页面并初始化开场白
    initializeChatWithOpeningStatement();
    
    // 获取推荐车辆并自动发送
    await fetchRecommendationsAndSend();
    
    setPageMode('chat');
  };

  // 获取推荐车辆并自动展示
  const fetchRecommendationsAndSend = async () => {
    try {
      const response = await fetch('/api/ev-models/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          preferences: formData,
        }),
      });

      if (!response.ok) {
        console.error('Failed to fetch recommendations');
        return;
      }

      const result = await response.json();
      
      if (result.success && result.data.length > 0) {
        // 构建详细的推荐消息
        let recommendationText = `✨ 根据您的购车需求，我为您精选了 **${result.count}** 款车型：\n\n`;
        
        (result.data as RecommendedCar[]).forEach((car, index: number) => {
          const priceRange = car.priceMin && car.priceMax 
            ? `${(parseFloat(car.priceMin) / 10000).toFixed(1)}-${(parseFloat(car.priceMax) / 10000).toFixed(1)}万元`
            : '价格待定';
          
          const range = car.rangeKm ? `${car.rangeKm}公里` : '续航待定';
          
          recommendationText += `### ${index + 1}. ${car.brand} ${car.model}`;
          if (car.variant) recommendationText += ` ${car.variant}`;
          recommendationText += `\n\n`;
          recommendationText += `- 🚗 **车型**：${car.bodyType}\n`;
          recommendationText += `- 💰 **价格**：${priceRange}\n`;
          recommendationText += `- 🔋 **续航**：${range}\n`;
          if (car.powerType) recommendationText += `- ⚡ **动力**：${car.powerType}\n`;
          if (car.batteryCapacityKwh) recommendationText += `- 🔌 **电池**：${car.batteryCapacityKwh}kWh\n`;
          if (car.autonomousLevel) recommendationText += `- 🤖 **智能驾驶**：${car.autonomousLevel}\n`;
          if (car.marketPosition) recommendationText += `- 📊 **市场定位**：${car.marketPosition}\n`;
          recommendationText += `\n`;
        });
        
        recommendationText += `---\n\n💬 您对哪款车型感兴趣？我可以为您提供更详细的配置、性能对比、用户评价等信息。`;
        
        // 延迟发送，让用户先看到开场白
        setTimeout(() => {
          // 直接添加 AI 推荐消息，不通过 sendMessage
          const recommendMessage: Message = {
            id: 'recommend-' + Date.now().toString(),
            role: 'assistant',
            content: recommendationText,
            timestamp: new Date(),
            isStreaming: false,
          };
          setMessages(prev => [...prev, recommendMessage]);
        }, 2000);
      } else {
        // 没有找到推荐车辆
        setTimeout(() => {
          const noResultMessage: Message = {
            id: 'no-result-' + Date.now().toString(),
            role: 'assistant',
            content: '😔 抱歉，根据您的条件暂时没有找到完全匹配的车型。\n\n您可以：\n- 调整预算范围\n- 选择其他车身类型\n- 降低续航要求\n\n或者直接告诉我您最看重的是什么，我会为您重新推荐。',
            timestamp: new Date(),
            isStreaming: false,
          };
          setMessages(prev => [...prev, noResultMessage]);
        }, 2000);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      // 错误处理
      setTimeout(() => {
        const errorMessage: Message = {
          id: 'error-' + Date.now().toString(),
          role: 'assistant',
          content: '❌ 抱歉，获取推荐信息时出现了问题。请稍后重试或直接告诉我您想了解什么。',
          timestamp: new Date(),
          isStreaming: false,
        };
        setMessages(prev => [...prev, errorMessage]);
      }, 2000);
    }
  };

  // 初始化聊天开场白
  const initializeChatWithOpeningStatement = () => {
    if (parameters?.opening_statement && messages.length === 0) {
      // 提取用户的选择信息
      const preferences = [];
      if (formData.budget) preferences.push(`预算：${formData.budget}`);
      if (formData.bodyType) preferences.push(`车型：${formData.bodyType}`);
      if (formData.range) preferences.push(`续航：${formData.range}`);
      if (formData.powerType) preferences.push(`动力：${formData.powerType}`);
      
      const preferencesText = preferences.length > 0 
        ? `\n\n**您的购车需求：**\n${preferences.map(p => `- ${p}`).join('\n')}`
        : '';
      
      const openingMessage: Message = {
        id: 'opening-' + Date.now().toString(),
        role: 'assistant',
        content: parameters.opening_statement + preferencesText,
        timestamp: new Date(),
        isStreaming: false,
      };
      setMessages([openingMessage]);
    }
  };

  // 保存对话到数据库
  const saveConversation = async (messagesToSave: Message[]) => {
    if (!userId || userId === 'anonymous') return;

    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: currentConversationDbId,
          userId,
          conversationId,
          formData,
          messages: messagesToSave,
        }),
      });
      
      const result = await response.json();
      if (result.success && !currentConversationDbId) {
        setCurrentConversationDbId(result.id);
      }
      
      // 刷新历史记录列表
      await loadConversationHistory();
    } catch (error) {
      console.error('Failed to save conversation:', error);
    }
  };

  // 加载对话历史列表
  const loadConversationHistory = async () => {
    if (!userId || userId === 'anonymous') return;
    
    setLoadingHistory(true);
    try {
      const response = await fetch(`/api/conversations?userId=${userId}`);
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setConversationHistory(result.data);
        }
      }
    } catch (error) {
      console.error('Failed to load conversation history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  // 切换到指定的历史对话
  const switchToConversation = (conversation: ConversationHistory) => {
    setCurrentConversationDbId(conversation.id);
    setConversationId(conversation.conversationId || '');
    setFormData(conversation.formData || {});
    setMessages(conversation.messages || []);
    setShowHistory(false);
    setPageMode('chat');
  };

  // 开始新对话
  const startNewConversation = () => {
    setCurrentConversationDbId(null);
    setConversationId('');
    setMessages([]);
    setFormData({});
    setShowHistory(false);
    setPageMode('form');
  };

  // 删除对话
  const deleteConversation = async (conversationId: string) => {
    if (!confirm('确定要删除这条对话记录吗？')) return;
    
    try {
      const response = await fetch(`/api/conversations?id=${encodeURIComponent(conversationId)}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // 如果删除的是当前对话，开始新对话
        if (conversationId === currentConversationDbId) {
          startNewConversation();
        }
        // 刷新历史记录
        await loadConversationHistory();
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  // 发送消息
  const sendMessage = async (message: string) => {
    if (!message.trim() || isMessageSending) return;

    setIsMessageSending(true);
    setInputValue('');

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    // 创建 AI 消息占位符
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
          user: userId,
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
          if (line.startsWith('data: ')) {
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
                  setMessages(prev => 
                    prev.map(msg => 
                      msg.id === aiMessage.id 
                        ? { ...msg, isStreaming: false }
                        : msg
                    )
                  );
                  break;

                case 'error':
                  console.error('Chat error:', data);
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

  // 处理输入框回车
  const handleInputKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  // 切换思考过程显示
  const toggleThoughts = (messageId: string) => {
    setExpandedThoughts(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  // 解析消息内容，提取思考过程
  const parseMessageContent = (content: string) => {
    // 匹配所有 <think> 标签内容
    const thinkRegex = /<think>([\s\S]*?)<\/think>/gi;
    const thoughts: string[] = [];
    let match;
    
    // 提取所有思考内容
    while ((match = thinkRegex.exec(content)) !== null) {
      const thought = match[1].trim();
      if (thought) {
        thoughts.push(thought);
      }
    }
    
    // 移除所有思考标签和内容，保留其他内容
    const cleanContent = content.replace(thinkRegex, '').trim();
    
    return {
      content: cleanContent,
      thoughts: thoughts
    };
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

  if (!isOpen) return null;

  const filteredConversationHistory = (() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return conversationHistory;
    return conversationHistory.filter((conv) => {
      const messageText = (conv.messages || [])
        .map((m) => `${m.role}: ${m.content || ''}`)
        .join('\n')
        .toLowerCase();
      const formText = JSON.stringify(conv.formData || {}).toLowerCase();
      return messageText.includes(q) || formText.includes(q);
    });
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-[80vw] h-[90vh] min-h-[80vh] mx-auto bg-gray-900 rounded-lg shadow-2xl overflow-hidden border border-gray-800 flex flex-col">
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
                  
                  <div className="flex justify-end pt-4">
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
            <div className="flex h-full">
              {/* 历史记录侧边栏 */}
              {showHistory && (
                <div className="w-80 border-r border-gray-800 bg-gray-900 flex flex-col">
                  <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">历史对话</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowHistory(false)}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="p-4 border-b border-gray-800">
                    <Input
                      value={historyQuery}
                      onChange={(e) => setHistoryQuery(e.target.value)}
                      placeholder="搜索历史对话..."
                      className="border-gray-600"
                    />
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {loadingHistory ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                      </div>
                    ) : filteredConversationHistory.length === 0 ? (
                      <div className="text-center text-gray-400 py-8">
                        <p className="text-sm">暂无匹配的历史对话</p>
                      </div>
                    ) : (
                      filteredConversationHistory.map((conv) => {
                        const firstUserMessage = conv.messages.find(m => m.role === 'user');
                        const preview = firstUserMessage?.content.slice(0, 50) || '新对话';
                        const isActive = conv.id === currentConversationDbId;
                        
                        return (
                          <div
                            key={conv.id}
                            className={`p-3 rounded-lg cursor-pointer transition-colors ${
                              isActive 
                                ? 'bg-green-600/20 border border-green-600/50' 
                                : 'bg-gray-800 hover:bg-gray-700 border border-gray-700'
                            }`}
                            onClick={() => switchToConversation(conv)}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-white truncate">{preview}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(conv.updatedAt).toLocaleString('zh-CN', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                                {conv.formData && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {conv.formData.budget && (
                                      <span className="text-xs px-2 py-0.5 bg-gray-700 text-gray-300 rounded">
                                        {conv.formData.budget}
                                      </span>
                                    )}
                                    {conv.formData.bodyType && (
                                      <span className="text-xs px-2 py-0.5 bg-gray-700 text-gray-300 rounded">
                                        {conv.formData.bodyType}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteConversation(conv.id);
                                }}
                                className="text-gray-400 hover:text-red-400 h-6 w-6 p-0"
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                  
                  <div className="p-4 border-t border-gray-800">
                    <Button
                      onClick={startNewConversation}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      新建对话
                    </Button>
                  </div>
                </div>
              )}
              
              {/* 聊天主界面 */}
              <div className="flex-1 flex flex-col">
                {/* 顶部工具栏 */}
                <div className="p-3 border-b border-gray-800 flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowHistory(!showHistory)}
                    className="text-gray-400 hover:text-white"
                  >
                    <History className="w-4 h-4 mr-2" />
                    历史记录
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={startNewConversation}
                    className="text-gray-400 hover:text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    新对话
                  </Button>
                </div>
                
                {/* 聊天消息列表 */}
                <div className="flex-1 overflow-y-auto">
                  <div className="p-4 space-y-4">
                  {messages.length === 0 ? (
                    (() => {
                      // 如果没有消息且有开场白，自动初始化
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
                            {/* 思考过程：放在消息气泡上方，弱化展示 */}
                            {(() => {
                              const parsed = parseMessageContent(message.content || '');
                              const mergedThoughts = (() => {
                                const seen = new Set<string>();
                                const out: string[] = [];
                                for (const t of [...(message.thoughts || []), ...parsed.thoughts]) {
                                  const s = (t || '').trim();
                                  if (!s) continue;
                                  if (seen.has(s)) continue;
                                  seen.add(s);
                                  out.push(s);
                                }
                                return out;
                              })();

                              if (mergedThoughts.length === 0) return null;

                              const isExpanded =
                                expandedThoughts[message.id] === undefined
                                  ? message.isStreaming
                                  : expandedThoughts[message.id];

                              return (
                                <div className="mb-2 max-w-full text-xs text-gray-400">
                                  <button
                                    type="button"
                                    onClick={() => toggleThoughts(message.id)}
                                    className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-gray-800/60 hover:bg-gray-700/80 border border-dashed border-gray-600/60 transition-colors"
                                  >
                                    {isExpanded ? (
                                      <>
                                        <ChevronUp className="w-3 h-3" />
                                        隐藏思考过程
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown className="w-3 h-3" />
                                        显示思考过程 ({mergedThoughts.length})
                                      </>
                                    )}
                                  </button>

                                  {isExpanded && (
                                    <div className="mt-2 space-y-2">
                                      {mergedThoughts.map((thought, index) => (
                                        <div
                                          key={index}
                                          className="p-2 rounded-md bg-gray-900/80 border border-gray-700/70"
                                        >
                                          <div className="mb-1 flex items-center gap-1 text-[11px] text-gray-500">
                                            <Bot className="w-3 h-3" />
                                            思考过程 {index + 1}
                                          </div>
                                          <div className="text-[11px] leading-relaxed text-gray-300 whitespace-pre-wrap">
                                            {thought}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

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
                                  return (
                                    <div>
                                      {/* 普通消息内容（主体） */}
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
                      onKeyPress={handleInputKeyPress}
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
                    按 Enter 发送，Shift+Enter 换行
                  </span>
                </div>
              </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}