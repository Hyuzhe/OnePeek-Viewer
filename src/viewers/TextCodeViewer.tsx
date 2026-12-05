import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Code2, Eye, Minus, Plus, Type, WrapText } from "lucide-react";
import { marked } from "marked";
import { sanitizeMarkdownHtml } from "../core/htmlSanitizer";
import type { ViewerProps } from "../core/types";
import { useAsyncResource } from "../core/useAsyncResource";
import { useI18n } from "../i18n";
import { FileBridge } from "../services/fileBridge";
import { BottomToolBar, type BottomToolGroup } from "../components/BottomToolBar";
import { ViewerError, ViewerLoading } from "../components/StatusView";

const MD_EXTS = new Set(["md", "markdown"]);
const LARGE_TEXT_CHAR_THRESHOLD = 120_000;
const UNWRAPPED_WINDOW_LINE_MIN = 1000;
const WRAPPED_PROGRESSIVE_STEP = 2000;
const LINE_OVERSCAN = 40;
const STAGE_TOP_PADDING_PX = 20;

export function TextCodeViewer({ file }: ViewerProps) {
  const { t } = useI18n();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrollRafRef = useRef(0);
  const isMarkdown = MD_EXTS.has(file.ext);
  const isTxt = file.ext === "txt";
  const [rawMode, setRawMode] = useState(false);
  const [readerMode, setReaderMode] = useState(isTxt);
  const [wrap, setWrap] = useState(true);
  const [fontSize, setFontSize] = useState(isTxt ? 17 : 14);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(720);
  const [visibleLineLimit, setVisibleLineLimit] = useState(WRAPPED_PROGRESSIVE_STEP);

  const { data, loading, error } = useAsyncResource(
    () => FileBridge.readText(file.path, 8 * 1024 * 1024),
    [file.path]
  );

  const renderedHtml = useMemo(() => {
    if (!data || !isMarkdown || rawMode) return "";
    return sanitizeMarkdownHtml(marked.parse(data.content, { async: false }) as string);
  }, [data, isMarkdown, rawMode]);

  const dangerousHtml = useMemo(() => ({ __html: renderedHtml }), [renderedHtml]);

  const isPlainOrRaw = !(isMarkdown && !rawMode);
  const largeLines = useMemo(() => {
    if (!data || !isPlainOrRaw || data.content.length <= LARGE_TEXT_CHAR_THRESHOLD) {
      return null;
    }
    return data.content.split(/\r?\n/);
  }, [data, isPlainOrRaw]);

  useEffect(() => {
    setVisibleLineLimit(WRAPPED_PROGRESSIVE_STEP);
    setScrollTop(0);
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
    }
  }, [file.path, rawMode, readerMode, wrap]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let rafId = 0;
    const syncH = () => setViewportHeight(el.clientHeight || 720);
    syncH();
    const obs = new ResizeObserver(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncH);
    });
    obs.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, [loading]);

  useEffect(
    () => () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    },
    []
  );

  const encodingText = data?.encoding ?? "";
  const toolGroups = useMemo<BottomToolGroup[]>(
    () => [
      {
        id: "view",
        label: t("tool.view"),
        icon: <WrapText size={14} />,
        active: wrap || (isTxt && readerMode) || (isMarkdown && rawMode),
        items: [
          {
            kind: "badge",
            key: "encoding",
            text: encodingText,
          },
          ...(isMarkdown
            ? [
                {
                  kind: "action" as const,
                  key: "md-raw",
                  label: rawMode ? t("text.renderPreview") : t("text.viewSource"),
                  icon: rawMode ? <Eye size={14} /> : <Code2 size={14} />,
                  active: !rawMode,
                  dismiss: "instant" as const,
                  onClick: () => setRawMode((r) => !r),
                },
              ]
            : []),
          ...(isTxt
            ? [
                {
                  kind: "action" as const,
                  key: "txt-reader",
                  label: t("text.readerLayout"),
                  icon: <BookOpen size={14} />,
                  active: readerMode,
                  dismiss: "instant" as const,
                  onClick: () => setReaderMode((r) => !r),
                },
              ]
            : []),
          {
            kind: "action",
            key: "wrap",
            label: t("text.wrap"),
            icon: <WrapText size={14} />,
            active: wrap,
            dismiss: "instant",
            onClick: () => setWrap((w) => !w),
          },
        ],
      },
      {
        id: "font",
        label: t("tool.font"),
        icon: <Type size={14} />,
        items: [
          {
            kind: "action",
            key: "font-dec",
            label: t("tool.fontDec"),
            icon: <Minus size={14} />,
            dismiss: "stepper",
            onClick: () => setFontSize((s) => Math.max(11, s - 1)),
          },
          {
            kind: "badge",
            key: "font-size",
            text: `${fontSize}px`,
          },
          {
            kind: "action",
            key: "font-inc",
            label: t("tool.fontInc"),
            icon: <Plus size={14} />,
            dismiss: "stepper",
            onClick: () => setFontSize((s) => Math.min(28, s + 1)),
          },
        ],
      },
    ],
    [encodingText, fontSize, isMarkdown, isTxt, rawMode, readerMode, t, wrap]
  );

  if (loading) return <ViewerLoading message={t("text.loading")} />;
  if (error || !data) {
    return <ViewerError title={t("text.errTitle")} detail={error ?? t("text.unknownErr")} />;
  }

  const useTxtReader = readerMode && isTxt;
  const canWindowUnwrapped = Boolean(
    isPlainOrRaw && !wrap && !useTxtReader && largeLines && largeLines.length > UNWRAPPED_WINDOW_LINE_MIN
  );
  const useProgressiveWrapped = Boolean(
    isPlainOrRaw && (wrap || useTxtReader) && largeLines && largeLines.length > WRAPPED_PROGRESSIVE_STEP
  );

  const handleStageScroll = () => {
    const el = stageRef.current;
    if (!el || scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      const cur = stageRef.current;
      if (!cur) return;
      if (canWindowUnwrapped) {
        setScrollTop(cur.scrollTop);
      }
      if (
        useProgressiveWrapped &&
        largeLines &&
        cur.scrollTop + cur.clientHeight >= cur.scrollHeight - 400
      ) {
        setVisibleLineLimit((prev) =>
          prev >= largeLines.length ? prev : Math.min(largeLines.length, prev + WRAPPED_PROGRESSIVE_STEP)
        );
      }
    });
  };

  const lineHeightPx = Math.round(fontSize * 1.65);
  let textContentNode: React.ReactNode;
  if (isMarkdown && !rawMode) {
    textContentNode = (
      <article
        className="markdown-paper"
        style={{ fontSize }}
        dangerouslySetInnerHTML={dangerousHtml}
      />
    );
  } else if (canWindowUnwrapped && largeLines) {
    const total = largeLines.length;
    const startLine = Math.max(
      0,
      Math.floor(Math.max(0, scrollTop - STAGE_TOP_PADDING_PX) / lineHeightPx) - LINE_OVERSCAN
    );
    const endLine = Math.min(
      total,
      Math.ceil((scrollTop + viewportHeight) / lineHeightPx) + LINE_OVERSCAN
    );
    const topPad = startLine * lineHeightPx;
    const bottomPad = (total - endLine) * lineHeightPx;
    const sliceText = largeLines.slice(startLine, endLine).join("\n");
    textContentNode = (
      <pre
        className="code-block"
        style={{ fontSize, lineHeight: `${lineHeightPx}px` }}
      >
        {topPad > 0 && <div aria-hidden="true" style={{ height: topPad }} />}
        {sliceText}
        {bottomPad > 0 && <div aria-hidden="true" style={{ height: bottomPad }} />}
      </pre>
    );
  } else {
    const bodyText =
      useProgressiveWrapped && largeLines
        ? largeLines.slice(0, visibleLineLimit).join("\n")
        : data.content;
    textContentNode = useTxtReader ? (
      <article className="txt-reader-paper" style={{ fontSize }}>
        {bodyText}
      </article>
    ) : (
      <pre
        className={`code-block ${wrap ? "wrapped" : ""}`}
        style={{ fontSize }}
      >
        {bodyText}
      </pre>
    );
  }

  return (
    <div className="viewer-shell viewer-shell-rel">
      <div ref={stageRef} className="text-scroll-stage" onScroll={handleStageScroll}>
        {textContentNode}
      </div>

      <BottomToolBar groups={toolGroups} />
    </div>
  );
}
