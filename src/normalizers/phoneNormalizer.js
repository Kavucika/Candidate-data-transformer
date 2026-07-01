const {parsePhoneNumberFromString} = require("libphonenumber-js");

function normalizePhone(phone = "") {
    if (!phone) {
        return null;
    }

    let raw = phone.toString().trim();

    if (/^\d{11}$/.test(raw) && raw.startsWith("91")) {
        raw = `+${raw}`;
    }

    try {
        const parsed = parsePhoneNumberFromString(
                raw,
                "IN"
            );

        if ( parsed &&parsed.isValid()
        ) {
            return parsed.number;
        }
    }
    catch {
    }
    return null;
}

function normalizePhones(phones = []) {
    if (!Array.isArray(phones)) {
        phones = [phones];
    }
    const result = [];

    for (const phone of phones) {
        const normalized = normalizePhone(phone);
        if (normalized) {
            result.push(normalized);
        }
    }
    return [...new Set(result)];
}

module.exports = {
    normalizePhone,
    normalizePhones
};