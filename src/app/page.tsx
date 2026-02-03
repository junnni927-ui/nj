'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorDialog } from '@/components/error-dialog';
import { CheckCircle2, Loader2, AlertCircle, Smartphone, MessageSquare, Shield } from 'lucide-react';

type StepStatus = 'idle' | 'loading' | 'success' | 'error';

export default function Home() {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [step1Status, setStep1Status] = useState<StepStatus>('idle');
  const [step2Status, setStep2Status] = useState<StepStatus>('idle');
  const [step3Status, setStep3Status] = useState<StepStatus>('idle');
  const [result, setResult] = useState<{
    phone?: string;
    code?: string;
    fullMessage?: string;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const maxRetries = 30; // 最多尝试30次（每次间隔2秒，共60秒）

  // 清理定时器
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  // 错误弹窗状态
  const [errorDialog, setErrorDialog] = useState({
    open: false,
    title: '',
    message: ''
  });

  const showError = (title: string, message: string) => {
    setErrorDialog({ open: true, title, message });
  };

  // 获取验证码的函数（支持轮询）
  const fetchVerificationCode = async (phoneNumber: string) => {
    setStep2Status('loading');
    setStep3Status('idle');

    try {
      const response = await fetch('/api/get-msg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, phone: phoneNumber }),
      });

      const data = await response.json();

      if (data.success && data.message) {
        // 成功获取到消息
        setStep2Status('success');
        setResult(prev => ({ ...prev, fullMessage: data.message }));

        // 提取验证码
        const verificationCodeMatch = data.message.match(/\d{6}/);
        const verificationCode = verificationCodeMatch ? verificationCodeMatch[0] : '';

        if (verificationCode) {
          setStep3Status('success');
          setResult(prev => ({ ...prev, code: verificationCode }));
          setLoading(false);
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
          }
        } else {
          setStep3Status('error');
          // 继续轮询
        }
      } else {
        // 没有收到短信，继续等待
        console.log(`尝试 ${retryCount + 1}/${maxRetries}: ${data.message}`);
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
    setResult(null);
    setStep1Status('loading');
    setStep2Status('idle');
    setStep3Status('idle');
    setRetryCount(0);

    // 清理之前的定时器
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }

    try {
      // 步骤1：获取手机号码
      const response = await fetch('/api/get-phone', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setStep1Status('error');
        showError('获取失败', data.error || data.detail || '未知错误');
        setLoading(false);
        return;
      }

      // 步骤1成功，立即显示手机号
      setStep1Status('success');
      const phoneNumber = data.phone;
      setResult(prev => ({ ...prev, phone: phoneNumber }));

      // 延迟2秒后，开始步骤2：轮询获取验证码
      setTimeout(() => {
        pollingRef.current = setInterval(() => {
          setRetryCount(prev => {
            const newCount = prev + 1;
            if (newCount >= maxRetries) {
              // 达到最大尝试次数
              if (pollingRef.current) {
                clearInterval(pollingRef.current);
                pollingRef.current = null;
              }
              setStep2Status('error');
              setLoading(false);
              showError('超时', '等待验证码超时，请稍后重试');
            }
            return newCount;
          });
          fetchVerificationCode(phoneNumber);
        }, 2000); // 每2秒尝试一次
      }, 2000); // 2秒后开始第一次尝试

    } catch (error) {
      console.error('Error:', error);
      showError('网络错误', '网络请求失败，请稍后重试');
      if (step1Status === 'loading') setStep1Status('error');
      setLoading(false);
    }
  };

  const StepCard = ({ step, title, description, icon: Icon, status, value, retryInfo }: {
    step: number;
    title: string;
    description: string;
    icon: any;
    status: StepStatus;
    value?: string;
    retryInfo?: { current: number; max: number };
  }) => {
    const getStatusColor = () => {
      switch (status) {
        case 'loading': return 'border-blue-500 bg-blue-50';
        case 'success': return 'border-green-500 bg-green-50';
        case 'error': return 'border-red-500 bg-red-50';
        default: return 'border-gray-200 bg-white';
      }
    };

    const getStatusIcon = () => {
      switch (status) {
        case 'loading': return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
        case 'success': return <CheckCircle2 className="h-5 w-5 text-green-500" />;
        case 'error': return <AlertCircle className="h-5 w-5 text-red-500" />;
        default: return <Icon className="h-5 w-5 text-gray-400" />;
      }
    };

    return (
      <div className={`p-4 border-2 rounded-lg transition-all duration-300 ${getStatusColor()}`}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            {getStatusIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500">步骤 {step}</span>
              <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
            </div>
            <p className="text-xs text-gray-600 mt-1">{description}</p>
            {status === 'loading' && retryInfo && (
              <p className="text-xs text-blue-600 mt-1">
                等待中... ({retryInfo.current}/{retryInfo.max})
              </p>
            )}
            {value && status === 'success' && (
              <div className="mt-2 p-2 bg-white rounded border">
                <p className="text-sm font-mono font-semibold text-gray-900 break-all">{value}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              验证码获取工具
            </CardTitle>
            <CardDescription className="text-base">
              三步自动获取：输入令牌 → 获取手机号 → 提取验证码
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 输入区域 */}
            <div className="space-y-2">
              <label htmlFor="token" className="text-sm font-semibold text-gray-700">
                步骤 0：输入令牌（Token）
              </label>
              <div className="flex gap-2">
                <Input
                  id="token"
                  type="text"
                  placeholder="请输入您的令牌"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  disabled={loading}
                  className="flex-1"
                />
                <Button
                  onClick={handleGetCode}
                  disabled={loading}
                  className="min-w-24 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : '开始获取'}
                </Button>
              </div>
            </div>

            {/* 功能步骤展示 */}
            <div className="space-y-3">
              <StepCard
                step={1}
                title="获取手机号码"
                description="调用 API 获取手机号码"
                icon={Smartphone}
                status={step1Status}
                value={result?.phone}
              />
              <StepCard
                step={2}
                title="获取验证码消息"
                description="使用手机号获取验证码短信"
                icon={MessageSquare}
                status={step2Status}
                value={result?.fullMessage}
                retryInfo={step2Status === 'loading' ? { current: retryCount, max: maxRetries } : undefined}
              />
              <StepCard
                step={3}
                title="提取验证码"
                description="从消息中提取 6 位数字验证码"
                icon={Shield}
                status={step3Status}
                value={result?.code}
              />
            </div>

            {/* 结果摘要 */}
            {result?.code && (
              <div className="mt-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl">
                <div className="text-center">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-2" />
                  <h3 className="text-lg font-bold text-green-900 mb-2">获取成功！</h3>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-green-700">手机号码</p>
                      <p className="text-2xl font-bold text-green-900">{result.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-green-700">验证码</p>
                      <p className="text-2xl font-bold text-green-900">{result.code}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-gray-500 mt-4">
          步骤1完成后立即显示手机号，2秒后自动轮询获取验证码（最多60秒）
        </p>
      </div>

      {/* 错误弹窗 */}
      <ErrorDialog
        open={errorDialog.open}
        onOpenChange={(open) => setErrorDialog({ ...errorDialog, open })}
        title={errorDialog.title}
        message={errorDialog.message}
      />
    </div>
  );
}
