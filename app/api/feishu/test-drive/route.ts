import { NextRequest, NextResponse } from 'next/server';

const FEISHU_WEBHOOK_URL = 'https://open.feishu.cn/open-apis/bot/v2/hook/6e01afdf-ab64-46c7-a8c3-1b5072d79c75';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userEmail, carInfo } = body;

    if (!userEmail) {
      return NextResponse.json(
        { success: false, error: '缺少用户邮箱' },
        { status: 400 }
      );
    }

    // 构建飞书消息
    const feishuMessage = {
      msg_type: 'interactive',
      card: {
        header: {
          title: {
            tag: 'plain_text',
            content: '🚗 新的试驾预约'
          },
          template: 'blue'
        },
        elements: [
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**用户邮箱：** ${userEmail}`
            }
          },
          {
            tag: 'hr'
          },
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**车辆信息：**\n品牌：${carInfo.brand}\n型号：${carInfo.model}${carInfo.variant ? `\n版本：${carInfo.variant}` : ''}`
            }
          },
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**车身类型：** ${carInfo.bodyType}\n**动力类型：** ${carInfo.powerType}`
            }
          },
          {
            tag: 'hr'
          },
          {
            tag: 'note',
            elements: [
              {
                tag: 'plain_text',
                content: `预约时间：${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`
              }
            ]
          }
        ]
      }
    };

    // 发送到飞书
    const response = await fetch(FEISHU_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(feishuMessage),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('飞书 webhook 错误:', errorText);
      return NextResponse.json(
        { success: false, error: '发送到飞书失败' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '预约成功'
    });
  } catch (error) {
    console.error('预约试驾错误:', error);
    return NextResponse.json(
      { success: false, error: '服务器错误' },
      { status: 500 }
    );
  }
}
