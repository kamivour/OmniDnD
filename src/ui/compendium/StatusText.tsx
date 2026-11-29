import { Fragment, useContext, type ReactNode } from 'react';
import { linkStatuses, type StatusSegment } from './status-links';
import { StatusLinkContext } from './status-context';

/** An effect name in running text: underlined, opens that effect's page. */
export function StatusLink({ statusId, children }: { statusId: string; children: ReactNode }) {
  const links = useContext(StatusLinkContext);
  if (!links) return <>{children}</>;
  return (
    <button
      type="button"
      data-status={statusId}
      onClick={() => links.openStatus(statusId)}
      className="inline cursor-pointer rounded-btn p-0 text-left text-inherit underline decoration-accent decoration-dotted underline-offset-4 hover:text-accent"
    >
      {children}
    </button>
  );
}

export function StatusSegments({ segments }: { segments: readonly StatusSegment[] }) {
  return (
    <>
      {segments.map((segment, index) =>
        segment.statusId ? (
          <StatusLink key={index} statusId={segment.statusId}>
            {segment.text}
          </StatusLink>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
}

/** One piece of text with its effect names linked. */
export function StatusText({ text, own = [] }: { text: string; own?: readonly string[] }) {
  return <StatusSegments segments={linkStatuses(text, new Set(own))} />;
}
