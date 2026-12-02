import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

// 1. Load YILORE_HEXAGRAM_CATALOG_64 from src/data/yiloreScrapedCatalog.ts
const catalogTsPath = path.join(ROOT, "src", "data", "yiloreScrapedCatalog.ts");
const catalogTxt = fs.readFileSync(catalogTsPath, "utf-8");
const startIdx = catalogTxt.indexOf("export const YILORE_HEXAGRAM_CATALOG_64 = [");
const endIdx = catalogTxt.indexOf("\nexport const ", startIdx + 20);
const rawArrayStr = catalogTxt
  .slice(catalogTxt.indexOf("[", startIdx), endIdx)
  .replace(/as const;\s*$/, "")
  .replace(/;\s*$/, "");
const CATALOG = eval(rawArrayStr);

if (!Array.isArray(CATALOG) || CATALOG.length !== 64) {
  throw new Error(`Expected 64 hexagrams in catalog, got ${CATALOG?.length}`);
}

// Trigram metadata for filtering on /en/hexagram/index.html
const HEX_TRIGRAMS = {
  1: ["Heaven", "Heaven", "☰"], 2: ["Earth", "Earth", "☷"], 3: ["Water", "Thunder", "☵☳"], 4: ["Mountain", "Water", "☶☵"],
  5: ["Water", "Heaven", "☵☰"], 6: ["Heaven", "Water", "☰☵"], 7: ["Earth", "Water", "☷☵"], 8: ["Water", "Earth", "☵☷"],
  9: ["Wind", "Heaven", "☴☰"], 10: ["Heaven", "Lake", "☰☱"], 11: ["Earth", "Heaven", "☷☰"], 12: ["Heaven", "Earth", "☰☷"],
  13: ["Heaven", "Fire", "☰☲"], 14: ["Fire", "Heaven", "☲☰"], 15: ["Earth", "Mountain", "☷☶"], 16: ["Thunder", "Earth", "☳☷"],
  17: ["Lake", "Thunder", "☱☳"], 18: ["Mountain", "Wind", "☶☴"], 19: ["Earth", "Lake", "☷☱"], 20: ["Wind", "Earth", "☴☷"],
  21: ["Fire", "Thunder", "☲☳"], 22: ["Mountain", "Fire", "☶☲"], 23: ["Mountain", "Earth", "☶☷"], 24: ["Earth", "Thunder", "☷☳"],
  25: ["Heaven", "Thunder", "☰☳"], 26: ["Mountain", "Heaven", "☶☰"], 27: ["Mountain", "Thunder", "☶☳"], 28: ["Lake", "Wind", "☱☴"],
  29: ["Water", "Water", "☵"], 30: ["Fire", "Fire", "☲"], 31: ["Lake", "Mountain", "☱☶"], 32: ["Thunder", "Wind", "☳☴"],
  33: ["Heaven", "Mountain", "☰☶"], 34: ["Thunder", "Heaven", "☳☰"], 35: ["Fire", "Earth", "☲☷"], 36: ["Earth", "Fire", "☷☲"],
  37: ["Wind", "Fire", "☴☲"], 38: ["Fire", "Lake", "☲☱"], 39: ["Water", "Mountain", "☵☶"], 40: ["Thunder", "Water", "☳☵"],
  41: ["Mountain", "Lake", "☶☱"], 42: ["Wind", "Thunder", "☴☳"], 43: ["Lake", "Heaven", "☱☰"], 44: ["Heaven", "Wind", "☰☴"],
  45: ["Lake", "Earth", "☱☷"], 46: ["Earth", "Wind", "☷☴"], 47: ["Lake", "Water", "☱☵"], 48: ["Water", "Wind", "☵☴"],
  49: ["Lake", "Fire", "☱☲"], 50: ["Fire", "Wind", "☲☴"], 51: ["Thunder", "Thunder", "☳"], 52: ["Mountain", "Mountain", "☶"],
  53: ["Wind", "Mountain", "☴☶"], 54: ["Thunder", "Lake", "☳☱"], 55: ["Thunder", "Fire", "☳☲"], 56: ["Fire", "Mountain", "☲☶"],
  57: ["Wind", "Wind", "☴"], 58: ["Lake", "Lake", "☱"], 59: ["Wind", "Water", "☴☵"], 60: ["Water", "Lake", "☵☱"],
  61: ["Wind", "Lake", "☴☱"], 62: ["Thunder", "Mountain", "☳☶"], 63: ["Water", "Fire", "☵☲"], 64: ["Fire", "Water", "☲☵"],
};

