import React, { useState, useMemo } from 'react';
import type { Player, Item } from '../game/types';
import { getWeapons, getConsumables, getDetectors } from '../game/entities';
import { equipItem } from '../game/state';
import { playUIClick } from '../game/audio';

interface LoadoutScreenProps {
    player: Player;
    onPlayerUpdate: (player: Player) => void;
    onStartMission: () => void;
}

const LoadoutScreen: React.FC<LoadoutScreenProps> = ({ player, onPlayerUpdate, onStartMission }) => {
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

    const weapons = useMemo(() => getWeapons(), []);
    const consumables = useMemo(() => getConsumables(), []);
    const detectors = useMemo(() => getDetectors(), []);

    const getArmoryItems = (): Item[] => {
        if (!selectedSlot) return [...weapons, ...consumables, ...detectors];
        if (selectedSlot === 'primary' || selectedSlot === 'secondary') return weapons;
        if (selectedSlot.startsWith('cons')) return consumables;
        if (selectedSlot === 'detector') return detectors;
        return [];
    };

    const handleSlotClick = (slot: string) => {
        playUIClick();
        setSelectedSlot(selectedSlot === slot ? null : slot);
    };

    const handleEquip = (item: Item) => {
        if (!selectedSlot) return;
        playUIClick();
        const updated = equipItem(player, item, selectedSlot);
        onPlayerUpdate(updated);
        setSelectedSlot(null);
    };

    const getSlotContent = (item: Item | null): string => {
        return item ? item.name : 'EMPTY';
    };

    return (
        <div className="loadout-overlay">
            <div className="loadout-container terminal-box">
                <div className="loadout-header">&gt; EQUIPMENT LOADOUT_</div>

                <div className="loadout-grid">
                    <div className="loadout-section">
                        <div className="slot-label">PRIMARY WEAPON</div>
                        <div
                            className={`inv-slot ${selectedSlot === 'primary' ? 'selected' : ''}`}
                            onClick={() => handleSlotClick('primary')}
                        >
                            <div className={`slot-item ${!player.primary ? 'empty' : ''}`}>
                                {getSlotContent(player.primary)}
                            </div>
                        </div>
                    </div>

                    <div className="loadout-section">
                        <div className="slot-label">SECONDARY WEAPON</div>
                        <div
                            className={`inv-slot ${selectedSlot === 'secondary' ? 'selected' : ''}`}
                            onClick={() => handleSlotClick('secondary')}
                        >
                            <div className={`slot-item ${!player.secondary ? 'empty' : ''}`}>
                                {getSlotContent(player.secondary)}
                            </div>
                        </div>
                    </div>

                    <div className="loadout-section">
                        <div className="slot-label">CONSUMABLES</div>
                        <div className="consumable-slots">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className={`inv-slot small ${selectedSlot === `cons${i + 1}` ? 'selected' : ''}`}
                                    onClick={() => handleSlotClick(`cons${i + 1}`)}
                                >
                                    <div className={`slot-item ${!player.consumables[i] ? 'empty' : ''}`}>
                                        {getSlotContent(player.consumables[i])}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="loadout-section">
                        <div className="slot-label">DETECTOR</div>
                        <div
                            className={`inv-slot ${selectedSlot === 'detector' ? 'selected' : ''}`}
                            onClick={() => handleSlotClick('detector')}
                        >
                            <div className={`slot-item ${!player.detector ? 'empty' : ''}`}>
                                {getSlotContent(player.detector)}
                            </div>
                        </div>
                    </div>
                </div>

                {selectedSlot && (
                    <div className="loadout-armory">
                        <div className="slot-label">
                            ARMORY — SELECT ITEM FOR {selectedSlot.toUpperCase().replace(/\d/, '')}
                        </div>
                        <div className="armory-grid">
                            {getArmoryItems().map((item) => (
                                <div
                                    key={item.id}
                                    className="armory-item"
                                    onClick={() => handleEquip(item)}
                                    title={item.description}
                                >
                                    <div className="armory-item-name">{item.name}</div>
                                    {item.damage > 0 && (
                                        <div className="armory-item-stat">DMG: {item.damage}</div>
                                    )}
                                    {item.ammoMax > 0 && (
                                        <div className="armory-item-stat">AMMO: {item.ammoMax}</div>
                                    )}
                                    <div className="armory-item-type">{item.damageType.toUpperCase()}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <button className="btn-terminal btn-go loadout-start" onClick={onStartMission}>
                    ▶ START MISSION
                </button>
            </div>
        </div>
    );
};

export default LoadoutScreen;
