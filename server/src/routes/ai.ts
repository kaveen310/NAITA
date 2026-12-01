import { Router } from 'express';
import { getDb } from '../db/database.js';
import { sanitizeText } from '../utils/sanitize.js';

const router = Router();

const SYNONYM_GROUPS: Record<string, string[]> = {
  auto: ['auto', 'car', 'vehicle', 'mechanic', 'engine', 'garage', 'aeti', 'ac', 'මෝටර්', 'වාහන', 'வாகன', 'மோட்டார்'],
  welder: ['weld', 'metal', 'fabrication', 'steel', 'ieti', 'වෑද්දුම්', 'ලෝහ', 'வெல்டிங்', 'உலோகம்'],
  ict: ['ict', 'computer', 'software', 'it', 'hardware', 'graphic', 'design', 'coding', 'network', 'පරිගණක', 'තොරතුරු', 'ග්‍රැෆික්', 'கணினி', 'தகவல்'],
  electric: ['electric', 'wiring', 'solar', 'power', 'panel', 'photovoltaic', 'electronic', 'විදුලි', 'සූර්ය', 'மின்சார', 'சூரிய'],
  health: ['nurse', 'nursing', 'care', 'giver', 'health', 'hospital', 'medical', 'elderly', 'හෙද', 'සෞඛ්‍ය', 'සාත්තු', 'தாதி', 'சுகாதார'],
  hotel: ['cook', 'cookery', 'chef', 'hotel', 'kitchen', 'food', 'bakery', 'hospitality', 'සූප', 'හෝටල්', 'சமையல்', 'ஹோட்டல்'],
  beauty: ['beauty', 'beautician', 'hair', 'salon', 'makeup', 'dresser', 'රූපලාවන්‍ය', 'කොණ්ඩා', 'அழகு', 'சிகை'],
  tailor: ['tailor', 'sewing', 'garment', 'textile', 'fashion', 'dress', 'මැහුම්', 'ඇඟලුම්', 'தையல்', 'ஆடை'],
  construction: ['construct', 'masonry', 'plumb', 'plumber', 'pipe', 'building', 'civil', 'පෙදරේරු', 'ජලනල', 'ඉදිකිරීම්', 'கட்டுமான', 'குழாய்'],
  agriculture: ['agri', 'farm', 'plant', 'nursery', 'field', 'crop', 'garden', 'කෘෂි', 'පැළ', 'වගා', 'விவசாய', 'நாற்று'],
  office: ['clerk', 'office', 'admin', 'typing', 'accounts', 'supermarket', 'retail', 'customer', 'preschool', 'teacher', 'early childhood', 'ලිපිකරු', 'කාර්යාල', 'පෙරපාසල්', 'எழுதுவினைஞர்', 'அலுவலக'],
  rpl: ['rpl', 'prior learning', 'experience', 'trade test', 'certificate', 'nvq', 'පෙර ඉගෙනුම්', 'වෘත්තීය පරීක්ෂණ', 'முன் கற்றல்'],
};

const GREETING_WORDS = ['hi', 'hello', 'hey', 'ayubowan', 'vanakkam', 'good morning', 'good afternoon', 'ආයුබෝවන්', 'වණක්කම්', 'வணக்கம்'];

