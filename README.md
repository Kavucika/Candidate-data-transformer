# Candidate Transformer
A lightweight Node.js tool to parse candidate CSV and resume PDF input, normalize extracted profile data, merge candidate records, and export projected JSON output.

## Project Overview
This project reads candidate data from a CSV file and one or more resume PDF files, extracts and normalizes profile fields, merges resume-derived details with CSV candidates, calculates a confidence score, and generates a JSON output file.

## Requirements
- Node.js and npm installed
- Project dependencies installed with `npm install`
- Input CSV and resume PDF files available in the `input` folder

## Installation
Clone the respository:
https://github.com/Kavucika/Candidate-data-transformer.git

From the repository root:
```bash
cd candidate-transformer
npm install
```

## Exact Run Steps
1. Ensure the input files exist:
   - `input/candidates.csv`
   - resume files in `input/resume/` (for example `resume1.pdf`, `resume2.pdf`)
2. Optionally provide a config file, for example `config/sample-config.json`.
3. Run the main script using any of the following ways :

way 1: for multiple resumes with custom config
```bash
node src/main.js --csv input/candidates.csv --resume-dir input/resume --config input/sample-config.json
```

way 2: for a single resume with custom config

```bash
node src/main.js --csv input/candidates.csv --resume input/resume/resume1.pdf --config input/sample-config.json
```

way 3: for multiple resumes with default config
```bash
node src/main.js --csv input/candidates.csv --config config/default.json
```

way 4 : for single resume with default config
```bash
node src/main.js --csv input/candidates.csv --resume input/resume/resume1.pdf --config config/default.json

If `--config` is omitted, the app uses `config/default.json`.

## Input and Output

### Input
- `input/candidates.csv` — candidate metadata from CSV
- `input/resume/` — resume PDF files
- `input/sample-config.json` or `config/default.json` — projection settings

### Output
The app writes JSON output to the `output` folder.

Output file naming behavior:
- first run: `output/result.json`
- subsequent runs: `output/result2.json`, `output/result3.json`, etc.

### Produced Output
The JSON output is the projected profile or list of projected profiles after:
- CSV parse
- resume text extraction
- resume field extraction
- phone and skill normalization
- candidate matching
- profile merging
- confidence calculation
- config-driven projection

## Assumptions
- Resume input is provided as PDF files.
- Resume parsing is performed using text extraction from supported PDF content.
- The `src/main.js` script is executed from the repository root.
- Output is written to the local `output` directory.

## Descoped Items
This version does not include:
- production-ready batch/streaming ingestion
- ML-powered resume/entity matching beyond rule-based heuristics
- OCR or non-PDF resume parsing
- a full automated test suite
- web UI or REST API endpoint

## Demo Video
Here is a demo video of end-to-end pipeline run with sample inputs, shows the output , also tested against custom config.

`https://drive.google.com/file/d/1QoF2x2wDK_VoTzQN8U4R6o_xnR5ttUTG/view?usp=sharing`
