import { Crown, ExternalLink, Lock } from "lucide-react";
import type { ViewerProps } from "../core/types";
import { getViewerBadge, resolveFormatGuideSlug, resolveViewer } from "../core/viewerRegistry";
import { useI18n } from "../i18n";
import { FileBridge } from "../services/fileBridge";

// Handoff card rendered when opening extended formats in Community Edition
export function ProUpgradeView({ file, onGoHome }: ViewerProps) {
  const { t, locale } = useI18n();
  const descriptor = resolveViewer(file.ext);
  const badge = getViewerBadge(descriptor.kind);
  const slug = resolveFormatGuideSlug(file.ext, descriptor.guideSlug);
  const prefix = locale === "zh" ? "https://onepeek.top/zh" : "https://onepeek.top";
  const targetUrl = slug ? `${prefix}/open/${slug}/` : `${prefix}/download/`;

  return (
    <div className="pro-locked-view">
      <div className="pro-locked-card">
        <div className="pro-locked-icon">
          <Lock size={26} />
        </div>
        <div className="pro-locked-badge">
          {locale === "zh" ? `${badge} · 官方免费版支持` : `${badge} · Free in Official OnePeek`}
        </div>
        <h2>{file.name}</h2>
        <p>
          {locale === "zh"
            ? `当前 GitHub 开源社区版仅包含轻量看图、PDF、网页、代码、音视频与压缩包。前往官网下载 OnePeek 官方正式版，即可永久免费预览「${badge}」等全部 120+ 格式（无损改字、拼图、3D 修复报价等增值工具支持 7 天免费试用）。`
            : `OnePeek Community (GPLv3) includes images, PDF, HTML, Markdown/code, media, and archives. Download the official free OnePeek release to preview ${badge} and all 120+ formats permanently for free (with optional Pro editing & export tools).`}
        </p>
        <div className="pro-locked-actions">
          <button
            className="primary-btn"
            onClick={() => void FileBridge.openExternalUrl(targetUrl)}
          >
            <Crown size={15} />
            <span>{locale === "zh" ? "下载官方免费版查看此格式" : "Open Free in Official OnePeek"}</span>
            <ExternalLink size={12} />
          </button>
          {onGoHome && (
            <button className="icon-btn" onClick={onGoHome}>
              <span>{t("common.backHome")}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
