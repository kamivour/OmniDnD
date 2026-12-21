import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, Outlet, useNavigate, useParams } from 'react-router';
import { useStore } from 'zustand';
import { characterStore } from '../../state/character-store';
import { CommandNotes, CommandProvider } from '../commands/CommandProvider';
import { PlaceholderScreen } from '../screens/PlaceholderScreen';
import { ConcentrationSaveBanner } from '../health/ConcentrationSaveBanner';
import { HitFollowUpBanner } from '../health/HitFollowUpBanner';
import { RestProvider } from '../rest/RestProvider';
import { BottomNav } from './BottomNav';
import { HudBar } from './HudBar';
import { SideNav } from './SideNav';
import { DetailPanel, DetailProvider } from './DetailPanel';
import { CharacterToolbar } from '../log/CharacterLog';
import { DiceTray } from '../dice/DiceTray';
import { useTourAutostart } from '../tutorial/useTour';
import { PartyCharacterView } from '../party/PartyCharacterView';
import { DmEditBanner } from '../party/DmEditBanner';
import { activeDmSession, loadDmEdits, useDmEdits } from '../../state/dm-edits';

/** Character screens: sidebar (≥ 640 px) or bottom nav (< 640 px), sticky HUD, screen in the middle. */
export function AppFrame() {
  const { characterId } = useParams();
  const navigate = useNavigate();
  const character = useStore(characterStore, (store) =>
    characterId && Object.hasOwn(store.characters, characterId)
      ? store.characters[characterId]
      : undefined,
  );
  const partyCampaign = character?.build.partyOwner ? character.build.campaignId : undefined;
  const previous = useRef({ id: characterId, existed: !!character, partyCampaign });
  const frame = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const characterExists = character !== undefined;
  const dmEdit = activeDmSession(useDmEdits(), characterId);
  useEffect(() => {
    if (character?.build.partyOwner) void loadDmEdits();
  }, [character?.build.partyOwner]);
  useLayoutEffect(() => {
    if (!frame.current || !header.current) return;
    const update = () =>
      frame.current?.style.setProperty(
        '--character-header-height',
        `${header.current?.getBoundingClientRect().height ?? 0}px`,
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header.current);
    return () => observer.disconnect();
  }, [characterId, characterExists]);
  useEffect(() => {
    if (previous.current.id === characterId && previous.current.existed && !character) {
      const campaignId = previous.current.partyCampaign;
      const campaign = campaignId && characterStore.getState().campaigns[campaignId];
      navigate(
        campaign && campaign.shared ? `/campaigns/${encodeURIComponent(campaign.id)}/party` : '/',
        { replace: true },
      );
    }
    previous.current = { id: characterId, existed: !!character, partyCampaign };
  }, [characterId, character, navigate, partyCampaign]);
  useTourAutostart('character', characterExists && !character?.build.partyOwner);
  if (!character)
    return (
      <main>
        <PlaceholderScreen title="Character not found" />
        <p className="text-center">
          <Link to="/" className="text-accent">
            All campaigns
          </Link>
        </p>
      </main>
    );
  if (character.build.partyOwner && !dmEdit) return <PartyCharacterView />;
  return (
    <DetailProvider key={characterId}>
      <CommandProvider characterId={character.build.id}>
        <RestProvider>
          <div className="flex min-h-dvh">
            <SideNav />
            <div ref={frame} className="flex min-w-0 flex-1 flex-col">
              <div ref={header} className="omni-bar sticky top-0 z-20 bg-bg">
                {dmEdit && <DmEditBanner session={dmEdit} />}
                <HudBar />
                <ConcentrationSaveBanner />
                <HitFollowUpBanner />
                <CharacterToolbar />
              </div>
              <div className="flex min-w-0 flex-1">
                <main
                  id="character-workspace"
                  tabIndex={-1}
                  className="@container min-w-0 flex-1 pb-20 sm:pb-0"
                >
                  <CommandNotes />
                  <Suspense fallback={null}>
                    <Outlet />
                  </Suspense>
                </main>
                <DetailPanel />
              </div>
            </div>
          </div>
          <BottomNav />
          <DiceTray />
        </RestProvider>
      </CommandProvider>
    </DetailProvider>
  );
}
