const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getProfileNetworth } = require('../../../API/stats/networth.js');
const { getMissingAccessories } = require('../../../API/stats/missingAccessories.js');
const { getPlayer, replyWithImage, commas } = require('../../contracts/commandReply.js');
const { formatNumber } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const COLOURS = {
    COMMON: '§f',
    UNCOMMON: '§a',
    RARE: '§9',
    EPIC: '§5',
    LEGENDARY: '§6',
    MYTHIC: '§d',
    SPECIAL: '§c',
    VERY_SPECIAL: '§c'
};

class MissingCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'missing';
        this.aliases = ['missingacc'];
        this.description = 'Accessories a user is missing, cheapest coins per Magical Power first.';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const { data, name } = await getPlayer(this.getArgs(message)[0] || username);
            const missing = await getMissingAccessories(data.profile);

            if (missing === null) {
                return this.send(`/${channel} ${name} has their Inventory API turned off!`);
            }

            const { priced, unpriced } = missing;
            if (priced.length === 0 && unpriced.length === 0) {
                return this.send(`/${channel} ${name} isn't missing any accessories!`);
            }

            const top = priced
                .slice(0, 3)
                .map((item) => `${item.name} ${formatNumber(item.price)} (+${item.mp})`)
                .join(' | ');
            const hidden = priced.length - Math.min(priced.length, 15) + unpriced.length - Math.min(unpriced.length, 10);

            await replyWithImage(
                this,
                channel,
                `${name}'s Missing Accessories: ${top || `${unpriced.length} with no market price`}`,
                `§a${name}'s Missing Accessories:`,
                [
                    `§7Highest MP: §b${commas(data.profile.accessory_bag_storage?.highest_magical_power ?? 0)}`,
                    '§7Cheapest coins per MP first',
                    '§f',
                    ...priced
                        .slice(0, 15)
                        .map(
                            (item) =>
                                `${COLOURS[item.tier]}${item.name}§7: §6${formatNumber(item.price)} §8| §b+${item.mp} MP`
                        ),
                    ...(unpriced.length ? ['§f', '§7No market price:'] : []),
                    ...unpriced.slice(0, 10).map((item) => `${COLOURS[item.tier]}${item.name} §8| §b+${item.mp} MP`),
                    ...(hidden > 0 ? [`§8+${hidden} more`] : [])
                ]
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = MissingCommand;
