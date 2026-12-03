const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { formatUsername } = require('../../contracts/helperFunctions.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { getHeartTree } = require('../../../API/stats/heartTree.js');
const { buildHeartTreeHeader, shortCurrencies } = require('../other/heartTreeLore.js');
const { renderHeartTree } = require('../../contracts/renderHeartTree.js');
const { uploadImage } = require('../../contracts/API/imgurAPI.js');
const config = require('#root/config.js').getConfig();
const Logger = require('#root/src/Logger.js');

const commas = (n) => Math.floor(n).toLocaleString('en-US');

function treeGiftLine(treeGifts) {
    const milestones = treeGifts?.milestone_tier_claimed ?? {};
    const gifts = [
        ['FIG', 'Fig', '§a'],
        ['MANGROVE', 'Mangrove', '§a'],
        ['HELIX', 'Helix', '§6']
    ].map(([id, label, colour]) => `${colour}${label} ${commas(treeGifts?.[id] ?? 0)} §8(M${milestones[id] ?? 0})`);

    return `§7Tree Gifts: ${gifts.join('§7, ')}`;
}

class HotfCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'hotf';
        this.aliases = ['forest', 'heartforest'];
        this.description = "Shows player's Heart of the Forest (image in Discord).";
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

            const tree = getHeartTree(data.profile, 'hotf');
            if (tree === null) {
                return this.send(`/${channel} ${username} hasn't unlocked the Heart of the Forest.`);
            }

            const foraging = data.profile?.foraging ?? {};
            const header = buildHeartTreeHeader(username, tree, [
                `${treeGiftLine(foraging.tree_gifts)} §8| §7Hina Chapter §a${foraging.hina?.tasks?.tier_claimed ?? 0}`
            ]);

            const renderedItem = await renderHeartTree(tree, header);
            const upload = await uploadImage(renderedItem);

            const tierText = tree.xpForNext === null ? `${tree.tier} (MAX)` : `${tree.tier}/${tree.maxTier}`;
            const summary = `${username}'s HOTF: Tier ${tierText} | COTF ${tree.core.level}/${tree.core.maxLevel} | ${shortCurrencies(tree)}`;

            if (!config.minecraft.commands.integrate_images) {
                this.send(`/${channel} ${summary}. Full response in Discord.`);
                this.sendDiscordFollowup(channel, upload.data.link, [renderedItem]);
                return;
            }

            this.send(`/${channel} ${username}'s Heart of the Forest: ${upload.data.link}`);
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = HotfCommand;
