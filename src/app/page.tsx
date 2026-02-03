'use client';

import { useState } from 'react';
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

  // 错误弹窗状态
  const [errorDialog, setErrorDialog] = useState({
    open: false,
    title: '',
    message: ''
  });

  const showError = (title: string, message: string) => {
    setErrorDialog({ open: true, title, message });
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

    try {
      // 步骤1：获取手机号码
      const phoneUrl = `http://api.my531.com/GetPhone/?token=${encodeURIComponent(token)}&id=62197`;
      const phoneResponse = await fetch(phoneUrl);
      const phoneData = await phoneResponse.json();

      if (!phoneData.stat || !phoneData.data) {
        setStep1Status('error');
        showError('获取手机号码失败', phoneData.message || '无法获取手机号码');
        return;
      }

      setStep1Status('success');
      const phoneNumber = phoneData.data;
      setResult(prev => ({ ...prev, phone: phoneNumber }));

      // 步骤2：获取验证码消息
      setStep2Status('loading');
      const msgUrl = `http://api.my531.com/GetMsg/?token=${encodeURIComponent(token)}&id=62197&phone=${encodeURIComponent(phoneNumber)}`;
      const msgResponse = await fetch(msgUrl);
      const msgData = await msgResponse.json();

      if (!msgData.stat || !msgData.data) {
        setStep2Status('error');
        showError('获取验证码失败', msgData.message || '无法获取验证码');
        return;
      }

      setStep2Status('success');
      setResult(prev => ({ ...prev, fullMessage: msgData.data }));

      // 步骤3：提取验证码
      setStep3Status('loading');
      const verificationCodeMatch = msgData.data.match(/\d{6}/);
      const verificationCode = verificationCodeMatch ? verificationCodeMatch[0] : '';

      if (!verificationCode) {
        setStep3Status('error');
        showError('提取验证码失败', '无法从消息中提取验证码');
        return;
      }

      setStep3Status('success');
      setResult(prev => ({ ...prev, code: verificationCode }));

    } catch (error) {
      console.error('Error:', error);
      showError('网络错误', '网络请求失败，请稍后重试');
      if (step1Status === 'loading') setStep1Status('error');
      else if (step2Status === 'loading') setStep2Status('error');
      else if (step3Status === 'loading') setStep3Status('error');
    } finally {
      setLoading(false);
    }
  };

  const StepCard = ({ step, title, description, icon: Icon, status, value }: {
    step: number;
    title: string;
    description: string;
    icon: any;
    status: StepStatus;
    value?: string;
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
          系统将依次调用两个 API 接口获取信息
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
