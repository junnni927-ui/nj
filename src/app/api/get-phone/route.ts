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

    console.log('获取手机号，token:', token);

    // 获取手机号码
    const phoneUrl = `http://api.my531.com/GetPhone/?token=${encodeURIComponent(token)}&id=62197`;
    console.log('调用手机号码API:', phoneUrl);
    
    const phoneResponse = await fetch(phoneUrl, {
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!phoneResponse.ok) {
      const errorText = await phoneResponse.text();
      console.error('获取手机号失败:', phoneResponse.status, errorText);
      return NextResponse.json(
        { error: `Failed to fetch phone number. Status: ${phoneResponse.status}` },
        { status: 500 }
      );
    }

    const phoneText = await phoneResponse.text();
    console.log('手机号API响应内容:', phoneText);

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
      console.error('无法提取手机号码');
      return NextResponse.json(
        { 
          error: 'Failed to extract phone number from response',
          rawResponse: phoneText
        },
        { status: 400 }
      );
    }

    console.log('成功获取手机号:', phoneNumber);

    return NextResponse.json({
      success: true,
      phone: phoneNumber
    });

  } catch (error) {
    console.error('Error in get-phone API:', error);
    return NextResponse.json(
      { error: 'Internal server error', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
