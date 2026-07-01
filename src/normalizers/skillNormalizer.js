const skillMap = {
    js: "JavaScript",
    javascript: "JavaScript",
    reactjs: "React",
    react: "React",
    node: "Node.js",
    nodejs: "Node.js",
    py: "Python",
    ml: "Machine Learning",
    ai: "Artificial Intelligence"
};

function normalizeSkills(skills = []) {
    const seen = new Set();

    const output = [];

    for (const skill of skills) {
        if (!skill || !skill.name) {
            continue;
        }

        const raw =
            skill.name
            .trim()
            .toLowerCase();

        const normalized =
            skillMap[raw]
            ||
            skill.name.trim();

        const key = normalized.toLowerCase();

        if (seen.has(key)) {
            continue;
        }

        seen.add(key);
        output.push({
            name:normalized,
            confidence:0.90,
            sources: ["resume"]
        });
    }
    return output;
}

module.exports = normalizeSkills;