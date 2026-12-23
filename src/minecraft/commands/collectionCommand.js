const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getCollections } = require('../../../API/functions/getResources.js');
const { getPlayer, replyWithImage, normalise } = require('../../contracts/commandReply.js');
const { formatNumber } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

function getProgress(resources, profile) {
    const members = Object.values(profile.members);

    return Object.values(resources).map((category) => ({
        name: category.name,
        rows: Object.entries(category.items).map(([id, item]) => {
            const amount = members.reduce((total, member) => total + (member.collection?.[id] ?? 0), 0);
            return {
                id,
                name: item.name,
                amount,
                tier: item.tiers.filter((tier) => amount >= tier.amountRequired).length,
                max: item.tiers.length
            };
        })
    }));
}

const maxed = (rows) => rows.filter((row) => row.tier === row.max).length;
const rowLine = (row) =>
    `${row.tier === row.max ? '§a' : '§7'}${row.name}§7: §f${formatNumber(row.amount)} §8| ${row.tier === row.max ? '§6' : '§e'}${row.tier}/${row.max}`;
const describe = (row) =>
    `${row.name} Collection: ${formatNumber(row.amount)} | Tier ${row.tier}/${row.max}${row.tier === row.max ? ' (MAX)' : ''}`;

class CollectionCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'collection';
        this.aliases = ['collections', 'col'];
        this.description = 'Collection progress: !collection [user] [item or category]';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false },
            { name: 'item', description: 'Collection or category name', required: false }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const args = this.getArgs(message).filter(Boolean);
            const query = args.slice(1).join(' ');
            const { data, name } = await getPlayer(args[0] || username);

            if (data.profile?.collection === undefined) {
                return this.send(`/${channel} ${name} has their Collection API turned off!`);
            }

            const categories = getProgress(await getCollections(), data.profileData);
            const all = categories.flatMap((category) => category.rows);

            if (query) {
                const wanted = normalise(query);
                const category = categories.find((entry) => normalise(entry.name) === wanted);

                if (category) {
                    const summary = `${name}'s ${category.name} Collections: ${maxed(category.rows)}/${category.rows.length} maxed`;
                    return await replyWithImage(this, channel, summary, `§a${name}'s ${category.name} Collections:`, [
                        `§7Maxed: §a${maxed(category.rows)}§7/${category.rows.length}`,
                        '§f',
                        ...category.rows.map(rowLine)
                    ]);
                }

                const exact = all.find((row) => normalise(row.name) === wanted);
                const matches = exact ? [exact] : all.filter((row) => wanted && normalise(row.name).includes(wanted));

                if (matches.length === 0) {
                    return this.send(`/${channel} No collection called "${query}".`);
                }
                if (matches.length >= 3) {
                    return this.send(`/${channel} "${query}" matches too many items, please be more specific.`);
                }

                return this.send(`/${channel} ${name}'s ${matches.map(describe).join(', ')}`);
            }

            const counts = categories.map((entry) => `${entry.name} ${maxed(entry.rows)}/${entry.rows.length}`);
            const unfinished = all.filter((row) => row.tier < row.max);

            await replyWithImage(
                this,
                channel,
                `${name}'s Collections: ${maxed(all)}/${all.length} maxed | ${counts.join(' | ')}`,
                `§a${name}'s Collections:`,
                [
                    `§7Maxed: §a${maxed(all)}§7/${all.length}`,
                    '§f',
                    ...categories.map(
                        (entry) =>
                            `${maxed(entry.rows) === entry.rows.length ? '§6' : '§e'}${entry.name}§7: §a${maxed(entry.rows)}§7/${entry.rows.length} maxed`
                    ),
                    ...(unfinished.length ? ['§f', '§b§lNot Maxed', ...unfinished.slice(0, 25).map(rowLine)] : []),
                    ...(unfinished.length > 25 ? [`§8+${unfinished.length - 25} more`] : [])
                ]
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = CollectionCommand;
