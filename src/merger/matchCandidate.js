const { normalizePhone } = require("../normalizers/phoneNormalizer");

function normalize(value) {
    if (!value) return "";

    return value
        .toString()
        .trim()
        .toLowerCase();
}

function matchCandidate(csvCandidates, resumeCandidate) {

    if (!csvCandidates || csvCandidates.length === 0) {
        return null;
    }

    let bestCandidate = null;

    let bestScore = -1;

    for (const candidate of csvCandidates) {

        let score = 0;

        const csvEmail =
            normalize(
                candidate.email ||
                candidate.mail ||
                candidate.email_address
            );

        const csvPhone =
            candidate.phone ||
            candidate.mobile ||
            candidate.phone_number;

        const resumeEmail = normalize(resumeCandidate.emails?.[0]);

        const resumePhone = resumeCandidate.phones?.[0];

        const normalizedCsvPhone = normalizePhone(csvPhone);

        const normalizedResumePhone = normalizePhone(resumePhone);

        if (csvEmail && resumeEmail && csvEmail === resumeEmail) {
            score += 100;
        }

        if (normalizedCsvPhone && normalizedResumePhone && normalizedCsvPhone === normalizedResumePhone) {
            score += 80;
        }

        if (score > bestScore) {
            bestScore = score;
            bestCandidate = candidate;
        }
    }

    if (bestScore <= 0) {
        return null;
    }

    return bestCandidate;
}

module.exports = matchCandidate;