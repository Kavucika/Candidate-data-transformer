function extractResume(text) {
    function emptyResume() {
        return {
            candidate_id: null,
            full_name: null,
            emails: [],
            phones: [],
            location: null,
            links: [],
            headline: null,
            years_experience: null,
            skills: [],
            experience: [],
            education: [],
            provenance: [],
            overall_confidence: 0
        };
    }
    if (!text) {
        return emptyResume();
    }
    const output = emptyResume();

    /*EMAIL*/
    output.emails = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [];
    output.provenance.push({
        field: "emails",
        source: "resume",
        method: "regex"
    });

    /*PHONE*/
    const phoneRegex = /(?:\+91[\s-]?)?[6-9](?:[\s-]?\d){9}/g;
    output.phones =(text.match(phoneRegex) || [] )
        .map(
            x =>
            x.replace(/[^\d+]/g, "")
        );
    output.provenance.push({
        field: "phones",
        source: "resume",
        method: "regex"
    });

    /*LINKS*/
    if (text.includes("LinkedIn")) {
        output.links.push("LinkedIn");
    }
    if (text.includes("Github")) {
        output.links.push("Github");
    }
    if (text.includes("LeetCode")) {
        output.links.push("LeetCode");
    }
    if (text.includes("HackerRank")) {
        output.links.push("HackerRank");
    }

    /*NAME*/
    const lines = text.split("\n").map(x =>x.trim()).filter(Boolean);

    for (const line of lines) {
        const valid =/^[A-Za-z.\s]+$/.test(line);
        
        if (valid && line.length < 35 && !line.includes("@")) {
            output.full_name = line;
            break;
        }
    }
    output.provenance.push({
        field: "full_name",
        source: "resume",
        method: "line_heuristic"
    });

    /*SKILLS*/
    const skillSection =
        text.match(
            /SKILLS([\s\S]*?)(AREA OF INTEREST|CERTIFICATIONS|EXPERIENCE|EDUCATION|SUMMARY|INTERNSHIP|Technical KNOWLEDGE)/i
        );
    if (skillSection) {
        const lines = skillSection[1]
            .split("\n")
            .map(x => x.trim())
            .filter(Boolean);

        output.skills = lines.flatMap(line => {
            const delimiterMatch = line.match(/[:\-]/);
            if (!delimiterMatch) {
                return [];
            }

            const rawSkills = line.slice(delimiterMatch.index + 1).trim();
            const cleanSkills = rawSkills.split(/[({\[]/)[0].trim();
            return cleanSkills
                .split(",")
                .map(s => s.trim())
                .filter(Boolean);
        }).map(name => ({ name }));
    }
    output.provenance.push({
        field: "skills",
        source: "resume",
        method: "section_parser"
    });

    /*EDUCATION*/
    const edu =
        text.match(
            /EDUCATION([\s\S]*?)(PROFESSIONAL EXPERIENCE|TECHNICAL|SKILLS|CERTIFICATIONS|EXPERIENCE|SUMMARY)/i
        );
    if (edu) {
        const block =
            edu[1]
            .split("\n")
            .map(
                x =>
                x.trim()
            )
            .filter(Boolean);

        for (let i = 0;i < block.length;i += 2) {
            output.education.push({
                institution : block[i] || null,
                degree : block[i + 1] || null,
                field : null,
                end_year: block[i] ?.match(/\d{4}/g) ?.pop() || null
            });
        }
    }
    output.provenance.push({
        field: "education",
        source: "resume",
        method: "section_parser"
    });

    /*EXPERIENCE*/
    const exp =
        text.match(
            /EXPERIENCE([\s\S]*?)(LEARNING INTERNSHIPS|SKILLS|CERTIFICATIONS|INTERNSHIPS|EDUCATION|SUMMARY)/i
        );
    if (exp) {
        const block =
            exp[1]
            .split("\n")
            .map(
                x =>
                x.trim()
            )
            .filter(Boolean);

        for (let i = 0;i < block.length;i++) {
            if (block[i].includes("Intern")) {
                output.experience.push({
                    title:block[i],
                    company:block[i + 1] || null,
                    start: null,
                    end: null,
                    summary:block[i + 2] || null
                });
            }
        }
    }
    output.provenance.push({
        field: "experience",
        source: "resume",
        method: "section_parser"
    });

    return output;
}
module.exports = extractResume;