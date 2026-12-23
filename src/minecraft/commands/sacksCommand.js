const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getItemNames } = require('../../../API/functions/getItemNames.js');
const { getProfileNetworth } = require('../../../API/stats/networth.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const normalise = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const titleCase = (id) =>
    id
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

const describe = (item) =>
    `${item.name} x${item.count.toLocaleString('en-US')} (${item.price === null ? 'no market price' : formatNumber(item.price)})`;

function findItems(items, query) {
    const wanted = normalise(query);
    if (!wanted) return { owned: [] };

    const exact = items.find((item) => normalise(item.name) === wanted);
    if (exact?.count > 0) return { owned: [exact], exact };

    const owned = items
        .filter((item) => item.count > 0)
        .filter((item) => normalise(item.name).includes(wanted) || normalise(item.id).includes(wanted))
        .sort((a, b) => (b.price ?? 0) - (a.price ?? 0));

    return { owned, exact };
}

class SacksCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'sacks';
        this.aliases = ['sack'];
        this.description = "Value of a user's sacks, or of one item in them: !sacks [user] [item]";
        this.options = [
            {
                name: 'username',
                description: 'Minecraft username',
                required: false
            },
            {
                name: 'item',
                description: 'Item name (can contain spaces)',
                required: false
            }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const args = this.getArgs(message).filter(Boolean);
            username = args[0] || username;
            const query = args.slice(1).join(' ');

            const data = await getLatestProfile(username);
            const displayName = formatUsername((await getUsername(data.uuid)) ?? username, data.profileData?.game_mode);

            const counts = data.profile?.inventory?.sacks_counts;
            if (counts === undefined) {
                return this.send(`/${channel} ${displayName} has their Inventory API turned off!`);
            }

            const networth = await getProfileNetworth(data.profileData, data.uuid, { museumMembers: null });
            const sacks = networth.types?.sacks;

            if (!query) {
                return this.send(`/${channel} ${displayName}'s Sacks Value: ${formatNumber(sacks?.total ?? 0)}`);
            }

            const names = await getItemNames();
            const prices = new Map((sacks?.items ?? []).map((item) => [item.id, item]));
            const items = Object.entries(counts).map(([id, count]) => ({
                id,
                count,
                name: prices.get(id)?.name ?? names.get(id) ?? titleCase(id),
                price: prices.get(id)?.price ?? null
            }));

            const { owned, exact } = findItems(items, query);

            if (owned.length === 0) {
                return this.send(`/${channel} ${displayName} has no "${exact?.name ?? query}" in their sacks.`);
            }

            if (owned.length >= 3) {
                return this.send(`/${channel} "${query}" matches too many items, please be more specific.`);
            }

            this.send(`/${channel} ${displayName}'s Sacks: ${owned.map(describe).join(', ')}`);
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = SacksCommand;
