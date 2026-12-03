const constants = require('../constants/bestiary.js');
const Logger = require('#root/src/Logger.js');

function getTierThresholds(mob) {
    const bracket = mob.bracketType
        ? constants.BESTIARY_BRACKET_SETS?.[mob.bracketType]?.[mob.bracket]
        : constants.BESTIARY_BRACKETS[mob.bracket];

    return (bracket ?? []).filter((kills) => kills <= mob.cap);
}

function formatBestiaryMob(kills, mob, category) {
    const thresholds = getTierThresholds(mob);
    const totalKills = mob.ids.reduce((total, id) => total + (kills[id] ?? 0), 0);

    const tier = thresholds.filter((threshold) => totalKills >= threshold).length;
    const maxTier = thresholds.length;

    return {
        name: mob.name,
        category,
        kills: totalKills,
        tier,
        maxTier,
        maxKills: mob.cap,
        nextTierKills: tier < maxTier ? thresholds[tier] : null,
        discovered: totalKills > 0
    };
}

function summarise(mobs) {
    return {
        mobs,
        mobsUnlocked: mobs.filter((mob) => mob.discovered).length,
        mobsMaxed: mobs.filter((mob) => mob.tier === mob.maxTier).length,
        tiersUnlocked: mobs.reduce((total, mob) => total + mob.tier, 0),
        totalTiers: mobs.reduce((total, mob) => total + mob.maxTier, 0)
    };
}

function getBestiary(userProfile) {
    try {
        const kills = userProfile?.bestiary?.kills;
        if (kills === undefined) {
            return null;
        }

        const categories = {};
        const allMobs = [];

        for (const category of constants.BESTIARY_CATEGORIES) {
            if (category.subcategories) {
                const subcategories = {};
                for (const sub of category.subcategories) {
                    const mobs = sub.mobs.map((mob) => formatBestiaryMob(kills, mob, `${category.name} - ${sub.name}`));
                    subcategories[sub.id] = { name: sub.name, ...summarise(mobs) };
                    allMobs.push(...mobs);
                }

                const mobs = Object.values(subcategories).flatMap((sub) => sub.mobs);
                categories[category.id] = { name: category.name, subcategories, ...summarise(mobs) };
            } else {
                const mobs = category.mobs.map((mob) => formatBestiaryMob(kills, mob, category.name));
                categories[category.id] = { name: category.name, ...summarise(mobs) };
                allMobs.push(...mobs);
            }
        }

        const { tiersUnlocked, totalTiers } = summarise(allMobs);

        return {
            categories,
            mobs: allMobs,
            tiersUnlocked,
            totalTiers,
            milestone: Math.floor(tiersUnlocked / 10),
            maxMilestone: Math.floor(totalTiers / 10),
            claimedMilestone: userProfile.bestiary?.milestone?.last_claimed_milestone ?? null
        };
    } catch (error) {
        Logger.warnMessage(error);
        return null;
    }
}

module.exports = {
    getBestiary
};
