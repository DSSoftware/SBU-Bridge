const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getPlayer, replyWithImage, titleCase, commas } = require('../../contracts/commandReply.js');
const Logger = require('#root/src/Logger.js');

class RiftCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'rift';
        this.aliases = [];
        this.description = 'Rift timecharms, enigma souls, Montezuma pieces and motes.';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const { data, name } = await getPlayer(this.getArgs(message)[0] || username);
            const rift = data.profile?.rift;
            const stats = data.profile?.player_stats?.rift ?? {};

            if (!rift || !stats.visits) {
                return this.send(`/${channel} ${name} hasn't visited the Rift on this profile.`);
            }

            const charms = rift.gallery?.secured_trophies ?? [];
            const souls = rift.enigma?.found_souls?.length ?? 0;
            const pieces = rift.dead_cats?.found_cats?.length ?? 0;
            const motes = commas(data.profile.currencies?.motes_purse ?? 0);

            await replyWithImage(
                this,
                channel,
                `${name}'s Rift: Timecharms ${charms.length}/8 | Enigma Souls ${souls} | Montezuma ${pieces}/9 | Motes ${motes}`,
                `§5${name}'s Rift:`,
                [
                    `§7Motes: §d${motes}`,
                    `§7Lifetime Motes: §d${commas(stats.lifetime_motes_earned ?? 0)}`,
                    `§7Visits: §a${commas(stats.visits)}`,
                    '§f',
                    `§7Timecharms: §a${charms.length}§7/8`,
                    ...charms.map((charm) => `§a■ §f${titleCase(charm.type)}`),
                    '§f',
                    `§7Enigma Souls: §a${souls}`,
                    `§7Montezuma Pieces: §a${pieces}§7/9`,
                    `§7Wither Cage Eyes: §a${rift.wither_cage?.killed_eyes?.length ?? 0}`
                ]
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = RiftCommand;
