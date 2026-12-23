const config = require('#root/config.js').getConfig();
const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const { hypixelRequest } = require('../../../API/utils/scfAPIHandler.js');
const Logger = require('#root/src/Logger.js');

const auctionValue = (auction) => (auction.bin ? (auction.starting_bid ?? 0) : (auction.bids?.at(-1)?.amount ?? 0));

class AuctionHouseCoopCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'auctioncoop';
        this.aliases = ['ahc', 'ahcoop'];
        this.description = 'Active auctions of the whole coop on the selected profile.';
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
            const displayName = formatUsername((await getUsername(data.uuid)) ?? username, data.profileData?.game_mode);

            const response = await hypixelRequest(
                `https://api.hypixel.net/v2/skyblock/auction?key=${config.API.hypixelAPIkey}&profile=${data.profileData.profile_id}`
            );
            const auctions = (response?.auctions ?? []).filter((auction) => auction.end >= Date.now());

            if (auctions.length === 0) {
                return this.send(`/${channel} ${displayName}'s coop has no active auctions.`);
            }

            const sellers = new Map();
            for (const auction of auctions) {
                const seller = sellers.get(auction.auctioneer) ?? { count: 0, value: 0 };
                seller.count++;
                seller.value += auctionValue(auction);
                sellers.set(auction.auctioneer, seller);
            }

            const members = await Promise.all(
                [...sellers.entries()]
                    .sort(([, a], [, b]) => b.value - a.value)
                    .map(async ([uuid, seller]) => {
                        const name = (await getUsername(uuid).catch(() => null)) ?? uuid.slice(0, 8);
                        return `${name}: ${seller.count} (${formatNumber(seller.value)})`;
                    })
            );

            const total = auctions.reduce((sum, auction) => sum + auctionValue(auction), 0);
            const summary = `${displayName}'s Coop AH: ${auctions.length} auction${auctions.length === 1 ? '' : 's'} totalling ${formatNumber(total)}`;

            this.send(`/${channel} ${summary} | ${members.join(' | ')}`);
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = AuctionHouseCoopCommand;
