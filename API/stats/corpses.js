const CORPSES = [
    { id: 'lapis', name: 'Lapis', colour: '§9' },
    { id: 'umber', name: 'Umber', colour: '§6' },
    { id: 'tungsten', name: 'Tungsten', colour: '§7' },
    { id: 'vanguard', name: 'Vanguard', colour: '§b' }
];

const MILESTONES = [
    { lapis: 10 },
    { lapis: 25, umber: 1, tungsten: 1 },
    { lapis: 50, umber: 5, tungsten: 5 },
    { lapis: 100, umber: 10, tungsten: 10, vanguard: 1 },
    { lapis: 250, umber: 25, tungsten: 25, vanguard: 5 },
    { lapis: 500, umber: 50, tungsten: 50, vanguard: 10 },
    { lapis: 1000, umber: 100, tungsten: 100, vanguard: 20 }
];

function getMilestone(looted) {
    let tier = 0;
    while (tier < MILESTONES.length && Object.entries(MILESTONES[tier]).every(([id, n]) => (looted[id] ?? 0) >= n)) {
        tier++;
    }

    const needed = CORPSES.map((corpse) => ({
        name: corpse.name,
        count: Math.max(0, (MILESTONES[tier]?.[corpse.id] ?? 0) - (looted[corpse.id] ?? 0))
    })).filter((corpse) => corpse.count > 0);

    return { tier, max: MILESTONES.length, needed };
}

function getCorpses(member) {
    const looted = member?.glacite_player_data?.corpses_looted ?? {};
    const types = CORPSES.map((corpse) => ({ ...corpse, count: looted[corpse.id] ?? 0 }));

    return {
        types,
        total: types.reduce((sum, corpse) => sum + corpse.count, 0),
        milestone: getMilestone(looted),
        mineshafts: member?.glacite_player_data?.mineshafts_entered ?? 0
    };
}

module.exports = { getCorpses };
