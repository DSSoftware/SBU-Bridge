const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getMuseum } = require('../../../API/functions/getMuseum.js');
const { getMuseumProgress } = require('../../../API/stats/museumProgress.js');
const { getPlayer, replyWithImage, titleCase } = require('../../contracts/commandReply.js');
const { formatNumber } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

class MuseumCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'museum';
        this.aliases = [];
        this.description = 'Museum donations and the cheapest coins per XP to donate next.';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const { data, name } = await getPlayer(this.getArgs(message)[0] || username);
            const { museum } = await getMuseum(data.profileData.profile_id, data.uuid);

            if (!museum?.items) {
                return this.send(`/${channel} ${name} has no museum data (empty or API off).`);
            }

            const progress = await getMuseumProgress(museum);
            const { donated, total, categories, cheapest, missing } = progress;
            const next = cheapest[0];
            const nextText = next ? ` | Cheapest next: ${next.name} ${formatNumber(next.price)} (+${next.xp} XP)` : '';
            const shown = Math.min(cheapest.length, 12);

            await replyWithImage(
                this,
                channel,
                `${name}'s Museum: ${donated}/${total} donated${nextText}`,
                `§6${name}'s Museum:`,
                [
                    `§7Donated: §a${donated}§7/${total}`,
                    `§7Value: §6${formatNumber(museum.value ?? 0)}`,
                    '§f',
                    ...categories.map(
                        (category) =>
                            `${category.donated === category.total ? '§6' : '§e'}${titleCase(category.id)}§7: §a${category.donated}§7/${category.total}`
                    ),
                    ...(shown ? ['§f', '§e§lMissing §7(cheapest coins per XP)'] : []),
                    ...cheapest
                        .slice(0, shown)
                        .map(
                            (item) =>
                                `§f${item.name}§7: §6${formatNumber(item.price)} §8| §b+${item.xp} XP §8| §7${formatNumber(item.price / item.xp)}/XP`
                        ),
                    ...(missing > shown ? [`§8+${missing - shown} more missing`] : [])
                ]
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = MuseumCommand;
