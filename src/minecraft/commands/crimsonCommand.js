const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getPlayer, replyWithImage, titleCase, commas } = require('../../contracts/commandReply.js');
const Logger = require('#root/src/Logger.js');

const DOJO = {
    Force: 'mob_kb',
    Stamina: 'wall_jump',
    Mastery: 'archer',
    Discipline: 'sword_swap',
    Swiftness: 'snake',
    Control: 'lock_head',
    Tenacity: 'fireball'
};
const KUUDRA = { Basic: 'none', Hot: 'hot', Burning: 'burning', Fiery: 'fiery', Infernal: 'infernal' };

class CrimsonCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'crimson';
        this.aliases = ['nether'];
        this.description = 'Crimson Isle faction, reputation, dojo and Kuudra completions.';
        this.options = [
            { name: 'username', description: 'Minecraft username', required: false }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const { data, name } = await getPlayer(this.getArgs(message)[0] || username);
            const nether = data.profile?.nether_island_player_data;

            if (!nether) {
                return this.send(`/${channel} ${name} hasn't been to the Crimson Isle on this profile.`);
            }

            const faction = nether.selected_faction ? titleCase(nether.selected_faction) : 'None';
            const mage = commas(nether.mages_reputation ?? 0);
            const barbarian = commas(nether.barbarians_reputation ?? 0);
            const points = Object.entries(DOJO).map(([test, key]) => [test, nether.dojo?.[`dojo_points_${key}`] ?? 0]);
            const total = commas(points.reduce((sum, [, value]) => sum + value, 0));

            await replyWithImage(
                this,
                channel,
                `${name}'s Crimson Isle: Current Faction: ${faction} | Mage Rep ${mage} | Barb Rep ${barbarian} | Dojo ${total}`,
                `§c${name}'s Crimson Isle:`,
                [
                    `§7Current Faction: §c${faction}`,
                    `§5Mage Rep: §f${mage}`,
                    `§cBarbarian Rep: §f${barbarian}`,
                    '§f',
                    '§6§lDojo',
                    ...points.map(([test, value]) => `§e${test}§7: §f${commas(value)}`),
                    `§7Total: §a${total}`,
                    '§f',
                    '§c§lKuudra Completions',
                    ...Object.entries(KUUDRA).map(
                        ([tier, key]) => `§e${tier}§7: §f${commas(nether.kuudra_completed_tiers?.[key] ?? 0)}`
                    )
                ]
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = CrimsonCommand;
