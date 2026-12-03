const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getMiscData } = require('../../../API/functions/neuData.js');
const Logger = require('#root/src/Logger.js');

const RARITY_ORDER = ['UNCOMMON', 'RARE', 'LEGENDARY', 'MYTHIC', 'SPECIAL'];
const RARITY_SHORT = { UNCOMMON: 'U', RARE: 'R', LEGENDARY: 'L', MYTHIC: 'M', SPECIAL: 'S' };

class VisitorCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'visitor';
        this.aliases = ['visitors', 'vis'];
        this.description = 'Garden visitor stats: visitors served, unique visitors and how many of each rarity.';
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

            const data = await getLatestProfile(username, { garden: true });
            username = formatUsername(username, data.profileData?.game_mode);

            const commissions = data.garden?.commission_data;
            if (!commissions) {
                return this.send(`/${channel} ${username} hasn't unlocked the Garden on this profile.`);
            }

            const { gardenVisitors } = getMiscData();
            const completed = commissions.completed ?? {};
            const totalVisitors = Object.keys(gardenVisitors).length;

            const served = {};
            const available = {};
            for (const [visitor, rarity] of Object.entries(gardenVisitors)) {
                available[rarity] = (available[rarity] ?? 0) + 1;
                if ((completed[visitor] ?? 0) > 0) {
                    served[rarity] = (served[rarity] ?? 0) + 1;
                }
            }

            const byRarity = RARITY_ORDER.filter((rarity) => available[rarity])
                .map((rarity) => `${RARITY_SHORT[rarity]} ${served[rarity] ?? 0}/${available[rarity]}`)
                .join(', ');

            this.send(
                `/${channel} ${username}'s Visitors: ${formatNumber(commissions.total_completed ?? 0)} served | Unique: ${
                    commissions.unique_npcs_served ?? 0
                }/${totalVisitors} (${byRarity})`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = VisitorCommand;
