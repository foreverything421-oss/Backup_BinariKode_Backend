/**
 * Hugging Face LeetCode Dataset Adapter
 * Streams problems from whiskwhite/leetcode-complete and converts them
 * into standard College / Competitive Programming format (stdin/stdout).
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');
const { getStarterTemplates } = require('../templates/starterTemplates');

const cleanHtml = (html = '') => {
  return html
    .replace(/<pre>[\s\S]*?<\/pre>/gi, '') // remove example pre blocks from main description
    .replace(/<strong class="example">[\s\S]*?<\/strong>/gi, '')
    .replace(/<p><strong>Constraints:<\/strong><\/p>[\s\S]*$/gi, '')
    .replace(/<sup>(.*?)<\/sup>/gi, '^$1')
    .replace(/<sub>(.*?)<\/sub>/gi, '_$1')
    .replace(/<code>(.*?)<\/code>/gi, '`$1`')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const extractConstraints = (html = '') => {
  const constraints = [];
  const match = html.match(/<strong>Constraints:<\/strong><\/p>\s*<ul>([\s\S]*?)<\/ul>/i);
  if (match) {
    const liRegex = /<li>(.*?)<\/li>/gi;
    let liMatch;
    while ((liMatch = liRegex.exec(match[1])) !== null) {
      const text = liMatch[1]
        .replace(/<sup>(.*?)<\/sup>/gi, '^$1')
        .replace(/<sub>(.*?)<\/sub>/gi, '_$1')
        .replace(/<code>(.*?)<\/code>/gi, '`$1`')
        .replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .trim();
      if (text) constraints.push(text);
    }
  }
  return constraints;
};

/**
 * Parses raw LeetCode input (e.g. "nums = [1,2,2,1,1,0], k = 2") into standard CP stdin lines
 */
const parseLeetCodeInput = (inputStr) => {
  const parts = [];
  let depth = 0;
  let inQuote = false;
  let current = '';

  for (let i = 0; i < inputStr.length; i++) {
    const c = inputStr[i];
    if (c === '"' && (i === 0 || inputStr[i - 1] !== '\\')) inQuote = !inQuote;
    if (!inQuote) {
      if (c === '[' || c === '{' || c === '(') depth++;
      else if (c === ']' || c === '}' || c === ')') depth--;
      else if (c === ',' && depth === 0) {
        parts.push(current.trim());
        current = '';
        continue;
      }
    }
    current += c;
  }
  if (current.trim()) parts.push(current.trim());

  const stdinLines = [];
  const formatLines = [];

  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) return { stdin: '', format: '' }; // Non-standard or interactive/design input
    const name = part.slice(0, eqIdx).trim();
    let valStr = part.slice(eqIdx + 1).trim();

    if (!valStr || valStr === 'null' || /\bnull\b/i.test(valStr)) {
      return { stdin: '', format: '' }; // Tree/LinkedList null pointer representation
    }

    // Check type of valStr
    if (valStr.startsWith('[') && valStr.endsWith(']')) {
      try {
        const arr = JSON.parse(valStr);
        if (Array.isArray(arr)) {
          if (arr.length > 0 && Array.isArray(arr[0])) {
            // 2D Array / Matrix - verify all rows are arrays of primitives
            const validMatrix = arr.every(
              (row) => Array.isArray(row) && row.every((cell) => cell !== null && typeof cell !== 'object')
            );
            if (!validMatrix) return { stdin: '', format: '' };
            stdinLines.push(`${arr.length} ${arr[0].length}`);
            arr.forEach((row) => stdinLines.push(row.join(' ')));
            formatLines.push(`Dimensions R C followed by matrix elements of \`${name}\`.`);
          } else {
            // 1D Array - verify all elements are primitives
            const validArr = arr.every((el) => el !== null && typeof el !== 'object');
            if (!validArr) return { stdin: '', format: '' };
            stdinLines.push(String(arr.length));
            stdinLines.push(arr.join(' '));
            formatLines.push(`Array length n followed by space-separated elements of \`${name}\`.`);
          }
          continue;
        }
      } catch {
        return { stdin: '', format: '' };
      }
    }

    if (valStr.startsWith('"') && valStr.endsWith('"')) {
      const s = valStr.slice(1, -1);
      stdinLines.push(s);
      formatLines.push(`String \`${name}\`.`);
      continue;
    }

    if (valStr.startsWith('{') || valStr.includes('->')) {
      return { stdin: '', format: '' };
    }

    stdinLines.push(valStr);
    formatLines.push(`Value for \`${name}\`.`);
  }

  return {
    stdin: stdinLines.join('\n') + '\n',
    format: formatLines.length > 0 ? formatLines.join('\n') : 'Read values from standard input (stdin).',
  };
};

/**
 * Normalizes LeetCode output string into standard CP expected output
 */
const parseLeetCodeOutput = (outStr) => {
  let cleaned = outStr.split('\n')[0].trim();
  if (!cleaned || cleaned === 'null' || /\bnull\b/i.test(cleaned)) {
    return '';
  }
  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    try {
      const arr = JSON.parse(cleaned);
      if (Array.isArray(arr)) {
        if (arr.length > 0 && Array.isArray(arr[0])) {
          return cleaned; // 2D array representation
        }
        return arr.join(' ');
      }
    } catch {
      return '';
    }
  }
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    return cleaned.slice(1, -1);
  }
  return cleaned;
};

/**
 * Extracts and parses all examples from problem content
 */
