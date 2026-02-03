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

    console.log('开始处理请求，token:', token);

    // 步骤1：获取手机号码
    const phoneUrl = `http://api.my531.com/GetPhone/?token=${encodeURIComponent(token)}&id=62197`;
    console.log('步骤1: 调用手机号码API:', phoneUrl);
    
    const phoneResponse = await fetch(phoneUrl, {
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!phoneResponse.ok) {
      const errorText = await phoneResponse.text();
      console.error('步骤1失败:', phoneResponse.status, errorText);
      return NextResponse.json(
        { error: `Failed to fetch phone number. Status: ${phoneResponse.status}` },
        { status: 500 }
      );
    }

    const phoneText = await phoneResponse.text();
    console.log('步骤1响应内容:', phoneText);

    let phoneData: ApiResponse<string>;
    try {
      phoneData = JSON.parse(phoneText);
    } catch (parseError) {
      console.error('步骤1 JSON解析失败:', parseError, '原始内容:', phoneText);
      return NextResponse.json(
        { error: 'Failed to parse phone API response', rawResponse: phoneText },
        { status: 500 }
      );
    }

    if (!phoneData.stat || !phoneData.data) {
      console.error('步骤1返回数据无效:', phoneData);
      return NextResponse.json(
        { 
          error: 'Failed to get phone number',
          detail: phoneData.message 
        },
        { status: 400 }
      );
    }

    const phoneNumber = phoneData.data;
    console.log('步骤1成功，手机号:', phoneNumber);

    // 步骤2：使用手机号码获取验证码
    const msgUrl = `http://api.my531.com/GetMsg/?token=${encodeURIComponent(token)}&id=62197&phone=${encodeURIComponent(phoneNumber)}`;
    console.log('步骤2: 调用验证码API:', msgUrl);
    
    const msgResponse = await fetch(msgUrl, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!msgResponse.ok) {
      const errorText = await msgResponse.text();
      console.error('步骤2失败:', msgResponse.status, errorText);
      return NextResponse.json(
        { error: `Failed to fetch verification code. Status: ${msgResponse.status}` },
        { status: 500 }
      );
    }

    const msgText = await msgResponse.text();
    console.log('步骤2响应内容:', msgText);

    let msgData: ApiResponse<string>;
    try {
      msgData = JSON.parse(msgText);
    } catch (parseError) {
      console.error('步骤2 JSON解析失败:', parseError, '原始内容:', msgText);
      return NextResponse.json(
        { error: 'Failed to parse message API response', rawResponse: msgText },
        { status: 500 }
      );
    }

    if (!msgData.stat || !msgData.data) {
      console.error('步骤2返回数据无效:', msgData);
      return NextResponse.json(
        { 
          error: 'Failed to get verification code',
          detail: msgData.message 
        },
        { status: 400 }
      );
    }

    console.log('步骤2成功，消息内容:', msgData.data);

    // 从消息中提取验证码（提取连续的6位数字）
    const verificationCodeMatch = msgData.data.match(/\d{6}/);
    const verificationCode = verificationCodeMatch ? verificationCodeMatch[0] : '';

    if (!verificationCode) {
      console.error('步骤3失败: 无法提取验证码');
      return NextResponse.json(
        { 
          error: 'Could not extract verification code from message',
          message: msgData.data
        },
        { status: 400 }
      );
    }

    console.log('步骤3成功，验证码:', verificationCode);

    // 返回完整结果
    const result = {
      success: true,
      phone: phoneNumber,
      code: verificationCode,
      fullMessage: msgData.data
    };
    console.log('处理完成，返回结果:', result);

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error in get-code API:', error);
    return NextResponse.json(
      { error: 'Internal server error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
