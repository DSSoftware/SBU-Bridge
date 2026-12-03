const { getHeartTrees } = require('../functions/neuData.js');

const TREES = {
    hotm: {
        key: 'mining',
        tokenKey: 'mountain',
        core: 'core_of_the_mountain',
        tierTokens: [1, 2, 2, 2, 2, 2, 3, 2, 2, 2],
        coreTokens: { 5: 1, 7: 1, 10: 2 }
    },
    hotf: {
        key: 'foraging',
        tokenKey: 'forest',
        core: 'center_of_the_forest',
        tierTokens: [1, 2, 2, 2, 2, 2, 2, 2],
        coreTokens: { 1: 1, 5: 1 }
    }
};

const slotKey = (key, slot) => (slot > 1 ? `${key}_${slot}` : key);

function getTier(xp, xpTable) {
    let tier = 0;
    let remaining = xp;

    for (const needed of xpTable) {
        if (remaining < needed) {
            return { tier, xpCurrent: remaining, xpForNext: needed };
        }
        remaining -= needed;
        tier++;
    }

    return { tier, xpCurrent: 0, xpForNext: null };
}

function getCurrencies(member, type, slot) {
    if (type === 'hotm') {
        const core = member.mining_core ?? {};
        return ['MITHRIL', 'GEMSTONE', 'GLACITE'].map((id) => {
            const name = id.toLowerCase();
            const available = core[`powder_${name}`] ?? 0;
            const spent = core[slotKey(`powder_spent_${name}`, slot)] ?? 0;
            return { id, ...getHeartTrees().hotm.currencies[id], available, spent, total: available + spent };
        });
    }

    const whispers = member.foraging_core?.whispers ?? {};
    return [
        ['FOREST_WHISPERS', 'forest'],
        ['DESERT_WHISPERS', 'desert']
    ].map(([id, key]) => {
        const total = whispers[key]?.total ?? 0;
        const spent = whispers[key]?.[slot]?.spent ?? 0;
        return { id, ...getHeartTrees().hotf.currencies[id], available: Math.max(0, total - spent), spent, total };
    });
}

function getHeartTree(member, type) {
    const config = TREES[type];
    const data = getHeartTrees()[type];
    const skillTree = member?.skill_tree;

    const xp = skillTree?.experience?.[config.key] ?? 0;
    if (!skillTree || xp <= 0) {
        return null;
    }

    const slot = skillTree.selected_skill_tree_slot?.[config.key] ?? 1;
    const nodes = skillTree.nodes?.[slotKey(config.key, slot)] ?? skillTree.nodes?.[config.key] ?? {};
    const { tier, xpCurrent, xpForNext } = getTier(xp, data.xp);

    const coreLevel = nodes[config.core] ?? 0;
    const coreMax = data.perks[config.core]?.maxLevel ?? 0;

    const tokensTotal =
        config.tierTokens.slice(0, tier).reduce((sum, tokens) => sum + tokens, 0) +
        Object.entries(config.coreTokens).reduce(
            (sum, [level, tokens]) => sum + (coreLevel >= Number(level) ? tokens : 0),
            0
        ) +
        (type === 'hotm' && member.mining_core?.retroactive_tier2_token ? 1 : 0);
    const tokensSpent = skillTree.tokens_spent?.[slotKey(config.tokenKey, slot)] ?? 0;

    const abilityId = skillTree.selected_ability?.[slotKey(config.key, slot)];

    const slots = Object.entries(data.perks)
        .map(([id, perk]) => ({
            id,
            ...perk,
            level: nodes[id] ?? 0,
            enabled: nodes[`toggle_${id}`] !== false,
            isCore: id === config.core
        }))
        .sort((a, b) => a.tier - b.tier || a.column - b.column);

    const perks = slots.filter((perk) => !perk.isCore && perk.level > 0);

    return {
        type,
        slot,
        xp,
        tier,
        maxTier: data.maxTier,
        xpCurrent,
        xpForNext,
        core: { name: data.perks[config.core]?.name, level: coreLevel, maxLevel: coreMax },
        tokens: { spent: tokensSpent, total: tokensTotal },
        ability: abilityId ? (data.perks[abilityId]?.name ?? abilityId) : null,
        currencies: getCurrencies(member, type, slot),
        perks,
        slots
    };
}

module.exports = { getHeartTree };
