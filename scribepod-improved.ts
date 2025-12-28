#!/usr/bin/env tsx
/**
 * Scribepod - Improved Paper & Website to Podcast Generator
 *
 * Generates conversational podcast dialogues from academic papers and websites
 *
 * Usage:
 *   npm run generate                                    # Process all papers and websites
 *   npm run generate -- --input ./papers/myPaper        # Process specific paper
 *   npm run generate -- --style interview               # Change dialogue style
 *   npm run generate -- --speakers "Dr. Smith,Jane"     # Custom speaker names
 */

import fs from 'fs';
import path from 'path';
import { WebsiteData, getWebsiteData, splitPageIntoSections, generateSummary, generateDiscussion } from './scribepod/lib/processWebpage';
import { getAllPapers, ArxivData, Section } from './scribepod/lib/processPaper';

// =============================================================================
// Configuration
// =============================================================================

interface Config {
  // Input
  paperFolder: string;
  websiteFolder: string;
  specificInput?: string; // Process specific file/folder

  // Output
  outputFolder: string;

  // Processing
  wordsPerChunk: number;
  factsPerDialogueSegment: number;

  // Dialogue
  style: 'conversational' | 'interview' | 'debate';
  speakers: [string, string]; // [host, guest]

  // Control
  skipPapers: boolean;
  skipWebsites: boolean;
  verbose: boolean;
}

const DEFAULT_CONFIG: Config = {
  paperFolder: './papers',
  websiteFolder: './websites',
  outputFolder: './scribepod/output',
  wordsPerChunk: 2000,
  factsPerDialogueSegment: 7,
  style: 'conversational',
  speakers: ['Dr. Sarah Chen', 'Alex Rivera'],
  skipPapers: false,
  skipWebsites: false,
  verbose: true,
};

// =============================================================================
// CLI Argument Parser
// =============================================================================

function parseArgs(): Config {
  const config = { ...DEFAULT_CONFIG };
  const args = process.argv.slice(2);

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case '--input':
      case '-i':
        config.specificInput = args[++i];
        break;

      case '--output':
      case '-o':
        config.outputFolder = args[++i];
        break;

      case '--style':
      case '-s':
        const style = args[++i];
        if (style === 'conversational' || style === 'interview' || style === 'debate') {
          config.style = style;
        } else {
          console.error(`Invalid style: ${style}. Using 'conversational'`);
        }
        break;

      case '--speakers':
        const speakers = args[++i].split(',');
        if (speakers.length === 2) {
          config.speakers = [speakers[0].trim(), speakers[1].trim()];
        } else {
          console.error('--speakers requires exactly 2 names separated by comma');
        }
        break;

      case '--words-per-chunk':
        config.wordsPerChunk = parseInt(args[++i]);
        break;

      case '--facts-per-segment':
        config.factsPerDialogueSegment = parseInt(args[++i]);
        break;

      case '--skip-papers':
        config.skipPapers = true;
        break;

      case '--skip-websites':
        config.skipWebsites = true;
        break;

      case '--quiet':
      case '-q':
        config.verbose = false;
        break;

      case '--help':
      case '-h':
        printHelp();
        process.exit(0);

      default:
        if (arg.startsWith('-')) {
          console.error(`Unknown option: ${arg}`);
          printHelp();
          process.exit(1);
        }
    }
  }

  return config;
}

function printHelp() {
  console.log(`
Scribepod - Paper & Website to Podcast Generator

USAGE:
  npm run generate [OPTIONS]

OPTIONS:
  -i, --input <path>          Process specific paper/website folder
  -o, --output <path>         Output directory (default: ./scribepod/output)
  -s, --style <style>         Dialogue style: conversational|interview|debate
  --speakers <name1,name2>    Custom speaker names (comma-separated)
  --words-per-chunk <n>       Words per processing chunk (default: 2000)
  --facts-per-segment <n>     Facts per dialogue segment (default: 7)
  --skip-papers               Skip processing papers
  --skip-websites             Skip processing websites
  -q, --quiet                 Quiet mode (less output)
  -h, --help                  Show this help

EXAMPLES:
  npm run generate
  npm run generate -- --style interview
  npm run generate -- --speakers "Dr. Smith,Jane Doe"
  npm run generate -- --input ./papers/attention-paper
  npm run generate -- --skip-websites --style debate
`);
}

// =============================================================================
// Improved Processing Functions
// =============================================================================

async function generateSummariesAndDiscussions(
  websiteData: WebsiteData,
  config: Config
): Promise<void> {
  // Split content into chunks
  const websiteDataWithMergedLines: WebsiteData = {};
  for (const [webpage, lines] of Object.entries(websiteData)) {
    const mergedLines = splitPageIntoSections(lines, config.wordsPerChunk);
    websiteDataWithMergedLines[webpage] = mergedLines;
  }

  // Generate summaries (extract facts)
  if (config.verbose) {
    console.log(`\n📝 Extracting facts from content...`);
  }
  const summaries = await generateSummary(websiteDataWithMergedLines, true);

  // Generate discussions (create dialogues)
  if (config.verbose) {
    console.log(`\n🎙️  Generating ${config.style} dialogue with ${config.speakers.join(' and ')}...`);
  }

  // Use custom speakers and style
  await generateDiscussionImproved(
    summaries,
    config.speakers,
    config.style,
    config.factsPerDialogueSegment,
    config.outputFolder
  );
}

