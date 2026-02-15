import { useState, useCallback } from 'react';
import type { GameScreen, MissionNode, MissionResult, Player } from './game/types';
import { createInitialPlayer } from './game/state';
import { generateMissions } from './game/entities';
import { resumeAudio } from './game/audio';
import TitleScreen from './components/TitleScreen';
import MapView from './components/MapView';
import MissionBriefing from './components/MissionBriefing';
import LoadoutScreen from './components/LoadoutScreen';
import FPSView from './components/FPSView';
import MissionComplete from './components/MissionComplete';
import './index.css';

function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [player, setPlayer] = useState<Player>(createInitialPlayer());
  const [missions, setMissions] = useState<MissionNode[]>([]);
  const [selectedMission, setSelectedMission] = useState<MissionNode | null>(null);
  const [missionResult, setMissionResult] = useState<MissionResult | null>(null);
  const [showBriefing, setShowBriefing] = useState(false);

  const handleStart = useCallback(() => {
    resumeAudio();
    const m = generateMissions(player.level);
    setMissions(m);
    setScreen('WORLD_MAP');
  }, [player.level]);

  const handleSelectMission = useCallback((mission: MissionNode) => {
    setSelectedMission(mission);
    setShowBriefing(true);
  }, []);

  const handleAcceptMission = useCallback(() => {
    setShowBriefing(false);
    setScreen('LOADOUT');
  }, []);

  const handleDeclineMission = useCallback(() => {
    setShowBriefing(false);
    setSelectedMission(null);
  }, []);

  const handleStartMission = useCallback(() => {
    setScreen('FPS_ACTION');
  }, []);

  const handleMissionComplete = useCallback((result: MissionResult) => {
    setMissionResult(result);
    setScreen('MISSION_COMPLETE');
  }, []);

  const handleReturnToHub = useCallback(() => {
    setMissionResult(null);
    setSelectedMission(null);
    const m = generateMissions(player.level);
    setMissions(m);
    setScreen('WORLD_MAP');
  }, [player.level]);

  return (
    <div className="game-root">
      {screen === 'TITLE' && (
        <TitleScreen onStart={handleStart} />
      )}

      {screen === 'WORLD_MAP' && (
        <>
          <MapView
            missions={missions}
            playerLevel={player.level}
            bankBalance={player.bankBalance}
            onSelectMission={handleSelectMission}
          />
          {showBriefing && selectedMission && (
            <MissionBriefing
              mission={selectedMission}
              onAccept={handleAcceptMission}
              onDecline={handleDeclineMission}
            />
          )}
        </>
      )}

      {screen === 'LOADOUT' && selectedMission && (
        <LoadoutScreen
          player={player}
          onPlayerUpdate={setPlayer}
          onStartMission={handleStartMission}
        />
      )}

      {screen === 'FPS_ACTION' && selectedMission && (
        <FPSView
          player={player}
          mission={selectedMission}
          onPlayerUpdate={setPlayer}
          onMissionComplete={handleMissionComplete}
        />
      )}

      {screen === 'MISSION_COMPLETE' && missionResult && (
        <MissionComplete
          result={missionResult}
          onReturn={handleReturnToHub}
        />
      )}
    </div>
  );
}

export default App;
