const FROGS = [
    { id: 'COMMON_FROG', name: 'Common Frog' },
    { id: 'TREE_FROG', name: 'Tree Frog' },
    { id: 'LEAP_FROG', name: 'Leap Frog' },
    { id: 'CAVE_FROG', name: 'Cave Frog' },
    { id: 'SEA_FROG', name: 'Sea Frog' },
    { id: 'BULLFROG', name: 'Bullfrog' },
    { id: 'BLESSED_FROG', name: 'Blessed Frog' },
    { id: 'EXPLODING_FROG', name: 'Exploding Frog' },
    { id: 'WETLANDS_FROG', name: 'Wetlands Frog' },
    { id: 'HIGHLANDS_FROG', name: 'Highlands Frog' },
    { id: 'PUDDLE_JUMPER', name: 'Puddle Jumper' },
    { id: 'REALITY_HOPPER', name: 'Reality Hopper' }
];

const TIERS = ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'];

module.exports = (profile) => {
    const completed = new Set(profile?.leveling?.completed_tasks ?? []);

    const totals = { BRONZE: 0, SILVER: 0, GOLD: 0, DIAMOND: 0 };

    const frogs = FROGS.map((frog) => {
        const tiers = {};
        for (const tier of TIERS) {
            tiers[tier] = completed.has(`TROPHY_${frog.id}_${tier}`);
            if (tiers[tier]) totals[tier]++;
        }
        return { ...frog, tiers };
    });

    return {
        total_caught: profile?.player_stats?.items_fished?.trophy_frog ?? 0,
        frog_count: FROGS.length,
        totals,
        frogs
    };
};

module.exports.FROGS = FROGS;
module.exports.TIERS = TIERS;
