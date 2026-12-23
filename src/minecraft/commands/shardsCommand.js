const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getAttributes, costToMax } = require('../../../API/stats/attributes.js');
const { getBazaar } = require('../../../API/functions/getResources.js');
const { getPlayer, replyWithImage, normalise, titleCase, commas } = require('../../contracts/commandReply.js');
const { formatNumber } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const COLOURS = { COMMON: '§f', UNCOMMON: '§a', RARE: '§9', EPIC: '§5', LEGENDARY: '§6' };

function describe(attribute, bazaar) {
    const label = `${attribute.abilityName} (${attribute.displayName}): ${attribute.level}/${attribute.maxLevel}`;
    if (attribute.level === attribute.maxLevel) {
        return `${label} (MAX)`;
    }

    const cost = costToMax(attribute, bazaar);
    const price = cost === null ? 'not enough on bazaar' : `${formatNumber(cost)} instabuy`;
    return `${label} | ${attribute.needed} shards to max (${price})`;
}

class ShardsCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'shards';
        this.aliases = ['attributes', 'attr'];
        this.description = 'Attribute shard progress: !shards [user] [shard or attribute]';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false },
            { name: 'attribute', description: 'Shard or attribute name', required: false }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const args = this.getArgs(message).filter(Boolean);
            const query = args.slice(1).join(' ');
            const { data, name } = await getPlayer(args[0] || username);

            if (!data.profile?.attributes?.stacks) {
                return this.send(`/${channel} ${name} has no attributes on this profile.`);
            }

            const attributes = await getAttributes(data.profile);
            const bazaar = await getBazaar();

            if (query) {
                const wanted = normalise(query);
                const names = (entry) => [normalise(entry.abilityName), normalise(entry.displayName)];
                const exact = attributes
                    .filter((entry) => names(entry).includes(wanted))
                    .sort((a, b) => Number(normalise(b.displayName) === wanted) - Number(normalise(a.displayName) === wanted));
                const matches = exact.length
                    ? exact
                    : attributes.filter((entry) => wanted && names(entry).some((value) => value.includes(wanted)));

                if (matches.length === 0) {
                    return this.send(`/${channel} No attribute or shard called "${query}".`);
                }
                if (matches.length >= 3) {
                    return this.send(`/${channel} "${query}" matches too many items, please be more specific.`);
                }

                return this.send(`/${channel} ${name}'s ${matches.map((entry) => describe(entry, bazaar)).join(', ')}`);
            }

            const unlocked = attributes.filter((entry) => entry.level > 0).length;
            const maxed = attributes.filter((entry) => entry.level === entry.maxLevel).length;
            const cheapest = attributes
                .filter((entry) => entry.level < entry.maxLevel)
                .map((entry) => ({ ...entry, cost: costToMax(entry, bazaar) }))
                .filter((entry) => entry.cost !== null)
                .sort((a, b) => a.cost - b.cost);
            const next = cheapest[0];
            const nextText = next ? ` | Cheapest to max: ${next.abilityName} ${formatNumber(next.cost)}` : '';

            await replyWithImage(
                this,
                channel,
                `${name}'s Attributes: ${unlocked}/${attributes.length} unlocked | ${maxed} maxed${nextText}`,
                `§b${name}'s Attributes:`,
                [
                    `§7Unlocked: §a${unlocked}§7/${attributes.length}`,
                    `§7Maxed: §6${maxed}§7/${attributes.length}`,
                    `§7Shards Fused: §b${commas(data.profile.shards?.fused ?? 0)}`,
                    '§f',
                    ...Object.entries(COLOURS).map(([rarity, colour]) => {
                        const group = attributes.filter((entry) => entry.rarity === rarity);
                        const done = group.filter((entry) => entry.level === entry.maxLevel).length;
                        return `${colour}${titleCase(rarity)}§7: §a${done}§7/${group.length} maxed`;
                    }),
                    ...(next ? ['§f', '§e§lCheapest to Max §7(instabuy)'] : []),
                    ...cheapest
                        .slice(0, 10)
                        .map(
                            (entry) =>
                                `${COLOURS[entry.rarity]}${entry.abilityName}§7: §a${entry.level}§7/${entry.maxLevel} §8| §f${entry.needed} shards §8| §6${formatNumber(entry.cost)}`
                        )
                ]
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = ShardsCommand;
