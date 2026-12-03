const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const FLOOR_ALIASES = ['e', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'];

function parseFloor(text) {
    const match = /^(e|entrance|f[0-7]|m[1-7])$/.exec((text ?? '').toLowerCase());
    if (!match) return null;

    const value = match[1];
    if (value === 'e' || value === 'entrance' || value === 'f0') {
        return { label: 'Entrance', type: 'catacombs', tier: 0 };
    }

    return {
        label: value.toUpperCase(),
        type: value.startsWith('m') ? 'master_catacombs' : 'catacombs',
        tier: Number(value.slice(1))
    };
}

function formatTime(ms) {
    if (!ms) return 'N/A';
    const totalSeconds = Math.floor(ms / 1000);
    return `${Math.floor(totalSeconds / 60)}m ${String(totalSeconds % 60).padStart(2, '0')}s`;
}

function scoreRank(score) {
    if (score >= 300) return 'S+';
    if (score >= 270) return 'S';
    if (score >= 230) return 'A';
    if (score >= 160) return 'B';
    if (score >= 100) return 'C';
    return 'D';
}

class FloorsCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'floor';
        this.aliases = FLOOR_ALIASES;
        this.description = 'Stats for one dungeon floor: !f7 [user], !m7 [user] or !floor <f7|m7> [user].';
        this.options = [
            {
                name: 'username',
                description: 'Minecraft username',
                required: false
            }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const args = this.getArgs(message).filter(Boolean);
            const typed = this.getCommandType(message).replace(/^[^a-z0-9]+/, '');

            const floor = typed === 'floor' ? parseFloor(args.shift()) : parseFloor(typed);
            if (floor === null) {
                return this.send(`/${channel} Usage: !f1-!f7, !m1-!m7 or !floor <floor> [username]`);
            }

            username = args[0] || username;

            const data = await getLatestProfile(username);
            username = formatUsername(username, data.profileData?.game_mode);

            const dungeon = data.profile?.dungeons?.dungeon_types?.[floor.type] ?? {};
            const tier = floor.tier;
            const completions = dungeon.tier_completions?.[tier] ?? 0;

            if (completions === 0) {
                return this.send(`/${channel} ${username} hasn't completed ${floor.label} yet.`);
            }

            const bestScore = dungeon.best_score?.[tier] ?? 0;

            this.send(
                `/${channel} ${username}'s ${floor.label}: ${formatNumber(completions)} completions | Best Score: ${bestScore} (${scoreRank(
                    bestScore
                )}) | S+: ${formatTime(dungeon.fastest_time_s_plus?.[tier])} | S: ${formatTime(
                    dungeon.fastest_time_s?.[tier]
                )} | Fastest: ${formatTime(dungeon.fastest_time?.[tier])}`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = FloorsCommand;
