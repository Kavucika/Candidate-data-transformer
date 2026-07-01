function getValue(obj, path) {

    if (!path) {
        return null;
    }

    const parts =
        path
        .replace(/\[(\d+)\]/g, ".$1")
        .split(".");

    let current = obj;

    for (const part of parts) {
        if (current == null) {
            return null;
        }
        current = current[part];
    }
    return current;
}

function applyMissing(
    output,
    field,
    mode
) {
    if (mode === "omit") {
        return;
    }
    if (mode === "error") {
        throw new Error(
            `Missing field: ${field}`
        );
    }
    output[field] =
        null;
}
function applyConfig(
    profile,
    config
) {
    const output = {};
    for (const field of config.fields) {
        const outputField = field.path;
        const sourceField =
            field.from ||
            field.path;

        const value =
            getValue(
                profile,
                sourceField
            );

        if (value === null || value === undefined) {
            applyMissing(
                output,
                outputField,
                config.on_missing
            );
            continue;
        }
        output[outputField] = value;
    }
    if (config.include_confidence) {
        output.confidence = profile.overall_confidence;
    }

    if (config.include_provenance) {
        output.provenance = profile.provenance;
    }
    return output;
}

module.exports = applyConfig;