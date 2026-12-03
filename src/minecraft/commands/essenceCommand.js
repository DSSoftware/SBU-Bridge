const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const ESSENCE_ORDER = ['WITHER', 'SPIDER', 'UNDEAD', 'DRAGON', 'GOLD', 'DIAMOND', 'ICE', 'CRIMSON'];

const titleCase = (text) => text.charAt(0) + text.slice(1).toLowerCase();

class EssenceCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'essence';
        this.aliases = ['ess'];
        this.description = 'Essence balances of specified user.';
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
            username = this.getArgs(message)[0] || username;

            const data = await getLatestProfile(username);
            username = formatUsername(username, data.profileData?.game_mode);

            const essence = data.profile?.currencies?.essence ?? {};
            const types = [...ESSENCE_ORDER, ...Object.keys(essence).filter((type) => !ESSENCE_ORDER.includes(type))];

            const balances = types
                .map((type) => `${titleCase(type)}: ${formatNumber(essence[type]?.current ?? 0)}`)
                .join(' | ');

            this.send(`/${channel} ${username}'s Essence: ${balances}`);
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = EssenceCommand;
