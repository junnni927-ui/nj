import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { token, phone } = await request.json();

    if (!token || !phone) {
      return NextResponse.json(
        { error: 'Token and phone are required' },
        { status: 400 }
      );
    }

    console.log('获取验证码消息，token:', token, 'phone:', phone);

    // 获取验证码消息
    const msgUrl = `http://api.my531.com/GetMsg/?token=${encodeURIComponent(token)}&id=62197&phone=${encodeURIComponent(phone)}`;
    console.log('调用验证码API:', msgUrl);
    
    const msgResponse = await fetch(msgUrl, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!msgResponse.ok) {
      const errorText = await msgResponse.text();
      console.error('获取验证码失败:', msgResponse.status, errorText);
      return NextResponse.json(
        { error: `Failed to fetch verification code. Status: ${msgResponse.status}` },
        { status: 500 }
      );
    }

    const msgText = await msgResponse.text();
    console.log('验证码API响应内容:', msgText);

    // 处理验证码消息
    let fullMessage = '';
    let success = false;
    
    try {
      // 先尝试 JSON 格式
      const msgData = JSON.parse(msgText);
      if (msgData.data) {
        fullMessage = msgData.data;
        success = msgData.stat || true;
      }
    } catch {
      // JSON 解析失败，使用纯文本格式: "1|消息内容" 或 "0|没有收到短信"
      const parts = msgText.split('|');
      if (parts.length >= 2) {
        const status = parts[0].trim();
        fullMessage = parts[1].trim();
        success = status === '1';
      } else {
        fullMessage = msgText.trim();
        success = false;
      }
    }

    console.log('验证码消息结果:', { success, fullMessage });

    return NextResponse.json({
      success,
      message: fullMessage
    });

  } catch (error) {
    console.error('Error in get-msg API:', error);
    return NextResponse.json(
      { error: 'Internal server error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
