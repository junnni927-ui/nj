'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ErrorDialog } from '@/components/error-dialog';
import { Loader2, RefreshCw } from 'lucide-react';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function Home() {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [phoneStatus, setPhoneStatus] = useState<Status>('idle');
  const [codeStatus, setCodeStatus] = useState<Status>('idle');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const maxRetries = 100;

  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  const [errorDialog, setErrorDialog] = useState({
    open: false,
    title: '',
    message: ''
  });

  const showError = (title: string, message: string) => {
    setErrorDialog({ open: true, title, message });
  };

  const fetchVerificationCode = async () => {
    try {
      const response = await fetch('/api/get-msg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, phone }),
      });

      const data = await response.json();

      if (data.success && data.message) {
        const verificationCodeMatch = data.message.match(/\d{6}/);
        const verificationCode = verificationCodeMatch ? verificationCodeMatch[0] : '';

        if (verificationCode) {
          setCode(verificationCode);
          setCodeStatus('success');
          setLoading(false);
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
          }
        }
      }
    } catch (error) {
      console.error('获取验证码失败:', error);
    }
  };

  const handleGetCode = async () => {
    if (!token.trim()) {
      showError('输入错误', '请输入令牌');
      return;
    }

    setLoading(true);
    setPhone('');
    setCode('');
    setPhoneStatus('loading');
    setCodeStatus('idle');
    setRetryCount(0);

    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }

    try {
      const response = await fetch('/api/get-phone', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setPhoneStatus('error');
        showError('获取失败', data.error || data.detail || '未知错误');
        setLoading(false);
        return;
      }

      setPhone(data.phone);
      setPhoneStatus('success');

      setTimeout(() => {
        setCodeStatus('loading');
        pollingRef.current = setInterval(() => {
          setRetryCount(prev => {
            const newCount = prev + 1;
            if (newCount >= maxRetries) {
              if (pollingRef.current) {
                clearInterval(pollingRef.current);
                pollingRef.current = null;
              }
              setCodeStatus('error');
              setLoading(false);
              showError('超时', '等待验证码超时，请稍后重试');
            }
            return newCount;
          });
          fetchVerificationCode();
        }, 2000);
      }, 2000);

    } catch (error) {
      console.error('Error:', error);
      showError('网络错误', '网络请求失败，请稍后重试');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="w-full max-w-md">
        <Card className="border-none bg-white/10 backdrop-blur-xl shadow-2xl">
          <CardContent className="p-8 space-y-8">
            {/* 输入区域 */}
            <div className="space-y-4">
              <Input
                type="text"
                placeholder="输入令牌"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={loading}
                className="h-12 bg-white/20 border-white/30 text-white placeholder:text-white/50 text-lg"
              />
              <Button
                onClick={handleGetCode}
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg font-semibold"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  '获取验证码'
                )}
              </Button>
            </div>

            {/* 关键信息展示区域 */}
            <div className="space-y-6">
              {/* 手机号 */}
              <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                <div className="text-white/70 text-sm mb-2">手机号码</div>
                {phoneStatus === 'loading' ? (
                  <div className="h-10 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 text-white/50 animate-spin" />
                  </div>
                ) : phoneStatus === 'success' ? (
                  <div className="text-3xl font-bold text-white tracking-wide">
                    {phone}
                  </div>
                ) : phoneStatus === 'error' ? (
                  <div className="h-10 flex items-center text-red-400 text-lg">
                    获取失败
                  </div>
                ) : (
                  <div className="h-10" />
                )}
              </div>

              {/* 验证码 */}
              <div className="bg-white/10 rounded-xl p-6 border border-white/20">
                <div className="text-white/70 text-sm mb-2">验证码</div>
                {codeStatus === 'loading' ? (
                  <div className="h-10 flex items-center justify-center">
                    <RefreshCw className="h-6 w-6 text-white/50 animate-spin" />
                  </div>
                ) : codeStatus === 'success' ? (
                  <div className="text-4xl font-bold text-green-400 tracking-widest">
                    {code}
                  </div>
                ) : codeStatus === 'error' ? (
                  <div className="h-10 flex items-center text-red-400 text-lg">
                    获取失败
                  </div>
                ) : (
                  <div className="h-10" />
                )}
                {codeStatus === 'loading' && (
                  <div className="text-white/50 text-xs mt-2">
                    等待中... ({retryCount}/{maxRetries})
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <ErrorDialog
        open={errorDialog.open}
        onOpenChange={(open) => setErrorDialog({ ...errorDialog, open })}
        title={errorDialog.title}
        message={errorDialog.message}
      />
    </div>
  );
}
