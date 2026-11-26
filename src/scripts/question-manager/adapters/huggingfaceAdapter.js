/**
 * Hugging Face LeetCode Dataset Adapter
 * Streams problems from whiskwhite/leetcode-complete and converts them
 * into standard College / Competitive Programming format (stdin/stdout).
 */

const { Readable } = require('stream');
const readline = require('readline');
const { getStarterTemplates } = require('../templates/starterTemplates');

const cleanHtml = (html = '') => {
  return html
    .replace(/<pre>[\s\S]*?<\/pre>/gi, '') // remove example pre blocks from main description
    .replace(/<strong class="example">[\s\S]*?<\/strong>/gi, '')
    .replace(/<p><strong>Constraints:<\/strong><\/p>[\s\S]*$/gi, '')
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
        .replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .trim();
      if (text) constraints.push(text);
    }
  }
  return constraints;
};

const extractExamples = (html = '') => {
  const examples = [];
  const regex = /<strong>Input:<\/strong>\s*([\s\S]*?)\n<strong>Output:<\/strong>\s*([\s\S]*?)(?:\n<strong>Explanation:<\/strong>\s*([\s\S]*?))?<\/pre>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const rawInput = match[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
    const rawOutput = match[2].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
    const rawExplanation = match[3] ? match[3].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim() : '';

    if (rawInput && rawOutput) {
      examples.push({
        input: rawInput,
        output: rawOutput,
        explanation: rawExplanation,
      });
    }
  }
  return examples;
};

/**
 * Stream & parse problems from Hugging Face
 */
const fetchHuggingFaceProblems = async ({
  split = 'test',
  limit = 10,
  difficulty = null,
  category = 'Algorithms',
} = {}) => {
  const url = `https://huggingface.co/datasets/whiskwhite/leetcode-complete/resolve/main/${split}.jsonl`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Failed to fetch dataset from Hugging Face: HTTP ${res.status}`);
  }

  const rl = readline.createInterface({
    input: Readable.fromWeb(res.body),
    crlfDelay: Infinity,
  });

  const problems = [];
  const templates = getStarterTemplates();

  for await (const line of rl) {
    if (!line.trim()) continue;

    try {
      const raw = JSON.parse(line);

      // Filters
      if (category && raw.category !== category) continue;
      if (difficulty && raw.difficulty !== difficulty) continue;

      const examples = extractExamples(raw.content);
      const constraints = extractConstraints(raw.content);
      const cleanedDesc = cleanHtml(raw.content);

      if (!cleanedDesc || examples.length === 0) continue;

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
      const testCases = examples.map((ex, idx) => ({
        input: ex.input + '\n',
        expectedOutput: ex.output,
        isHidden: idx > 0, // First example is public, rest are hidden
      }));

      problems.push({
        title: raw.title,
        slug: raw.title_slug || raw.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        difficulty: raw.difficulty,
        tags: Array.isArray(raw.topic_tags) ? raw.topic_tags.map((t) => t.toLowerCase()) : ['algorithms'],
        description: cleanedDesc,
        inputFormat: 'Read from standard input (stdin) matching the problem specifications.',
        outputFormat: 'Print the required result to standard output (stdout).',
        constraints: constraints.length > 0 ? constraints : ['Standard time and memory constraints apply.'],
        examples,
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

  return problems;
};

module.exports = {
  fetchHuggingFaceProblems,
};