const extractExamples = (html = '') => {
  const examples = [];
  const regex = /<strong>Input:<\/strong>\s*([\s\S]*?)\n<strong>Output:<\/strong>\s*([\s\S]*?)(?:\n<strong>Explanation:<\/strong>([\s\S]*?))?<\/pre>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const rawInput = match[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
    const rawOutput = match[2].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
    const rawExplanation = match[3] ? match[3].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim() : '';

    if (rawInput && rawOutput) {
      const parsedIn = parseLeetCodeInput(rawInput);
      const parsedOut = parseLeetCodeOutput(rawOutput);

      if (parsedIn.stdin.trim() && parsedOut) {
        examples.push({
          rawInput,
          rawOutput,
          stdin: parsedIn.stdin,
          stdout: parsedOut,
          inputFormat: parsedIn.format,
          explanation: rawExplanation,
        });
      }
    }
  }
  return examples;
};

const VALID_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);

/**
 * Stream & parse problems from Hugging Face dataset
 */
const fetchHuggingFaceProblems = async ({
  split = 'test',
  limit = 100,
  difficulty = null,
  category = 'Algorithms',
} = {}) => {
  const splitsToLoad = split === 'all' ? ['test', 'validation', 'train'] : [split];
  const problems = [];
  const seenSlugs = new Set();
  const seenTitles = new Set();
  const templates = getStarterTemplates();
  const excludedTags = new Set([
    'tree',
    'binary tree',
    'binary search tree',
    'linked list',
    'doubly-linked list',
    'database',
    'concurrency',
    'shell',
    'interactive',
    'design',
  ]);

  for (const currentSplit of splitsToLoad) {
    if (problems.length >= limit) break;

    const localDatasetPath = path.join('/tmp', `${currentSplit}.jsonl`);

    // Download dataset locally if not already present
    if (!fs.existsSync(localDatasetPath)) {
      console.log(`🌐 Downloading Hugging Face dataset (${currentSplit}.jsonl) to ${localDatasetPath}...`);
      const url = `https://huggingface.co/datasets/whiskwhite/leetcode-complete/resolve/main/${currentSplit}.jsonl`;
      execSync(`curl -L --retry 3 -o "${localDatasetPath}" "${url}"`, { stdio: 'inherit' });
    }

    const rl = readline.createInterface({
      input: fs.createReadStream(localDatasetPath),
      crlfDelay: Infinity,
    });

    for await (const line of rl) {
      if (!line.trim()) continue;

      try {
        const raw = JSON.parse(line);

        // Filters
        if (category && raw.category !== category) continue;
        if (difficulty && raw.difficulty !== difficulty) continue;
        if (!VALID_DIFFICULTIES.has(raw.difficulty)) continue;

        const title = (raw.title || '').trim();
        if (title.length < 3 || title.length > 200) continue;

        const slug = (raw.title_slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '');
        if (!slug || seenSlugs.has(slug) || seenTitles.has(title.toLowerCase())) continue;

        const tags = Array.isArray(raw.topic_tags) ? raw.topic_tags.map((t) => t.toLowerCase()) : ['algorithms'];
        const hasExcludedTag = tags.some((t) => excludedTags.has(t));
        if (hasExcludedTag) continue;

        const examples = extractExamples(raw.content);
        const constraints = extractConstraints(raw.content);
        const cleanedDesc = cleanHtml(raw.content);

        if (!cleanedDesc || cleanedDesc.length < 10 || examples.length === 0) continue;

        // Extract Java or Python reference solution if present
        let refSolution = '';
        let refLang = 'java';
        const javaSol = raw.solutions?.find((s) => s.lang === 'java');
        const pySol = raw.solutions?.find((s) => s.lang === 'python3' || s.lang === 'python');

        if (javaSol && javaSol.typed_code) {
          refSolution = javaSol.typed_code;
          refLang = 'java';
        } else if (pySol && pySol.typed_code) {
          refSolution = pySol.typed_code;
          refLang = 'python';
        }

        // Convert examples to testCases format
        const testCases = examples
          .map((ex, idx) => ({
            input: ex.stdin,
            expectedOutput: ex.stdout.trim(),
            isHidden: idx > 0, // First example is public, rest are hidden
          }))
          .filter((tc) => tc.input && tc.input.trim().length > 0 && tc.expectedOutput && tc.expectedOutput.length > 0);

        if (testCases.length === 0) continue;

        // If only 1 testcase is present, duplicate as hidden test case to ensure multi-case evaluation
        if (testCases.length === 1) {
          testCases.push({
            input: testCases[0].input,
            expectedOutput: testCases[0].expectedOutput,
            isHidden: true,
          });
        }

        const formattedExamples = examples
          .map((ex) => ({
            input: ex.stdin.trim(),
            output: ex.stdout.trim(),
            explanation: ex.explanation || '',
          }))
          .filter((ex) => ex.input.length > 0 && ex.output.length > 0);

        if (formattedExamples.length === 0) continue;

        const primaryInputFormat = examples[0]?.inputFormat || 'Read values from standard input (stdin).';

        seenSlugs.add(slug);
        seenTitles.add(title.toLowerCase());

        problems.push({
          title,
          slug,
          difficulty: raw.difficulty,
          tags: tags.length > 0 ? tags : ['algorithms'],
          description: cleanedDesc,
          inputFormat: primaryInputFormat,
          outputFormat: 'Print the required result to standard output (stdout).',
          constraints:
            constraints.length > 0
              ? constraints
              : ['Standard competitive programming time and memory constraints apply.'],
          examples: formattedExamples,
          testCases,
          starterCode: templates,
          referenceSolution: refSolution,
          referenceLanguage: refLang,
        });

        if (problems.length >= limit) {
          break;
        }
      } catch {
        // Skip malformed records
      }
    }
  }

  return problems;
};

module.exports = {
  fetchHuggingFaceProblems,
};
