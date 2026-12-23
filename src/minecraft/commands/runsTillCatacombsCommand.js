const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getCataXpItems } = require('../../../API/stats/cataXpItems.js');
const { getElection } = require('../../../API/functions/getElection.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const xp_tables = require('../../../API/constants/xp_tables.js');
const Logger = require('#root/src/Logger.js');

const FLOOR_BASE_XP = { m1: 15_000, m2: 20_000, m3: 35_000, m4: 55_000, m5: 70_000, m6: 100_000, m7: 300_000 };
const MAYOR_BOOST = { Derpy: 1.5, Aura: 1.59 };

const xpForLevel = (level) => xp_tables.catacombs.slice(0, level).reduce((total, xp) => total + xp, 0);

class RunsTillCatacombsCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'runstillcata';
        this.aliases = ['rtc'];
        this.description = 'Master Mode runs needed to reach a Catacombs level: !rtc [user] [m1-m7] [level 1-50].';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false },
            { name: 'floor', description: 'Floor (m1-m7, default m7)', required: false },
            { name: 'level', description: 'Target Catacombs level (1-50, default 50)', required: false }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const args = this.getArgs(message).filter(Boolean);
            username = args[0] || username;

            const floor = (args[1] ?? 'm7').toLowerCase();
            if (!(floor in FLOOR_BASE_XP)) {
                return this.send(`/${channel} Invalid floor "${floor}". Use m1-m7.`);
            }

            const target = Number(args[2] ?? 50);
            if (!Number.isInteger(target) || target < 1 || target > 50) {
                return this.send(`/${channel} Target Catacombs level must be a whole number from 1 to 50.`);
            }

            const data = await getLatestProfile(username);
            const displayName = formatUsername((await getUsername(data.uuid)) ?? username, data.profileData?.game_mode);

            const experience = data.profile?.dungeons?.dungeon_types?.catacombs?.experience;
            if (experience === undefined) {
                return this.send(`/${channel} ${displayName} has never played dungeons.`);
            }

            const needed = xpForLevel(target) - experience;
            if (needed <= 0) {
                return this.send(`/${channel} ${displayName} is already Catacombs ${target}!`);
            }

            const election = await getElection().catch(() => null);
            const mayorBoost = MAYOR_BOOST[election?.mayor?.name] ?? 1;
            const completions =
                data.profile.dungeons.dungeon_types.master_catacombs?.tier_completions?.[floor.slice(1)] ?? 0;
            const completionBoost = completions >= 5 ? 1.5 : 1;
            const items = await getCataXpItems(data.profile);
            const xpPerRun = Math.round(
                FLOOR_BASE_XP[floor] * (1 + items.ringBonus + items.hecatombBonus) * completionBoost * mayorBoost
            );
            const runs = Math.ceil(needed / xpPerRun);

            this.send(
                `/${channel} ${displayName} needs ~${runs.toLocaleString('en-US')} ${floor.toUpperCase()} runs to reach Catacombs ${target} (${formatNumber(needed)} XP left, ${formatNumber(xpPerRun)} per run)`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = RunsTillCatacombsCommand;
