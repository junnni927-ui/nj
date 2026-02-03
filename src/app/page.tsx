'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ErrorDialog } from '@/components/error-dialog';
import { Loader2, RefreshCw, Sparkles, Copy, Check } from 'lucide-react';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function Home() {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [phoneStatus, setPhoneStatus] = useState<Status>('idle');
  const [codeStatus, setCodeStatus] = useState<Status>('idle');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const phoneRef = useRef('');
  const maxRetries = 100;

  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const fetchVerificationCode = async () => {
    try {
      const currentPhone = phoneRef.current; // 使用最新的手机号
      const response = await fetch('/api/get-msg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, phone: currentPhone }),
      });

      const data = await response.json();

      if (data.success && data.message) {
        const verificationCodeMatch = data.message.match(/\d{6}/);
        const verificationCode = verificationCodeMatch ? verificationCodeMatch[0] : '';

        if (verificationCode) {
          setCode(verificationCode);
          setCodeStatus('success');
          setLoading(false);
          stopPolling();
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
    phoneRef.current = ''; // 同时清空 ref
    setCode('');
    setPhoneStatus('loading');
    setCodeStatus('idle');
    setRetryCount(0);
    stopPolling();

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
      phoneRef.current = data.phone; // 同时更新 ref，确保轮询时使用最新值
      setPhoneStatus('success');

      timeoutRef.current = setTimeout(() => {
        setCodeStatus('loading');
        pollingRef.current = setInterval(() => {
          setRetryCount(prev => {
            const newCount = prev + 1;
            if (newCount >= maxRetries) {
              setCodeStatus('error');
              setLoading(false);
              stopPolling();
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <Card className="border-none bg-white/5 backdrop-blur-2xl shadow-2xl overflow-hidden">
          {/* 顶部渐变条 */}
          <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
          
          <CardContent className="p-8 space-y-6">
            {/* 标题 */}
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-2 mb-2">
                <Sparkles className="h-6 w-6 text-purple-400" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  验证码获取工具
                </h1>
              </div>
              <p className="text-white/50 text-sm">智能获取，秒速响应</p>
            </div>

            {/* 输入区域 */}
            <div className="space-y-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="输入令牌"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  disabled={loading}
                  className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40 text-lg focus:ring-2 focus:ring-purple-500/50 transition-all duration-300"
                />
                {token && !loading && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                )}
              </div>
              <Button
                onClick={handleGetCode}
                disabled={loading || !token.trim()}
                className="w-full h-12 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-lg font-semibold shadow-lg shadow-purple-500/25 transition-all duration-300 hover:shadow-purple-500/50 hover:scale-[1.02]"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>获取中...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    <span>获取验证码</span>
                  </div>
                )}
              </Button>
            </div>

            {/* 关键信息展示区域 */}
            <div className="space-y-4">
              {/* 手机号 */}
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl opacity-30 group-hover:opacity-50 transition-all duration-300 blur" />
                <div className="relative bg-slate-900/50 rounded-xl p-5 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-white/60 text-sm font-medium flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-blue-400" />
                      手机号码
                    </div>
                    {phone && (
                      <button
                        onClick={() => copyToClipboard(phone)}
                        className="text-white/40 hover:text-white/80 transition-colors"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                  {phoneStatus === 'loading' ? (
                    <div className="h-10 flex items-center justify-center">
                      <Loader2 className="h-6 w-6 text-blue-400 animate-spin" />
                    </div>
                  ) : phoneStatus === 'success' ? (
                    <div className="text-3xl font-bold text-white tracking-wide animate-in fade-in slide-in-from-bottom-2 duration-500">
                      {phone}
                    </div>
                  ) : phoneStatus === 'error' ? (
                    <div className="h-10 flex items-center text-red-400 text-lg">
                      获取失败
                    </div>
                  ) : (
                    <div className="h-10 flex items-center text-white/30">
                      等待获取...
                    </div>
                  )}
                </div>
              </div>

              {/* 验证码 */}
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl opacity-30 group-hover:opacity-50 transition-all duration-300 blur" />
                <div className="relative bg-slate-900/50 rounded-xl p-5 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-white/60 text-sm font-medium flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-purple-400" />
                      验证码
                    </div>
                    {code && (
                      <button
                        onClick={() => copyToClipboard(code)}
                        className="text-white/40 hover:text-white/80 transition-colors"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                  {codeStatus === 'loading' ? (
                    <div className="h-10 flex flex-col items-center justify-center">
                      <RefreshCw className="h-6 w-6 text-purple-400 animate-spin" />
                      <div className="text-white/40 text-xs mt-1">
                        等待中... ({retryCount}/{maxRetries})
                      </div>
                    </div>
                  ) : codeStatus === 'success' ? (
                    <div className="text-4xl font-bold text-green-400 tracking-widest animate-in fade-in slide-in-from-bottom-2 duration-500">
                      {code}
                    </div>
                  ) : codeStatus === 'error' ? (
                    <div className="h-10 flex flex-col items-center justify-center gap-2">
                      <div className="text-red-400 text-lg">获取失败</div>
                      <Button
                        onClick={handleGetCode}
                        size="sm"
                        variant="outline"
                        className="h-8 bg-white/10 border-white/20 text-white hover:bg-white/20"
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        重试
                      </Button>
                    </div>
                  ) : (
                    <div className="h-10 flex items-center text-white/30">
                      等待获取...
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 状态指示 */}
            {loading && (
              <div className="text-center">
                <div className="inline-flex items-center gap-2 text-white/50 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  正在获取中，请稍候...
                </div>
              </div>
            )}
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
