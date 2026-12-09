import React, { useState } from 'react';
import { CoupleProfile } from '../types';

interface CoupleSpaceViewProps {
  couple: CoupleProfile;
  onUpdateCouple: (updated: Partial<CoupleProfile>) => void;
  onEnterSpace: () => void;
}

export const CoupleSpaceView: React.FC<CoupleSpaceViewProps> = ({
  couple,
  onUpdateCouple,
  onEnterSpace,
}) => {
  const [copied, setCopied] = useState(false);

  const myInitial = (couple.myName || '莹').trim().charAt(0) || '莹';
  const partnerInitial =
    (couple.partnerName || '渊').trim().charAt(0) || '渊';

  const handleCopyCode = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(couple.inviteCode).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="flex-1 px-5 pt-4 flex flex-col justify-between gap-6 lg:px-0">
      <div className="flex flex-col gap-5">
        {/* Couple Connection Visual */}
        <section className="bg-card rounded-2xl p-6 shadow-soft border border-line flex flex-col items-center text-center gap-5">
          <div className="flex items-center justify-center gap-4">
            <div className="flex flex-col items-center gap-1.5">
              <span className="w-14 h-14 rounded-full bg-ink text-card text-lg font-medium inline-flex items-center justify-center">
                {myInitial}
              </span>
              <span className="text-xs font-medium text-ink">
                {couple.myName || '莹莹'}
              </span>
            </div>
            <div className="w-12 border-t border-dashed border-line" />
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`w-14 h-14 rounded-full text-lg font-medium inline-flex items-center justify-center transition-colors ${
                  couple.isBound
                    ? 'bg-sage text-card'
                    : 'bg-subtle border border-dashed border-line text-muted'
                }`}
              >
                {couple.isBound ? partnerInitial : '?'}
              </span>
              <span
                className={`text-xs ${
                  couple.isBound ? 'font-medium text-sage' : 'text-muted'
                }`}
              >
                {couple.isBound
                  ? `${couple.partnerName || '渊渊'} · 已绑定`
                  : '待加入'}
              </span>
            </div>
          </div>

          <div>
            <h1 className="text-base font-semibold text-ink">
              {couple.isBound
                ? `${couple.myName || '莹莹'} & ${couple.partnerName || '渊渊'}的小空间`
                : '建一个两个人的小空间'}
            </h1>
            <p className="text-xs text-muted mt-1 leading-relaxed text-pretty">
              {couple.isBound
                ? '已开启双向同步 · 饮食、点菜与待办实时通知对方'
                : '饮食记录、今晚吃什么、家里待办，都在这里同步。'}
            </p>
          </div>
        </section>

        {/* Nickname & Invite Code */}
        <section className="bg-card rounded-2xl p-4 shadow-soft border border-line flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="myNameInput" className="text-xs text-muted shrink-0">
              你的称呼
            </label>
            <input
              id="myNameInput"
              type="text"
              value={couple.myName}
              onChange={(e) => onUpdateCouple({ myName: e.target.value })}
              className="w-40 text-right rounded-xl bg-subtle border border-line px-3 py-1.5 text-sm text-ink focus:outline-none focus:border-ink/40"
            />
          </div>

          <div className="pt-3 border-t border-subtle flex items-center justify-between gap-3">
            <label
              htmlFor="partnerNameInput"
              className="text-xs text-muted shrink-0"
            >
              对方称呼
            </label>
            <input
              id="partnerNameInput"
              type="text"
              value={couple.partnerName}
              onChange={(e) => onUpdateCouple({ partnerName: e.target.value })}
              className="w-40 text-right rounded-xl bg-subtle border border-line px-3 py-1.5 text-sm text-ink focus:outline-none focus:border-ink/40"
            />
          </div>

          <div className="pt-3 border-t border-subtle flex items-center justify-between gap-3">
            <span className="text-xs text-muted">邀请码</span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-2 font-mono text-xs font-medium text-ink bg-subtle px-3 py-1.5 rounded-full hover:bg-line/50 transition-colors cursor-pointer"
            >
              <span>{couple.inviteCode}</span>
              <span className="text-muted font-sans">
                {copied ? '已复制' : '复制'}
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5 pb-4">
        {couple.isBound ? (
          <>
            <button
              type="button"
              onClick={onEnterSpace}
              className="w-full py-3.5 rounded-full bg-ink text-card text-sm font-medium shadow-soft hover:opacity-90 transition-opacity cursor-pointer"
            >
              回到时间线
            </button>
            <button
              type="button"
              onClick={() => onUpdateCouple({ isBound: false })}
              className="w-full py-3 rounded-full bg-card border border-line text-xs font-medium text-muted text-center hover:text-ink transition-colors cursor-pointer"
            >
              预览未绑定邀请状态
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onUpdateCouple({ isBound: true })}
              className="w-full py-3.5 rounded-full bg-ink text-card text-sm font-medium shadow-soft hover:opacity-90 transition-opacity cursor-pointer"
            >
              发给微信好友一起用
            </button>
            <button
              type="button"
              onClick={onEnterSpace}
              className="w-full py-3 rounded-full bg-card border border-line text-xs font-medium text-muted text-center hover:text-ink transition-colors cursor-pointer"
            >
              先自己逛逛
            </button>
          </>
        )}
      </div>
    </main>
  );
};