router.post('/recommend', (req, res) => {
  const rawQuery = sanitizeText(req.body?.query || '', 500);
  const lang = ['en', 'si', 'ta'].includes(req.body?.lang) ? (req.body.lang as 'en' | 'si' | 'ta') : 'en';
  const education = sanitizeText(req.body?.education || '', 100).toLowerCase();
  const district = sanitizeText(req.body?.district || '', 80);
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

  const qLower = rawQuery.toLowerCase();
  const combinedHistoryText = history
    .map((m: any) => sanitizeText(m?.text || '', 200).toLowerCase())
    .join(' ');
  const fullContext = `${combinedHistoryText} ${qLower}`.trim();

  // Handle pure greetings warmly
  const isPureGreeting =
    GREETING_WORDS.some((g) => qLower === g || qLower.startsWith(`${g} `) || qLower.startsWith(`${g}!`)) &&
    qLower.split(/\s+/).length <= 4;

  if (isPureGreeting) {
    const greetReply =
      lang === 'si'
        ? 'ආයුබෝවන්! මම NAITA AI වෘත්තීය උපදේශක. ඔබේ අධ්‍යාපන සුදුසුකම් (උදා: O/L හෝ A/L), කැමති ක්ෂේත්‍රය (මෝටර් රථ, ICT, සූපවේදය, විදුලි, හෙද) හෝ දිස්ත්‍රික්කය මට පවසන්න.'
        : lang === 'ta'
        ? 'வணக்கம்! நான் NAITA AI தொழில் ஆலோசகர். உங்கள் கல்வித் தகுதி (O/L அல்லது A/L), விருப்பமான துறை (வாகனப் பயிற்சி, கணினி, சமையல், மின்சாரம், தாதி) அல்லது மாவட்டத்தைக் கூறுங்கள்.'
        : 'Ayubowan! I am the NAITA AI Course & Career Guide. Tell me your education level (Grade 8/9, O/L, A/L, or Work Experience), your interests (e.g., cars, ICT, cooking, solar, nursing), or your district, and I will guide you!';

    res.json({
      reply: greetReply,
      isRplSuggested: false,
      recommendedCourses: [],
      recommendedInstitution: null,
      quickSuggestions:
        lang === 'si'
          ? ['O/L සමත්: මෝටර් රථ', 'ICT පාඨමාලා', 'මාර්ගගතව අයදුම් කරන්නේ කෙසේද?']
          : lang === 'ta'
          ? ['O/L தேர்ச்சி: வாகனப் பயிற்சி', 'கணினி பாடநெறிகள்', 'இணையத்தில் விண்ணப்பிப்பது எப்படி?']
          : ['After O/L courses', 'How do I apply online?', 'Do apprentices get an allowance?', 'Kandy District Office'],
    });
    return;
  }

  // Handle common procedural chat questions (fees, how to apply, stipend/allowance, contact)
  const asksHowToApply = /(how.*apply|register|application|enroll|අයදුම්|ලියාපදිංචි|விண்ணப்பி)/i.test(qLower);
  const asksFees = /(fee|cost|price|free|pay|ගාස්තු|මුදල්|நெறி.*கட்டணம்|கட்டணம்)/i.test(qLower);
  const asksStipend = /(stipend|allowance|salary|paid|දීමනා|වැටුප්|உதவித்தொகை)/i.test(qLower);

  const db = getDb();
  const courses = db
    .prepare(
      `SELECT c.id, c.title, c.code, c.description, c.nvq_level, c.duration_display,
              c.thumbnail, c.requirements_json, c.features_json, c.application_open,
              cat.name as category_name
       FROM courses c
       LEFT JOIN course_categories cat ON c.category_id = cat.id
       WHERE c.is_active = 1`
    )
    .all() as any[];

  const matchedKeywords = new Set<string>();
  const words = fullContext.split(/[\s,?.!]+/).filter((w) => w.length >= 2);
  words.forEach((w) => matchedKeywords.add(w));

  for (const [, terms] of Object.entries(SYNONYM_GROUPS)) {
    if (terms.some((t) => fullContext.includes(t))) {
      terms.forEach((t) => matchedKeywords.add(t));
    }
  }

  const scored = courses.map((c) => {
    const haystack = `${c.title} ${c.description} ${c.category_name} ${c.features_json} ${c.requirements_json}`.toLowerCase();
    let score = 0;
    for (const kw of matchedKeywords) {
      if (c.title.toLowerCase().includes(kw)) score += 6;
      else if ((c.category_name || '').toLowerCase().includes(kw)) score += 4;
      else if (haystack.includes(kw)) score += 2;
    }
    if (education.includes('a/l') || education.includes('al')) {
      if (c.nvq_level === 'nvq4') score += 3;
    } else if (education.includes('o/l') || education.includes('ol')) {
      if (c.nvq_level === 'both' || c.nvq_level === 'nvq3') score += 2;
    }
    if (c.application_open) score += 1;
    return { ...c, score };
  });

  scored.sort((a, b) => b.score - a.score || a.id - b.id);
  const hasTopicMatch = scored[0]?.score > 1;
  const topCourses = hasTopicMatch ? scored.filter((s) => s.score > 1).slice(0, 4) : [];

  const institutions = db
    .prepare('SELECT id, name, district, institution_type, phone1, email FROM training_institutions WHERE is_active = 1')
    .all() as any[];

  const matchedInst =
    (district && institutions.find((i) => i.district.toLowerCase() === district.toLowerCase())) ||
    institutions.find((i) => qLower.includes(i.district.toLowerCase()));

  const isRplIntent = SYNONYM_GROUPS.rpl.some((t) => qLower.includes(t)) || education.includes('experience');

  let reply = '';
  if (asksHowToApply) {
    reply =
      lang === 'si'
        ? 'මාර්ගගතව අයදුම් කිරීම ඉතා පහසුයි: "ලියාපදිංචිය" (Apply Online) පිටුවට ගොස් ඔබේ දිස්ත්‍රික්කය, මධ්‍යස්ථානය සහ පාඨමාලාව තෝරා පියවර 10 සම්පූර්ණ කරන්න. ඔබට ක්ෂණික යොමු අංකයක් (NAITA-2026-XXXXXX) ලැබෙනු ඇත.'
        : lang === 'ta'
        ? 'இணையத்தில் விண்ணப்பிக்க: "விண்ணப்பிக்க" (Apply Online) பக்கத்திற்குச் சென்று உங்கள் மாவட்டம், பயிற்சி நிலையம் மற்றும் பாடநெறியைத் தேர்ந்தெடுத்து 10 படிகளைப் பூர்த்தி செய்யுங்கள். உடனடி குறிப்பு எண் (NAITA-2026-XXXXXX) கிடைக்கும்.'
        : 'Applying online takes ~3 minutes: Click "Apply Online", pick your district and training centre, select your course, fill in your educational details, optionally attach NIC/O/L copies, and submit to receive your instant tracking Reference Number (`NAITA-2026-XXXXXX`).';
  } else if (asksFees) {
    reply =
      lang === 'si'
        ? 'බොහෝ දිස්ත්‍රික් ආධුනිකත්ව පාඨමාලා සහනදායී හෝ නොමිලේ පැවැත්වේ (සාමාන්‍යයෙන් ලියාපදිංචි ගාස්තුව රු. 1,000ක් පමණ වේ). ජාතික ආයතනවල විශේෂිත පාඨමාලා සඳහා ගාස්තු වෙනස් විය හැකි බැවින් අදාළ පාඨමාලා පිටුව පරීක්ෂා කරන්න.'
        : lang === 'ta'
        ? 'பெரும்பாலான மாவட்ட பயிலுநர் பயிற்சிகள் இலவசமாகவோ அல்லது சலுகைக் கட்டணத்திலோ வழங்கப்படுகின்றன (பதிவுக் கட்டணம் சுமார் ரூ. 1,000). தேசிய நிலையங்களின் பாடநெறி கட்டண விவரங்களுக்கு அந்தந்த பாடநெறிப் பக்கத்தைப் பார்க்கவும்.'
        : 'Standard registration charges listed in NAITA’s digital registry are typically Rs. 1,000. Where official tuition fee amounts are still being updated by centres, the course page displays an official confirmation notice—never unverified prices. Always confirm exact batch fees with the chosen NAITA institute.';
  } else if (asksStipend) {
    reply =
      lang === 'si'
        ? 'ඔව්, විශේෂයෙන් කර්මාන්තශාලා ආශ්‍රිත ප්‍රායෝගික පුහුණුවේදී (OJT) බොහෝ ආධුනිකයින්ට මාසික පුහුණු දීමනාවක් හිමිවේ (වැඩසටහන අනුව වෙනස් වේ).'
        : lang === 'ta'
        ? 'ஆம், குறிப்பாக கைத்தொழில் நிறுவனங்களில் நடைபெறும் செயன்முறைப் பயிற்சியின்போது (OJT) பல பயிலுநர்களுக்கு மாதாந்த உதவித்தொகை வழங்கப்படுகிறது.'
        : 'Yes! Under NAITA’s Enterprise-Based Apprenticeship / OJT programmes, apprentices frequently receive a monthly training allowance from host establishments (varies by programme and sector).';
  } else if (isRplIntent) {
    reply =
      lang === 'si'
        ? 'ඔබට දැනටමත් ක්ෂේත්‍රයේ පළපුරුද්දක් තිබේ නම්, NVQ-RPL (පෙර ඉගෙනුම් හඳුනාගැනීම) හෝ ජාතික වෘත්තීය පරීක්ෂණය හරහා ඉක්මනින් NVQ සහතිකය ලබා ගත හැකිය.'
        : lang === 'ta'
        ? 'உங்களுக்கு ஏற்கனவே பணி அனுபவம் இருந்தால், NVQ-RPL (முன் கற்றல் அங்கீகாரம்) அல்லது தேசிய தொழில் பரீட்சை மூலம் NVQ சான்றிதழைப் பெறலாம்.'
        : 'If you already have practical trade experience, NAITA’s Recognition of Prior Learning (NVQ-RPL) and National Trade Tests allow you to get formally certified without repeating classroom training.';
  } else if (matchedInst && topCourses.length === 0) {
    reply = `Here is the official NAITA centre for ${matchedInst.district} District. You can view its contact details or apply directly to this centre:`;
  } else {
    const countToShow = topCourses.length > 0 ? topCourses : scored.slice(0, 4);
    reply =
      lang === 'si'
        ? `ඔබගේ විමසීමට ගැලපෙන NAITA නිල පාඨමාලා ${countToShow.length}ක් හඳුනාගෙන ඇත. විස්තර බැලීමට පහත කාඩ්පත් ක්ලික් කරන්න:`
        : lang === 'ta'
        ? `உங்கள் கேள்விக்கு ஏற்ற ${countToShow.length} அதிகாரப்பூர்வ NAITA பாடநெறிகள் கீழே உள்ளன:`
        : `Here are the top ${countToShow.length} matching NAITA programmes${education ? ` for ${education.toUpperCase()}` : ''}. Click any course to inspect entry requirements or apply online:`;

    res.json({
      reply,
      isRplSuggested: isRplIntent,
      recommendedCourses: countToShow.map((c) => ({
        id: c.id,
        title: c.title,
        code: c.code,
        category_name: c.category_name,
        nvq_level: c.nvq_level,
        duration_display: c.duration_display,
        thumbnail: c.thumbnail,
      })),
      recommendedInstitution: matchedInst || null,
      quickSuggestions: ['How do I apply online?', 'What are the fees?', 'Do apprentices get an allowance?'],
    });
    return;
  }

  res.json({
    reply,
    isRplSuggested: isRplIntent,
    recommendedCourses: topCourses.map((c) => ({
      id: c.id,
      title: c.title,
      code: c.code,
      category_name: c.category_name,
      nvq_level: c.nvq_level,
      duration_display: c.duration_display,
      thumbnail: c.thumbnail,
    })),
    recommendedInstitution: matchedInst || null,
    quickSuggestions: ['Show popular courses', 'How do I apply online?', 'NVQ-RPL information'],
  });
});

export default router;
