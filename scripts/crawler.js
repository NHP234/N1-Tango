import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as cheerio from 'cheerio';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://jtest.net';
const MAIN_PAGE_URL = `${BASE_URL}/tu-vung-n1`;

const CACHE_DIR = path.resolve(__dirname, '../cache_html');
const OUTPUT_DIR = path.resolve(__dirname, '../public/data');

if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

async function fetchWithRetry(url, retries = 3, delayMs = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (err) {
      console.warn(`[Retry ${i + 1}/${retries}] Failed fetching ${url}: ${err.message}`);
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, delayMs * (i + 1)));
    }
  }
}

async function getCachedOrFetch(cacheKey, url) {
  const cacheFile = path.join(CACHE_DIR, `${cacheKey}.html`);
  if (fs.existsSync(cacheFile)) {
    return fs.readFileSync(cacheFile, 'utf8');
  }
  console.log(`🌐 Fetching: ${url}`);
  const html = await fetchWithRetry(url);
  fs.writeFileSync(cacheFile, html, 'utf8');
  // Be respectful with a short sleep
  await new Promise(r => setTimeout(r, 300));
  return html;
}

export async function crawlAll() {
  console.log('🚀 Starting JTest N1 Vocabulary Crawler...');
  
  // 1. Fetch main catalog
  const mainHtml = await getCachedOrFetch('main_page', MAIN_PAGE_URL);
  const $main = cheerio.load(mainHtml);
  
  const chapters = [];
  
  // On main page, chapter blocks are structured with h5 > a[href^="/tu-vung-n1/chapter-"]
  // and inside each block there are links to sections
  $main('div.col-sm-6').each((_, col) => {
    const chapterLink = $main(col).find('h5 a[href^="/tu-vung-n1/chapter-"]');
    if (!chapterLink.length) return;
    
    const chapterHref = chapterLink.attr('href');
    const chMatch = chapterHref.match(/chapter-(\d+)/);
    if (!chMatch) return;
    
    const chapterId = parseInt(chMatch[1], 10);
    const chapterTitleVi = chapterLink.find('span').text().trim().replace(/^　/, '');
    const chapterTitleJa = $main(col).find('p.font-weight-light').first().text().replace(/\s*\/\s*$/, '').trim();
    
    const sections = [];
    $main(col).find('p a[href*="/section-"]').each((__, secLink) => {
      const secHref = $main(secLink).attr('href');
      const secMatch = secHref.match(/section-(\d+)/);
      if (!secMatch) return;
      
      const secId = parseInt(secMatch[1], 10);
      const secTitleVi = $main(secLink).find('span.font-weight-bold').text().trim();
      const secSub = $main(secLink).next('small.font-weight-light').text().trim();
      
      sections.push({
        id: secId,
        titleVi: secTitleVi,
        subtitle: secSub,
        path: secHref,
        url: `${BASE_URL}${secHref}`
      });
    });
    
    chapters.push({
      id: chapterId,
      titleVi: chapterTitleVi,
      titleJa: chapterTitleJa,
      path: chapterHref,
      sections
    });
  });

  // Sort chapters
  chapters.sort((a, b) => a.id - b.id);
  console.log(`✅ Discovered ${chapters.length} chapters and total ${chapters.reduce((acc, c) => acc + c.sections.length, 0)} sections.`);

  // CLI filter: e.g. --chapter 1 or --all
  const chapterArgIdx = process.argv.indexOf('--chapter');
  let targetChapters = chapters;
  if (chapterArgIdx !== -1 && process.argv[chapterArgIdx + 1]) {
    const filterId = parseInt(process.argv[chapterArgIdx + 1], 10);
    targetChapters = chapters.filter(c => c.id === filterId);
    console.log(`🎯 Filtered to Chapter ${filterId} only.`);
  }

  let totalWordsCount = 0;
  const allVocab = [];

  for (const ch of targetChapters) {
    console.log(`\n📚 Processing Chapter ${ch.id}: ${ch.titleVi}`);
    for (const sec of ch.sections) {
      const cacheKey = `ch${ch.id}_sec${sec.id}`;
      const secHtml = await getCachedOrFetch(cacheKey, sec.url);
      const $sec = cheerio.load(secHtml);

      // Section audio
      const sectionAudio = $sec('audio source').attr('src') || '';
      sec.audio = sectionAudio;

      const words = [];

      $sec('#vocabularyTable tbody tr').each((idx, row) => {
        const $row = $sec(row);
        const rowId = idx + 1;

        // Sound button
        const soundBtn = $row.find('button.playWordSound');
        const audioUrl = soundBtn.attr('value') || '';

        // Word & Furigana
        // e.g. <small id="word2" class="text-danger">気が置けない</small>
        const wordEl = $row.find(`[id^="word"]`);
        const wordText = wordEl.text().trim();

        // Furigana
        const furiganaEl = $row.find(`[id^="furigana"]`);
        const furiganaText = furiganaEl.length ? furiganaEl.text().trim() : '';

        // Meaning
        const meaningEl = $row.find(`[id^="meaning"]`);
        const meaningText = meaningEl.text().trim();

        if (!wordText) return;

        // Related words
        const related = [];
        $row.find('details summary:contains("Từ liên quan")').parent().find('div.mb-1').each((_, relDiv) => {
          const $rel = $sec(relDiv);
          const type = $rel.find('span.badge').text().trim();
          // Extract text and meaning
          const items = [];
          $rel.find('span.d-inline-block').each((__, item) => {
            const rawHtml = $sec(item).html();
            const text = $sec(item).text().trim();
            items.push(text);
          });
          if (type) {
            related.push({ type, content: items.join('; ') || $rel.text().replace(type, '').trim() });
          }
        });

        // Example sentences
        const examples = [];
        // First main example
        const mainExP = $row.find('td').eq(1).children('div').first().find('p');
        const mainExVi = $row.find('td').eq(1).children('div').first().find('span');
        if (mainExP.length) {
          examples.push({
            ja: mainExP.text().trim(),
            jaHtml: mainExP.html() || '',
            vi: mainExVi.text().trim()
          });
        }

        // Additional examples in details
        $row.find('details summary:contains("Ví dụ thêm")').parent().find('div.mb-2, div:not([class])').each((_, exDiv) => {
          const $ex = $sec(exDiv);
          const p = $ex.find('p');
          const vi = $ex.find('span.ml-3, span:last-child');
          if (p.length) {
            examples.push({
              ja: p.text().trim(),
              jaHtml: p.html() || '',
              vi: vi.text().trim()
            });
          }
        });

        const wordItem = {
          globalId: ++totalWordsCount,
          chapterId: ch.id,
          chapterTitle: ch.titleVi,
          sectionId: sec.id,
          sectionTitle: sec.titleVi,
          word: wordText,
          furigana: furiganaText || wordText, // fallback to word itself if Kana
          hasKanji: furiganaText.length > 0,
          meaning: meaningText,
          audio: audioUrl,
          related,
          examples
        };

        words.push(wordItem);
        allVocab.push(wordItem);
      });

      sec.wordCount = words.length;
      console.log(`  ✓ Sec ${sec.id} (${sec.titleVi}): ${words.length} words`);
    }
  }

  // Save full database
  const fullDbPath = path.join(OUTPUT_DIR, 'n1_vocab.json');
  fs.writeFileSync(fullDbPath, JSON.stringify(allVocab, null, 2), 'utf8');

  // Save metadata (chapters and sections list)
  const metaPath = path.join(OUTPUT_DIR, 'chapters_meta.json');
  fs.writeFileSync(metaPath, JSON.stringify(chapters, null, 2), 'utf8');

  console.log(`\n🎉 DONE! Crawled total ${totalWordsCount} words across ${chapters.length} chapters.`);
  console.log(`📁 Saved to: ${fullDbPath} and ${metaPath}`);
  return { totalWordsCount, chaptersCount: chapters.length };
}

// If run directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  crawlAll().catch(err => {
    console.error('Crawler failed:', err);
    process.exit(1);
  });
}
