import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { authApi } from '@/lib/api';
import { LjwSeal } from '@/components/BrandVisuals';
import { InlineAlert } from '@/components/UiStates';

interface AdminAuthGateProps {
  onAuthenticated: (adminName: string) => void;
}

export function AdminAuthGate({ onAuthenticated }: AdminAuthGateProps) {
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    authApi
      .adminStatus()
      .then((st) => {
        if (st.authenticated && st.adminName) {
          onAuthenticated(st.adminName);
          return;
        }
        setNeedsSetup(st.needsSetup);
        setEnvConfigured(st.envConfigured);
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [onAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passcode.trim().length < 6) {
      setError('管理员口令长度至少为 6 位');
      return;
    }
    if (needsSetup && passcode !== confirmPasscode) {
      setError('两次输入的管理员口令不一致');
      return;
    }
    setSubmitting(true);
    try {
      const res = needsSetup
        ? await authApi.adminSetup(passcode)
        : await authApi.adminLogin(passcode);
      onAuthenticated(res.adminName);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md card-admin rounded-2xl p-7 shadow-[0_8px_30px_rgba(17,32,27,0.06)] space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LjwSeal size={36} />
            <div>
              <h1 className="font-heritage text-lg font-bold text-[#162B25]">
                老津衛 · 总部运营后台
              </h1>
              <div className="text-xs text-[#56655F]">Web 端管理与风控中台鉴权</div>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-[#56655F] hover:text-[#162B25] whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回门户</span>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3 py-4">
            <div className="h-14 rounded-xl skeleton-shimmer" />
            <div className="h-10 rounded-lg skeleton-shimmer" />
            <div className="h-11 rounded-lg skeleton-shimmer" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-[#F5F6F4] border border-[#E3E6E2] rounded-xl p-3.5 text-xs text-[#56655F] leading-relaxed flex items-start gap-2.5">
              {needsSetup ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#25604D] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#162B25]">首次启动初始化：</strong>
                    请设置总部管理员口令（至少 6 位，采用加盐 scrypt 哈希落库；亦可随时通过环境变量{' '}
                    <span className="font-mono text-[#162B25]">ADMIN_PASSCODE</span> 覆盖）。
                  </div>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4 text-[#A98140] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#162B25]">管理员口令登录：</strong>
                    {envConfigured
                      ? '当前已启用环境变量 ADMIN_PASSCODE 鉴权，请输入口令进入后台。'
                      : '请输入首次初始化时设置的总部管理员口令以获取会话令牌。'}
                  </div>
                </>
              )}
            </div>

            {error && <InlineAlert type="err" text={error} onDismiss={() => setError(null)} />}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#162B25]">
                {needsSetup ? '设置管理员口令（至少 6 位）' : '管理员口令'}
              </label>
              <div className="relative">
                <input
                  type={showPasscode ? 'text' : 'password'}
                  autoFocus
                  required
                  minLength={6}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="请输入管理员口令"
                  className="w-full rounded-lg border border-[#D8DDD7] bg-white pl-3.5 pr-10 py-2.5 text-sm text-[#162B25] focus:border-[#25604D]"
                />
                <button
                  type="button"
                  aria-label={showPasscode ? '隐藏口令' : '显示口令'}
                  onClick={() => setShowPasscode((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#56655F] hover:text-[#162B25]"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#162B25]">确认管理员口令</label>
                <input
                  type={showPasscode ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="请再次输入管理员口令"
                  className="w-full rounded-lg border border-[#D8DDD7] bg-white px-3.5 py-2.5 text-sm text-[#162B25] focus:border-[#25604D]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] rounded-lg bg-[#162B25] text-[#F8F6F1] text-sm font-semibold hover:bg-[#25604D] disabled:opacity-50 press-tactile"
            >
              {submitting
                ? '正在验证...'
                : needsSetup
                  ? '完成初始化并进入运营后台'
                  : '验证并登录运营后台'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
