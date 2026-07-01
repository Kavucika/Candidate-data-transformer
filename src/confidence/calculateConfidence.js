const {
    normalizePhone,
    normalizePhones
} = require("../normalizers/phoneNormalizer");

function exists(value) {
    if (value === null || value === undefined) {
        return false;
    }

    if (Array.isArray(value)) {
        return value.length > 0;
    }

    if (typeof value === "string") {
        return value.trim().length > 0;
    }

    return true;
}

function normalizeString(value) {
    if (!value && value !== 0) {
        return "";
    }
    return value.toString().trim().toLowerCase();
}

function normalizeEmails(value) {
    const values = Array.isArray(value)
        ? value
        : value
            ? [value]
            : [];

    return [...new Set(
        values
            .map(normalizeString)
            .filter(Boolean)
    )].sort();
}

function normalizePhonesField(value) {
    const values = Array.isArray(value)
        ? value
        : value
            ? [value]
            : [];

    return normalizePhones(values).sort();
}

function getCsvValue(field, csv) {
    if (!csv) {
        return undefined;
    }

    switch (field) {
        case "full_name":
            return csv.full_name || csv.name || null;
        case "emails":
            return csv.emails || (csv.email ? [csv.email] : []);
        case "phones":
            return csv.phones ||
                (csv.phone ? [csv.phone] : []) ||
                (csv.mobile ? [csv.mobile] : []) ||
                (csv.phone_number ? [csv.phone_number] : []);
        default:
            return csv[field];
    }
}

function same(a, b) {
    return JSON.stringify(a)
        .toLowerCase()
        ===
        JSON.stringify(b)
        .toLowerCase();
}

function hasIntersection(arrayA, arrayB) {
    return arrayA.some(value => arrayB.includes(value));
}

function score(csvValue, resumeValue, field) {
    const normalizedCsv =
        field === "emails"
            ? normalizeEmails(csvValue)
            : field === "phones"
                ? normalizePhonesField(csvValue)
                : field === "full_name"
                    ? normalizeString(csvValue)
                    : csvValue;

    const normalizedResume =
        field === "emails"
            ? normalizeEmails(resumeValue)
            : field === "phones"
                ? normalizePhonesField(resumeValue)
                : field === "full_name"
                    ? normalizeString(resumeValue)
                    : resumeValue;

    const hasCsv = exists(normalizedCsv);
    const hasResume = exists(normalizedResume);

    if (!hasCsv && !hasResume) {
        return 0;
    }

    if (hasCsv && hasResume) {
        if (same(normalizedCsv, normalizedResume)) {
            return 1;
        }
        if (
            Array.isArray(normalizedCsv) &&
            Array.isArray(normalizedResume) &&
            hasIntersection(normalizedCsv, normalizedResume)
        ) {
            return 1;
        }
        return 0.7;
    }

    if (hasResume) {
        return 0.9;
    }

    return 0.8;
}

function calculateConfidence(
    profile,
    csv,
    resume
) {
    const fieldConfidence = {};

    const fields = [
        "full_name",
        "emails",
        "phones",
        "current_company",
        "title",
        "headline",
        "skills",
        "experience",
        "education",
        "years_experience"
    ];

    for (const field of fields) {
        fieldConfidence[field] = score(
            getCsvValue(field, csv),
            resume?.[field],
            field
        );
    }

    const values = Object.values(fieldConfidence).filter(x => x > 0);

    profile.overall_confidence = values.length
        ? Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2))
        : 0;

    profile.field_confidence = fieldConfidence;

    return profile;
}

module.exports = calculateConfidence;