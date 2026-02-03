'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    phone?: string;
    code?: string;
    fullMessage?: string;
    error?: string;
  } | null>(null);

  const handleGetCode = async () => {
    if (!token.trim()) {
      setResult({ error: '请输入令牌' });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/get-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setResult({
          phone: data.phone,
          code: data.code,
          fullMessage: data.fullMessage,
        });
      } else {
        setResult({ error: data.error || data.detail || '获取失败' });
      }
    } catch (error) {
      setResult({ error: '网络请求失败，请稍后重试' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">验证码获取工具</CardTitle>
            <CardDescription>
              输入令牌，自动获取手机号码和验证码
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="token" className="text-sm font-medium">
                令牌（Token）
              </label>
              <Input
                id="token"
                type="text"
                placeholder="请输入令牌"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={loading}
              />
            </div>

            <Button
              onClick={handleGetCode}
              disabled={loading}
              className="w-full"
            >
              {loading ? '获取中...' : '获取验证码'}
            </Button>

            {result && (
              <div className="space-y-3">
                {result.error ? (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{result.error}</p>
                  </div>
                ) : (
                  <>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm font-medium text-blue-900 mb-1">手机号码</p>
                      <p className="text-lg font-bold text-blue-700">{result.phone}</p>
                    </div>

                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-900 mb-1">验证码</p>
                      <p className="text-lg font-bold text-green-700">{result.code}</p>
                    </div>

                    {result.fullMessage && (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-sm font-medium text-gray-900 mb-1">完整消息</p>
                        <p className="text-sm text-gray-600 break-all">{result.fullMessage}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-gray-500 mt-4">
          系统将依次调用两个API接口获取信息
        </p>
      </div>
    </div>
  );
}
