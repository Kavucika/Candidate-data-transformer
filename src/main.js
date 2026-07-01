const { Command } = require("commander");

const detectFile = require("./parsers/fileDetector");
const parseCSV = require("./parsers/csvParser");
const parseResume = require("./parsers/resumeParser");

const extractResume = require("./extractors/resumeExtractor");
const matchCandidate = require("./merger/matchCandidate");

const {normalizePhone,normalizePhones} = require("./normalizers/phoneNormalizer");
const normalizeSkills = require("./normalizers/skillNormalizer");

const mergeProfiles = require("./merger/mergeProfiles");

const calculateConfidence = require("./confidence/calculateConfidence");

const fs = require("fs");

const applyConfig = require("./projection/applyConfig");

const validateOutput = require("./validator/schemaValidator");

const path = require("path");

const program = new Command();

program
.option("--csv <path>")
.option("--resume <paths...>")
.option("--resume-dir <path>")
.option("--config <path>");

program.parse();

const options = program.opts();

function collectPdfFiles(dirPath, results = []) {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
        const entryPath = path.join(dirPath, entry.name);

        if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
            results.push(entryPath);
        }
        else if (entry.isDirectory()) {
            collectPdfFiles(entryPath, results);
        }
    }
    return results;
}

function ensureOutputDirectory(outputDir) {
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
}

function getNextResultPath(outputDir) {
    const files = fs.readdirSync(outputDir, { withFileTypes: true });
    let maxIndex = 0;

    for (const file of files) {
        if (!file.isFile()) {
            continue;
        }

        const name = file.name.toLowerCase();
        if (name === "result.json") {
            maxIndex = Math.max(maxIndex, 1);
            continue;
        }

        const match = name.match(/^result(\d+)\.json$/i);
        if (match) {
            const index = Number(match[1]);
            if (!Number.isNaN(index) && index > maxIndex) {
                maxIndex = index;
            }
        }
    }

    if (maxIndex === 0) {
        return path.join(outputDir, "result.json");
    }

    return path.join(outputDir, `result${maxIndex + 1}.json`);
}

async function run() {

    try {
        console.log("\nStarting Candidate Transformer\n");

        const configPath =
            options.config ||
            path.join(__dirname, "../config/default.json");

        console.log("Detected:");

        console.log(detectFile(options.csv));

        const explicitResumePaths =
            Array.isArray(options.resume)
                ? options.resume
                : options.resume
                    ? [options.resume]
                    : [];

        const resumePathSet = new Set(explicitResumePaths);

        if (options.resumeDir) {
            const resumeDirPath =
                path.isAbsolute(options.resumeDir)
                    ? options.resumeDir
                    : path.join(process.cwd(), options.resumeDir);

            if (!fs.existsSync(resumeDirPath)) {
                throw new Error(`Resume directory not found: ${resumeDirPath}`);
            }

            collectPdfFiles(resumeDirPath).forEach(p => resumePathSet.add(p));
        }

        let resumePaths = [...resumePathSet];

        if (resumePaths.length === 0) {
            const defaultInput =
                path.join(__dirname, "../input");

            if (fs.existsSync(defaultInput)) {
                resumePaths = collectPdfFiles(defaultInput);
            }
        }

        for (const resumePath of resumePaths) {
            console.log(detectFile(resumePath));
        }

        console.log(detectFile(configPath));

        const csvData = await parseCSV(options.csv);
        // console.log("\nCSV Parsed:");
        // console.dir(csvData, {depth: null});

        if (resumePaths.length === 0) {
            throw new Error("At least one resume path is required");
        }

        const finalProfiles = [];

        for (const resumePath of resumePaths) {

            const resumeText = await parseResume(resumePath);

            const resumeData = extractResume(resumeText.text);

            // console.log(`\nResume Extracted: ${resumePath}`);
            // console.dir(resumeData, {depth: null});

            resumeData.phones = normalizePhones(resumeData.phones);
            resumeData.skills = normalizeSkills(resumeData.skills);

            resumeData.provenance.push({
                field:"skills",
                source:"resume",
                method:"normalizer"
            });

            // console.log(`\nNormalized Resume: ${resumePath}`);
            // console.dir(resumeData, {depth: null});
            
            const matchedCandidate = matchCandidate(csvData, resumeData);

            const profile = mergeProfiles(matchedCandidate, resumeData);
            // console.log(`\nCanonical Profile: ${resumePath}`);
            // console.dir(profile,{depth:null});

            const finalProfile = calculateConfidence(profile, matchedCandidate, resumeData);
            // console.log(`\nProfile With Confidence: ${resumePath}`);
            // console.dir(finalProfile, {depth: null});

            finalProfiles.push(finalProfile);
        }

        const config = JSON.parse(
            fs.readFileSync(
                configPath,
                "utf8"
            )
        );
            
        const projected =
            finalProfiles.length === 1
                ? applyConfig(finalProfiles[0], config)
                : finalProfiles.map(profile => applyConfig(profile, config));

        console.log("\nProjected Output:");
            
        console.dir(projected,{depth:null});

        validateOutput(projected,config);
            
        console.log("\nValidation Passed");

        const outputDir = path.join(process.cwd(), "output");
        ensureOutputDirectory(outputDir);

        const outputPath = getNextResultPath(outputDir);
        fs.writeFileSync(outputPath, JSON.stringify(projected, null, 2));
        console.log(`\nSaved:${outputPath}`);
    }

    catch (err) {
        console.error("\nError:");
        console.error(err.message);
    }
}
run();