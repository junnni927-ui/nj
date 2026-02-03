import { NextRequest, NextResponse } from 'next/server';

interface ApiResponse<T> {
  stat: boolean;
  message: string;
  code: number;
  data: T;
}

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: 'Token is required' },
        { status: 400 }
      );
    }

    // 步骤1：获取手机号码
    const phoneUrl = `http://api.my531.com/GetPhone/?token=${encodeURIComponent(token)}&id=62197`;
    const phoneResponse = await fetch(phoneUrl);
    
    if (!phoneResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch phone number' },
        { status: 500 }
      );
    }

    const phoneData: ApiResponse<string> = await phoneResponse.json();

    if (!phoneData.stat || !phoneData.data) {
      return NextResponse.json(
        { 
          error: 'Failed to get phone number',
          detail: phoneData.message 
        },
        { status: 400 }
      );
    }

    const phoneNumber = phoneData.data;

    // 步骤2：使用手机号码获取验证码
    const msgUrl = `http://api.my531.com/GetMsg/?token=${encodeURIComponent(token)}&id=62197&phone=${encodeURIComponent(phoneNumber)}`;
    const msgResponse = await fetch(msgUrl);

    if (!msgResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch verification code' },
        { status: 500 }
      );
    }

    const msgData: ApiResponse<string> = await msgResponse.json();

    if (!msgData.stat || !msgData.data) {
      return NextResponse.json(
        { 
          error: 'Failed to get verification code',
          detail: msgData.message 
        },
        { status: 400 }
      );
    }

    // 从消息中提取验证码（提取连续的6位数字）
    const verificationCodeMatch = msgData.data.match(/\d{6}/);
    const verificationCode = verificationCodeMatch ? verificationCodeMatch[0] : '';

    if (!verificationCode) {
      return NextResponse.json(
        { 
          error: 'Could not extract verification code from message',
          message: msgData.data
        },
        { status: 400 }
      );
    }

    // 返回完整结果
    return NextResponse.json({
      success: true,
      phone: phoneNumber,
      code: verificationCode,
      fullMessage: msgData.data
    });

  } catch (error) {
    console.error('Error in get-code API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
