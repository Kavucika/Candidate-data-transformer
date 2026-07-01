const { randomUUID } = require("crypto");
const { normalizePhones } = require("../normalizers/phoneNormalizer");

function addProvenance(
    provenance,
    field,
    source,
    method
) {
    const exists =
        provenance.some(
            p => p.field === field
        );

    if (!exists) {
        provenance.push({
            field,
            source,
            method
        });
    }
}

function mergeProfiles(
    csv,
    resume
) {

    const profile = {
        candidate_id:randomUUID(),
        full_name: null,
        emails: [],
        phones: [],
        location: null,
        links: [],
        headline: null,
        current_company: null,
        title: null,
        years_experience: null,
        skills: [],
        experience: [],
        education: [],
        provenance: [],
        overall_confidence: 0
    };

    /*NAME*/
    profile.full_name =
        resume.full_name ||
        csv?.name ||
        null;

    addProvenance(
        profile.provenance,
        "full_name",
        resume.full_name && csv?.name
            ? "csv+resume"
            : resume.full_name
                ? "resume"
                : "csv",
        "merge"
    );

    /*EMAIL*/
    profile.emails = [
        ...new Set([
            ...(resume.emails || []),
            ...(csv?.email
                ? [csv.email]
                : [])
        ])
    ];

    addProvenance(
        profile.provenance,
        "emails",
        "csv+resume",
        "merge"
    );

    /*PHONE*/
    const csvPhoneValues =
        csv?.phone ||
        csv?.mobile ||
        csv?.phone_number
            ? normalizePhones([
                csv.phone ||
                csv.mobile ||
                csv.phone_number
            ])
            : [];

    profile.phones = [
        ...new Set([
            ...(resume.phones || []),
            ...csvPhoneValues
        ])
    ];

    addProvenance(
        profile.provenance,
        "phones",
        "csv+resume",
        "merge"
    );

    /*CURRENT COMPANY*/
    profile.current_company =
        csv?.current_company ||
        null;

    addProvenance(
        profile.provenance,
        "current_company",
        "csv",
        "merge"
    );

    /*TITLE*/
    profile.title =
        csv?.title ||
        null;

    addProvenance(
        profile.provenance,
        "title",
        "csv",
        "merge"
    );

    /*LOCATION*/
    profile.location =
        csv?.location ||
        null;

    addProvenance(
        profile.provenance,
        "location",
        "csv",
        "merge"
    );

    /*LINKS*/
    profile.links =
        resume.links || [];

    addProvenance(
        profile.provenance,
        "links",
        "resume",
        "merge"
    );

    /*HEADLINE*/
    profile.headline =
        resume.headline ||
        null;

    addProvenance(
        profile.provenance,
        "headline",
        "resume",
        "merge"
    );

    /*YEARS_EXPERIENCE*/
    profile.years_experience =
        csv?.years_experience ||
        resume?.years_experience ||
        null;

    addProvenance(
        profile.provenance,
        "years_experience",
        csv?.years_experience && resume?.years_experience
            ? "csv+resume"
            : csv?.years_experience
                ? "csv"
                : "resume",
        "merge"
    );

    /*SKILLS*/
    profile.skills =
        resume.skills || [];
    addProvenance(
        profile.provenance,
        "skills",
        "resume",
        "section_parser"
    );

    /*EXPERIENCE*/
    profile.experience =
        resume.experience || [];
    addProvenance(
        profile.provenance,
        "experience",
        "resume",
        "section_parser"
    );

    /*EDUCATION*/
    profile.education =
        resume.education || [];

    addProvenance(
        profile.provenance,
        "education",
        "resume",
        "section_parser"
    );

    /*COPY EXTRA PROVENANCE*/
    profile.provenance = [
        ...profile.provenance,
        ...(resume.provenance || [])
    ]
    .filter(
        (x,index,self)=>
            index===
            self.findIndex(
                y=>
                    y.field===x.field
            )
    );

    return profile;
}

module.exports = mergeProfiles;