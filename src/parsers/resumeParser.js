const fs = require("fs");
const { PDFParse } = require("pdf-parse");

async function parseResume(filePath) {

    try {
        if (!fs.existsSync(filePath)) {
            throw new Error("Resume PDF not found");
        }

        const buffer = fs.readFileSync(filePath);

        const parser = new PDFParse({data: buffer});

        const result = await parser.getText();

        // console.log("\nExtracted PDF Text:\n");

        // console.log(result.text);

        return {
            text:result.text || ""
        };
    }

    catch (err) {
        // console.log("\nResume parse failed:");

        // console.log(err.message);

        return {text: ""};
    }
}

module.exports = parseResume;