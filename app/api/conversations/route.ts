import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/src/db';
import { conversations } from '@/src/db/schema';
import { eq, desc } from 'drizzle-orm';

// 获取用户的对话历史
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId' },
        { status: 400 }
      );
    }

    const userConversations = await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.updatedAt))
      .limit(10);

    return NextResponse.json({
      success: true,
      data: userConversations,
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}

// 保存或更新对话
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, userId, conversationId, formData, messages } = body;

    if (!userId || !messages) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (id) {
      // 更新现有对话
      await db
        .update(conversations)
        .set({
          messages,
          conversationId,
          formData,
          updatedAt: new Date(),
        })
        .where(eq(conversations.id, id));

      return NextResponse.json({
        success: true,
        id,
      });
    } else {
      // 创建新对话
      const result = await db
        .insert(conversations)
        .values({
          userId,
          conversationId,
          formData,
          messages,
        })
        .returning();

      return NextResponse.json({
        success: true,
        id: result[0].id,
      });
    }
  } catch (error) {
    console.error('Error saving conversation:', error);
    return NextResponse.json(
      { error: 'Failed to save conversation' },
      { status: 500 }
    );
  }
}

// 删除对话
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Missing conversation id' },
        { status: 400 }
      );
    }

    await db
      .delete(conversations)
      .where(eq(conversations.id, id));

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return NextResponse.json(
      { error: 'Failed to delete conversation' },
      { status: 500 }
    );
  }
}
