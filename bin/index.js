#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { Command } = require('commander');
const pc = require('picocolors');
const { GoogleGenAI } = require('@google/generative-ai');

// Load environment variables from local .env if exists
require('dotenv').config({ path: path.join(process.cwd(), '.env') });

const program = new Command();

program
  .name('q-explain')
  .description('AI Code Explainer CLI - Reviews code files or git diffs using Google Gemini.')
  .version('1.0.0')
  .option('-f, --file <path>', 'Path to a specific code file to explain')
  .option('-d, --diff', 'Analyze active uncommitted Git diff changes in the current directory')
  .option('-m, --model <name>', 'Gemini model to use', 'gemini-1.5-flash')
  .parse(process.argv);

const options = program.opts();

async function run() {
  console.log(pc.bold(pc.cyan('==================================================')));
  console.log(pc.bold(pc.cyan('          Q-Explain: AI Code Explainer CLI         ')));
  console.log(pc.bold(pc.cyan('==================================================\n')));

  // Check API Key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log(pc.red('[ERROR] GEMINI_API_KEY is not configured.'));
    console.log(pc.yellow('Please create a `.env` file in your working directory and add:'));
    console.log(pc.green('GEMINI_API_KEY=your_gemini_api_key_here\n'));
    process.exit(1);
  }

  let codeToAnalyze = '';
  let targetName = '';

  if (options.file) {
    // Read specific file
    const filePath = path.resolve(options.file);
    if (!fs.existsSync(filePath)) {
      console.error(pc.red(`[Error] File not found at path: ${filePath}`));
      process.exit(1);
    }
    
    try {
      codeToAnalyze = fs.readFileSync(filePath, 'utf8');
      targetName = `File: ${path.basename(filePath)}`;
      console.log(pc.yellow(`Reading source file: ${pc.bold(path.basename(filePath))}...`));
    } catch (err) {
      console.error(pc.red(`[Error] Failed to read file: ${err.message}`));
      process.exit(1);
    }
  } else if (options.diff) {
    // Capture git diff
    try {
      // Check if git is initialized
      execSync('git rev-parse --is-inside-work-tree', { stdio: 'ignore' });
      
      const diffOutput = execSync('git diff HEAD', { encoding: 'utf8' }).trim();
      if (!diffOutput) {
        console.log(pc.green('No active git differences found (everything is committed!).'));
        process.exit(0);
      }
      codeToAnalyze = diffOutput;
      targetName = 'Active Git Diff (HEAD)';
      console.log(pc.yellow('Capturing uncommitted git modifications...'));
    } catch (err) {
      console.error(pc.red(`[Error] Current directory is not a Git repo or Git is not installed.`));
      process.exit(1);
    }
  } else {
    // If no option was provided, display help
    program.help();
    process.exit(0);
  }

  // Set up Gemini SDK
  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
You are a Senior Software Engineer and Code Reviewer.
Analyze the following source material:

Type: ${targetName}
Content:
\`\`\`
${codeToAnalyze}
\`\`\`

Please provide your review in the following clean, markdown sections:
1. **Summary**: Describe what this code or diff does in 2-3 sentences.
2. **Architecture & Design**: Highlight key design patterns, paradigms, or logical flow present.
3. **Refactor Suggestions**: Identify potential bugs, performance bottlenecks, or clean-code violations. Provide specific lines or snippets if applicable.
4. **Complexity Analysis**: Estimate time/space complexity (Big O) and suggest optimizations if required.
`;

    console.log(pc.cyan(`Invoking Gemini model (${options.model}) for analysis...`));
    
    const response = await ai.models.generateContent({
      model: options.model,
      contents: prompt,
    });

    console.log(pc.green('\nAnalysis Complete!\n'));
    console.log(pc.bold(pc.yellow('--- Review Findings ---')));
    console.log(response.text);
    console.log(pc.bold(pc.cyan('\n==================================================')));

  } catch (error) {
    console.error(pc.red(`\n[API Error] Failed to generate analysis from Gemini:`), error.message);
    process.exit(1);
  }
}

run();
