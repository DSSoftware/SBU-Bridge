const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { formatUsername } = require('../../contracts/helperFunctions.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { getCorpses } = require('../../../API/stats/corpses.js');
const { getHeartTree } = require('../../../API/stats/heartTree.js');
const { buildHeartTreeHeader, shortCurrencies } = require('../other/heartTreeLore.js');
const { renderHeartTree } = require('../../contracts/renderHeartTree.js');
const { uploadImage } = require('../../contracts/API/imgurAPI.js');
const config = require('#root/config.js').getConfig();
const Logger = require('#root/src/Logger.js');

const NUCLEUS_CRYSTALS = ['amber_crystal', 'amethyst_crystal', 'jade_crystal', 'sapphire_crystal', 'topaz_crystal'];

class HotmCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'hotm';
        this.aliases = ['heart', 'mining'];
        this.description = "Shows player's Heart of the Mountain (image in Discord).";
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
            username = formatUsername((await getUsername(data.uuid)) ?? username, data.profileData?.game_mode);

            const tree = getHeartTree(data.profile, 'hotm');
            if (tree === null) {
                return this.send(`/${channel} ${username} hasn't unlocked the Heart of the Mountain.`);
            }

            const placed = NUCLEUS_CRYSTALS.map((crystal) => data.profile?.mining_core?.crystals?.[crystal]?.total_placed ?? 0);
            const nucleusRuns = Math.max(Math.min(...placed), data.profile?.leveling?.completions?.NUCLEUS_RUNS ?? 0);
            const corpses = getCorpses(data.profile);
            const header = buildHeartTreeHeader(username, tree, [
                `§7Nucleus Runs: §a${nucleusRuns.toLocaleString('en-US')}`,
                `§7Corpses: ${corpses.types.map((corpse) => `${corpse.colour}${corpse.name} §f${corpse.count.toLocaleString('en-US')}`)
                    .join(' §8| ')}`,
                `§7Corpse Milestone: §a${corpses.milestone.tier}§7/§a${corpses.milestone.max}`
            ]);

            const renderedItem = await renderHeartTree(tree, header);
            const upload = await uploadImage(renderedItem);

            const tierText = tree.xpForNext === null ? `${tree.tier} (MAX)` : `${tree.tier}/${tree.maxTier}`;
            const summary = `${username}'s HOTM: Tier ${tierText} | COTM ${tree.core.level}/${tree.core.maxLevel} | ${shortCurrencies(tree)} | ${nucleusRuns} Nucleus Runs`;

            if (!config.minecraft.commands.integrate_images) {
                this.send(`/${channel} ${summary}. Full response in Discord.`);
                this.sendDiscordFollowup(channel, upload.data.link, [renderedItem]);
                return;
            }

            this.send(`/${channel} ${username}'s Heart of the Mountain: ${upload.data.link}`);
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = HotmCommand;
