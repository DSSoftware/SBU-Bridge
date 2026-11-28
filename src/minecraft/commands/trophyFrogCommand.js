const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const getTrophyFrogs = require('../../../API/stats/trophyFrogs.js');
const config = require('#root/config.js').getConfig();
const { formatUsername, formatNumber } = require('../../contracts/helperFunctions.js');
const { renderLore } = require('../../contracts/renderItem.js');
const { uploadImage } = require('../../contracts/API/imgurAPI.js');
const Logger = require('#root/src/Logger.js');

const TIER_STYLE = {
    BRONZE: { colour: '§8', label: 'BRONZE' },
    SILVER: { colour: '§7', label: 'SILVER' },
    GOLD: { colour: '§6', label: 'GOLD' },
    DIAMOND: { colour: '§b', label: 'DIAMOND' }
};

class TrophyFrogCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'trophyfrog';
        this.aliases = ['trophyfrogs', 'frogs'];
        this.description = 'Shows Trophy Frog progress.';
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

            const stats = getTrophyFrogs(data.profile);
            const { totals, frog_count: count } = stats;

            if (stats.total_caught === 0 && Object.values(totals).every((n) => n === 0)) {
                throw "Player hasn't caught any trophy frogs.";
            }

            const Name = `§a${username}'s Trophy Frogs:`;
            const Lore = [`§7Total Catches: §a${formatNumber(stats.total_caught)}`, '§f'];

            for (const [tier, style] of Object.entries(TIER_STYLE)) {
                const have = totals[tier];
                const status = have === count ? '§a✔' : '§c✖';
                const num = have === count ? `§a${have}` : `§c${have}`;
                Lore.push(`${style.colour}§l${style.label}: ${status} §7(${num}§7/${count})`);
            }

            Lore.push('§f');

            for (const frog of stats.frogs) {
                const marks = Object.entries(TIER_STYLE)
                    .map(([tier, style]) => (frog.tiers[tier] ? `${style.colour}■` : '§8□'))
                    .join(' ');
                Lore.push(`§a${frog.name}§7: ${marks}`);
            }

            Lore.push('§f');

            const renderedItem = await renderLore(Name, Lore);
            const upload = await uploadImage(renderedItem);

            if (!config.minecraft.commands.integrate_images) {
                this.send(
                    `/${channel} ${username}'s Trophy Frogs: ${totals.BRONZE}/${count} Bronze | ${totals.SILVER}/${count} Silver | ${totals.GOLD}/${count} Gold | ${totals.DIAMOND}/${count} Diamond | Total catches: ${formatNumber(stats.total_caught)}. Full response in Discord.`
                );

                this.sendDiscordFollowup(channel, upload.data.link, [renderedItem]);
                return;
            }

            this.send(`/${channel} ${username}'s Trophy Frog stats: ${upload.data.link}`);
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error}`);
        }
    }
}

module.exports = TrophyFrogCommand;
