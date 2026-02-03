import { NextRequest, NextResponse } from 'next/server';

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

    // 处理纯文本格式: "1|手机号"
    let phoneNumber = '';
    try {
      // 先尝试 JSON 格式
      const phoneData = JSON.parse(phoneText);
      if (phoneData.data) {
        phoneNumber = phoneData.data;
      }
    } catch {
      // JSON 解析失败，尝试纯文本格式: "1|手机号"
      const parts = phoneText.split('|');
      if (parts.length >= 2) {
        phoneNumber = parts[1].trim();
      }
    }

    if (!phoneNumber) {
      console.error('步骤1: 无法提取手机号码');
      return NextResponse.json(
        { 
          error: 'Failed to extract phone number from response',
          rawResponse: phoneText
        },
        { status: 400 }
      );
    }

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

    // 处理验证码消息
    let fullMessage = '';
    try {
      // 先尝试 JSON 格式
      const msgData = JSON.parse(msgText);
      if (msgData.data) {
        fullMessage = msgData.data;
      }
    } catch {
      // JSON 解析失败，直接使用纯文本
      fullMessage = msgText.trim();
    }

    if (!fullMessage) {
      console.error('步骤2: 无法获取验证码消息');
      return NextResponse.json(
        { 
          error: 'Failed to get verification code message',
          rawResponse: msgText
        },
        { status: 400 }
      );
    }

    console.log('步骤2成功，消息内容:', fullMessage);

    // 从消息中提取验证码（提取连续的6位数字）
    const verificationCodeMatch = fullMessage.match(/\d{6}/);
    const verificationCode = verificationCodeMatch ? verificationCodeMatch[0] : '';

    if (!verificationCode) {
      console.error('步骤3失败: 无法提取验证码');
      return NextResponse.json(
        { 
          error: 'Could not extract verification code from message',
          message: fullMessage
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
      fullMessage: fullMessage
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
