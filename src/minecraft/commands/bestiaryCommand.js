const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { formatUsername, formatNumber } = require('../../contracts/helperFunctions.js');
const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getBestiary } = require('../../../API/stats/bestiary.js');
const Logger = require('#root/src/Logger.js');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const normalise = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

class BestiaryCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'bestiary';
        this.aliases = ['be'];
        this.description = 'Bestiary of specified user, or progress on one mob.';
        this.options = [
            {
                name: 'username',
                description: 'Minecraft username',
                required: false
            },
            {
                name: 'mob',
                description: 'Mob name (can contain spaces)',
                required: false
            }
        ];
    }

    findMob(mobs, query) {
        const wanted = normalise(query);

        const exact = mobs.filter((mob) => normalise(mob.name) === wanted);
        if (exact.length > 0) return { match: exact[0] };

        for (const test of [(name) => name.startsWith(wanted), (name) => name.includes(wanted)]) {
            const found = mobs.filter((mob) => test(normalise(mob.name)));
            if (found.length === 1) return { match: found[0] };
            if (found.length > 1) return { candidates: found };
        }

        return {};
    }

    formatProgress(mob) {
        if (mob.nextTierKills === null) {
            return `${formatNumber(mob.kills)} kills (Tier ${mob.tier}/${mob.maxTier}, MAXED)`;
        }

        const remaining = mob.nextTierKills - mob.kills;
        return `${formatNumber(mob.kills)} / ${formatNumber(mob.nextTierKills)} (Tier ${mob.tier}/${mob.maxTier}, ${formatNumber(remaining)} to go)`;
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const args = this.getArgs(message).filter(Boolean);

            const requester = username;
            const target = args[0] || username;
            const mobQuery = args.slice(1).join(' ');

            const data = await getLatestProfile(target);
            const displayName = formatUsername(target, data.profileData?.game_mode);

            const bestiary = getBestiary(data.profile);
            if (bestiary === null) {
                return this.send(`/${channel} This player has not yet joined SkyBlock since the bestiary update.`);
            }

            if (bestiary.claimedMilestone !== null && bestiary.claimedMilestone > bestiary.milestone) {
                Logger.warnMessage(
                    `Bestiary data may be outdated: ${target} has claimed milestone ${bestiary.claimedMilestone} but we calculate ${bestiary.milestone}. Run scripts/updateNeuData.js.`
                );
            }

            if (mobQuery) {
                const { match, candidates } = this.findMob(bestiary.mobs, mobQuery);

                if (match) {
                    return this.send(
                        `/${channel} ${displayName}'s ${match.name} Bestiary: ${this.formatProgress(match)}`
                    );
                }

                if (candidates) {
                    const names = candidates
                        .slice(0, 5)
                        .map((mob) => mob.name)
                        .join(', ');
                    const more = candidates.length > 5 ? ` and ${candidates.length - 5} more` : '';
                    return this.send(`/${channel} "${mobQuery}" matches several mobs: ${names}${more}`);
                }

                return this.send(`/${channel} No bestiary mob found matching "${mobQuery}".`);
            }

            const maxedMobs = bestiary.mobs.filter((mob) => mob.tier === mob.maxTier).length;
            this.send(
                `/${channel} ${displayName}'s Bestiary Milestone: ${bestiary.milestone} / ${bestiary.maxMilestone} | Tiers: ${bestiary.tiersUnlocked} / ${bestiary.totalTiers} | Maxed mobs: ${maxedMobs} / ${bestiary.mobs.length}`
            );

            if (target.toLowerCase() !== requester.toLowerCase()) {
                return;
            }

            const closest = bestiary.mobs
                .filter((mob) => mob.discovered && mob.nextTierKills !== null)
                .sort((a, b) => a.nextTierKills - a.kills - (b.nextTierKills - b.kills))
                .slice(0, 5)
                .map((mob) => `${mob.name}: ${mob.kills}/${mob.nextTierKills}`);

            await delay(1000);

            if (closest.length > 0) {
                this.send(`/${channel} Closest to level up: ${closest.join(', ')}`);
            } else {
                this.send(`/${channel} Every discovered bestiary mob is maxed!`);
            }
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error}`);
        }
    }
}

module.exports = BestiaryCommand;
