const Ajv = require("ajv");

function buildSchema(config) {
    const properties = {};
    const required = [];
    for (const field of config.fields) {
        properties[field.path] = {};
        if (field.required) {
            required.push(field.path);
        }
    }
    if (config.include_confidence) {
        properties.confidence = {
            type: "number"
        };
    }
    if (config.include_provenance) {
        properties.provenance = {
            type: "array"
        };
    }

    return {
        type: "object",
        properties,
        required,
        additionalProperties: false
    };
}

function validateOutput(
    output,
    config
) {
    const ajv = new Ajv();

    const schema = buildSchema(config);

    const validate = ajv.compile(schema);

    if (Array.isArray(output)) {
        for (let index = 0; index < output.length; index++) {
            const valid = validate(output[index]);
            if (!valid) {
                const errors =
                    validate.errors
                    .map(
                        e =>
                        `item[${index}]${e.instancePath} ${e.message}`
                    )
                    .join("\n");

                throw new Error(
                    `Validation Failed\n${errors}`
                );
            }
        }
        return true;
    }

    const valid = validate(output);

    if (!valid) {
        const errors =
            validate.errors
            .map(
                e =>
                `${e.instancePath} ${e.message}`
            )
            .join("\n");

        throw new Error(
            `Validation Failed\n${errors}`
        );
    }
    return true;
}

module.exports = validateOutput;