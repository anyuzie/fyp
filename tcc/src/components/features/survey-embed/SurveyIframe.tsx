import * as React from 'react';

type SurveyIframeProps = {
  src: string;
  title?: string;
  className?: string;
  height?: number | string;
  width?: number | string;
  sandbox?: string;
  allow?: string;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  iframeRef?: React.Ref<HTMLIFrameElement>;
};

export function SurveyIframe({
  src,
  title = 'Survey',
  className,
  height = '100%',
  width = '100%',
  sandbox = 'allow-scripts allow-same-origin allow-forms',
  allow,
  referrerPolicy = 'strict-origin-when-cross-origin',
  iframeRef,
}: SurveyIframeProps) {
  const resolvedHeight = typeof height === 'number' ? `${height}px` : height;
  const resolvedWidth = typeof width === 'number' ? `${width}px` : width;

  return (
    <iframe
      ref={iframeRef}
      src={src}
      title={title}
      className={className}
      width={resolvedWidth}
      height={resolvedHeight}
      style={{
        border: 'none',
        width: resolvedWidth,
        height: resolvedHeight,
        display: 'block',
      }}
      sandbox={sandbox}
      allow={allow}
      referrerPolicy={referrerPolicy}
      scrolling="yes"
    />
  );
}
