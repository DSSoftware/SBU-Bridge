const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getCataXpItems } = require('../../../API/stats/cataXpItems.js');
const { getElection } = require('../../../API/functions/getElection.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const xp_tables = require('../../../API/constants/xp_tables.js');
const Logger = require('#root/src/Logger.js');

const FLOOR_BASE_XP = { m1: 15_000, m2: 20_000, m3: 35_000, m4: 55_000, m5: 70_000, m6: 100_000, m7: 300_000 };

const MAYOR_BOOST = { Derpy: 1.5, Aura: 1.5 };

const CLASS_PERKS = {
    healer: 'heart_of_gold',
    mage: 'cold_efficiency',
    berserk: 'unbridled_rage',
    archer: 'toxophilite',
    tank: 'diamond_in_the_rough'
};
const CLASSES = Object.keys(CLASS_PERKS);
const MAX_RUNS = 15_000;
const GRADUATE_SHARD_COSTS = [1, 1, 2, 2, 3, 3, 4, 4, 5, 7];

const CUMULATIVE_XP = xp_tables.catacombs.reduce((acc, xp) => [...acc, (acc.at(-1) ?? 0) + xp], []);

function graduateLevel(shards) {
    let total = 0;
    return GRADUATE_SHARD_COSTS.filter((cost) => (total += cost) <= shards).length;
}

function classLevel(experience) {
    const level = CUMULATIVE_XP.filter((xp) => experience >= xp).length;
    if (level >= CUMULATIVE_XP.length) return CUMULATIVE_XP.length;

    const previous = level === 0 ? 0 : CUMULATIVE_XP[level - 1];
    return level + (experience - previous) / (CUMULATIVE_XP[level] - previous);
}

function classAverage(experience, target) {
    return CLASSES.reduce((total, name) => total + Math.min(classLevel(experience[name]), target), 0) / CLASSES.length;
}

class RunsTillClassAverageCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'runstillclassavg';
        this.aliases = ['rtca', 'runstillca'];
        this.description = 'Master Mode runs needed to reach a class average: !rtca [user] [m1-m7] [target 1-50].';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false },
            { name: 'floor', description: 'Floor (m1-m7, default m7)', required: false },
            { name: 'target', description: 'Target class average (1-50, default 50)', required: false }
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

            const target = Number.parseInt(args[2] ?? '50', 10);
            if (!Number.isInteger(target) || target < 1 || target > 50) {
                return this.send(`/${channel} Target class average must be a whole number from 1 to 50.`);
            }

            const data = await getLatestProfile(username);
            username = formatUsername(username, data.profileData?.game_mode);

            const playerClasses = data.profile?.dungeons?.player_classes;
            if (!playerClasses) {
                return this.send(`/${channel} ${username} has never played dungeons.`);
            }

            const election = await getElection().catch(() => null);
            const mayorBoost = MAYOR_BOOST[election?.mayor?.name] ?? 1;
            const items = await getCataXpItems(data.profile);
            const graduateShards = data.profile.attributes?.stacks?.catacombs_graduate ?? 0;
            const graduateBonus = graduateLevel(graduateShards) * 0.02;

            const perks = data.profile?.player_data?.perks ?? {};
            const experience = {};
            const boost = {};
            for (const name of CLASSES) {
                experience[name] = playerClasses[name]?.experience ?? 0;
                const essenceBonus = Math.min(0.1, (perks[CLASS_PERKS[name]] ?? 0) * 0.02);
                boost[name] =
                    (1 + 2 * items.hecatombBonus + items.scarfBonus + graduateBonus + essenceBonus) * mayorBoost;
            }

            if (classAverage(experience, target) >= target) {
                return this.send(`/${channel} ${username} already has a class average of ${target}!`);
            }

            const xpPerRun = FLOOR_BASE_XP[floor];
            const runsByClass = Object.fromEntries(CLASSES.map((name) => [name, 0]));
            let runs = 0;

            while (classAverage(experience, target) < target) {
                if (++runs > MAX_RUNS) {
                    return this.send(
                        `/${channel} ${username} needs more than ${formatNumber(MAX_RUNS)} ${floor.toUpperCase()} runs to reach class average ${target}.`
                    );
                }

                for (const name of CLASSES) {
                    experience[name] += xpPerRun * 0.25 * boost[name];
                }

                const played = CLASSES.reduce((lowest, name) =>
                    experience[name] < experience[lowest] ? name : lowest
                );
                experience[played] += xpPerRun * 0.75 * boost[played];
                runsByClass[played]++;
            }

            const split = CLASSES.filter((name) => runsByClass[name] > 0)
                .map((name) => `${name[0].toUpperCase()}${name.slice(1)} ${formatNumber(runsByClass[name])}`)
                .join(' | ');

            this.send(
                `/${channel} ${username} needs ~${formatNumber(runs)} ${floor.toUpperCase()} runs to reach class average ${target} (${split})`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = RunsTillClassAverageCommand;
