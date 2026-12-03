const { ProfileNetworthCalculator } = require('skyhelper-networth');
const { getMuseum } = require('../functions/getMuseum.js');

async function getProfileNetworth(profileData, uuid, options = {}) {
    const member = profileData?.members?.[uuid];
    if (member == null) {
        throw 'Player is not a member of this profile.';
    }

    let museumMembers = options.museumMembers;
    if (museumMembers === undefined) {
        museumMembers = await getMuseum(profileData.profile_id, uuid)
            .then((museum) => museum?.museumData ?? null)
            .catch(() => null);
    }
    const museum = museumMembers?.[uuid] ?? null;

    const coopBank = profileData?.banking?.balance ?? null;
    const includeCoopBank = options.includeCoopBank ?? true;

    const calculator = new ProfileNetworthCalculator(member, museum, includeCoopBank ? (coopBank ?? 0) : 0);
    const result = await calculator.getNetworth();

    return {
        networth: result.networth,
        unsoulboundNetworth: result.unsoulboundNetworth,
        noInventory: result.noInventory,
        purse: result.purse,
        coopBank,
        personalBank: member.profile?.bank_account ?? null,
        museum: museum ? (result.types?.museum?.total ?? 0) : null,
        pets: result.types?.pets?.total ?? 0,
        types: result.types
    };
}

module.exports = { getProfileNetworth };