async function generateDiscussionImproved(
  summaries: { [webpage: string]: string[] },
  speakers: [string, string],
  style: 'conversational' | 'interview' | 'debate',
  factsPerSegment: number,
  outputFolder: string
): Promise<void> {
  const { extractFacts, generateDialogueFromFacts } = await import('./services/openai');

  // Ensure output folder exists
  if (!fs.existsSync(outputFolder)) {
    fs.mkdirSync(outputFolder, { recursive: true });
  }

  const discussionsPath = path.join(outputFolder, 'discussions.json');
  let discussions: { [title: string]: string[] } = {};

  // Load existing discussions
  if (fs.existsSync(discussionsPath)) {
    discussions = JSON.parse(fs.readFileSync(discussionsPath, 'utf8'));
  }

  for (const [title, summary] of Object.entries(summaries)) {
    if (discussions.hasOwnProperty(title)) {
      console.log(`[Scribepod] ⏭️  Skipping ${title} - dialogue already generated`);
      continue;
    }

    console.log(`[Scribepod] 🎬 Generating ${style} dialogue for "${title}"`);
    console.log(`[Scribepod]    Facts: ${summary.length}, Speakers: ${speakers.join(', ')}`);

    // Split facts into segments
    const totalSegments = Math.ceil(summary.length / factsPerSegment);
    discussions[title] = [];

    for (let i = 0; i < totalSegments; i++) {
      const start = i * factsPerSegment;
      const end = Math.min(start + factsPerSegment, summary.length);
      const factChunk = summary.slice(start, end);

      const isFirst = i === 0;
      const isLast = i === totalSegments - 1;

      console.log(`[Scribepod]    Segment ${i + 1}/${totalSegments} (${factChunk.length} facts)...`);

      try {
        const dialogue = await generateDialogueFromFacts(factChunk, {
          title,
          speakerA: speakers[0],
          speakerB: speakers[1],
          style,
          isFirst,
          isLast,
        });

        // Parse dialogue into lines
        const dialogueLines = dialogue
          .split('\n')
          .map((line) => line.trim())
          .filter((line) => line !== '');

        discussions[title].push(...dialogueLines);

        console.log(`[Scribepod]    ✓ Generated ${dialogueLines.length} dialogue lines`);

        // Save progressively
        fs.writeFileSync(discussionsPath, JSON.stringify(discussions, null, 2));

        // Rate limit delay
        await sleep(1000);

      } catch (e) {
        console.error(`[Scribepod]    ✗ Error generating dialogue:`, e);
        await sleep(10000); // Longer delay on error
      }
    }

    console.log(`[Scribepod] ✅ Completed "${title}" - ${discussions[title].length} total dialogue lines\n`);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// =============================================================================
// Main Execution
// =============================================================================

async function main() {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🎙️  SCRIBEPOD - Paper & Website to Podcast Generator       ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
`);

  const config = parseArgs();

  if (config.verbose) {
    console.log('📋 Configuration:');
    console.log(`   Papers:   ${config.skipPapers ? '⏭️  Skipped' : config.paperFolder}`);
    console.log(`   Websites: ${config.skipWebsites ? '⏭️  Skipped' : config.websiteFolder}`);
    console.log(`   Output:   ${config.outputFolder}`);
    console.log(`   Style:    ${config.style}`);
    console.log(`   Speakers: ${config.speakers.join(', ')}`);
    console.log('');
  }

  // Ensure output directory exists
  if (!fs.existsSync(config.outputFolder)) {
    fs.mkdirSync(config.outputFolder, { recursive: true });
    console.log(`✅ Created output directory: ${config.outputFolder}\n`);
  }

  try {
    // Process websites
    if (!config.skipWebsites) {
      console.log('🌐 Processing websites...\n');

      const websiteData: WebsiteData = await getWebsiteData(config.websiteFolder);
      const websiteCount = Object.keys(websiteData).length;

      if (websiteCount > 0) {
        console.log(`   Found ${websiteCount} website(s)\n`);
        await generateSummariesAndDiscussions(websiteData, config);
      } else {
        console.log(`   No websites found in ${config.websiteFolder}\n`);
      }
    }

    // Process papers
    if (!config.skipPapers) {
      console.log('📄 Processing academic papers...\n');

      const arxivData: ArxivData = await getAllPapers(config.paperFolder);
      const paperCount = Object.keys(arxivData).length;

      if (paperCount > 0) {
        console.log(`   Found ${paperCount} paper(s)\n`);

        // Convert ArxivData to WebsiteData format
        const arxivPaperAsWebsiteData: WebsiteData = Object.keys(arxivData).reduce((acc, paper) => {
          acc[paper] = arxivData[paper].reduce((acc: string[], section: Section) => {
            return [...acc, ...section.lines];
          }, []);
          return acc;
        }, {});

        await generateSummariesAndDiscussions(arxivPaperAsWebsiteData, config);
      } else {
        console.log(`   No papers found in ${config.paperFolder}\n`);
      }
    }

    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ✅ PODCAST GENERATION COMPLETE!                            ║
║                                                               ║
║   📂 Output saved to: ${config.outputFolder.padEnd(37)} ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
`);

  } catch (error) {
    console.error('\n❌ Error during processing:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

export { main, parseArgs, DEFAULT_CONFIG };