function cleanBrand(str) {
  if (!str) return "";
  return String(str)
    .replace(/Yilore['’]s/gi, "Cuu Nhi's")
    .replace(/\bYilore\b/gi, "Cuu Nhi")
    .replace(/yilore\.app/gi, "ichingtarot.com")
    .replace(/\b(DeepSeek|Gemini|OpenAI|ChatGPT|GPT-4|GPT|Claude|Anthropic|Llama|Large Language Model|LLM)\b/gi, "Little Dragon Cuu Nhi");
}

function esc(str) {
  return cleanBrand(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paragraphsHtml(text) {
  if (!text) return "";
  return cleanBrand(text)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`)
    .join("\n");
}

function writeHtmlFile(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf-8");
}

// 2. Define 6 Complete Scholarly English Blog Articles
const EN_BLOG_ARTICLES = [
  {
    slug: "dream-teeth-falling-iching",
    category: "Dream Symbolism & Psychology",
    topicId: "dreams",
    readTime: "7 min read",
    date: "2026-03-18",
    cover: "/assets/dream-teeth-falling-cover.webp",
    relatedHexagrams: [23, 24, 52],
    title: "What Does Dreaming of Teeth Falling Out Mean? — A Dialogue with the Subconscious Through Hexagram 23 (Splitting Apart)",
    excerpt:
      "Waking up startled after dreaming your teeth are loosening and falling away is one of humanity's most universal dreams. Rather than superstitious fear, explore how modern psychology and I Ching Hexagram 23 (Mountain over Earth · Splitting Apart) decode this quiet signal to rest and rebuild.",
    bodyHtml: `
      <p>Few dreams leave a more visceral imprint than feeling a tooth grow loose in the middle of the night and crumble into your palm. You wake with your heart racing, touching your jaw in the dark just to confirm everything is still intact. Across folk traditions, such dreams often sparked anxious rumours about misfortune. Yet both contemporary depth psychology and the three-thousand-year-old wisdom of the <em>Book of Changes</em> (I Ching) invite a far calmer, more illuminating reading.</p>

      <h2>1. The Psychological Mirror: Teeth as Structure, Agency, and Voice</h2>
      <p>In analytical psychology, teeth are intimately tied to three foundational pillars of daily life: <strong>structural stability</strong> (they bite, anchor, and hold firm), <strong>self-presentation</strong> (they shape our smile and public confidence), and <strong>communication</strong> (they frame the words we speak—or swallow back in silence).</p>
      <p>When you dream of teeth loosening or falling out, your subconscious is rarely predicting external catastrophe. Instead, it is flagging an internal threshold:</p>
      <ul>
        <li><strong>Sustained overextension:</strong> Carrying responsibilities or unspoken tension until your body physically clenches your jaw during sleep.</li>
        <li><strong>A shifting life structure:</strong> A career transition, a changing relationship role, or an outdated identity quietly detaching to make room for what comes next.</li>
        <li><strong>Unvoiced boundaries:</strong> Holding back difficult words because you fear disrupting fragile harmony.</li>
      </ul>

      <h2>2. Reading the Dream Through Hexagram 23: Splitting Apart (山地剝 · Bō)</h2>
      <p>In the I Ching, the archetypal pattern of erosion and necessary shedding is <strong>Hexagram #23 — Splitting Apart (Mountain over Earth, ☶☷)</strong>. Five yin lines rise steadily from below, leaving only a single yang line resting atop the mountain crest—like autumn leaves yielding to frost or an old timber roof weathering down to its frame.</p>
      <blockquote>"Splitting Apart: It does not further one to go anywhere. The superior person strengthens those below to secure the dwelling." — Book of Changes, Hexagram 23</blockquote>
      <p>Crucially, Hexagram 23 never treats shedding as meaningless destruction. Its Great Image teaches <em>Shùn ér zhǐ</em> (順而止): <strong>yield gracefully and come to stillness</strong>. When an outer shell begins to peel away, forcing expansion or clinging desperately to exhausted routines only accelerates fatigue. Wisdom lies in pausing, fortifying the foundations beneath your feet, and letting obsolete burdens fall cleanly away.</p>

      <h2>3. After Erosion Comes Return: From Hexagram 23 to Hexagram 24</h2>
      <p>In King Wen's sequence, Hexagram 23 (<em>Splitting Apart</em>) is immediately followed by <strong>Hexagram #24 — Return (Earth over Thunder, ☷☳ · Fù)</strong>. At the winter solstice, when darkness reaches its deepest stillness, a single spark of yang quietly stirs beneath the frozen earth. Shedding is the prerequisite for renewal.</p>
      <p>Paired with <strong>Hexagram #52 — Keeping Still (Mountain over Mountain, ☶☶ · Gèn)</strong>, the dream becomes a compassionate invitation rather than a warning:</p>
      <ol>
        <li><strong>Audit your load today:</strong> Identify one commitment or expectation you have been clenching onto purely out of habit.</li>
        <li><strong>Restore physical rhythm:</strong> Prioritize unhurried sleep, hydration, and unclenching the shoulders and jaw before bed.</li>
        <li><strong>Reinforce the base before building higher:</strong> Reconnect with trusted allies, simplify your schedule, and let clarity settle before making major leaps.</li>
      </ol>
      <p>When you meet this dream with curiosity instead of dread, it transforms from an unsettling night vision into an honest compass—reminding you that even when old scaffolding gives way, your core ground remains steady.</p>
    `,
  },
  {
    slug: "iching-beginners-guide",
    category: "I Ching Foundations",
    topicId: "basics",
    readTime: "8 min read",
    date: "2026-03-20",
    cover: "/assets/iching-beginners-guide-cover.webp",
    relatedHexagrams: [1, 2, 5],
    title: "I Ching for Complete Beginners: Coin-Toss Probabilities, Changing Lines, and How to Read Your First Hexagram",
    excerpt:
      "Start the Book of Changes from scratch with clarity and zero mystification. Understand how the three-coin method works mathematically, why moving lines reveal living change, and how Hexagram 5 (Waiting) teaches active patience.",
    bodyHtml: `
      <p>Many newcomers approach the <em>I Ching</em> (Book of Changes) wondering whether it requires decades of classical Chinese study before casting a single reading. In truth, the entire sixty-four hexagram system rests on an astonishingly clean, elegant architecture: <strong>two polarities (Yin and Yang), six stacked positions, and the natural law of transformation at extremes</strong>.</p>

      <h2>1. The Six-Line Architecture: Reading from the Ground Up</h2>
      <p>Every hexagram consists of six horizontal lines built <strong>from bottom to top</strong>—just as a tree grows from roots toward the canopy. Lines 1–3 form the <strong>Lower (Inner) Trigram</strong>, representing your internal state, resources, and immediate environment. Lines 4–6 form the <strong>Upper (Outer) Trigram</strong>, representing external conditions, society, and the broader horizon.</p>
      <p>Each line is either an unbroken <strong>Yang line (⚊)</strong> symbolizing active, creative energy, or a broken <strong>Yin line (⚏)</strong> symbolizing receptive, grounding energy. With 2⁶ = 64 combinations, the Book of Changes maps sixty-four archetypal situations of human life—from pure creative vigor (<strong>Hexagram #1, The Creative</strong>) and receptive nourishment (<strong>Hexagram #2, The Receptive</strong>) to patient timing (<strong>Hexagram #5, Waiting</strong>).</p>

      <h2>2. How the Three-Coin Method Works (And Its Exact Probability)</h2>
      <p>In the traditional Three-Coin Cast (<em>Jin Qian Gua</em>), you toss three identical coins six times—once for each line from Line 1 at the bottom up to Line 6 at the top. Assign <strong>Heads (Yang) = 3</strong> and <strong>Tails (Yin) = 2</strong>. Summing all three coins yields four possible totals:</p>
      <figure class="my-6">
        <img src="/assets/iching-coin-probabilities.webp" alt="Three-coin I Ching probability chart showing 6, 7, 8, and 9" class="w-full rounded-2xl border border-stone-200 shadow-sm" loading="lazy"/>
      </figure>
      <table>
        <thead>
          <tr><th>Coin Sum</th><th>Classical Name</th><th>Line Type</th><th>Probability</th><th>Dynamic Role</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>6</strong> (2+2+2)</td><td>Old Yin (Lao Yin)</td><td>⚏ × (Moving Yin)</td><td>1 / 8 (12.5%)</td><td>Transforms into Yang (⚊)</td></tr>
          <tr><td><strong>7</strong> (3+2+2)</td><td>Young Yang (Shao Yang)</td><td>⚊ (Static Yang)</td><td>3 / 8 (37.5%)</td><td>Remains steady Yang</td></tr>
          <tr><td><strong>8</strong> (3+3+2)</td><td>Young Yin (Shao Yin)</td><td>⚏ (Static Yin)</td><td>3 / 8 (37.5%)</td><td>Remains steady Yin</td></tr>
          <tr><td><strong>9</strong> (3+3+3)</td><td>Old Yang (Lao Yang)</td><td>⚊ ○ (Moving Yang)</td><td>1 / 8 (12.5%)</td><td>Transforms into Yin (⚏)</td></tr>
        </tbody>
      </table>

      <h2>3. Why Moving Lines Are the Soul of the Book of Changes</h2>
      <p>Notice the beauty of the odds: 75% of the time a line is stable (7 or 8), while 25% of the time it reaches an extreme (6 or 9) and flips into its opposite—a principle classical sages called <em>Wù jí bì fǎn</em> ("When a force reaches its peak, it turns toward its complement").</p>
      <ul>
        <li><strong>Primary Hexagram (Ben Gua):</strong> The six lines as first cast—illuminating your present situation.</li>
        <li><strong>Moving Lines (Dong Yao):</strong> The exact pivotal levers or counsel points where change is actively unfolding right now.</li>
        <li><strong>Transformed Hexagram (Bian Gua):</strong> The new hexagram formed after every moving line flips—showing the emerging trajectory if current energies continue.</li>
      </ul>

      <h2>4. Three Practical Rules for Framing Your First Question</h2>
      <ol>
        <li><strong>Ask open, agency-centered questions:</strong> Instead of "Will I be rich?", ask "How should I approach my career project over the next three months to cultivate steady growth?"</li>
        <li><strong>Keep a clear timeframe (1 to 6 months):</strong> The I Ching excels at dynamic timing; overly distant multi-year questions dilute actionable focus.</li>
        <li><strong>Trust the first cast:</strong> Do not re-cast the same question repeatedly hoping for a "better" answer. Take time to reflect on the primary hexagram—even a quiet card like <strong>Hexagram #5 (Waiting)</strong> offers vital wisdom: nourish yourself, sharpen your craft, and move when the clouds gather into rain.</li>
      </ol>
    `,
  },
  {
    slug: "iching-history-guide",
    category: "History & Philosophy",
    topicId: "history",
    readTime: "9 min read",
    date: "2026-03-22",
    cover: "/assets/iching-history-guide-cover.webp",
    relatedHexagrams: [1, 2, 11, 12, 63, 64],
    title: "Three Thousand Years of the I Ching: From Yin-Yang Symbols to Leibniz's Binary and Carl Jung's Synchronicity",
    excerpt:
      "Trace the extraordinary journey of the Book of Changes—the 'Crown of the Classics'—from Fuxi's Eight Trigrams, King Wen's 64 Hexagrams, and Confucius's Ten Wings to Gottfried Leibniz's binary arithmetic and Carl Jung's theory of Synchronicity.",
    bodyHtml: `
      <p>Known across East Asian civilization as the <strong>"Crown of the Classics"</strong> (<em>Qún jīng zhī shǒu</em>), the <em>I Ching</em> is far older than any single dynasty or philosophical school. Both Confucian ethics and Daoist cosmology grew from its roots, and centuries later, its remarkably abstract symbolic language captivated European mathematicians, physicists, and depth psychologists alike.</p>

      <figure class="my-6">
        <img src="/assets/iching-history-timeline-infographic.webp" alt="3,000-year historical timeline of the I Ching" class="w-full rounded-2xl border border-stone-200 shadow-sm" loading="lazy"/>
      </figure>

      <h2>1. The Three Sages Who Shaped the Book of Changes</h2>
      <p>Classical historiography remembers the I Ching's formation as a lineage spanning three great eras:</p>
      <ul>
        <li><strong>Fuxi (Mythic Antiquity):</strong> Observed the patterns of heaven above and the contours of earth below, distilling all natural phenomena into the <strong>Eight Trigrams (Bagua)</strong>—Heaven, Earth, Thunder, Water, Mountain, Wind, Fire, and Lake.</li>
        <li><strong>King Wen of Zhou &amp; the Duke of Zhou (~1050 BCE):</strong> While imprisoned at Youli during the turbulent decline of the Shang dynasty, King Wen paired the Eight Trigrams into <strong>64 Hexagrams</strong> and composed their terse, luminous <em>Judgments</em> (Gua Ci). His son, the Duke of Zhou, authored the 384 individual <em>Line Statements</em> (Yao Ci).</li>
        <li><strong>Confucius &amp; the Ten Wings (~500 BCE):</strong> Legend recounts that Confucius studied the bamboo slips of the I Ching so devotedly that the leather bindings snapped three times. The <em>Ten Wings</em> (Shi Yi)—including the Great Image and Great Treatise—elevated the text from an oracle book into a complete manual of moral cultivation, strategy, and cosmic harmony.</li>
      </ul>

      <h2>2. Gottfried Wilhelm Leibniz and the Dawn of Binary Code</h2>
      <p>In 1701, the French Jesuit missionary Joachim Bouvet sent German polymath <strong>Gottfried Wilhelm Leibniz</strong> a woodblock diagram of Shao Yong's sixty-four hexagrams arranged in circular and square order. Leibniz had just been refining his binary arithmetic (representing all numbers with only <code>0</code> and <code>1</code>).</p>
      <p>Staring at the broken Yin lines (<code>0</code>) and solid Yang lines (<code>1</code>), Leibniz realized with astonishment that the ancient hexagram sequence counted systematically from <code>000000</code> (0) to <code>111111</code> (63). In his landmark 1703 paper to the French Royal Academy of Sciences, he credited the ancient Chinese figures as a remarkable precursor to binary logic—the mathematical bedrock of modern computing.</p>

      <h2>3. Carl Jung and the Principle of Synchronicity</h2>
      <p>Two and a half centuries later, Swiss psychiatrist <strong>Carl Gustav Jung</strong> spent nearly thirty years experimenting with Richard Wilhelm's translation of the I Ching. In his famous 1949 foreword, Jung asked a bold question: why does a seemingly random draw of stalks, coins, or cards so frequently mirror the exact psychological reality of the inquirer?</p>
      <blockquote>"The I Ching does not offer itself with proofs and results; it does not vaunt itself, nor is it easy to approach. Like a part of nature, it waits until it is discovered." — Carl G. Jung</blockquote>
      <p>Jung coined the term <strong>Synchronicity</strong>—an "acausal connecting principle" where inner psychic states and outer physical events coincide meaningfully in the same moment of time. In this lens, consulting the I Ching does not suspend rational thinking; it interrupts our habitual tunnel vision and brings blind spots into focus.</p>

      <h2>4. Why Hexagram 64 Ends with "Before Completion"</h2>
      <p>Perhaps the deepest philosophical signature of the entire Book of Changes lies in its final two hexagrams: <strong>#63 After Completion (Ji Ji)</strong> is followed not by permanent perfection, but by <strong>#64 Before Completion (Wei Ji)</strong>. History, careers, and human hearts never freeze into a finished statue. Every arrival opens a fresh crossing—inviting vigilance, humility, and creative renewal.</p>
    `,
  },
  {
    slug: "iching-workplace-anxiety",
    category: "Career & Resilience",
    topicId: "career",
    readTime: "7 min read",
    date: "2026-03-25",
    cover: "/assets/iching-workplace-anxiety-cover.webp",
    relatedHexagrams: [47, 5, 36],
    title: "How the I Ching Helps Navigate Workplace Anxiety: Three Timeless Lessons from Oppression (#47), Waiting (#5), and Darkening of the Light (#36)",
    excerpt:
      "Facing burnout, stalled recognition, or tense office dynamics? Discover three grounded strategic stances from the Book of Changes—knowing when to conserve voice, when to prepare actively, and when to guard your inner clarity.",
    bodyHtml: `
      <p>Modern workplace anxiety rarely comes from hard work alone. It usually strikes when effort disconnects from visibility: late-night emails that solve nothing, reorganization rumors, managers who dismiss sound proposals, or the exhausting feeling of running fast on a treadmill going nowhere. Interestingly, the scholars and statesmen who preserved the <em>I Ching</em> knew court politics and bureaucratic pressure intimately—and distilled three remarkably practical survival frameworks.</p>

      <h2>1. Hexagram #47 — Oppression / Exhaustion (澤水困 · Kùn): When Words Carry No Weight</h2>
      <p>Picture a lake whose water has drained beneath the riverbed: resources feel dry, support seems scarce, and your explanations fall on deaf ears. The Judgment of Hexagram 47 offers an astonishingly crisp diagnosis: <em>"When one has something to say, it is not believed."</em></p>
      <p>When you find yourself in a <em>Kun</em> phase at work, arguing harder in meetings or defending yourself defensively usually backfires. The I Ching advises:</p>
      <ul>
        <li><strong>Stop spending energy on persuasion where trust is temporarily depleted.</strong></li>
        <li><strong>Anchor your dignity internally:</strong> Deliver clean, undeniable execution on the tasks directly under your control.</li>
        <li><strong>Conserve your vitality:</strong> Treat resource drought as a strategic winter—trim unnecessary commitments and avoid emotional burnout.</li>
      </ul>

      <h2>2. Hexagram #5 — Waiting / Nourishment (水天需 · Xū): Active Patience Before the Crossing</h2>
      <p>Waiting in the I Ching is never passive procrastination. In Hexagram 5 (Water over Heaven, ☵☰), clouds rise high in the sky—rain is inevitable, yet it has not fallen yet. Trying to cross the swollen river prematurely invites frustration.</p>
      <blockquote>"Clouds rise up to heaven: the image of Waiting. Thus the superior person eats and drinks, is joyous and of good cheer." — Great Image, Hexagram 5</blockquote>
      <p>In career transitions, <em>Waiting</em> means shifting from frantic refreshing to <strong>compound preparation</strong>: upgrade a high-leverage skill, organize your portfolio, protect your sleep, and cultivate genuine calm so that when the right opening arrives, you cross cleanly without panic.</p>

      <h2>3. Hexagram #36 — Darkening of the Light (地火明夷 · Míng Yí): Guarding Inner Brightness</h2>
      <p>When Fire sinks beneath the Earth, brilliance is temporarily veiled by a difficult or short-sighted environment. In a turbulent office or under rigid leadership, shining too loudly or challenging every flaw head-on can make you an unnecessary target.</p>
      <p>Hexagram 36 teaches <em>Yòng huì ér míng</em>: <strong>veil your outer sharpness while keeping your inner flame clear and uncorrupted</strong>. Stay courteous, observe the shifting landscape with quiet discernment, protect your mental boundaries after hours, and plan your next chapter calmly until dawn returns.</p>
      <p>Anxiety thrives on the illusion that you must solve everything today. The I Ching restores proportion: identify which season you are in—<em>Exhaustion</em>, <em>Waiting</em>, or <em>Veiled Light</em>—and match your stance to the timing.</p>
    `,
  },
  {
    slug: "shuini-yijing",
    category: "Mindfulness & Daily Life",
    topicId: "lifestyle",
    readTime: "6 min read",
    date: "2026-03-28",
    cover: "/assets/shuini-yijing-cover.webp",
    relatedHexagrams: [39, 12, 40, 24],
    title: "Cracked Phone Screen, Unanswered Messages: Beyond Blaming Mercury Retrograde, How the I Ching Reads a Streak of Friction",
    excerpt:
      "We all hit weeks where every plan snags at once—delayed replies, broken gadgets, miscommunications. Instead of blaming bad luck, learn how Hexagram 39 (Obstruction), Hexagram 12 (Standstill), and Hexagram 40 (Deliverance) turn friction into self-mastery.",
    bodyHtml: `
      <p>Some weeks feel mysteriously out of tune. You drop your phone on the bathroom tile, a message you spent an hour drafting sits on "Read" with no reply, a routine commute hits three red lights and a detour, and a small misunderstanding snowballs at work. In pop culture, it is easy to laugh and blame "Mercury Retrograde." Yet when frustration lingers, attributing everything to cosmic mischief leaves us feeling helpless.</p>

      <h2>1. Naming the Pattern: Obstruction (#39) and Standstill (#12)</h2>
      <p>The I Ching maps streaks of external friction with sobering precision through two iconic hexagrams:</p>
      <ul>
        <li><strong>Hexagram #39 — Obstruction (Water over Mountain, ☵☶ · Jiǎn):</strong> Danger and deep water lie directly ahead, while a steep mountain blocks retreat behind you. Forcing forward blindly wastes strength and risks slipping.</li>
        <li><strong>Hexagram #12 — Standstill (Heaven over Earth, ☰☷ · Pǐ):</strong> Heaven rises upward and Earth sinks downward; communication channels temporarily fail to meet in the middle. Messages cross like ships in the night.</li>
      </ul>

      <h2>2. The Antidote: "Turn Inward and Cultivate Virtue"</h2>
      <p>What does the Book of Changes recommend when the outer road clogs? Not frantic pushing, and not superstitious resignation. Look at the Great Image of Hexagram 39:</p>
      <blockquote>"Water on the mountain: the image of Obstruction. Thus the superior person turns attention inward and refines character." — Great Image, Hexagram 39</blockquote>
      <p>Friction acts like a diagnostic mirror. Often, a cascade of small mishaps happens when we are rushing faster than our attention can travel. Slowing down turns the obstruction into an opportunity to reset:</p>
      <ol>
        <li><strong>Choose the "Southwest" (familiar, flat ground):</strong> Hexagram 39 says <em>"The southwest furthers; the northeast does not."</em> Pause high-stakes negotiations and focus on reliable fundamentals, routine maintenance, and supportive friends.</li>
        <li><strong>Declutter communication:</strong> If an important message went unanswered, resist sending three anxious follow-ups. Give the channel space to clear.</li>
        <li><strong>Seek wise counsel:</strong> <em>"It furthers one to see the great person."</em> A calm outside perspective spots detours that frustration hides.</li>
      </ol>

      <h2>3. From Bottleneck to Release: Hexagram #40 (Deliverance)</h2>
      <p>No bottleneck lasts forever. Immediately following Obstruction (#39) comes <strong>Hexagram #40 — Deliverance (Thunder over Water, ☳☵ · Jiě)</strong>: a spring thunderstorm clears stagnant air and melts winter ice. When the pressure finally breaks, act swiftly on what matters most, forgive minor slights quickly, and return smoothly to your rhythm.</p>
    `,
  },
  {
    slug: "tarot-vs-iching",
    category: "Comparative Divination",
    topicId: "comparison",
    readTime: "8 min read",
    date: "2026-04-01",
    cover: "/assets/tarot-vs-iching-cover.webp",
    relatedHexagrams: [1, 2, 61, 63, 64],
    title: "Tarot vs. the I Ching: Core Differences and When to Consult Each Oracle",
    excerpt:
      "Both Western Tarot and the Eastern Book of Changes have guided seekers for centuries, yet they illuminate life through remarkably different lenses. Explore how visual archetypes and dynamic timing complement each other in I Ching Tarot.",
    bodyHtml: `
      <p>At first glance, Western Tarot and the Chinese <em>I Ching</em> (Book of Changes) seem to serve the same purpose: both help us pause, reflect, and look beneath the surface of an uncertain choice. Yet spend time with both systems and you discover two distinct philosophical instruments—one excelling at the <strong>landscape of the heart</strong>, the other at the <strong>physics of timing and strategy</strong>.</p>

      <figure class="my-6">
        <img src="/assets/tarot-vs-iching-philosophy-comparison.webp" alt="Comparison between Western Tarot and the Eastern I Ching" class="w-full rounded-2xl border border-stone-200 shadow-sm" loading="lazy"/>
      </figure>

      <h2>1. Side-by-Side Comparison: Archetypal Imagery vs. Living Change</h2>
      <table>
        <thead>
          <tr><th>Dimension</th><th>Western Tarot (78 Cards)</th><th>Eastern I Ching (64 Hexagrams · 384 Lines)</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Core Language</strong></td><td>Rich symbolic illustrations, mythological figures, emotional archetypes</td><td>Binary Yin–Yang structure, natural elements (Eight Trigrams), dynamic moving lines</td></tr>
          <tr><td><strong>Greatest Strength</strong></td><td>Mirroring hidden feelings, relational dynamics, psychological patterns, creative intuition</td><td>Reading timing (<em>Shi</em>), positional leverage (<em>Wei</em>), cause-and-effect arcs, strategic advance/retreat</td></tr>
          <tr><td><strong>View of Change</strong></td><td>Snapshot of energies &amp; narrative arcs across spread positions</td><td>Built-in transformation engine: Primary Hexagram → Moving Lines → Transformed Hexagram</td></tr>
          <tr><td><strong>Ideal Questions</strong></td><td>"What am I feeling beneath the surface?" · "What unspoken dynamic shapes this bond?"</td><td>"Should I advance or consolidate now?" · "How will this venture unfold over the next 3 months?"</td></tr>
        </tbody>
      </table>

      <h2>2. When to Reach for Tarot vs. When to Consult the I Ching</h2>
      <ul>
        <li><strong>Reach for Tarot imagery</strong> when you feel emotionally tangled, want to explore personal narratives, or need evocative visual metaphors to unlock intuition.</li>
        <li><strong>Consult the I Ching</strong> when you stand at a concrete crossroads—career strategy, partnership timing, launching a venture, or discerning whether conditions are ripe to act or wait.</li>
      </ul>

      <h2>3. The Synthesis: Why I Ching Tarot Unites Both Worlds</h2>
      <p><strong>Cuu Nhi I Ching Tarot</strong> bridges both lineages harmoniously. By pairing evocative, hand-crafted symbolic card art (front face) with the authentic classical structure, Judgment, Great Image, and 384 moving lines of King Wen's 64 Hexagrams (back face), you engage both intuitive right-brain perception and structured left-brain strategic clarity in a single spread.</p>
      <p>Whether you draw a single daily card for centered reflection (<strong>Hexagram #61, Inner Truth</strong>) or cast a three-card Three Powers spread (Heaven · Earth · Humanity), the goal remains timeless: not surrendering your choices to fate, but seeing clearly enough to act with wisdom and grace.</p>
    `,
  },
];

// 3. Build shared CMDK search index (6 blogs + 64 hexagrams in English)
const CMDK_ITEMS = [
  ...EN_BLOG_ARTICLES.map((b) => ({
    type: "Journal",
    title: b.title,
    sub: b.category,
    url: `/en/blog/${b.slug}`,
  })),
  ...CATALOG.map((h) => ({
    type: `Hex #${h.hexagramNumber}`,
    title: `${cleanBrand(h.nameEn)} (${h.nameZh})`,
    sub: cleanBrand(h.cardTitleEn || h.guaCiEn || "").slice(0, 90),
    url: `/en/hexagram/${h.slug}`,
  })),
];

function renderSidebarHtml(activeSlug = "", activeBlogSlug = "") {
  const blogLinks = EN_BLOG_ARTICLES.map((b) => {
    const isAct = activeBlogSlug === b.slug;
    return `<li><a href="/en/blog/${b.slug}" class="yilore-sidebar-blog-link block rounded-lg px-2.5 py-2 text-xs transition ${
      isAct
        ? "bg-amber-100/90 text-amber-950 font-semibold border border-amber-300/70"
        : "text-stone-700 hover:bg-amber-50 hover:text-amber-950"
    }">${esc(b.title)}</a></li>`;
  }).join("\n");

  const hexLinks = CATALOG.map((h) => {
    const isAct = activeSlug === h.slug;
    const cleanName = cleanBrand(h.nameEn);
    const searchStr = `${h.hexagramNumber} ${cleanName} ${h.nameZh} ${h.slug}`.toLowerCase();
    return `<li data-sidebar-hex="${esc(searchStr)}" ${isAct ? 'data-active-hex="true"' : ""}>
      <a href="/en/hexagram/${h.slug}" class="yilore-sidebar-hex-link rounded-lg px-2.5 py-1.5 text-xs transition ${
        isAct
          ? "bg-[#1C1610] text-[#F5E6C4] font-semibold shadow-sm"
          : "text-stone-700 hover:bg-amber-50 hover:text-amber-950"
      }">
        <span class="yilore-sidebar-hex-label">#${String(h.hexagramNumber).padStart(2, "0")} ${esc(cleanName)}</span>
        <span class="shrink-0 text-[11px] opacity-75">${esc(h.nameZh)}</span>
      </a>
    </li>`;
  }).join("\n");

  return `
    <div class="p-4 space-y-5">
      <div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-[#8C6A2B] mb-2">Quick Filter</div>
        <input type="text" placeholder="Filter 64 hexagrams..." oninput="window.filterSidebarHex(this.value)"
          class="w-full rounded-xl border border-[#C4963E]/40 bg-white px-3 py-1.5 text-xs text-stone-800 placeholder-stone-400 focus:border-[#C4963E] focus:outline-none"/>
      </div>
      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#8C6A2B]">I Ching Journal (6)</span>
          <a href="/en/blog" class="text-[11px] text-[#9E7326] hover:underline">All →</a>
        </div>
        <ul class="space-y-1">${blogLinks}</ul>
      </div>
      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#8C6A2B]">64 Hexagrams</span>
          <a href="/en/hexagram" class="text-[11px] text-[#9E7326] hover:underline">Index →</a>
        </div>
        <ul class="space-y-0.5">${hexLinks}</ul>
      </div>
    </div>
  `;
}

function renderShell({
  title,
  description,
  canonicalUrl,
  viAlternateUrl,
  ogImage,
  activeNav,
  activeHexSlug = "",
  activeBlogSlug = "",
  extraStyles = "",
  mainContentHtml,
  extraScripts = "",
}) {
  const sidebarContent = renderSidebarHtml(activeHexSlug, activeBlogSlug);
  return `<!DOCTYPE html>
<html lang="en" class="h-full antialiased">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}"/>
  <link rel="canonical" href="${esc(canonicalUrl)}"/>
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}"/>
  <link rel="alternate" hreflang="vi" href="${esc(viAlternateUrl)}"/>
  <link rel="alternate" hreflang="x-default" href="${esc(viAlternateUrl)}"/>

  <meta property="og:title" content="${esc(title)}"/>
  <meta property="og:description" content="${esc(description)}"/>
  <meta property="og:url" content="${esc(canonicalUrl)}"/>
  <meta property="og:image" content="${esc(ogImage)}"/>
  <meta property="og:type" content="article"/>

  <link rel="icon" href="/assets/cuunhi_logo.svg" type="image/svg+xml"/>
  <link rel="apple-touch-icon" href="/assets/cuunhi_logo.svg"/>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=Noto+Serif+TC:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="/assets/0-ih3fdqarqx3.css"/>
  <link rel="stylesheet" href="/assets/17oi8.piueyjj.css"/>

  <style>
    body { font-family: 'Playfair Display', 'Noto Serif TC', Georgia, serif; overflow-x: hidden; color: #1c1917; }
    .prose p { margin-bottom: 0.85rem; line-height: 1.8; color: #292524; }
    .prose strong { color: #1c1917; font-weight: 700; }
    .prose h2 { font-size: 1.4rem; font-weight: 700; color: #1c1917; margin-top: 1.75rem; margin-bottom: 0.75rem; }
    .prose h3 { font-size: 1.12rem; font-weight: 600; color: #1c1917; margin-top: 1.25rem; margin-bottom: 0.5rem; }
    .prose blockquote { border-left: 3px solid #C4963E; padding: 0.75rem 1rem; color: #44403c; font-style: italic; background: #FAF6EC; border-radius: 0 0.75rem 0.75rem 0; margin: 1.1rem 0; }
    .prose ul { list-style-type: disc; padding-left: 1.35rem; margin-bottom: 0.9rem; }
    .prose ol { list-style-type: decimal; padding-left: 1.35rem; margin-bottom: 0.9rem; }
    .prose li { margin-bottom: 0.45rem; line-height: 1.75; color: #292524; }
    .prose table { width: 100%; border-collapse: collapse; margin: 1.25rem 0; font-size: 0.875rem; }
    .prose th, .prose td { border: 1px solid rgba(196, 150, 62, 0.35); padding: 0.6rem 0.8rem; text-align: left; }
    .prose th { background-color: #FAF4E4; font-weight: 700; color: #4A3514; }
    .sidebar-scroll::-webkit-scrollbar { width: 5px; }
    .sidebar-scroll::-webkit-scrollbar-thumb { background: #d6d3d1; border-radius: 4px; }

    .yilore-header {
      position: sticky; top: 0; z-index: 110; display: flex; height: 4rem; flex-shrink: 0;
      align-items: center; justify-content: space-between;
      border-bottom: 1px solid rgba(196, 150, 62, 0.35);
      background-color: rgba(250, 247, 240, 0.97); backdrop-filter: blur(8px);
      padding: 0 1rem; box-shadow: 0 4px 18px rgba(28, 22, 14, 0.06);
    }
    @media (min-width: 640px) { .yilore-header { padding: 0 1.5rem; } }
    .yilore-mobile-menu-btn {
      display: inline-flex; height: 2.25rem; width: 2.25rem; flex-shrink: 0;
      align-items: center; justify-content: center; border-radius: 0.5rem;
      border: 1px solid rgba(196, 150, 62, 0.4); background: #fff; color: #44403c; cursor: pointer;
    }
    @media (min-width: 1024px) { .yilore-mobile-menu-btn { display: none !important; } }
    .yilore-top-nav {
      display: none; align-items: center; gap: 0.25rem; margin-left: 1rem;
      font-size: 0.875rem; font-weight: 500; color: #57534e;
    }
    @media (min-width: 768px) { .yilore-top-nav { display: flex; } }
    .yilore-cmdk-btn {
      display: none; align-items: center; gap: 0.5rem; border-radius: 9999px;
      border: 1px solid rgba(196, 150, 62, 0.38); background-color: #FDFBF7;
      padding: 0.375rem 0.75rem; font-size: 0.75rem; color: #5C4A32; cursor: pointer;
    }
    @media (min-width: 640px) { .yilore-cmdk-btn { display: inline-flex; } }

    .yilore-shell { display: flex; flex: 1 1 auto; width: 100%; max-width: 100vw; min-height: calc(100vh - 4rem); position: relative; }
    .yilore-sidebar-desktop {
      display: none; width: 280px; min-width: 280px; max-width: 280px; flex: 0 0 280px;
      border-right: 1px solid rgba(196, 150, 62, 0.28); background-color: #FAF6EC;
      position: sticky; top: 4rem; height: calc(100vh - 4rem); overflow-y: auto; overflow-x: hidden; box-sizing: border-box;
    }
    @media (min-width: 1024px) { .yilore-sidebar-desktop { display: block; } }
    .yilore-main-col {
      flex: 1 1 0%; min-width: 0; max-width: 100%;
      background-color: #F6F3EB;
      background-image:
        radial-gradient(circle at 50% 0%, rgba(196, 150, 62, 0.09) 0%, transparent 70%),
        linear-gradient(to right, rgba(196, 150, 62, 0.055) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(196, 150, 62, 0.055) 1px, transparent 1px);
      background-size: 100% 100%, 48px 48px, 48px 48px;
      overflow-x: hidden;
    }
    .yilore-sidebar-blog-link { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; line-height: 1.4; }
    .yilore-sidebar-hex-link { display: flex; align-items: center; justify-content: space-between; gap: 0.35rem; width: 100%; box-sizing: border-box; }
    .yilore-sidebar-hex-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1 1 0%; }

    .yilore-mobile-backdrop { position: fixed; inset: 0; z-index: 130; background: rgba(0,0,0,0.45); backdrop-filter: blur(2px); display: none; }
    .yilore-mobile-backdrop.is-open { display: block; }
    .yilore-mobile-drawer {
      position: fixed; top: 0; left: 0; bottom: 0; width: 290px; max-width: 85vw; z-index: 140;
      background: #FAF6EC; border-right: 1px solid rgba(196,150,62,0.3); box-shadow: 0 20px 25px -5px rgba(0,0,0,0.2);
      overflow-y: auto; overflow-x: hidden; transform: translateX(-105%); transition: transform 0.22s ease-in-out; box-sizing: border-box;
    }
    .yilore-mobile-drawer.is-open { transform: translateX(0); }
    @media (min-width: 1024px) { .yilore-mobile-backdrop, .yilore-mobile-drawer { display: none !important; } }

    .yilore-cmdk-modal {
      position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,0.5); backdrop-filter: blur(3px);
      display: none; align-items: flex-start; justify-content: center; padding: 4.5rem 1rem 1rem;
    }
    .yilore-cmdk-modal.is-open { display: flex; }

    .yilore-grid-3 { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 1rem; }
    @media (min-width: 640px) { .yilore-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (min-width: 1024px) { .yilore-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    .yilore-grid-2 { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 1.25rem; }
    @media (min-width: 640px) { .yilore-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

    .imperial-card {
      background: linear-gradient(180deg, #FDFBF7 0%, #F5EFE2 100%);
      border: 1px solid rgba(196, 150, 62, 0.45);
      box-shadow: 0 10px 28px -10px rgba(92, 74, 44, 0.12), inset 0 0 0 2px #FDFBF7;
    }
    .yilore-lightbox {
      position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.85); backdrop-filter: blur(4px);
      display: none; align-items: center; justify-content: center; padding: 1.5rem;
    }
    .yilore-lightbox.is-open { display: flex; }
    .yilore-lightbox-content { position: relative; max-width: 900px; max-height: 94vh; display: flex; align-items: center; justify-content: center; }
    .yilore-lightbox-img { max-width: 100%; max-height: 90vh; object-fit: contain; border-radius: 1rem; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.2); }
    .yilore-lightbox-close {
      position: absolute; top: -2.75rem; right: 0; width: 2.25rem; height: 2.25rem; border-radius: 9999px;
      background: rgba(255,255,255,0.2); color: #fff; font-size: 1.25rem; font-weight: bold;
      display: flex; align-items: center; justify-content: center; cursor: pointer; border: none;
    }
    .yilore-lightbox-close:hover { background: rgba(255,255,255,0.4); }
    ${extraStyles}
  </style>
</head>
<body class="min-h-full flex flex-col bg-[#F6F3EB] text-stone-900">
  <header class="yilore-header">
    <div class="flex items-center gap-2.5 min-w-0">
      <button type="button" class="yilore-mobile-menu-btn" onclick="window.toggleMobileSidebar()" aria-label="Open navigation menu">☰</button>
      <a href="/en" class="flex items-center gap-2.5 shrink-0">
        <span class="h-9 w-9 rounded-xl bg-[#16130E] border border-[#C4963E]/60 flex items-center justify-center shadow-sm">
          <img src="/assets/cuunhi_logo.svg" alt="Cuu Nhi" class="w-7 h-7 object-contain"/>
        </span>
        <div class="leading-tight">
          <div class="font-bold text-sm sm:text-base text-[#1C1610] tracking-wide">Cuu Nhi</div>
          <div class="text-[10px] uppercase tracking-[0.18em] text-[#8C6A2B] hidden sm:block">I Ching Tarot · 64 Hexagrams</div>
        </div>
      </a>
      <nav class="yilore-top-nav" aria-label="Primary navigation">
        <a href="/en" class="px-3 py-1.5 rounded-lg hover:bg-amber-50 hover:text-amber-950 transition">Home</a>
        <a href="/en/hexagram" class="px-3 py-1.5 rounded-lg transition ${activeNav === "hexagram" ? "bg-[#1C1610] text-[#F5E6C4] font-semibold" : "hover:bg-amber-50 hover:text-amber-950"}">64 Hexagrams</a>
        <a href="/en/blog" class="px-3 py-1.5 rounded-lg transition ${activeNav === "blog" ? "bg-[#1C1610] text-[#F5E6C4] font-semibold" : "hover:bg-amber-50 hover:text-amber-950"}">Journal</a>
        <a href="/en#oracle" class="px-3 py-1.5 rounded-lg text-[#8A5A12] font-semibold hover:bg-amber-50 transition">Cast Oracle</a>
      </nav>
    </div>

    <div class="flex items-center gap-2">
      <button type="button" class="yilore-cmdk-btn" onclick="window.openCmdK()">
        <span>🔍 Search 64 hexagrams...</span>
        <kbd class="rounded border border-stone-300 bg-white px-1.5 py-0.5 text-[10px] font-mono text-stone-500">⌘K</kbd>
      </button>
      <div class="inline-flex items-center rounded-full border border-[#C4963E]/45 bg-white p-0.5 text-[11px] font-bold" role="group" aria-label="Language switcher">
        <a href="${esc(viAlternateUrl.replace("https://ichingtarot.com", ""))}" hreflang="vi" class="px-2 py-0.5 rounded-full text-stone-600 hover:text-stone-900 transition">VI</a>
        <span aria-current="page" class="px-2 py-0.5 rounded-full bg-[#1C1610] text-[#F5E6C4]">EN</span>
      </div>
      <a href="/en#oracle" class="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#1C1610] text-[#F5E6C4] border border-[#C4963E]/70 px-3.5 py-1.5 text-xs font-semibold hover:brightness-110 transition">
        <span>☯ Cast Now</span>
      </a>
    </div>
  </header>

  <div id="mobile-sidebar-backdrop" class="yilore-mobile-backdrop" onclick="window.toggleMobileSidebar(false)"></div>
  <aside id="mobile-sidebar-drawer" class="yilore-mobile-drawer sidebar-scroll" aria-label="Mobile encyclopedia navigation">
    <div class="flex items-center justify-between px-4 py-3 border-b border-[#C4963E]/30">
      <span class="font-bold text-sm text-[#1C1610]">Cuu Nhi Archive</span>
      <button type="button" onclick="window.toggleMobileSidebar(false)" class="rounded-lg border border-stone-300 px-2 py-0.5 text-xs text-stone-600">✕</button>
    </div>
    ${sidebarContent}
  </aside>

  <div class="yilore-shell">
    <aside id="desktop-sidebar" class="yilore-sidebar-desktop sidebar-scroll" aria-label="Encyclopedia navigation">
      ${sidebarContent}
    </aside>

    <div class="yilore-main-col">
      ${mainContentHtml}

      <footer class="relative py-14 px-5 sm:px-8 border-t border-[#C4963E]/30 bg-[#17181C] text-stone-300 mt-12">
        <div class="max-w-6xl mx-auto">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-10">
            <div class="col-span-2 sm:col-span-1">
              <div class="flex items-center gap-2.5 mb-3">
                <span class="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-zinc-950 flex items-center justify-center border border-[#C4963E]/40">
                  <img alt="Cuu Nhi" class="w-7 h-7 object-contain" src="/assets/cuunhi_logo.svg"/>
                </span>
                <span class="text-white font-semibold text-base tracking-wide">Cuu Nhi</span>
              </div>
              <p class="text-xs text-stone-400 leading-relaxed max-w-[230px]">
                Classical Book of Changes &amp; I Ching Tarot Sanctuary — illuminating timely decisions with Little Dragon Cuu Nhi.
              </p>
            </div>
            <div>
              <h3 class="font-semibold text-sm mb-3 text-white">Divination</h3>
              <ul class="space-y-2 text-xs text-stone-400">
                <li><a href="/en#oracle" class="hover:text-amber-400 transition">Interactive Card Studio</a></li>
                <li><a href="/en/hexagram" class="hover:text-amber-400 transition">64 Hexagrams Encyclopedia</a></li>
                <li><a href="/en/app" class="hover:text-amber-400 transition">Cuu Nhi Journal Workspace</a></li>
              </ul>
            </div>
            <div>
              <h3 class="font-semibold text-sm mb-3 text-white">Knowledge Library</h3>
              <ul class="space-y-2 text-xs text-stone-400">
                <li><a href="/en/hexagram" class="hover:text-amber-400 transition">All 64 Hexagrams &amp; 384 Lines</a></li>
                <li><a href="/en/blog" class="hover:text-amber-400 transition">I Ching Journal (6 Essays)</a></li>
              </ul>
            </div>
            <div>
              <h3 class="font-semibold text-sm mb-3 text-white">Languages</h3>
              <ul class="space-y-2 text-xs text-stone-400">
                <li><a href="/en" class="hover:text-amber-400 transition">English Edition</a></li>
                <li><a href="${esc(viAlternateUrl.replace("https://ichingtarot.com", ""))}" hreflang="vi" class="hover:text-amber-400 transition">Phiên Bản Tiếng Việt</a></li>
              </ul>
            </div>
          </div>
          <div class="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-3">
            <p>© 2025-2026 Cuu Nhi I Ching Tarot. All rights reserved.</p>
            <div class="flex gap-4">
              <a href="/en" class="hover:text-stone-300">Home</a>
              <a href="/en/hexagram" class="hover:text-stone-300">64 Hexagrams</a>
              <a href="/en/blog" class="hover:text-stone-300">Journal</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  </div>

  <!-- ⌘K Global Search Modal -->
  <div id="cmdk-modal" class="yilore-cmdk-modal" onclick="if(event.target===this)window.closeCmdK()">
    <div class="w-full max-w-xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
      <div class="flex items-center border-b border-stone-200 px-4 py-3">
        <span class="mr-3 text-stone-400">🔍</span>
        <input id="cmdk-input" type="text" placeholder="Search hexagram name, number (1-64), or journal essay (e.g., Creative, Waiting, teeth)..." class="w-full bg-transparent text-sm text-stone-900 placeholder-stone-400 focus:outline-none"/>
        <button type="button" onclick="window.closeCmdK()" class="ml-2 rounded border border-stone-200 px-2 py-0.5 text-xs text-stone-400 hover:text-stone-700 cursor-pointer">ESC</button>
      </div>
      <ul id="cmdk-results" class="max-h-96 overflow-y-auto divide-y divide-stone-100 p-2"></ul>
    </div>
  </div>

  <!-- Lightbox Modal -->
  <div id="yilore-lightbox" class="yilore-lightbox" onclick="closeYiloreLightbox(event)">
    <div class="yilore-lightbox-content">
      <button type="button" class="yilore-lightbox-close" onclick="closeYiloreLightbox()" title="Close (Esc)">✕</button>
      <img id="yilore-lightbox-img" class="yilore-lightbox-img" src="" alt="Cuu Nhi I Ching Tarot Card"/>
    </div>
  </div>

  <script>
    window.__CMDK_ITEMS__ = ${JSON.stringify(CMDK_ITEMS)};
    window.toggleMobileSidebar = function(force) {
      var drawer = document.getElementById('mobile-sidebar-drawer');
      var backdrop = document.getElementById('mobile-sidebar-backdrop');
      if (!drawer || !backdrop) return;
      var next = typeof force === 'boolean' ? force : !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', next);
      backdrop.classList.toggle('is-open', next);
    };
    window.filterSidebarHex = function(q) {
      var term = (q || '').toLowerCase().trim();
      document.querySelectorAll('[data-sidebar-hex]').forEach(function(el) {
        var hay = el.getAttribute('data-sidebar-hex') || '';
        el.style.display = hay.indexOf(term) !== -1 ? '' : 'none';
      });
    };
    window.openCmdK = function() {
      var modal = document.getElementById('cmdk-modal');
      var input = document.getElementById('cmdk-input');
      if (!modal || !input) return;
      modal.classList.add('is-open');
      input.value = '';
      window.renderCmdKResults('');
      setTimeout(function() { input.focus(); }, 30);
    };
    window.closeCmdK = function() {
      var modal = document.getElementById('cmdk-modal');
      if (modal) modal.classList.remove('is-open');
    };
    window.renderCmdKResults = function(q) {
      var list = document.getElementById('cmdk-results');
      if (!list) return;
      var term = (q || '').toLowerCase().trim();
      var filtered = (window.__CMDK_ITEMS__ || []).filter(function(it) {
        return !term || it.title.toLowerCase().indexOf(term) !== -1 || it.type.toLowerCase().indexOf(term) !== -1 || (it.sub && it.sub.toLowerCase().indexOf(term) !== -1);
      }).slice(0, 20);
      if (filtered.length === 0) {
        list.innerHTML = '<li class="p-4 text-center text-xs text-stone-400">No matching hexagrams or essays found.</li>';
        return;
      }
      list.innerHTML = filtered.map(function(it) {
        return '<li><a href="' + it.url + '" class="flex items-start justify-between gap-3 rounded-xl p-2.5 hover:bg-amber-50/80 transition">' +
          '<div class="min-w-0"><div class="flex items-center gap-2">' +
          '<span class="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">' + it.type + '</span>' +
          '<span class="font-semibold text-sm text-stone-900 truncate">' + it.title + '</span></div>' +
          '<p class="mt-0.5 text-xs text-stone-500 line-clamp-1">' + (it.sub || '') + '</p></div>' +
          '<span class="text-xs text-stone-400 shrink-0">→</span></a></li>';
      }).join('');
    };
    function openYiloreLightbox(src, alt) {
      var lb = document.getElementById('yilore-lightbox');
      var img = document.getElementById('yilore-lightbox-img');
      if (!lb || !img) return;
      img.src = src;
      img.alt = alt || 'Cuu Nhi I Ching Tarot Card';
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
    function closeYiloreLightbox(e) {
      if (e && e.target && e.target.id === 'yilore-lightbox-img') return;
      var lb = document.getElementById('yilore-lightbox');
      if (lb) lb.classList.remove('is-open');
      document.body.style.overflow = '';
    }
    document.addEventListener('keydown', function(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        window.openCmdK();
      } else if (e.key === 'Escape') {
        window.closeCmdK();
        closeYiloreLightbox();
      }
    });
    var cmdkInput = document.getElementById('cmdk-input');
    if (cmdkInput) {
      cmdkInput.addEventListener('input', function(e) { window.renderCmdKResults(e.target.value); });
    }
    document.addEventListener('click', function(e) {
      var card = e.target.closest('[data-lightbox-src]');
      if (card) {
        openYiloreLightbox(card.getAttribute('data-lightbox-src'), card.getAttribute('data-lightbox-alt'));
      }
    });
    try {
      var deskSidebar = document.getElementById('desktop-sidebar');
      var activeItem = deskSidebar && deskSidebar.querySelector('[data-active-hex="true"]');
      if (deskSidebar && activeItem) {
        var offset = activeItem.offsetTop - Math.max(120, Math.floor(deskSidebar.clientHeight / 3));
        if (offset > 0) deskSidebar.scrollTop = offset;
      }
    } catch (e) {}
    ${extraScripts}
  </script>
</body>
</html>`;
}

// 4. Generate /en/hexagram/index.html
const hexCatalogCardsHtml = CATALOG.map((h) => {
  const [upper, lower, sym] = HEX_TRIGRAMS[h.hexagramNumber] || ["Heaven", "Heaven", "☰"];
  const cleanName = cleanBrand(h.nameEn);
  const cardImg = `/yilore-cards/en/${h.hexagramNumber}a-en.webp`;
  const searchKey = `${h.hexagramNumber} ${cleanName} ${h.nameZh} ${upper} ${lower} ${cleanBrand(h.guaCiEn || "")}`.toLowerCase();
  return `<li data-hex-item data-trigrams="${upper.toLowerCase()} ${lower.toLowerCase()}" data-search="${esc(searchKey)}">
    <a href="/en/hexagram/${h.slug}" class="imperial-card group flex flex-col h-full rounded-2xl p-3.5 transition-all hover:-translate-y-1 hover:border-[#C4963E]">
      <div class="relative mb-3 overflow-hidden rounded-xl border border-[#C4963E]/30 bg-[#14100B] aspect-[2/3]">
        <img src="${cardImg}" alt="Hexagram ${h.hexagramNumber}: ${esc(cleanName)}" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"/>
        <span class="absolute top-2 left-2 rounded-full bg-black/75 border border-[#C4963E]/60 px-2 py-0.5 text-[10px] font-mono font-bold text-[#F3E5AB]">#${String(h.hexagramNumber).padStart(2, "0")}</span>
      </div>
      <div class="flex items-baseline justify-between gap-2 mb-1">
        <h2 class="text-sm font-bold text-stone-900 group-hover:text-[#8A5A12] leading-snug">${esc(cleanName)}</h2>
        <span class="text-xs text-[#8C6A2B] shrink-0">${esc(h.nameZh)}</span>
      </div>
      <div class="text-[11px] text-stone-500 mb-1.5">${sym} ${upper} over ${lower}</div>
      <p class="text-xs text-stone-600 line-clamp-2 leading-relaxed mt-auto">${esc(cleanBrand(h.guaCiEn || h.cardTitleEn || ""))}</p>
    </a>
  </li>`;
}).join("\n");

const trigramPills = [
  { id: "all", label: "All 64 Hexagrams" },
  { id: "heaven", label: "☰ Heaven" },
  { id: "earth", label: "☷ Earth" },
  { id: "thunder", label: "☳ Thunder" },
  { id: "water", label: "☵ Water" },
  { id: "mountain", label: "☶ Mountain" },
  { id: "wind", label: "☴ Wind" },
  { id: "fire", label: "☲ Fire" },
  { id: "lake", label: "☱ Lake" },
]
  .map(
    (p, i) => `<button type="button" data-bagua-pill="${p.id}" onclick="window.filterHexCatalog('${p.id}')" class="rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
      i === 0
        ? "bg-[#1C1610] text-[#F5E6C4] border-[#D4AF37]"
        : "bg-[#FDFBF7] text-[#4A3B28] border-[#C4963E]/40 hover:border-[#C4963E]"
    }">${p.label}</button>`
  )
  .join("\n");

writeHtmlFile(
  "public/en/hexagram/index.html",
  renderShell({
    title: "64 I Ching Hexagrams & 384 Moving Lines Encyclopedia | Cuu Nhi",
    description:
      "Complete English guide to all 64 King Wen I Ching Hexagrams and 384 Moving Lines: Judgments, Great Image, symbolic card art, and practical divination guidance for Career, Love, Wealth, and Health.",
    canonicalUrl: "https://ichingtarot.com/en/hexagram",
    viAlternateUrl: "https://ichingtarot.com/vi/hexagram",
    ogImage: "/yilore-cards/en/1a-en.webp",
    activeNav: "hexagram",
    mainContentHtml: `
      <main class="mx-auto max-w-6xl px-4 sm:px-8 py-8 sm:py-10">
        <section class="imperial-card rounded-3xl p-6 sm:p-8 mb-8">
          <div class="inline-flex items-center gap-2 rounded-full border border-[#C4963E]/45 bg-[#FAF4E4] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#7A5416] mb-3">
            ☯ King Wen Sequence · 64 Hexagrams &amp; 384 Lines
          </div>
          <h1 class="text-2xl sm:text-4xl font-bold text-[#1C1610] leading-tight mb-3">
            The Complete 64 I Ching Hexagrams Encyclopedia
          </h1>
          <p class="text-sm sm:text-base text-stone-600 max-w-3xl leading-relaxed mb-5">
            Explore all sixty-four hexagrams and three hundred eighty-four moving lines of the <em>Book of Changes</em>—paired with native English Cuu Nhi Tarot card art, classical Hanzi texts, and practical guidance for Career, Love, Wealth, and Health.
          </p>
          <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <input id="catalog-search" type="text" placeholder="Search by hexagram name, number (1–64), Hanzi, or keyword..." oninput="window.filterHexSearch(this.value)"
              class="flex-1 rounded-xl border border-[#C4963E]/45 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-[#C4963E] focus:outline-none"/>
            <a href="/en#oracle" class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1C1610] text-[#F5E6C4] border border-[#C4963E] px-5 py-2.5 text-sm font-semibold hover:brightness-110 transition">
              <span>☯ Cast a Live Reading</span>
            </a>
          </div>
          <div class="flex flex-wrap gap-2">${trigramPills}</div>
        </section>

        <ul id="catalog-grid" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          ${hexCatalogCardsHtml}
        </ul>
      </main>
    `,
    extraScripts: `
      window.__ACTIVE_TRIGRAM__ = 'all';
      window.__CATALOG_QUERY__ = '';
      function applyHexCatalogFilters() {
        var q = window.__CATALOG_QUERY__;
        var tri = window.__ACTIVE_TRIGRAM__;
        document.querySelectorAll('[data-hex-item]').forEach(function(li) {
          var hay = li.getAttribute('data-search') || '';
          var tris = li.getAttribute('data-trigrams') || '';
          var okQ = !q || hay.indexOf(q) !== -1;
          var okT = tri === 'all' || tris.indexOf(tri) !== -1;
          li.style.display = (okQ && okT) ? '' : 'none';
        });
      }
      window.filterHexSearch = function(val) {
        window.__CATALOG_QUERY__ = (val || '').toLowerCase().trim();
        applyHexCatalogFilters();
      };
      window.filterHexCatalog = function(tri) {
        window.__ACTIVE_TRIGRAM__ = tri;
        document.querySelectorAll('[data-bagua-pill]').forEach(function(btn) {
          var act = btn.getAttribute('data-bagua-pill') === tri;
          btn.className = act
            ? 'rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer bg-[#1C1610] text-[#F5E6C4] border-[#D4AF37]'
            : 'rounded-full px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer bg-[#FDFBF7] text-[#4A3B28] border-[#C4963E]/40 hover:border-[#C4963E]';
        });
        applyHexCatalogFilters();
      };
    `,
  })
);

// 5. Generate 64 Hexagram pages + 384 Moving Line pages
let hexCount = 0;
let yaoCount = 0;

for (const h of CATALOG) {
  const num = h.hexagramNumber;
  const slug = h.slug;
  const cleanName = cleanBrand(h.nameEn);
  const [upper, lower, sym] = HEX_TRIGRAMS[num] || ["Heaven", "Heaven", "☰"];
  const frontCard = `/yilore-cards/en/${num}a-en.webp`;
  const backCard = `/yilore-cards/en/${num}b-en.webp`;

  const prevHex = CATALOG[(num - 2 + 64) % 64];
  const nextHex = CATALOG[num % 64];
  const relatedHexes = [
    CATALOG[(num + 7) % 64],
    CATALOG[(num + 23) % 64],
    CATALOG[(num + 41) % 64],
  ].filter((r) => r.hexagramNumber !== num);

  const readingSectionsHtml = (h.readingSectionsEn || [])
    .map(
      (sec) => `<div class="rounded-2xl border border-[#C4963E]/30 bg-white/85 p-5 shadow-xs">
        <h3 class="text-base sm:text-lg font-bold text-[#1C1610] mb-2">${esc(sec.heading)}</h3>
        <div class="prose text-sm">${paragraphsHtml(sec.body)}</div>
      </div>`
    )
    .join("\n");

  const div = h.divinationEn || {};
  const divPillars = [
    { icon: "💼", title: "Career & Ambition", text: div.career },
    { icon: "💞", title: "Love & Relationships", text: div.love },
    { icon: "🪙", title: "Wealth & Finance", text: div.wealth },
    { icon: "🌿", title: "Health & Vitality", text: div.health },
  ]
    .filter((p) => p.text)
    .map(
      (p) => `<div class="imperial-card rounded-2xl p-5">
        <div class="flex items-center gap-2 font-bold text-base text-[#1C1610] mb-2">
          <span>${p.icon}</span><span>${p.title}</span>
        </div>
        <p class="text-sm text-stone-700 leading-relaxed">${esc(p.text)}</p>
      </div>`
    )
    .join("\n");

  const linesList = Array.isArray(h.lines) ? h.lines : [];
  const sixLinesHtml = linesList
    .map((ln) => {
      const pos = ln.position;
      const yaoImg = `/yilore-cards/yao_all/${num}-${pos}a.webp`;
      return `<a href="/en/hexagram/${slug}/yao-${pos}" class="group imperial-card flex items-start gap-3.5 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-[#C4963E]">
        <div class="w-16 h-24 shrink-0 overflow-hidden rounded-xl border border-[#C4963E]/40 bg-[#14100B]">
          <img src="${yaoImg}" alt="Hexagram ${num} Line ${pos}" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"/>
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#8A5A12]">Line ${pos} · ${esc(ln.positionLabelEn || "")}</span>
            <span class="text-xs text-stone-500">${esc(ln.positionLabelZh || "")}</span>
          </div>
          <h3 class="text-sm font-bold text-stone-900 group-hover:text-[#8A5A12] leading-snug mb-1">${esc(ln.titleEn || "")}</h3>
          <p class="text-xs text-stone-600 leading-relaxed line-clamp-2">${esc(ln.summaryEn || ln.yaoTextEn || "")}</p>
        </div>
      </a>`;
    })
    .join("\n");

  const faqsHtml = (h.faqsEn || [])
    .map(
      (f) => `<details class="imperial-card rounded-2xl p-4 sm:p-5 group">
        <summary class="font-bold text-sm sm:text-base text-[#1C1610] cursor-pointer list-none flex items-center justify-between gap-3">
          <span>${esc(f.question)}</span>
          <span class="text-[#9E7326] text-xs shrink-0">▼</span>
        </summary>
        <p class="mt-3 text-sm text-stone-700 leading-relaxed border-t border-[#C4963E]/20 pt-3">${esc(f.answer)}</p>
      </details>`
    )
    .join("\n");

  const relatedHtml = relatedHexes
    .map(
      (r) => `<a href="/en/hexagram/${r.slug}" class="group imperial-card flex items-start gap-3.5 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-[#C4963E]">
        <div class="w-16 h-24 shrink-0 overflow-hidden rounded-xl border border-[#C4963E]/35 bg-[#14100B]">
          <img src="/yilore-cards/en/${r.hexagramNumber}a-en.webp" alt="Hexagram ${r.hexagramNumber}: ${esc(cleanBrand(r.nameEn))}" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"/>
        </div>
        <div class="min-w-0 flex-1">
          <h3 class="text-sm font-bold text-stone-900 group-hover:text-[#8A5A12] leading-snug mb-1">Hexagram #${r.hexagramNumber}: ${esc(cleanBrand(r.nameEn))} (${esc(r.nameZh)})</h3>
          <p class="text-xs font-medium text-[#9E7326] mb-1">${esc(cleanBrand(r.cardTitleEn || ""))}</p>
          <p class="text-xs text-stone-600 line-clamp-2 leading-relaxed">${esc(cleanBrand(r.guaCiEn || ""))}</p>
        </div>
      </a>`
    )
    .join("\n");

  writeHtmlFile(
    `public/en/hexagram/${slug}/index.html`,
    renderShell({
      title: `Hexagram ${num}: ${cleanName} (${h.nameZh}) — Judgment, 6 Moving Lines & Meaning | Cuu Nhi`,
      description: cleanBrand(h.subtitleEn || h.guaCiEn || ""),
      canonicalUrl: `https://ichingtarot.com/en/hexagram/${slug}`,
      viAlternateUrl: `https://ichingtarot.com/vi/hexagram/${slug}`,
      ogImage: frontCard,
      activeNav: "hexagram",
      activeHexSlug: slug,
      mainContentHtml: `
        <main class="mx-auto max-w-4xl px-4 sm:px-8 py-8 sm:py-10 space-y-8">
          <nav aria-label="Breadcrumb" class="text-xs text-stone-500 flex items-center gap-1.5 flex-wrap">
            <a href="/en" class="hover:text-[#8A5A12]">Home</a>
            <span>/</span>
            <a href="/en/hexagram" class="hover:text-[#8A5A12]">64 Hexagrams</a>
            <span>/</span>
            <span class="text-stone-800 font-semibold">Hexagram #${num}: ${esc(cleanName)}</span>
          </nav>

          <section class="imperial-card rounded-3xl p-6 sm:p-8">
            <div class="flex flex-wrap items-center gap-2 mb-3">
              <span class="rounded-full border border-[#C4963E]/50 bg-[#FAF4E4] px-3 py-0.5 text-xs font-mono font-bold text-[#7A5416]">Hexagram #${String(num).padStart(2, "0")}</span>
              <span class="text-xs text-stone-600 font-medium">${sym} ${upper} over ${lower}</span>
              <span class="text-xs text-[#8C6A2B] font-semibold">${esc(h.nameZh)}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-bold text-[#1C1610] leading-tight mb-3">
              ${esc(cleanBrand(h.fullTitleEn || `Hexagram ${num}: ${cleanName}`))}
            </h1>
            <p class="text-sm sm:text-base text-stone-600 leading-relaxed mb-5">${esc(cleanBrand(h.subtitleEn || ""))}</p>
            <div class="rounded-2xl border border-[#C4963E]/40 bg-[#FAF4E4]/80 p-4 space-y-2 text-sm">
              <div><strong class="text-[#7A5416]">Judgment (Gua Ci):</strong> ${esc(cleanBrand(h.guaCiEn || ""))} <span class="text-stone-500">(${esc(h.guaCiZh || "")})</span></div>
              <div><strong class="text-[#7A5416]">Great Image:</strong> ${esc(cleanBrand(h.imageCommentaryEn || ""))} <span class="text-stone-500">(${esc(h.imageCommentaryZh || "")})</span></div>
            </div>
          </section>

          <nav aria-label="Section navigation" class="flex flex-wrap gap-2 text-xs">
            <a href="#cards" class="rounded-full border border-[#C4963E]/40 bg-[#FDFBF7] px-3.5 py-1.5 font-semibold text-[#4A3B28] hover:bg-[#1C1610] hover:text-[#F5E6C4] transition">Tarot Cards</a>
            <a href="#overview" class="rounded-full border border-[#C4963E]/40 bg-[#FDFBF7] px-3.5 py-1.5 font-semibold text-[#4A3B28] hover:bg-[#1C1610] hover:text-[#F5E6C4] transition">Overview</a>
            <a href="#divination" class="rounded-full border border-[#C4963E]/40 bg-[#FDFBF7] px-3.5 py-1.5 font-semibold text-[#4A3B28] hover:bg-[#1C1610] hover:text-[#F5E6C4] transition">4 Life Pillars</a>
            <a href="#lines" class="rounded-full border border-[#C4963E]/40 bg-[#FDFBF7] px-3.5 py-1.5 font-semibold text-[#4A3B28] hover:bg-[#1C1610] hover:text-[#F5E6C4] transition">6 Moving Lines</a>
            ${faqsHtml ? `<a href="#faq" class="rounded-full border border-[#C4963E]/40 bg-[#FDFBF7] px-3.5 py-1.5 font-semibold text-[#4A3B28] hover:bg-[#1C1610] hover:text-[#F5E6C4] transition">FAQ</a>` : ""}
          </nav>

          <section id="cards" class="space-y-4">
            <div class="flex items-baseline justify-between gap-3 flex-wrap">
              <h2 class="text-xl sm:text-2xl font-bold text-[#1C1610]">Cuu Nhi I Ching Tarot Card — ${esc(cleanBrand(h.cardTitleEn || cleanName))}</h2>
              <span class="text-xs text-[#8C6A2B]">Click either card to zoom</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div class="imperial-card rounded-2xl p-3 cursor-zoom-in text-center" data-lightbox-src="${frontCard}" data-lightbox-alt="Hexagram ${num} Front Card">
                <img src="${frontCard}" alt="Hexagram ${num} ${esc(cleanName)} Front" class="w-full max-w-[340px] mx-auto rounded-xl shadow-md"/>
                <div class="mt-2.5 text-xs font-semibold text-[#7A5416]">Front Face · Symbolic Imagery</div>
              </div>
              <div class="imperial-card rounded-2xl p-3 cursor-zoom-in text-center" data-lightbox-src="${backCard}" data-lightbox-alt="Hexagram ${num} Back Card">
                <img src="${backCard}" alt="Hexagram ${num} ${esc(cleanName)} Back" class="w-full max-w-[340px] mx-auto rounded-xl shadow-md"/>
                <div class="mt-2.5 text-xs font-semibold text-[#7A5416]">Back Face · Classical Oracle Text</div>
              </div>
            </div>
            ${readingSectionsHtml ? `<div class="space-y-4 pt-2">${readingSectionsHtml}</div>` : ""}
          </section>

          <section id="overview" class="imperial-card rounded-3xl p-6 sm:p-8">
            <h2 class="text-xl sm:text-2xl font-bold text-[#1C1610] mb-4">Classical Structure &amp; Meaning</h2>
            <div class="prose text-sm sm:text-[15px]">${paragraphsHtml(h.overviewEn)}</div>
          </section>

          <section id="divination" class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-bold text-[#1C1610]">Practical Guidance Across 4 Life Pillars</h2>
            <div class="yilore-grid-2">${divPillars}</div>
          </section>

          <section id="lines" class="space-y-4">
            <h2 class="text-xl sm:text-2xl font-bold text-[#1C1610]">All 6 Moving Lines of Hexagram #${num}</h2>
            <div class="yilore-grid-2">${sixLinesHtml}</div>
          </section>

          ${
            faqsHtml
              ? `<section id="faq" class="space-y-3">
                  <h2 class="text-xl sm:text-2xl font-bold text-[#1C1610]">Frequently Asked Questions</h2>
                  <div class="space-y-3">${faqsHtml}</div>
                </section>`
              : ""
          }

          <section class="space-y-4">
            <h2 class="text-xl font-bold text-[#1C1610]">Explore Related Hexagrams</h2>
            <div class="yilore-grid-3">${relatedHtml}</div>
          </section>

          <div class="flex items-center justify-between gap-3 pt-2 border-t border-[#C4963E]/30 text-xs sm:text-sm">
            <a href="/en/hexagram/${prevHex.slug}" class="font-semibold text-[#7A5416] hover:underline">← #${prevHex.hexagramNumber} ${esc(cleanBrand(prevHex.nameEn))}</a>
            <a href="/en/hexagram/${nextHex.slug}" class="font-semibold text-[#7A5416] hover:underline">#${nextHex.hexagramNumber} ${esc(cleanBrand(nextHex.nameEn))} →</a>
          </div>

          <section class="rounded-3xl bg-gradient-to-br from-[#1c1917] to-[#292524] p-7 sm:p-8 text-center text-white shadow-xl">
            <span class="text-3xl mb-2 inline-block">☯</span>
            <h3 class="text-xl sm:text-2xl font-bold mb-2">Consult Little Dragon Cuu Nhi — Cast Your Reading</h3>
            <p class="text-sm text-stone-300 max-w-lg mx-auto mb-5">Draw from the 64-card I Ching Tarot deck or toss three ancient coins to receive timely, balanced guidance grounded in The 64-Hexagram Companion Guidebook.</p>
            <a href="/en#oracle" class="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#F3E5AB] to-[#D4AF37] font-bold text-zinc-950 shadow-lg hover:scale-105 transition-transform">
              <span>☯ Enter the Divination Sanctuary</span>
            </a>
          </section>
        </main>
      `,
    })
  );
  hexCount++;

  // Generate 6 Yao pages for this hexagram
  for (const ln of linesList) {
    const pos = ln.position;
    const yaoCard = `/yilore-cards/yao_all/${num}-${pos}a.webp`;
    const lnDiv = ln.divinationEn || {};
    const lnPillars = [
      { icon: "💼", title: "Career", text: lnDiv.Career || lnDiv.career },
      { icon: "💞", title: "Relationships", text: lnDiv.Relationships || lnDiv.Love || lnDiv.love },
      { icon: "🪙", title: "Wealth", text: lnDiv.Wealth || lnDiv.wealth },
      { icon: "🌿", title: "Health", text: lnDiv.Health || lnDiv.health },
    ]
      .filter((p) => p.text)
      .map(
        (p) => `<div class="imperial-card rounded-2xl p-5">
          <div class="flex items-center gap-2 font-bold text-base text-[#1C1610] mb-2">
            <span>${p.icon}</span><span>${p.title}</span>
          </div>
          <p class="text-sm text-stone-700 leading-relaxed">${esc(p.text)}</p>
        </div>`
      )
      .join("\n");

    const siblingLinesHtml = linesList
      .map(
        (sib) => `<a href="/en/hexagram/${slug}/yao-${sib.position}" class="rounded-xl px-3.5 py-2 text-xs font-semibold border transition ${
          sib.position === pos
            ? "bg-[#1C1610] text-[#F5E6C4] border-[#D4AF37]"
            : "bg-[#FDFBF7] text-[#4A3B28] border-[#C4963E]/40 hover:border-[#C4963E]"
        }">Line ${sib.position} (${esc(sib.positionLabelEn || "")})</a>`
      )
      .join("\n");

    writeHtmlFile(
      `public/en/hexagram/${slug}/yao-${pos}/index.html`,
      renderShell({
        title: `Hexagram ${num} ${cleanName} — Line ${pos} (${cleanBrand(ln.positionLabelEn)}): ${cleanBrand(ln.titleEn)} | Cuu Nhi`,
        description: cleanBrand(ln.summaryEn || ln.yaoTextEn || ""),
        canonicalUrl: `https://ichingtarot.com/en/hexagram/${slug}/yao-${pos}`,
        viAlternateUrl: `https://ichingtarot.com/vi/hexagram/${slug}/yao-${pos}`,
        ogImage: yaoCard,
        activeNav: "hexagram",
        activeHexSlug: slug,
        mainContentHtml: `
          <main class="mx-auto max-w-4xl px-4 sm:px-8 py-8 sm:py-10 space-y-8">
            <nav aria-label="Breadcrumb" class="text-xs text-stone-500 flex items-center gap-1.5 flex-wrap">
              <a href="/en" class="hover:text-[#8A5A12]">Home</a>
              <span>/</span>
              <a href="/en/hexagram" class="hover:text-[#8A5A12]">64 Hexagrams</a>
              <span>/</span>
              <a href="/en/hexagram/${slug}" class="hover:text-[#8A5A12]">Hexagram #${num}: ${esc(cleanName)}</a>
              <span>/</span>
              <span class="text-stone-800 font-semibold">Line ${pos} (${esc(ln.positionLabelEn || "")})</span>
            </nav>

            <section class="imperial-card rounded-3xl p-6 sm:p-8">
              <div class="flex flex-wrap items-center gap-2 mb-3">
                <span class="rounded-full border border-[#C4963E]/50 bg-[#FAF4E4] px-3 py-0.5 text-xs font-mono font-bold text-[#7A5416]">Hexagram #${num} · Line ${pos}</span>
                <span class="text-xs text-[#8C6A2B] font-semibold">${esc(ln.positionLabelEn || "")} (${esc(ln.positionLabelZh || "")})</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-bold text-[#1C1610] leading-tight mb-3">
                ${esc(cleanBrand(ln.titleEn || `Line ${pos}`))}
              </h1>
              <p class="text-sm sm:text-base text-stone-600 leading-relaxed mb-5">${esc(cleanBrand(ln.summaryEn || ""))}</p>
              <div class="rounded-2xl border border-[#C4963E]/40 bg-[#FAF4E4]/85 p-4 text-sm space-y-1.5">
                <div><strong class="text-[#7A5416]">Line Text:</strong> ${esc(cleanBrand(ln.yaoTextEn || ""))}</div>
                ${ln.yaoTextZh ? `<div class="text-stone-500 font-serif">${esc(ln.yaoTextZh)}</div>` : ""}
              </div>
            </section>

            <section class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div class="imperial-card rounded-2xl p-3 cursor-zoom-in text-center" data-lightbox-src="${yaoCard}" data-lightbox-alt="Hexagram ${num} Line ${pos} Calligraphy Card">
                <img src="${yaoCard}" alt="Hexagram ${num} Line ${pos} Calligraphy" class="w-full max-w-[320px] mx-auto rounded-xl shadow-md"/>
                <div class="mt-2.5 text-xs font-semibold text-[#7A5416]">Moving Line Calligraphy · ${esc(ln.titleZh || "")}</div>
              </div>
              <div class="imperial-card rounded-2xl p-3 cursor-zoom-in text-center" data-lightbox-src="${backCard}" data-lightbox-alt="Hexagram ${num} Back Oracle Card">
                <img src="${backCard}" alt="Hexagram ${num} Oracle Back" class="w-full max-w-[320px] mx-auto rounded-xl shadow-md"/>
                <div class="mt-2.5 text-xs font-semibold text-[#7A5416]">Hexagram #${num} · Classical Back</div>
              </div>
            </section>

            <section class="imperial-card rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 class="text-xl font-bold text-[#1C1610]">Classical Commentaries</h2>
              ${
                ln.tuanEn
                  ? `<div class="space-y-1.5">
                      <h3 class="text-sm font-bold uppercase tracking-wider text-[#8A5A12]">Tuan Commentary</h3>
                      <p class="text-sm text-stone-700 leading-relaxed">${esc(cleanBrand(ln.tuanEn))}</p>
                      ${ln.tuanZh ? `<p class="text-xs text-stone-500 italic">${esc(ln.tuanZh)}</p>` : ""}
                    </div>`
                  : ""
              }
              ${
                ln.imageEn
                  ? `<div class="space-y-1.5 border-t border-[#C4963E]/25 pt-4">
                      <h3 class="text-sm font-bold uppercase tracking-wider text-[#8A5A12]">Image Commentary</h3>
                      <p class="text-sm text-stone-700 leading-relaxed">${esc(cleanBrand(ln.imageEn))}</p>
                      ${ln.imageZh ? `<p class="text-xs text-stone-500 italic">${esc(ln.imageZh)}</p>` : ""}
                    </div>`
                  : ""
              }
            </section>

            ${
              lnPillars
                ? `<section class="space-y-4">
                    <h2 class="text-xl font-bold text-[#1C1610]">Line ${pos} Divination Guidance</h2>
                    <div class="yilore-grid-2">${lnPillars}</div>
                  </section>`
                : ""
            }

            <section class="imperial-card rounded-2xl p-5 space-y-3">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <h2 class="text-sm font-bold uppercase tracking-wider text-[#7A5416]">All Lines in Hexagram #${num} (${esc(cleanName)})</h2>
                <a href="/en/hexagram/${slug}" class="text-xs font-semibold text-[#8A5A12] hover:underline">← Back to Full Hexagram Overview</a>
              </div>
              <div class="flex flex-wrap gap-2">${siblingLinesHtml}</div>
            </section>

            <section class="rounded-3xl bg-gradient-to-br from-[#1c1917] to-[#292524] p-7 text-center text-white shadow-xl">
              <span class="text-2xl mb-1 inline-block">☯</span>
              <h3 class="text-xl font-bold mb-2">Explore This Moving Line in a Live Spread</h3>
              <p class="text-sm text-stone-300 max-w-lg mx-auto mb-5">Consult Little Dragon Cuu Nhi to weave Hexagram #${num} Line ${pos} into your personal question.</p>
              <a href="/en#oracle" class="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#F3E5AB] to-[#D4AF37] font-bold text-zinc-950 shadow-lg hover:scale-105 transition-transform">
                <span>☯ Cast Your Reading Now</span>
              </a>
            </section>
          </main>
        `,
      })
    );
    yaoCount++;
  }
}

// 6. Generate /en/blog/index.html + 6 English blog articles
const blogCardsHtml = EN_BLOG_ARTICLES.map(
  (b) => `<article data-blog-card data-topic="${b.topicId}" class="imperial-card group rounded-3xl overflow-hidden flex flex-col transition-all hover:-translate-y-1 hover:border-[#C4963E]">
    <a href="/en/blog/${b.slug}" class="block aspect-[16/9] overflow-hidden bg-stone-900">
      <img src="${b.cover}" alt="${esc(b.title)}" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"/>
    </a>
    <div class="p-5 sm:p-6 flex flex-col flex-1">
      <div class="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#8A5A12] mb-2">
        <span>${esc(b.category)}</span>
        <span class="text-stone-500">${esc(b.readTime)}</span>
      </div>
      <h2 class="text-lg font-bold text-[#1C1610] leading-snug mb-2 group-hover:text-[#8A5A12] transition">
        <a href="/en/blog/${b.slug}">${esc(b.title)}</a>
      </h2>
      <p class="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4 flex-1">${esc(b.excerpt)}</p>
      <a href="/en/blog/${b.slug}" class="inline-flex items-center gap-1 text-xs font-bold text-[#8A5A12] hover:underline">
        <span>Read Full Essay</span><span>→</span>
      </a>
    </div>
  </article>`
).join("\n");

writeHtmlFile(
  "public/en/blog/index.html",
  renderShell({
    title: "I Ching Journal & Applied Psychology Monographs | Cuu Nhi",
    description:
      "Read 6 deep essays connecting the classical Book of Changes with modern psychology: coin-toss math, 3,000 years of history, workplace resilience, dream symbolism, and Tarot vs. I Ching.",
    canonicalUrl: "https://ichingtarot.com/en/blog",
    viAlternateUrl: "https://ichingtarot.com/vi/blog",
    ogImage: "/assets/iching-beginners-guide-cover.webp",
    activeNav: "blog",
    mainContentHtml: `
      <main class="mx-auto max-w-5xl px-4 sm:px-8 py-8 sm:py-10 space-y-8">
        <section class="imperial-card rounded-3xl p-6 sm:p-8">
          <div class="inline-flex items-center gap-2 rounded-full border border-[#C4963E]/45 bg-[#FAF4E4] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#7A5416] mb-3">
            📜 Cuu Nhi I Ching Journal · 6 Monographs
          </div>
          <h1 class="text-2xl sm:text-4xl font-bold text-[#1C1610] leading-tight mb-3">
            I Ching Philosophy &amp; Applied Psychology
          </h1>
          <p class="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed">
            Six curated essays bridging the 3,000-year-old wisdom of the Book of Changes with contemporary life—career navigation, dream symbolism, probability, Carl Jung's Synchronicity, and comparative divination.
          </p>
        </section>

        <div class="yilore-grid-2">
          ${blogCardsHtml}
        </div>
      </main>
    `,
  })
);

let blogCount = 0;
for (const b of EN_BLOG_ARTICLES) {
  const relHexHtml = b.relatedHexagrams
    .map((hn) => {
      const h = CATALOG.find((x) => x.hexagramNumber === hn);
      if (!h) return "";
      return `<a href="/en/hexagram/${h.slug}" class="group imperial-card flex items-start gap-3 rounded-2xl p-3.5 transition hover:-translate-y-0.5 hover:border-[#C4963E]">
        <div class="w-14 h-20 shrink-0 overflow-hidden rounded-lg border border-[#C4963E]/35 bg-[#14100B]">
          <img src="/yilore-cards/en/${h.hexagramNumber}a-en.webp" alt="Hexagram ${h.hexagramNumber}" loading="lazy" class="w-full h-full object-cover"/>
        </div>
        <div class="min-w-0">
          <div class="text-xs font-bold text-stone-900 group-hover:text-[#8A5A12]">#${h.hexagramNumber} ${esc(cleanBrand(h.nameEn))} (${esc(h.nameZh)})</div>
          <p class="text-[11px] text-stone-600 line-clamp-2 mt-1">${esc(cleanBrand(h.guaCiEn || ""))}</p>
        </div>
      </a>`;
    })
    .join("\n");

  writeHtmlFile(
    `public/en/blog/${b.slug}/index.html`,
    renderShell({
      title: `${b.title} | Cuu Nhi I Ching Journal`,
      description: b.excerpt,
      canonicalUrl: `https://ichingtarot.com/en/blog/${b.slug}`,
      viAlternateUrl: `https://ichingtarot.com/vi/blog/${b.slug}`,
      ogImage: b.cover,
      activeNav: "blog",
      activeBlogSlug: b.slug,
      mainContentHtml: `
        <main class="mx-auto max-w-4xl px-4 sm:px-8 py-8 sm:py-10 space-y-8">
          <nav aria-label="Breadcrumb" class="text-xs text-stone-500 flex items-center gap-1.5 flex-wrap">
            <a href="/en" class="hover:text-[#8A5A12]">Home</a>
            <span>/</span>
            <a href="/en/blog" class="hover:text-[#8A5A12]">I Ching Journal</a>
            <span>/</span>
            <span class="text-stone-800 font-semibold">${esc(b.category)}</span>
          </nav>

          <article class="imperial-card rounded-3xl overflow-hidden">
            <div class="aspect-[16/9] w-full overflow-hidden bg-stone-900">
              <img src="${b.cover}" alt="${esc(b.title)}" class="w-full h-full object-cover"/>
            </div>
            <div class="p-6 sm:p-10">
              <div class="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#8A5A12] mb-3">
                <span class="rounded-full bg-[#FAF4E4] border border-[#C4963E]/45 px-3 py-0.5">${esc(b.category)}</span>
                <span class="text-stone-500">${esc(b.readTime)}</span>
                <span class="text-stone-400">·</span>
                <span class="text-stone-500">${esc(b.date)}</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-bold text-[#1C1610] leading-tight mb-4">${esc(b.title)}</h1>
              <p class="text-base text-stone-600 italic leading-relaxed border-b border-[#C4963E]/25 pb-6 mb-6">${esc(b.excerpt)}</p>
              <div class="prose text-sm sm:text-[15.5px]">${b.bodyHtml}</div>
            </div>
          </article>

          <section class="space-y-4">
            <h2 class="text-lg sm:text-xl font-bold text-[#1C1610]">Hexagrams Referenced in This Essay</h2>
            <div class="yilore-grid-3">${relHexHtml}</div>
          </section>

          <section class="rounded-3xl bg-gradient-to-br from-[#1c1917] to-[#292524] p-7 text-center text-white shadow-xl">
            <span class="text-3xl mb-2 inline-block">☯</span>
            <h3 class="text-xl sm:text-2xl font-bold mb-2">Put This Wisdom Into Practice</h3>
            <p class="text-sm text-stone-300 max-w-lg mx-auto mb-5">Draw from our 64-card I Ching Tarot deck and reflect with Little Dragon Cuu Nhi on your real-life question.</p>
            <a href="/en#oracle" class="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#F3E5AB] to-[#D4AF37] font-bold text-zinc-950 shadow-lg hover:scale-105 transition-transform">
              <span>☯ Cast a Reading Now</span>
            </a>
          </section>
        </main>
      `,
    })
  );
  blogCount++;
}

console.log(`Generated English static SEO pages successfully:`);
console.log(`  - /en/hexagram/index.html (1)`);
console.log(`  - /en/hexagram/{slug}/index.html (${hexCount})`);
console.log(`  - /en/hexagram/{slug}/yao-{1..6}/index.html (${yaoCount})`);
console.log(`  - /en/blog/index.html (1) + /en/blog/{slug}/index.html (${blogCount})`);
console.log(`  Total HTML files written: ${1 + hexCount + yaoCount + 1 + blogCount}`);
