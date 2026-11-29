import { useState, type ReactNode } from 'react';
import { Link, useMatch, useNavigate } from 'react-router';
import { registry } from '../../data/registry';
import { entryKind } from '../../engine/catalog';
import { Sheet } from '../components/Sheet';
import { StatusDetail } from './StatusDetail';
import { StatusLinkContext } from './status-context';

/** Default home for effect links: the effect's page in a sheet, with a way into the Compendium. */
export function StatusLinksHost({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<string>();
  const navigate = useNavigate();
  const match = useMatch('/characters/:characterId/*');
  const base = match?.params.characterId
    ? `/characters/${encodeURIComponent(match.params.characterId)}`
    : '';
  const entry = openId ? registry.entries.get(openId) : undefined;
  const status = entry?.kind === 'status' ? entry : undefined;
  const compendium = (id: string) => {
    const kind = entryKind(registry.entries.get(id)!) ?? 'conditions';
    return `${base}/compendium?kind=${kind}&entry=${encodeURIComponent(id)}`;
  };
  return (
    <StatusLinkContext.Provider value={{ openStatus: setOpenId }}>
      {children}
      <Sheet
        open={Boolean(status)}
        onOpenChange={(open) => !open && setOpenId(undefined)}
        title={status?.name ?? 'Effect'}
        description="Condition or effect"
      >
        {status && (
          <div className="flex flex-col gap-3">
            <StatusDetail
              status={status}
              titleInSheet
              onOpen={(id) => {
                setOpenId(undefined);
                void navigate(compendium(id));
              }}
            />
            <Link
              to={compendium(status.id)}
              onClick={() => setOpenId(undefined)}
              className="inline-flex min-h-11 items-center text-sm text-accent underline"
            >
              Open in Compendium
            </Link>
          </div>
        )}
      </Sheet>
    </StatusLinkContext.Provider>
  );
}
