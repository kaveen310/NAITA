import { Language } from '../types';

export const COURSE_I18N: Record<number, { si: { title: string; desc: string }; ta: { title: string; desc: string } }> = {
  1: {
    si: {
      title: 'මෝටර් රථ කාර්මික ශිල්පී (Automobile Mechanic)',
      desc: 'වාහන එන්ජින් පද්ධති, විදුලි උපාංග, තිරිංග, සස්පෙන්ෂන් සහ දෝෂ පරීක්ෂාව පිළිබඳ ප්‍රායෝගික හා න්‍යායාත්මක කාර්මික පුහුණුව.',
    },
    ta: {
      title: 'வாகன இயந்திரவியலாளர் (Automobile Mechanic)',
      desc: 'வாகன இயந்திர அமைப்புகள், மின்சார பாகங்கள், பிரேக், சஸ்பென்ஷன் மற்றும் பழுது கண்டறிதல் குறித்த தொழில்நுட்பப் பயிற்சி.',
    },
  },
  2: {
    si: {
      title: 'වෑද්දුම් ශිල්පී (Welder)',
      desc: 'Arc, MIG, TIG සහ Gas වෑද්දුම් ක්‍රමවේද, ලෝහ සැකසීම සහ කාර්මික ආරක්ෂණ ප්‍රමිතීන් පිළිබඳ පූර්ණ පුහුණුව.',
    },
    ta: {
      title: 'வெல்டிங் தொழில்நுட்பவியலாளர் (Welder)',
      desc: 'Arc, MIG, TIG மற்றும் எரிவாயு வெல்டிங் முறைகள், உலோக வேலைப்பாடு மற்றும் தொழில்துறை பாதுகாப்பு பயிற்சி.',
    },
  },
  3: {
    si: {
      title: 'හෙද සහායක (Nurse Assistant)',
      desc: 'රෝගී සත්කාර, ප්‍රථමාධාර, රෝහල් වාට්ටු කළමනාකරණය සහ මූලික සෞඛ්‍ය සේවා පුහුණු පාඨමාලාව.',
    },
    ta: {
      title: 'தாதி உதவியாளர் (Nurse Assistant)',
      desc: 'நோயாளர் பராமரிப்பு, முதலுதவி, மருத்துவமனை வார்டு பராமரிப்பு மற்றும் அடிப்படை சுகாதார சேவை பயிற்சி.',
    },
  },
  4: {
    si: {
      title: 'මැහුම් ශිල්පී (Tailor)',
      desc: 'ඇඳුම් මෝස්තර නිර්මාණය, රෙදි කැපීම සහ නවීන මැහුම් යන්ත්‍ර භාවිතය පිළිබඳ වෘත්තීය පුහුණුව.',
    },
    ta: {
      title: 'தையல் கலைஞர் (Tailor)',
      desc: 'ஆடை வடிவமைப்பு, துணி வெட்டுதல் மற்றும் நவீன தையல் இயந்திரங்களைப் பயன்படுத்துவதற்கான தொழிற்பயிற்சி.',
    },
  },
  5: {
    si: {
      title: 'වෘත්තීය සූපවේදය (Professional Cookery)',
      desc: 'දේශීය හා ජාත්‍යන්තර ආහාර පිසීමේ කලාව, ආහාර සුරක්ෂිතතාව සහ හෝටල් මුළුතැන්ගෙයි කළමනාකරණය.',
    },
    ta: {
      title: 'தொழில்முறை சமையல் கலை (Professional Cookery)',
      desc: 'உள்நாட்டு மற்றும் சர்வதேச சமையல் கலை, உணவு பாதுகாப்பு மற்றும் ஹோட்டல் சமையலறை முகாமைத்துவம்.',
    },
  },
  6: {
    si: {
      title: 'සූර්ය බලශක්ති පද්ධති කාර්මික ශිල්පී (Solar PV Technician)',
      desc: 'සූර්ය පැනල සවිකිරීම, ඉන්වර්ටර් පද්ධති, නඩත්තුව සහ පුනර්ජනනීය බලශක්ති විදුලි පරිපථ පුහුණුව.',
    },
    ta: {
      title: 'சூரிய ஒளி மின்சக்தி தொழில்நுட்பவியலாளர் (Solar PV Technician)',
      desc: 'சூரிய தகடு பொருத்துதல், இன்வெர்ட்டர் அமைப்புகள், பராமரிப்பு மற்றும் புதுப்பிக்கத்தக்க ஆற்றல் பயிற்சி.',
    },
  },
  7: {
    si: {
      title: 'රූපලාවන්‍ය ශිල්පී (Beautician)',
      desc: 'සම රැකවරණය, මේකප් කලාව, රූපලාවන්‍ය උපකරණ භාවිතය සහ සැලෝන් කළමනාකරණ පුහුණුව.',
    },
    ta: {
      title: 'அழகுக்கலை நிபுணர் (Beautician)',
      desc: 'தோல் பராமரிப்பு, ஒப்பனை கலை, அழகுசாதன உபகරண பயன்பாடு மற்றும் சலூன் முகாமைத்துவப் பயிற்சி.',
    },
  },
  8: {
    si: {
      title: 'විදුලි කාර්මික ශිල්පී (Electrician)',
      desc: 'ගෘහස්ථ සහ කාර්මික විදුලි රැහැන් ඇදීම, පරිපථ ආරක්ෂණය සහ මෝටර් පාලන පද්ධති පුහුණුව.',
    },
    ta: {
      title: 'மின்சாரத் தொழில்நுட்பவியலாளர் (Electrician)',
      desc: 'வீட்டு மற்றும் தொழிற்சாலை மின் இணைப்பு, மின்சுற்று பாதுகாப்பு மற்றும் மோட்டார் கட்டுப்பாட்டுப் பயிற்சி.',
    },
  },
  9: {
    si: {
      title: 'සාත්තු සේවක (Care Giver)',
      desc: 'වැඩිහිටි හා විශේෂ අවශ්‍යතා ඇති පුද්ගලයන් රැකබලා ගැනීමේ ජාත්‍යන්තර ප්‍රමිතියේ සෞඛ්‍ය පුහුණුව.',
    },
    ta: {
      title: 'பராமரிப்பாளர் (Care Giver)',
      desc: 'முதியோர் மற்றும் விசேட தேவையுடையோரைப் பராமரிப்பதற்கான சர்வதேச தரத்திலான சுகாதாரப் பயிற்சி.',
    },
  },
  10: {
    si: {
      title: 'පූර්ව ළමාවිය සංවර්ධන හා පෙරපාසල් ගුරු පුහුණුව',
      desc: 'ළමා මනෝවිද්‍යාව, නිර්මාණශීලී ඉගැන්වීමේ ක්‍රම සහ පෙරපාසල් පන්ති කාමර කළමනාකරණය.',
    },
    ta: {
      title: 'முன்பள்ளி மற்றும் ஆரம்ப சிறுவர் பராமரிப்பு ஆசிரியர்',
      desc: 'குழந்தை உளவியல், ஆக்கபூர்வமான கற்பித்தல் முறைகள் மற்றும் முன்பள்ளி வகுப்பறை முகாமைத்துவப் பயிற்சி.',
    },
  },
  11: {
    si: {
      title: 'තොරතුරු හා සන්නිවේදන තාක්ෂණ ශිල්පී (ICT Technician)',
      desc: 'පරිගණක ජාලකරණය, මෘදුකාංග භාවිතය, දත්ත සමුදායන් සහ කාර්යාල තොරතුරු තාක්ෂණ පුහුණුව.',
    },
    ta: {
      title: 'தகவல் மற்றும் தொடர்பாடல் தொழில்நுட்பவியலாளர் (ICT Technician)',
      desc: 'கணினி வலையமைப்பு, மென்பொருள் பயன்பாடு, தரவுத்தளங்கள் மற்றும் அலுவலக தகவல் தொழில்நுட்பப் பயிற்சி.',
    },
  },
  12: {
    si: {
      title: 'ග්‍රැෆික් නිර්මාණ ශිල්පී (Graphic Designer)',
      desc: 'ඩිජිටල් චිත්‍ර නිර්මාණය, වෙළඳ නාම නිර්මාණකරණය, මුද්‍රණ සැලසුම් සහ නිර්මාණ මෘදුකාංග පුහුණුව.',
    },
    ta: {
      title: 'கிராபிக் வடிவமைப்பாளர் (Graphic Designer)',
      desc: 'டிஜிட்டல் வடிவமைப்பு, பிராண்டிங், அச்சு வடிவமைப்பு மற்றும் கிராபிக் மென்பொருள் பயிற்சி.',
    },
  },
  13: {
    si: {
      title: 'සුපිරි වෙළඳසැල් පාරිභෝගික සේවා සහායක',
      desc: 'සිල්ලර වෙළඳ කළමනාකරණය, මුදල් අයකැමි පද්ධති (POS), භාණ්ඩ ප්‍රදර්ශනය සහ පාරිභෝගික සේවාව.',
    },
    ta: {
      title: 'சூப்பர்மார்க்கெட் வாடிக்கையாளர் சேவை உதவியாளர்',
      desc: 'சில்லறை விற்பனை முகாமைத்துவம், காசாளர் அமைப்பு (POS), பொருள் காட்சிப்படுத்தல் மற்றும் வாடிக்கையாளர் சேவை.',
    },
  },
  14: {
    si: {
      title: 'කොණ්ඩා මෝස්තර ශිල්පී (Hair Dresser)',
      desc: 'නවීන කොණ්ඩා කැපීම, වර්ණ ගැන්වීම, සැකසීම සහ කේශාලංකරණ ශිල්පීය පුහුණුව.',
    },
    ta: {
      title: 'சிகை அலங்காரக் கலைஞர் (Hair Dresser)',
      desc: 'நவீன முடி வெட்டுதல், சாயமிடுதல், சிகை அலங்காரம் மற்றும் சலூன் சுகாதாரப் பயிற்சி.',
    },
  },
  15: {
    si: {
      title: 'ලිපිකරු - සාමාන්‍ය (Clerk - General)',
      desc: 'කාර්යාල පරිපාලනය, ලේඛන කළමනාකරණය, ගිණුම් මූලධර්ම සහ ව්‍යාපාර සන්නිවේදන පුහුණුව.',
    },
    ta: {
      title: 'எழுதுவினைஞர் - பொது (Clerk - General)',
      desc: 'அலுவலக நிர்வாகம், ஆவண மேலாண்மை, கணக்கியல் அடிப்படைகள் மற்றும் வணிகத் தொடர்பாடல் பயிற்சி.',
    },
  },
  16: {
    si: {
      title: 'ජලනල කාර්මික ශිල්පී (Plumber)',
      desc: 'නේවාසික සහ වාණිජ ජල සැපයුම් පද්ධති, සනීපාරක්ෂක උපාංග සවිකිරීම සහ නල නඩත්තුව.',
    },
    ta: {
      title: 'குழாய் பொருத்துநர் (Plumber)',
      desc: 'வீட்டு மற்றும் வணிக நீர் வழங்கல் அமைப்புகள், சுகாதார சாதனங்கள் பொருத்துதல் மற்றும் பராமரிப்புப் பயிற்சி.',
    },
  },
  17: {
    si: {
      title: 'මෝටර් රථ වායු සමීකරණ කාර්මික ශිල්පී (Auto A/C)',
      desc: 'වාහන වායු සමීකරණ පද්ධති සවිකිරීම, ගෑස් පිරවීම, කොම්ප්‍රෙසර් අලුත්වැඩියාව සහ පරීක්ෂාව.',
    },
    ta: {
      title: 'வாகன குளிரூட்டல் இயந்திரவியலாளர் (Auto A/C)',
      desc: 'வாகன ஏ.சி அமைப்புகள் பொருத்துதல், குளிர்பதன வாயு நிரப்புதல் மற்றும் பழுதுபார்த்தல் பயிற்சி.',
    },
  },
  18: {
    si: {
      title: 'පරිගණක දෘඪාංග කාර්මික ශිල්පී (Computer Hardware)',
      desc: 'පරිගණක එකලස් කිරීම, දෝෂ නිරාකරණය, මෘදුකාංග ස්ථාපනය සහ ජාල සම්බන්ධතා පුහුණුව.',
    },
    ta: {
      title: 'கணினி வன்பொருள் தொழில்நுட்பவியலாளர்',
      desc: 'கணினி ஒருங்கிணைப்பு, பழுது கண்டறிதல், இயங்குதள நிறுவல் மற்றும் வலையமைப்புப் பயிற்சி.',
    },
  },
  19: {
    si: {
      title: 'ක්ෂේත්‍ර සහායක - කෘෂිකර්ම (Field Assistant - Agriculture)',
      desc: 'නවීන බෝග වගාව, පස හා පොහොර කළමනාකරණය, පළිබෝධ පාලනය සහ කෘෂි ව්‍යාප්ති පුහුණුව.',
    },
    ta: {
      title: 'கள உதவியாளர் - விவசாயம் (Field Assistant - Agriculture)',
      desc: 'நவீன பயிர் சாகுபடி, மண் மற்றும் உர மேலாண்மை, பூச்சி கட்டுப்பாடு மற்றும் விவசாய விரிவாக்கப் பயிற்சி.',
    },
  },
  20: {
    si: {
      title: 'ඉදිකිරීම් ශිල්පී - පෙදරේරු (Masonry)',
      desc: 'ගොඩනැගිලි ඉදිකිරීම, කපරාරු කිරීම, ටයිල් ඇතිරීම සහ ඉදිකිරීම් සැලසුම් කියවීමේ පුහුණුව.',
    },
    ta: {
      title: 'கட்டுமானக் கலைஞர் - கொத்தனார் (Masonry)',
      desc: 'கட்டிட நிர்மாணம், பூச்சு வேலை, ஓடு பதித்தல் மற்றும் கட்டுமான வரைபட வாசிப்புப் பயிற்சி.',
    },
  },
  21: {
    si: {
      title: 'පැළ තවාන් සංවර්ධන සහායක (Plant Nursery)',
      desc: 'පැළ බෝකිරීම, බද්ධ කිරීම, හරිතාගාර කළමනාකරණය සහ උද්‍යාන අලංකරණ පුහුණුව.',
    },
    ta: {
      title: 'தாவர நாற்றுமேடை அபிவிருத்தி உதவியாளர்',
      desc: 'தாவர இனப்பெருக்கம், ஒட்டுதல், பசுமைக்குடில் பராமரிப்பு மற்றும் தோட்டக்கலைப் பயிற்சி.',
    },
  },
};

export const SECTOR_TA_NAMES: Record<number, string> = {
  1: 'வாகனப் பழுதுபார்ப்பு மற்றும் பராமரிப்புத் துறை',
  2: 'உலோகம் மற்றும் இலகு பொறியியல் துறை',
  3: 'சுகாதாரம் மற்றும் சமூக நலத் துறை',
  4: 'நெசவு மற்றும் ஆடைத் துறை',
  5: 'ஹோட்டல் மற்றும் உணவகத் துறை',
  6: 'மின்சாரம், இலத்திரனியல் மற்றும் தொலைத்தொடர்புத் துறை',
  7: 'தனிநபர் மற்றும் சமூக அபிவிருத்தித் துறை',
  8: 'தகவல் மற்றும் தொடர்பாடல் தொழில்நுட்பத் துறை',
  9: 'அலுவலக முகாமைத்துவத் துறை',
  10: 'கட்டுமானத் துறை',
  11: 'விவசாயம் மற்றும் வனவியல் துறை',
};

export const NEWS_I18N: Record<number, { si: { title: string; summary: string }; ta: { title: string; summary: string } }> = {
  51: {
    si: { title: 'නිපුණ සෞඛ්‍ය ශ්‍රම බලකායක් සඳහා කර්මාන්ත–පුහුණු හවුල්කාරිත්වය ශක්තිමත් කිරීම', summary: 'සෞඛ්‍ය හා සාත්තු සේවා පුහුණු අවස්ථා පුළුල් කිරීමේ නව හවුල්කාරිත්ව වැඩසටහන.' },
    ta: { title: 'திறன்மிக்க சுகாதாரப் பணியாளர்களுக்கான கைத்தொழில்–பயிற்சி கூட்டாண்மை வலுப்படுத்தல்', summary: 'சுகாதாரம் மற்றும் பராமரிப்புத் துறை பயிற்சி வாய்ப்புகளை விரிவுபடுத்தும் புதிய கூட்டாண்மை.' },
  },
  50: {
    si: { title: 'NAITA පාර්ශවකරුවන් ඇගයීමේ උළෙල – මාතර දිස්ත්‍රික්කය 2026', summary: 'මාතර දිස්ත්‍රික්කයේ ආධුනිකත්ව හවුල්කාර කර්මාන්තශාලා සහ ආයතන ඇගයීමේ උත්සවය.' },
    ta: { title: 'NAITA பங்குதாரர் பாராட்டு விழா – மாத்தறை மாவட்டம் 2026', summary: 'மாத்தறை மாவட்டத்தில் பயிலுநர் பயிற்சி வழங்கும் நிறுவனங்களை கௌரவிக்கும் விழா.' },
  },
  49: {
    si: { title: 'NAITA පාර්ශවකරුවන් ඇගයීමේ උළෙල – රත්නපුර දිස්ත්‍රික්කය 2026', summary: 'රත්නපුර දිස්ත්‍රික්කයේ කර්මාන්ත හවුල්කරුවන් ඇගයීමේ නිල උත්සවය.' },
    ta: { title: 'NAITA பங்குதாரர் பாராட்டு விழா – இரத்தினபுரி மாவட்டம் 2026', summary: 'இரத்தினபுரி மாவட்ட கைத்தொழில் பங்குதாரர்களை கௌரவிக்கும் நிகழ்வு.' },
  },
  48: {
    si: { title: 'ඔරුගොඩවත්ත ජපන් ටෙක් ආයතනයෙන් NVQ 4 සුදුසුකම් ලත් ශිල්පීන් 464ක් ක්ෂේත්‍රයට', summary: 'AETI ජපන් ටෙක් ආයතනයේ 31 වන සහතිකපත් ප්‍රදානෝත්සවය.' },
    ta: { title: 'ஒருகொடவத்தை ஜப்பான் டெக் நிலையத்திலிருந்து 464 NVQ 4 பட்டதாரிகள்', summary: 'AETI ஜப்பான் டெக் 31வது பட்டமளிப்பு விழாவில் 464 திறன்மிக்க இளைஞர்கள்.' },
  },
  47: {
    si: { title: 'ලංකා ඛනිජ තෙල් සංස්ථාව සහ NAITA අතර අවබෝධතා ගිවිසුම', summary: 'කාර්මික පුහුණු හා ආධුනිකත්ව වැඩසටහන් සඳහා ඒකාබද්ධ අවබෝධතා ගිවිසුම.' },
    ta: { title: 'இலங்கை பெற்றோலியக் கூட்டுத்தாபனம் மற்றும் NAITA புரிந்துணர்வு ஒப்பந்தம்', summary: 'தொழிற்பயிற்சி மற்றும் பயிலுநர் மேம்பாட்டிற்கான கூட்டு ஒப்பந்தம்.' },
  },
  46: {
    si: { title: 'EDEX Expo 2026 සමාරම්භක උත්සවය සහ NAITA ප්‍රදර්ශන කුටිය', summary: 'තරුණ තරුණියන් සඳහා වෘත්තීය පුහුණු මාර්ගෝපදේශන ප්‍රදර්ශනය.' },
    ta: { title: 'EDEX Expo 2026 ஆரம்ப விழா மற்றும் NAITA அரங்கு', summary: 'இளைஞர்களுக்கான தொழிற்பயிற்சி மற்றும் தொழில் வழிகாட்டல் கண்காட்சி.' },
  },
  41: {
    si: { title: 'AETI - 2027 වර්ෂය සඳහා නව ආධුනිකයින් බඳවා ගැනීම', summary: 'ඔරුගොඩවත්ත මෝටර් රථ ඉංජිනේරු පුහුණු ආයතනයේ 2027 බඳවා ගැනීම් නිවේදනය.' },
    ta: { title: 'AETI - 2027 ஆம் ஆண்டிற்கான புதிய பயிலுநர் சேர்க்கை', summary: 'ஒருகொடவத்தை வாகனப் பொறியியல் பயிற்சி நிலையத்தின் 2027 சேர்க்கை அறிவிப்பு.' },
  },
  40: {
    si: { title: 'NAITA දිවයිනේ ප්‍රථම ස්ථානයට: NVQ-RPL සහතිකපත් පිරිනැමීමේ විශිෂ්ට ජයග්‍රහණයක්', summary: 'පෙර ඉගෙනුම් හඳුනාගැනීමේ (RPL) ජාතික ප්‍රමුඛතාව හිමිකර ගැනීම.' },
    ta: { title: 'NAITA நாட்டில் முதலிடம்: NVQ-RPL சான்றிதழ் வழங்கலில் சாதனை', summary: 'முன் கற்றல் அங்கீகாரம் (NVQ-RPL) சான்றிதழ் வழங்கலில் தேசிய முதலிடம்.' },
  },
  39: {
    si: { title: 'ගම්පහ හෝටල් පුහුණු වැඩසටහන — නව බඳවා ගැනීම්', summary: 'ගම්පහ දිස්ත්‍රික්කයේ සංචාරක හා හෝටල් ක්ෂේත්‍රයේ පුහුණු අවස්ථා.' },
    ta: { title: 'கம்பஹா ஹோட்டல் பயிற்சித் திட்டம் — புதிய சேர்க்கை', summary: 'கம்பஹா மாவட்ட ஹோட்டல் மற்றும் சுற்றுலாத் துறை பயிற்சி வாய்ப்புகள்.' },
  },
  38: {
    si: { title: 'NAITA රැකියා ඇබෑර්තු නිවේදනය — 2026 අගෝස්තු', summary: 'ආයතනික තනතුරු සඳහා බඳවා ගැනීමේ නිල පුවත්පත් නිවේදනය සහ අයදුම්පත්.' },
    ta: { title: 'NAITA வேலைவாய்ப்பு அறிவிப்பு — ஆகஸ்ட் 2026', summary: 'நிறுவனப் பதவிகளுக்கான அதிகாரப்பூர்வ ஆட்சேர்ப்பு விளம்பரம் மற்றும் விண்ணப்பங்கள்.' },
  },
};

export const FAQ_I18N: Record<number, { si: { q: string; a: string }; ta: { q: string; a: string } }> = {
  1: {
    si: {
      q: 'NAITA යනු කුමක්ද සහ එයින් සිදු කරන කාර්යභාරය කුමක්ද?',
      a: 'NAITA යනු ශ්‍රී ලංකාවේ තාක්ෂණික හා වෘත්තීය පුහුණුව ලබා දෙන ප්‍රමුඛතම රාජ්‍ය ආයතනයයි. එය ආධුනිකත්ව වැඩසටහන් කළමනාකරණය කර, කර්මාන්තශාලා පුහුණුව සමඟ ජාතික වෘත්තීය සුදුසුකම් (NVQ) සහතික පිරිනමයි.',
    },
    ta: {
      q: 'NAITA என்றால் என்ன மற்றும் அதன் பணிகள் யாவை?',
      a: 'NAITA என்பது இலங்கையில் தொழில்நுட்ப மற்றும் தொழிற்பயிற்சிகளை வழங்கும் அரச அதிகாரசபையாகும். இது பயிலுநர் பயிற்சித் திட்டங்களை நிர்வகித்து, தேசிய தொழிற்தகைமை (NVQ) சான்றிதழ்களை வழங்குகிறது.',
    },
  },
  2: {
    si: {
      q: 'NAITA පුහුණු වැඩසටහන් සඳහා අයදුම් කළ හැක්කේ කාටද?',
      a: 'අදාළ වෘත්තීය පාඨමාලාව සඳහා අවශ්‍ය අධ්‍යාපන සුදුසුකම් සපුරා ඇති ඕනෑම ශ්‍රී ලාංකික පුරවැසියෙකුට (පාසල් හැරගිය තරුණ තරුණියන් සහ වෘත්තීය කුසලතා අපේක්ෂකයින්) අයදුම් කළ හැකිය.',
    },
    ta: {
      q: 'NAITA பயிற்சித் திட்டங்களுக்கு யார் விண்ணப்பிக்கலாம்?',
      a: 'குறிப்பிட்ட பாடநெறிக்குத் தேவையான கல்வித் தகுதியைப் பூர்த்தி செய்த எந்தவொரு இலங்கைப் பிரஜையும் (பாடசாலை மாணவர்கள், இளைஞர்கள்) விண்ணப்பிக்கலாம்.',
    },
  },
  3: {
    si: {
      q: 'NAITA මඟින් ලබා දෙන පුහුණු වැඩසටහන් වර්ග මොනවාද?',
      a: 'කර්මාන්ත පාදක ආධුනිකත්ව පුහුණුව (EBT), ශිල්පීය ආධුනිකත්ව පුහුණුව (CLAT), NVQ වැඩසටහන්, අවස්ථානුකූල පුහුණුව (SAT) සහ ග්‍රාමීය මට්ටමේ පුහුණුව (VLAT).',
    },
    ta: {
      q: 'NAITA வழங்கும் பயிற்சித் திட்ட வகைகள் யாவை?',
      a: 'கைத்தொழில் அடிப்படையிலான பயிலுநர் பயிற்சி (EBT), கைவினைப் பயிலுநர் பயிற்சி (CLAT), NVQ திட்டங்கள், சூழ்நிலை பயிற்சி (SAT) மற்றும் கிராமியப் பயிற்சி (VLAT).',
    },
  },
  4: {
    si: {
      q: 'NAITA පුහුණු කාලසීමාව කොපමණද?',
      a: 'පාඨමාලාව සහ ක්ෂේත්‍රය අනුව කාලසීමාව වෙනස් වේ. සාමාන්‍යයෙන් මාස 6 සිට අවුරුදු 1–3 දක්වා කාලසීමාවන් පවතී.',
    },
    ta: {
      q: 'NAITA பயிற்சியின் கால அளவு எவ்வளவு?',
      a: 'பாடநெறி மற்றும் துறையைப் பொறுத்து கால அளவு மாறுபடும். பொதுவாக 6 மாதங்கள் முதல் 1–3 ஆண்டுகள் வரை இருக்கும்.',
    },
  },
  5: {
    si: {
      q: 'පුහුණු කාලය තුළ දීමනාවක් හෝ වැටුපක් ලැබේද?',
      a: 'ඔව්, විශේෂයෙන් කර්මාන්තශාලා ආශ්‍රිත ප්‍රායෝගික පුහුණුවේදී (OJT) බොහෝ ආධුනිකයින්ට මාසික පුහුණු දීමනාවක් හිමිවේ.',
    },
    ta: {
      q: 'பயிற்சிக் காலத்தில் உதவித்தொகை வழங்கப்படுமா?',
      a: 'ஆம், குறிப்பாக கைத்தொழில் நிறுவனங்களில் நடைபெறும் செயன்முறைப் பயிற்சியின்போது (OJT) பயிலுநர்களுக்கு மாதாந்த உதவித்தொகை வழங்கப்படுகிறது.',
    },
  },
  6: {
    si: {
      q: 'NAITA පාඨමාලාවක් සඳහා අයදුම් කරන්නේ කෙසේද?',
      a: 'මෙම නිල වෙබ් අඩවියේ "මාර්ගගත ලියාපදිංචිය" පිටුව හරහා හෝ ඔබගේ ළඟම ඇති NAITA දිස්ත්‍රික් කාර්යාලය මඟින් අයදුම් කළ හැකිය.',
    },
    ta: {
      q: 'NAITA பாடநெறிக்கு எவ்வாறு விண்ணப்பிப்பது?',
      a: 'இந்த இணையதளத்தின் "இணையவழி பதிவு" பக்கம் மூலமாகவோ அல்லது உங்கள் மாவட்ட NAITA அலுவலகம் மூலமாகவோ விண்ணப்பிக்கலாம்.',
    },
  },
};

export function getLocalizedCourse(course: any, lang: Language) {
  const entry = COURSE_I18N[course.id];
  const title =
    (lang === 'si' && (course.title_si || entry?.si.title)) ||
    (lang === 'ta' && (course.title_ta || entry?.ta.title)) ||
    course.title_en ||
    course.title;
  const description =
    (lang === 'si' && (course.description_si || entry?.si.desc)) ||
    (lang === 'ta' && (course.description_ta || entry?.ta.desc)) ||
    course.description_en ||
    course.description;
  const sector =
    (lang === 'si' && course.category_name_si) ||
    (lang === 'ta' && (course.category_name_ta || SECTOR_TA_NAMES[course.category_id])) ||
    course.category_name;
  return { title, description, sector };
}

export function getLocalizedSectorName(cat: any, lang: Language): string {
  if (lang === 'si' && cat.name_si) return cat.name_si;
  if (lang === 'ta') return cat.name_ta || SECTOR_TA_NAMES[cat.id] || cat.name;
  return cat.name_en || cat.name;
}

export function getLocalizedNews(post: any, lang: Language) {
  const entry = NEWS_I18N[post.id];
  return {
    title: (lang === 'si' && entry?.si.title) || (lang === 'ta' && entry?.ta.title) || post.title,
    summary: (lang === 'si' && entry?.si.summary) || (lang === 'ta' && entry?.ta.summary) || post.summary,
  };
}

export function getLocalizedFaq(faq: any, lang: Language) {
  const entry = FAQ_I18N[faq.id];
  return {
    question: (lang === 'si' && entry?.si.q) || (lang === 'ta' && entry?.ta.q) || faq.question,
    answer: (lang === 'si' && entry?.si.a) || (lang === 'ta' && entry?.ta.a) || faq.answer,
  };
}

const FEATURE_TRANSLATIONS: Record<string, { si: string; ta: string }> = {
  'Practical & Theoretical Training': { si: 'ප්‍රායෝගික සහ න්‍යායාත්මක පුහුණුව', ta: 'செயன்முறை மற்றும் கோட்பாட்டுப் பயிற்சி' },
  'Tool & Equipment Skills': { si: 'ආයුධ සහ උපකරණ භාවිත කුසලතා', ta: 'கருவிகள் மற்றும் உபகரணப் பயன்பாட்டுத் திறன்' },
  'Repair Skills': { si: 'අලුත්වැඩියා සහ නඩත්තු කුසලතා', ta: 'பழுதுபார்க்கும் மற்றும் பராமரிப்புத் திறன்' },
  'Industry-Relevant Knowledge': { si: 'කර්මාන්ත ක්ෂේත්‍රයට අදාළ ප්‍රායෝගික දැනුම', ta: 'தொழில்துறைக்கு பொருத்தமான நடைமுறை அறிவு' },
  'Modern Equipment Usage': { si: 'නවීන කාර්මික උපකරණ භාවිතය', ta: 'நவீன உபகரணங்களைப் பயன்படுத்துதல்' },
  'Multiple Welding Techniques': { si: 'විවිධ වෑද්දුම් ක්‍රමවේද (Arc / MIG / TIG / Gas)', ta: 'பல்வேறு வெல்டிங் தொழில்நுட்ப முறைகள்' },
  'Safety Practices': { si: 'කාර්මික ආරක්ෂණ පිළිවෙත්', ta: 'தொழில்துறை பாதுகாப்பு நடைமுறைகள்' },
  'Practical Training': { si: 'ප්‍රායෝගික වැඩමුළු පුහුණුව', ta: 'செயன்முறைப் பயிற்சி' },
  'Team work Skills': { si: 'කණ්ඩායම් හැඟීමෙන් වැඩ කිරීමේ කුසලතා', ta: 'குழுவாகச் செயல்படும் திறன்கள்' },
  'Measurement Techniques': { si: 'නිවැරදි මිනුම් ක්‍රමවේද', ta: 'அளவீட்டுத் தொழில்நுட்ப முறைகள்' },
  'Pattern Making': { si: 'මෝස්තර රටා නිර්මාණය', ta: 'மாதிரி வடிவமைப்பு உருவாக்கம்' },
  'Sewing Techniques': { si: 'නවීන මැහුම් ශිල්ප ක්‍රම', ta: 'தையல் தொழில்நுட்ப முறைகள்' },
  'Fabric Knowledge': { si: 'රෙදිපිළි හඳුනාගැනීම හා දැනුම', ta: 'துணி வகைகள் குறித்த அறிவு' },
  'Fashion Trends': { si: 'නවීන විලාසිතා ප්‍රවණතා', ta: 'நவீன ஆடை வடிவமைப்புப் போக்குகள்' },
  'Food Preparation & Cooking Techniques': { si: 'ආහාර සැකසීම සහ සූපවේදී ක්‍රමවේද', ta: 'உணவு தயாரிப்பு மற்றும் சமையல் கலை முறைகள்' },
  'Menu Planning & Presentation': { si: 'මෙනු සැලසුම් කිරීම සහ ආහාර පිළිගැන්වීම', ta: 'உணவுப் பட்டியல் திட்டமிடல் மற்றும் பரிமாறல்' },
  'Kitchen Management Skills': { si: 'මුළුතැන්ගෙයි කළමනාකරණ කුසලතා', ta: 'சமையலறை முகாமைத்துவத் திறன்கள்' },
  'NVQ Certification & Recognition': { si: 'ජාතික වෘත්තීය සුදුසුකම් (NVQ) සහතිකය සහ පිළිගැනීම', ta: 'தேசிய தொழிற்தகைமை (NVQ) சான்றிதழ் மற்றும் அங்கீகாரம்' },
  'Career-Oriented Approach': { si: 'වෘත්තීය ඉලක්කගත ප්‍රායෝගික පුහුණු ප්‍රවේශය', ta: 'தொழில் வாய்ப்புகளை மையப்படுத்திய அணுகுமுறை' },
  'Solar Photovoltaic Systems Technician Course': { si: 'සූර්ය බලශක්ති පද්ධති කාර්මික පුහුණු වැඩසටහන', ta: 'சூரிய ஒளி மின்சக்தி அமைப்புத் தொழில்நுட்பப் பயிற்சி' },
  'Installation Skills': { si: 'පද්ධති සවිකිරීමේ කුසලතා', ta: 'நிறுவல் மற்றும் பொருத்தும் திறன்கள்' },
  'Maintenance & Troubleshooting': { si: 'නඩත්තුව සහ දෝෂ නිරාකරණය', ta: 'பராமரிப்பு மற்றும் பழுது கண்டறிதல்' },
  'System Design & Planning': { si: 'පද්ධති සැලසුම් කිරීම හා ක්‍රමසම්පාදනය', ta: 'அமைப்பு வடிவமைப்பு மற்றும் திட்டமிடல்' },
  'Safety & Regulatory Compliance': { si: 'ආරක්ෂාව සහ නියාමන ප්‍රමිතීන්ට අනුකූල වීම', ta: 'பாதுகாப்பு மற்றும் ஒழுங்குமுறை விதிகளுக்கு இணங்குதல்' },
  'Career Opportunities': { si: 'දේශීය හා විදේශීය රැකියා අවස්ථා', ta: 'தொழில் வாய்ப்புகள்' },
  'Practical Skills Development': { si: 'ප්‍රායෝගික කුසලතා සංවර්ධනය', ta: 'செயன்முறைத் திறன் அபிவிருத்தி' },
  'Salon Management Knowledge': { si: 'රූපලාවන්‍යාගාර කළමනාකරණ දැනුම', ta: 'அழகு நிலைய முகாமைத்துவ அறிவு' },
  'Latest Beauty Trends': { si: 'නවතම රූපලාවන්‍ය විලාසිතා', ta: 'சமீபத்திய அழகுக்கலைப் போக்குகள்' },
  'Health & Safety Practices': { si: 'සෞඛ්‍ය සහ ආරක්ෂණ පිළිවෙත්', ta: 'சுகாதாரம் மற்றும் பாதுகாப்பு நடைமுறைகள்' },
  'Entrepreneurship Opportunities': { si: 'ස්වයං රැකියා සහ ව්‍යවසායකත්ව අවස්ථා', ta: 'தொழில்முனைவோர் மற்றும் சுயதொழில் வாய்ப்புகள்' },
  'Electrical Safety & Regulations': { si: 'විදුලි ආරක්ෂාව සහ රෙගුලාසි', ta: 'மின்சாரப் பாதுகாப்பு மற்றும் விதிமுறைகள்' },
  'Troubleshooting & Maintenance': { si: 'දෝෂ හඳුනාගැනීම සහ නඩත්තුව', ta: 'பழுது கண்டறிதல் மற்றும் பராமரிப்பு' },
  'NVQ Certification': { si: 'ජාතික වෘත්තීය සුදුසුකම් (NVQ) සහතිකය', ta: 'NVQ தேசிய சான்றிதழ்' },
  'Personal Care Training': { si: 'පුද්ගල සත්කාර පුහුණුව', ta: 'தனிநபர் பராமரிப்புப் பயிற்சி' },
  'Nutrition & Meal Preparation': { si: 'පෝෂණය සහ ආහාර පිළියෙල කිරීම', ta: 'ஊட்டச்சத்து மற்றும் உணவுத் தயாரிப்பு' },
  'Elderly & Child Care': { si: 'වැඩිහිටි සහ ළමා රැකවරණය', ta: 'முதியோர் மற்றும் சிறுவர் பராமரிப்பு' },
  'Workplace Safety & Ethics': { si: 'රැකියා ස්ථානයේ ආරක්ෂාව සහ ආචාර ධර්ම', ta: 'பணியிட பாதுகாப்பு மற்றும் நன்னெறிகள்' },
  'Practical Teaching Methods': { si: 'ප්‍රායෝගික ඉගැන්වීමේ ක්‍රමවේද', ta: 'செயன்முறைக் கற்பித்தல் முறைகள்' },
  'Classroom Management Skills': { si: 'පන්ති කාමර කළමනාකරණ කුසලතා', ta: 'வகுப்பறை முகாமைத்துவத் திறன்கள்' },
  'Professional Qualification': { si: 'පිළිගත් වෘත්තීය සුදුසුකම', ta: 'அங்கீகரிக்கப்பட்ட தொழிற்தகைமை' },
  'Training in computer hardware & software': { si: 'පරිගණක දෘඪාංග සහ මෘදුකාංග පුහුණුව', ta: 'கணினி வன்பொருள் மற்றும் மென்பொருள் பயிற்சி' },
  'Networking and internet basics': { si: 'පරිගණක ජාලකරණය සහ අන්තර්ජාල මූලධර්ම', ta: 'கணினி வலையமைப்பு மற்றும் இணைய அடிப்படைகள்' },
  'System installation & troubleshooting': { si: 'පද්ධති ස්ථාපනය සහ දෝෂ නිරාකරණය', ta: 'கணினி அமைப்பு நிறுவல் மற்றும் பழுது கண்டறிதல்' },
  'Cybersecurity and data protection': { si: 'සයිබර් ආරක්ෂාව සහ දත්ත සුරක්ෂිතතාව', ta: 'சைபர் பாதுகாப்பு மற்றும் தரவுப் பாதுகாப்பு' },
  'Foundational Design Theory': { si: 'නිර්මාණකරණ මූලික න්‍යායන්', ta: 'அடிப்படை வடிவமைப்புக் கோட்பாடுகள்' },
  'Core Visual Skills': { si: 'මූලික දෘශ්‍ය නිර්මාණ කුසලතා', ta: 'முதன்மை காட்சி வடிவமைப்புத் திறன்கள்' },
  'Specializations & Advanced Topics': { si: 'විශේෂිත හා උසස් නිර්මාණ අංශ', ta: 'சிறப்பு மற்றும் மேம்பட்ட துறைகள்' },
  'Soft Skills & Professional Development': { si: 'මෘදු කුසලතා සහ වෘත්තීය සංවර්ධනය', ta: 'மென் திறன்கள் மற்றும் தொழில் வளர்ச்சி' },
  'Customer Service Skills': { si: 'පාරිභෝගික සේවා කුසලතා', ta: 'வாடிக்கையாளர் சேவைத் திறன்கள்' },
  'Teamwork and Workplace Ethics': { si: 'කණ්ඩායම් වැඩ සහ වෘත්තීය ආචාර ධර්ම', ta: 'குழுப்பணி மற்றும் பணியிட ஒழுக்கநெறி' },
  'Sales and Product Promotion Techniques': { si: 'විකුණුම් සහ නිෂ්පාදන ප්‍රවර්ධන ක්‍රමවේද', ta: 'விற்பனை மற்றும் பொருள் ஊக்குவிப்பு முறைகள்' },
  'Hair cutting, styling & coloring': { si: 'කොණ්ඩා කැපීම, මෝස්තර සැකසීම සහ වර්ණ ගැන්වීම', ta: 'முடி வெட்டுதல், அலங்காரம் மற்றும் சாயமிடுதல்' },
  'Hair treatments & chemical services': { si: 'හිසකෙස් ප්‍රතිකාර සහ රසායනික සත්කාර සේවා', ta: 'முடி சிகிச்சை மற்றும் இரசாயனப் பராமரிப்பு' },
  'Use of modern tools & products': { si: 'නවීන රූපලාවන්‍ය උපකරණ හා නිෂ්පාදන භාවිතය', ta: 'நவீன கருவிகள் மற்றும் பொருட்களின் பயன்பாடு' },
  'Salon hygiene & safety': { si: 'සැලෝන් සනීපාරක්ෂාව සහ ආරක්ෂාව', ta: 'சலூன் சுகாதாரம் மற்றும் பாதுகாப்பு' },
  'Client consultation & service skills': { si: 'සේවාදායක උපදේශන සහ සේවා කුසලතා', ta: 'வாடிக்கையாளர் ஆலோசனை மற்றும் சேவைத் திறன்' },
  'Office administration & record keeping': { si: 'කාර්යාල පරිපාලනය සහ වාර්තා තබාගැනීම', ta: 'அலுவலக நிர்வாகம் மற்றும் ஆவணப் பராமரிப்பு' },
  'Data entry & filing': { si: 'දත්ත ඇතුළත් කිරීම සහ ලිපිගොනු පාලනය', ta: 'தரவு உள்ளீடு மற்றும் கோப்பு மேலாண்மை' },
  'Computer applications': { si: 'පරිගණක යෙදුම් මෘදුකාංග භාවිතය', ta: 'கணினி பயன்பாடுகள்' },
  'Communication & correspondence': { si: 'ව්‍යාපාරික සන්නිවේදනය සහ ලිපි ගනුදෙනු', ta: 'வணிகத் தொடர்பாடல் மற்றும் கடிதப் பரிமாற்றம்' },
  'Practical training': { si: 'ප්‍රායෝගික පුහුණුව', ta: 'செயன்முறைப் பயிற்சி' },
  'Water supply & drainage systems': { si: 'ජල සැපයුම් සහ ජලාපවහන පද්ධති', ta: 'நீர் வழங்கல் மற்றும் வடிகால் அமைப்புகள்' },
  'Pipe fitting & installation': { si: 'නල සවිකිරීම සහ ජලනල සම්බන්ධතා', ta: 'குழாய் பொருத்துதல் மற்றும் இணைப்பு' },
  'Use of plumbing tools': { si: 'ජලනල කාර්මික උපකරණ භාවිතය', ta: 'குழாய்ப் பணி கருவிகள் பயன்பாடு' },
  'Reading technical drawings': { si: 'තාක්ෂණික සැලසුම් පිටපත් කියවීම', ta: 'தொழில்நுட்ப வரைபடங்களை வாசித்தல்' },
  'Safety & maintenance practices': { si: 'ආරක්ෂාව සහ නඩත්තු ක්‍රමවේද', ta: 'பாதுகாப்பு மற்றும் பராமரிப்பு முறைகள்' },
  'Vehicle A/C installation & repair': { si: 'වාහන වායු සමීකරණ සවිකිරීම සහ අලුත්වැඩියාව', ta: 'வாகன குளிரூட்டல் பொருத்துதல் மற்றும் பழுதுபார்த்தல்' },
  'Refrigeration principles & components': { si: 'ශීතකරණ මූලධර්ම සහ උපාංග', ta: 'குளிரூட்டல் கோட்பாடுகள் மற்றும் உதிரிபாகங்கள்' },
  'Fault diagnosis & troubleshooting': { si: 'දෝෂ විනිශ්චය සහ නිරාකරණය', ta: 'பழுது கண்டறிதல் மற்றும் தீர்வு' },
  'Gas charging & leak testing': { si: 'ගෑස් පිරවීම සහ කාන්දු පරීක්ෂාව', ta: 'வாயு நிரப்புதல் மற்றும் கசிவு சோதனை' },
  'Use of modern tools': { si: 'නවීන පරීක්ෂණ උපකරණ භාවිතය', ta: 'நவீன கருவிகளின் பயன்பாடு' },
  'Safety & environmental practices': { si: 'ආරක්ෂාව සහ පරිසර හිතකාමී පිළිවෙත්', ta: 'பாதுகாப்பு மற்றும் சுற்றுச்சூழல் பாதுகாப்பு' },
  'Practical workshop training': { si: 'ප්‍රායෝගික වැඩමුළු පුහුණුව', ta: 'செயன்முறைப் பட்டறைப் பயிற்சி' },
  'Hardware installation & repair': { si: 'පරිගණක දෘඪාංග සවිකිරීම සහ අලුත්වැඩියාව', ta: 'வன்பொருள் நிறுவல் மற்றும் பழுதுபார்த்தல்' },
  'Troubleshooting & diagnostics': { si: 'දෝෂ නිරාකරණය සහ පද්ධති පරීක්ෂාව', ta: 'பழுது கண்டறிதல் மற்றும் சோதனை' },
  'OS & driver installation': { si: 'මෙහෙයුම් පද්ධති (OS) සහ Drivers ස්ථාපනය', ta: 'இயங்குதளம் மற்றும் Drivers நிறுவல்' },
  'Use of testing tools': { si: 'පරීක්ෂණ උපකරණ භාවිතය', ta: 'சோதனைக் கருவிகளின் பயன்பாடு' },
  'Crop & soil management': { si: 'බෝග හා පස කළමනාකරණය', ta: 'பயிர் மற்றும் மண் மேலாண்மை' },
  'Sustainable farming': { si: 'තිරසාර කෘෂිකර්මාන්තය', ta: 'நிலையான விவசாய முறைகள்' },
  'Field training': { si: 'ක්ෂේත්‍ර ප්‍රායෝගික පුහුණුව', ta: 'களச் செயன்முறைப் பயிற்சி' },
  'Data & reporting skills': { si: 'දත්ත සහ වාර්තාකරණ කුසලතා', ta: 'தரவு மற்றும் அறிக்கையிடல் திறன்' },
  'Government/Private job opportunities': { si: 'රාජ්‍ය සහ පෞද්ගලික අංශයේ රැකියා අවස්ථා', ta: 'அரச மற்றும் தனியார் துறை வேலைவாய்ப்புகள்' },
  'Bricklaying & block laying': { si: 'ගඩොල් සහ බ්ලොක් ගල් බැඳීම', ta: 'செங்கல் மற்றும் கல் கட்டும் வேலை' },
  'Plastering & concreting': { si: 'කපරාරු කිරීම සහ කොන්ක්‍රීට් වැඩ', ta: 'பூச்சு வேலை மற்றும் கொங்கிறீட் பணி' },
  'Read construction drawings': { si: 'ඉදිකිරීම් සැලසුම් කියවීම', ta: 'கட்டுமான வரைபட வாசிப்பு' },
  'Safe tool handling': { si: 'ආරක්ෂිත උපකරණ හැසිරවීම', ta: 'பாதுகாப்பான கருவி கையாளுதல்' },
  'Workplace safety': { si: 'වැඩබිම් ආරක්ෂාව', ta: 'பணியிடப் பாதுகாப்பு' },
  'Nursery Setup': { si: 'පැළ තවාන් ස්ථාපිත කිරීම', ta: 'நாற்றுமேடை அமைத்தல்' },
  'Plant Propagation': { si: 'පැළ බෝකිරීම සහ බද්ධ කිරීම', ta: 'தாவர இனப்பெருக்கம்' },
  'Plant Care': { si: 'පැළ රැකබලා ගැනීම හා නඩත්තුව', ta: 'தாவர பராமரிப்பு' },
  'Sales & Marketing': { si: 'අලෙවිකරණය සහ ව්‍යාපාර කළමනාකරණය', ta: 'விற்பனை மற்றும் சந்தைப்படுத்தல்' },
  'Staff Management': { si: 'කාර්ය මණ්ඩල කළමනාකරණය', ta: 'பணியாளர் முகாமைத்துவம்' },
  'Safety & Quality Control': { si: 'ආරක්ෂාව සහ තත්ත්ව පාලනය', ta: 'பாதுகாப்பு மற்றும் தரக்கட்டுப்பாடு' },
};

const REQUIREMENT_TRANSLATIONS: Record<string, { si: string; ta: string }> = {
  'G.C.E(O/L)': { si: 'අ.පො.ස. (සා.පෙළ) සුදුසුකම්', ta: 'க.பொ.த (சாதாரண தரம்) சித்தி / தோற்றியிருத்தல்' },
  'G.C.E.(O/L)': { si: 'අ.පො.ස. (සා.පෙළ) සුදුසුකම්', ta: 'க.பொ.த (சாதாரண தரம்) சித்தி / தோற்றியிருத்தல்' },
  'G.C.E. (O/L)': { si: 'අ.පො.ස. (සා.පෙළ) සුදුසුකම්', ta: 'க.பொ.த (சாதாரண தரம்) சித்தி / தோற்றியிருத்தல்' },
  'G.C.E(A/L)': { si: 'අ.පො.ස. (උ.පෙළ) සුදුසුකම්', ta: 'க.பொ.த (உயர் தரம்) தகுதி' },
  'G.C.E. (A/L)': { si: 'අ.පො.ස. (උ.පෙළ) සුදුසුකම්', ta: 'க.பொ.த (உயர் தரம்) தகுதி' },
  'Completion of Grade 10': { si: '10 ශ්‍රේණිය සම්පූර්ණ කර තිබීම', ta: 'தரம் 10 பூர்த்தி செய்திருத்தல்' },
  'Completion Grade 8': { si: '8 ශ්‍රේණිය සම්පූර්ණ කර තිබීම', ta: 'தரம் 8 பூர்த்தி செய்திருத்தல்' },
  'Completion of Grade 8': { si: '8 ශ්‍රේණිය සම්පූර්ණ කර තිබීම', ta: 'தரம் 8 பூர்த்தி செய்திருத்தல்' },
};

const DISTRICT_TRANSLATIONS: Record<string, { si: string; ta: string }> = {
  'All Districts': { si: 'දිවයිනේ සියලුම දිස්ත්‍රික්ක', ta: 'இலங்கையின் அனைத்து மாவட்டங்களும்' },
  Badulla: { si: 'බදුල්ල', ta: 'பதுளை' },
  Ratnapura: { si: 'රත්නපුර', ta: 'இரத்தினபுரி' },
  Colombo: { si: 'කොළඹ', ta: 'கொழும்பு' },
  Gampaha: { si: 'ගම්පහ', ta: 'கம்பஹா' },
  Kalutara: { si: 'කළුතර', ta: 'களுத்துறை' },
  Kandy: { si: 'මහනුවර', ta: 'கண்டி' },
  Matara: { si: 'මාතර', ta: 'மாத்தறை' },
  Galle: { si: 'ගාල්ල', ta: 'காலி' },
  Kurunegala: { si: 'කුරුණෑගල', ta: 'குருநாகல்' },
  Jaffna: { si: 'යාපනය', ta: 'யாழ்ப்பாணம்' },
  Anuradhapura: { si: 'අනුරාධපුර', ta: 'அனுராதபுரம்' },
};

export function localizeCourseFeatures(features: string[], lang: Language): string[] {
  if (lang === 'en') return features;
  return (features || []).map((f) => FEATURE_TRANSLATIONS[f.trim()]?.[lang] || f);
}

export function localizeCourseRequirements(reqs: string[], lang: Language): string[] {
  if (lang === 'en') return reqs;
  return (reqs || []).map((r) => REQUIREMENT_TRANSLATIONS[r.trim()]?.[lang] || r);
}

export function localizeDuration(durationDisplay: string, lang: Language): string {
  if (!durationDisplay || lang === 'en') return durationDisplay || 'Pending confirmation';
  const match = durationDisplay.match(/(\d+)\s*Month/i);
  if (match) {
    return lang === 'si' ? `මාස ${match[1]}` : `${match[1]} மாதங்கள்`;
  }
  if (durationDisplay.toLowerCase().includes('year')) {
    const ym = durationDisplay.match(/(\d+)/);
    if (ym) return lang === 'si' ? `වසර ${ym[1]}` : `${ym[1]} ஆண்டுகள்`;
  }
  return durationDisplay;
}

export function localizeDurationUnit(unit: string, lang: Language): string {
  if (lang === 'en') return unit || 'months';
  if ((unit || '').toLowerCase().includes('month')) return lang === 'si' ? 'මාස' : 'மாதங்கள்';
  if ((unit || '').toLowerCase().includes('year')) return lang === 'si' ? 'වසර' : 'ஆண்டுகள்';
  return unit;
}

export function localizeDistricts(districts: string[], lang: Language): string[] {
  if (lang === 'en') return districts?.length ? districts : ['All Districts'];
  return (districts?.length ? districts : ['All Districts']).map((d) => DISTRICT_TRANSLATIONS[d]?.[lang] || d);
}

export function localizeNvqLevel(nvq: string, lang: Language): string {
  const lower = (nvq || '').toLowerCase();
  if (lang === 'si') {
    if (lower === 'both') return 'NVQ මට්ටම 3 සහ 4';
    if (lower === 'nvq4') return 'NVQ මට්ටම 4';
    if (lower === 'nvq3') return 'NVQ මට්ටම 3';
    if (lower === 'nvq5') return 'NVQ මට්ටම 5';
    return nvq ? nvq.toUpperCase() : 'වෘත්තීය සහතිකපත් පාඨමාලාව';
  }
  if (lang === 'ta') {
    if (lower === 'both') return 'NVQ நிலை 3 மற்றும் 4';
    if (lower === 'nvq4') return 'NVQ நிலை 4';
    if (lower === 'nvq3') return 'NVQ நிலை 3';
    if (lower === 'nvq5') return 'NVQ நிலை 5';
    return nvq ? nvq.toUpperCase() : 'தொழிற்பயிற்சிச் சான்றிதழ்';
  }
  if (lower === 'both') return 'NVQ Level 3 & 4';
  if (lower === 'nvq4') return 'NVQ Level 4';
  if (lower === 'nvq3') return 'NVQ Level 3';
  return nvq ? nvq.toUpperCase() : 'Vocational Certificate';
}

export function localizeStudyMode(mode: string, lang: Language): string {
  const m = (mode || 'Full-time').toLowerCase();
  if (lang === 'si') {
    if (m.includes('part')) return 'අර්ධ කාලීන';
    return 'පූර්ණ කාලීන';
  }
  if (lang === 'ta') {
    if (m.includes('part')) return 'பகுதி நேரம்';
    return 'முழு நேரம்';
  }
  return mode || 'Full-time';
}

export const COURSE_DETAIL_UI: Record<Language, Record<string, string>> = {
  en: {
    exploreBtn: 'Find Nearest Training Centre',
    applyNowBtn: 'Apply Now Online',
    closedBtn: 'Applications Currently Closed',
    navOverview: 'Overview',
    navCurriculum: 'What You Learn',
    navEligibility: 'Eligibility',
    navFees: 'Duration & Fees',
    navLocations: 'Locations',
    navCareers: 'Career Paths',
    navFaqs: 'FAQs',
    sec1: '1. Course Overview & Objectives',
    sec2Title: '2. Key Competency Objectives',
    sec2Body:
      'This programme prepares school leavers, apprentices, and aspiring technicians to perform industry-standard operations safely and effectively under NAITA’s dual Enterprise-Based / Competency-Based Training framework, meeting national TVEC competency standards.',
    sec3: '3. What You Will Learn (Competencies & Modules)',
    syllabusAvailable: 'Official detailed curriculum syllabus PDF is available.',
    syllabusPending: 'Detailed module-by-module syllabus PDF is pending official publication by NAITA Curriculum Division.',
    syllabusDownload: 'Download Syllabus',
    sec4: '4. Entry Qualifications & Eligibility',
    selfCheckPrompt: 'Quick Student Self-Check: What is your current education level?',
    grade8Btn: 'Grade 8 / 9 Completed',
    olBtn: 'G.C.E. O/L Appeared / Passed',
    alBtn: 'G.C.E. A/L Completed',
    selfCheckPass:
      'Great! You meet the general educational pathway for most NAITA NVQ Level 3 & 4 trades. Proceed to Apply Online to verify specific subject requirements.',
    selfCheckAlt:
      'Many Craft Level & NVQ Level 3 apprenticeship trades welcome Grade 8/9 completers. Check the specific requirement bullets above or ask the NAITA AI Advisor.',
    sec5: '5. Official Course Duration',
    publishedDuration: 'Published Duration',
    nvq3Track: 'NVQ Level 3 Track',
    nvq4Track: 'NVQ Level 4 Track',
    sec6: '6. Transparent Course Fee Breakdown',
    feeVerified: 'Fee Verified',
    feePendingBadge: 'Tuition Fee Pending Confirmation',
    tuitionRow: 'Course Tuition Fee',
    regRow: 'Registration Charge',
    examRow: 'Examination / Assessment Fee',
    installmentRow: 'Materials & Installments',
    examFallback: 'Confirm with NAITA District Office / TVEC',
    installmentFallback: 'Installment policies vary by National Institute & programme; contact centre.',
    sec7: '7. Official Certification',
    sec8: '8. Training Locations & Districts',
    availableDistrictsLabel: 'Available Districts:',
    viewAllCentres: 'View All NAITA Institutes & District Offices on Map →',
    sec9: '9. Local Career Opportunities (Sri Lanka)',
    sec10: '10. International Career Pathways',
    intlDisclaimer:
      'The pathways below describe general occupational demand for NVQ-certified trades internationally and do not constitute a guaranteed overseas job placement or salary promise by NAITA.',
    sec11: '11. Career Development & Higher Education',
    sec12: '12. Application Process & Selection',
    step1: 'Select your preferred District and NAITA Training Institute / District Office.',
    step2: 'Complete the Online Registration Form with educational qualifications and NIC/birth certificate copies.',
    step3: 'Save your generated Reference Number (NAITA-2026-XXXXXX) to track review progress.',
    step4: 'Attend the scheduled aptitude assessment or interview when shortlisted by the centre.',
    sec13: '13. Course Frequently Asked Questions',
    sec14Title: '14. Apply for This Course',
    sec14Sub: 'Official online admissions for',
    certLabel: 'Certification:',
    durationLabel: 'Duration:',
    regLabel: 'Registration Fee:',
    modeLabel: 'Training Mode:',
    applyNowSide: 'Apply Now',
    trackStatusSide: 'Already Applied? Track Status',
  },
  si: {
    exploreBtn: 'ළඟම පුහුණු මධ්‍යස්ථානය සොයන්න',
    applyNowBtn: 'දැන්ම මාර්ගගතව අයදුම් කරන්න',
    closedBtn: 'අයදුම්පත් භාරගැනීම දැනට අවසන්',
    navOverview: 'හැඳින්වීම',
    navCurriculum: 'විෂය මාලාව',
    navEligibility: 'සුදුසුකම්',
    navFees: 'කාලය සහ ගාස්තු',
    navLocations: 'පුහුණු මධ්‍යස්ථාන',
    navCareers: 'වෘත්තීය අවස්ථා',
    navFaqs: 'පොදු ප්‍රශ්න',
    sec1: '1. පාඨමාලා හැඳින්වීම සහ අරමුණු',
    sec2Title: '2. ප්‍රධාන නිපුණතා අරමුණු',
    sec2Body:
      'NAITA ආයතනයේ කර්මාන්ත පාදක (EBT) සහ නිපුණතා පාදක (CBT) පුහුණු රාමුව යටතේ, ජාතික TVEC ප්‍රමිතීන්ට අනුකූලව කර්මාන්ත ක්ෂේත්‍රයේ ආරක්ෂිතව හා කාර්යක්ෂමව සේවය කිරීමට පාසල් හැරගිය තරුණ තරුණියන් සහ ආධුනිකයින් මෙම පාඨමාලාවෙන් සූදානම් කෙරේ.',
    sec3: '3. ඔබ ඉගෙන ගන්නා දේ (නිපුණතා සහ මොඩියුල)',
    syllabusAvailable: 'නිල විස්තරාත්මක විෂය මාලා PDF පිටපත ලබාගත හැක.',
    syllabusPending: 'මොඩියුල විෂය මාලා PDF ලේඛනය NAITA විෂය මාලා අංශය මඟින් ඉදිරියේදී ප්‍රකාශයට පත් කෙරේ.',
    syllabusDownload: 'විෂය මාලාව බාගන්න',
    sec4: '4. ඇතුළත් වීමේ සුදුසුකම්',
    selfCheckPrompt: 'ඉක්මන් ස්වයං-පරීක්ෂාව: ඔබගේ වත්මන් අධ්‍යාපන මට්ටම කුමක්ද?',
    grade8Btn: '8 / 9 ශ්‍රේණිය සමත්',
    olBtn: 'අ.පො.ස. (සා.පෙළ) පෙනී සිටි / සමත්',
    alBtn: 'අ.පො.ස. (උ.පෙළ) සම්පූර්ණ',
    selfCheckPass:
      'විශිෂ්ටයි! NAITA NVQ 3 සහ 4 මට්ටමේ පාඨමාලා බොහොමයක් සඳහා ඔබට මූලික අධ්‍යාපන සුදුසුකම් ඇත. විෂය සුදුසුකම් තහවුරු කර ගැනීමට මාර්ගගතව අයදුම් කරන්න.',
    selfCheckAlt:
      'ශිල්පීය සහ NVQ මට්ටම 3 ආධුනිකත්ව පාඨමාලා සඳහා 8/9 ශ්‍රේණිය සම්පූර්ණ කළ සිසුන්ටද අයදුම් කළ හැක. ඉහත සුදුසුකම් පරීක්ෂා කරන්න.',
    sec5: '5. නිල පාඨමාලා කාලසීමාව',
    publishedDuration: 'ප්‍රකාශිත කාලසීමාව',
    nvq3Track: 'NVQ මට්ටම 3 කාලය',
    nvq4Track: 'NVQ මට්ටම 4 කාලය',
    sec6: '6. විනිවිද පෙනෙන පාඨමාලා ගාස්තු විස්තරය',
    feeVerified: 'ගාස්තු තහවුරු කර ඇත',
    feePendingBadge: 'පාඨමාලා ගාස්තු තහවුරු කිරීම සිදුවෙමින් පවතී',
    tuitionRow: 'පාඨමාලා ගාස්තුව',
    regRow: 'ලියාපදිංචි ගාස්තුව',
    examRow: 'විභාග / ඇගයීම් ගාස්තුව',
    installmentRow: 'පුහුණු ද්‍රව්‍ය සහ වාරික ගෙවීම්',
    examFallback: 'NAITA දිස්ත්‍රික් කාර්යාලය / TVEC වෙතින් තහවුරු කරගන්න',
    installmentFallback: 'වාරික ගෙවීම් ක්‍රම ජාතික ආයතනය සහ පාඨමාලාව අනුව වෙනස් වේ.',
    sec7: '7. නිල සහතිකපත්‍රය',
    sec8: '8. පුහුණු මධ්‍යස්ථාන සහ දිස්ත්‍රික්ක',
    availableDistrictsLabel: 'පවතින දිස්ත්‍රික්ක:',
    viewAllCentres: 'සියලුම NAITA ආයතන සහ දිස්ත්‍රික් කාර්යාල සිතියමේ බලන්න →',
    sec9: '9. දේශීය රැකියා අවස්ථා (ශ්‍රී ලංකාව)',
    sec10: '10. විදේශීය රැකියා මාර්ග',
    intlDisclaimer:
      'මෙම විස්තරය NVQ සහතිකලත් වෘත්තිකයන් සඳහා විදේශීය ඉල්ලුම පිළිබඳ සාමාන්‍ය මාර්ගෝපදේශයක් පමණක් වන අතර NAITA මඟින් ස්ථිර විදේශ රැකියා හෝ වැටුප් සහතික නොකෙරේ.',
    sec11: '11. වෘත්තීය සංවර්ධනය සහ උසස් අධ්‍යාපනය',
    sec12: '12. අයදුම් කිරීමේ සහ තෝරා ගැනීමේ ක්‍රියාවලිය',
    step1: 'ඔබ කැමති දිස්ත්‍රික්කය සහ NAITA පුහුණු මධ්‍යස්ථානය තෝරන්න.',
    step2: 'අධ්‍යාපන සුදුසුකම් සහ ජාතික හැඳුනුම්පත් / උප්පැන්න පිටපත් සමඟ මාර්ගගත අයදුම්පත සම්පූර්ණ කරන්න.',
    step3: 'තත්ත්වය පරීක්ෂා කිරීම සඳහා ලැබෙන යොමු අංකය (NAITA-2026-XXXXXX) සුරකින්න.',
    step4: 'සම්මුඛ පරීක්ෂණය හෝ යෝග්‍යතා පරීක්ෂණය සඳහා කැඳවූ විට සහභාගී වන්න.',
    sec13: '13. පාඨමාලාව සම්බන්ධ නිතර අසන ප්‍රශ්න',
    sec14Title: '14. මෙම පාඨමාලාවට අයදුම් කරන්න',
    sec14Sub: 'නිල මාර්ගගත බඳවා ගැනීම්:',
    certLabel: 'සහතිකය:',
    durationLabel: 'කාලසීමාව:',
    regLabel: 'ලියාපදිංචි ගාස්තුව:',
    modeLabel: 'පුහුණු ක්‍රමය:',
    applyNowSide: 'දැන් අයදුම් කරන්න',
    trackStatusSide: 'අයදුම් කළාද? තත්ත්වය බලන්න',
  },
  ta: {
    exploreBtn: 'அருகிலுள்ள பயிற்சி நிலையத்தைக் கண்டறியவும்',
    applyNowBtn: 'இப்போதே இணையவழியில் விண்ணப்பிக்கவும்',
    closedBtn: 'விண்ணப்பங்கள் தற்போது மூடப்பட்டுள்ளன',
    navOverview: 'அறிமுகம்',
    navCurriculum: 'பாடத்திட்டம்',
    navEligibility: 'தகுதிகள்',
    navFees: 'காலம் & கட்டணம்',
    navLocations: 'நிலையங்கள்',
    navCareers: 'தொழில் வாய்ப்புகள்',
    navFaqs: 'கேள்விகள்',
    sec1: '1. பாடநெறி அறிமுகம் மற்றும் நோக்கங்கள்',
    sec2Title: '2. முக்கிய திறன் நோக்கங்கள்',
    sec2Body:
      'NAITA இன் கைத்தொழில் அடிப்படையிலான (EBT) மற்றும் திறன் அடிப்படையிலான (CBT) பயிற்சி கட்டமைப்பின் கீழ், தேசிய TVEC தரங்களுக்கு ஏற்ப பாதுகாப்பாகவும் திறம்படவும் பணியாற்ற இளைஞர்கள் மற்றும் பயிலுநர்களை இந்தப் பாடநெறி தயார்படுத்துகிறது.',
    sec3: '3. நீங்கள் கற்றுக்கொள்ளவிருப்பவை (திறன்கள் மற்றும் பாடங்கள்)',
    syllabusAvailable: 'அதிகாரப்பூர்வ பாடத்திட்ட PDF கோப்பு கிடைக்கிறது.',
    syllabusPending: 'விரிவான பாடத்திட்ட PDF கோப்பு NAITA பாடத்திட்டப் பிரிவால் விரைவில் வெளியிடப்படும்.',
    syllabusDownload: 'பாடத்திட்டத்தைப் பதிவிறக்கவும்',
    sec4: '4. நுழைவுத் தகுதிகள் மற்றும் தகைமைகள்',
    selfCheckPrompt: 'விரைவு சுய-சோதனை: உங்கள் தற்போதைய கல்வித் தகுதி என்ன?',
    grade8Btn: 'தரம் 8 / 9 பூர்த்தி',
    olBtn: 'க.பொ.த (சா.த) தோற்றியவர் / சித்தி',
    alBtn: 'க.பொ.த (உ.த) பூர்த்தி',
    selfCheckPass:
      'சிறப்பு! பெரும்பாலான NAITA NVQ நிலை 3 மற்றும் 4 பாடநெறிகளுக்கான கல்வித் தகுதியை நீங்கள் பூர்த்தி செய்கிறீர்கள். இணையவழியில் விண்ணப்பிக்கத் தொடரவும்.',
    selfCheckAlt:
      'பல கைவினைப் பயிற்சி மற்றும் NVQ நிலை 3 பாடநெறிகள் தரம் 8/9 பூர்த்தி செய்தவர்களுக்கும் திறக்கப்பட்டுள்ளன.',
    sec5: '5. அதிகாரப்பூர்வ பாடநெறி கால அளவு',
    publishedDuration: 'வெளியிடப்பட்ட கால அளவு',
    nvq3Track: 'NVQ நிலை 3 காலம்',
    nvq4Track: 'NVQ நிலை 4 காலம்',
    sec6: '6. வெளிப்படையான பாடநெறி கட்டண விபரம்',
    feeVerified: 'கட்டணம் உறுதிப்படுத்தப்பட்டது',
    feePendingBadge: 'பாடநெறிக் கட்டணம் உறுதிப்படுத்தல் நிலுவையில் உள்ளது',
    tuitionRow: 'பாடநெறி கற்பித்தல் கட்டணம்',
    regRow: 'பதிவுக் கட்டணம்',
    examRow: 'பரீட்சை / மதிப்பீட்டுக் கட்டணம்',
    installmentRow: 'பயிற்சிப் பொருட்கள் மற்றும் தவணைகள்',
    examFallback: 'NAITA மாவட்ட அலுவலகம் / TVEC உடன் உறுதிப்படுத்தவும்',
    installmentFallback: 'தவணைக் கட்டண முறைகள் பயிற்சி நிலையத்தைப் பொறுத்து மாறுபடும்.',
    sec7: '7. அதிகாரப்பூர்வ சான்றிதழ்',
    sec8: '8. பயிற்சி நிலையங்கள் மற்றும் மாவட்டங்கள்',
    availableDistrictsLabel: 'கிடைக்கும் மாவட்டங்கள்:',
    viewAllCentres: 'அனைத்து NAITA நிலையங்களையும் வரைபடத்தில் காண்க →',
    sec9: '9. உள்நாட்டு வேலைவாய்ப்புகள் (இலங்கை)',
    sec10: '10. சர்வதேச தொழில் வாய்ப்புகள்',
    intlDisclaimer:
      'கீழே உள்ள விபரங்கள் NVQ சான்றிதழ் பெற்ற தொழிலாளர்களுக்கான சர்வதேசத் தேவையைப் பற்றிய பொதுவான வழிகாட்டலாகும்; NAITA வெளிநாட்டு வேலைவாய்ப்பு உத்தரவாதம் அளிக்காது.',
    sec11: '11. தொழில் வளர்ச்சி மற்றும் உயர்கல்வி',
    sec12: '12. விண்ணப்ப மற்றும் தெரிவு செயல்முறை',
    step1: 'உங்களுக்கு விருப்பமான மாவட்டம் மற்றும் NAITA பயிற்சி நிலையத்தைத் தேர்ந்தெடுக்கவும்.',
    step2: 'கல்வித் தகுதி மற்றும் தேசிய அடையாள அட்டை / பிறப்புச் சான்றிதழ் நகல்களுடன் இணையவழி விண்ணப்பத்தை நிரப்பவும்.',
    step3: 'நிலைமையைக் கண்காணிக்க உருவாக்கப்படும் குறிப்பு எண்ணை (NAITA-2026-XXXXXX) சேமிக்கவும்.',
    step4: 'அழைக்கப்படும்போது திறன் மதிப்பீடு அல்லது நேர்முகத் தேர்வில் கலந்து கொள்ளவும்.',
    sec13: '13. பாடநெறி தொடர்பான அடிக்கடி கேட்கப்படும் கேள்விகள்',
    sec14Title: '14. இப்பாடநெறிக்கு விண்ணப்பிக்கவும்',
    sec14Sub: 'அதிகாரப்பூர்வ இணையவழி சேர்க்கை:',
    certLabel: 'சான்றிதழ்:',
    durationLabel: 'கால அளவு:',
    regLabel: 'பதிவுக் கட்டணம்:',
    modeLabel: 'பயிற்சி முறை:',
    applyNowSide: 'இப்போதே விண்ணப்பிக்கவும்',
    trackStatusSide: 'ஏற்கனவே விண்ணப்பித்தீர்களா? நிலையை அறியவும்',
  },
};

export function getCourseExtendedLocalization(course: any, loc: { sector: string }, lang: Language) {
  const localCareers: string[] =
    course.local_careers?.length > 0 && lang === 'en'
      ? course.local_careers
      : lang === 'si'
      ? [
          `ශ්‍රී ලංකාවේ ${loc.sector} තුළ සුදුසුකම් ලත් වෘත්තීය කාර්මික ශිල්පියෙකු ලෙස සේවය කිරීම`,
          'පෞද්ගලික ව්‍යවසායන්, රාජ්‍ය සංස්ථා සහ අනුමත සේවා මධ්‍යස්ථානවල රැකියා අවස්ථා',
          'පළපුරුද්ද සමඟ වැඩමුළු අධීක්ෂක හෝ ජ්‍යෙෂ්ඨ තාක්ෂණික නිලධාරියෙකු දක්වා උසස්වීම්',
        ]
      : lang === 'ta'
      ? [
          `இலங்கையின் ${loc.sector} துறையில் தகுதிபெற்ற தொழில்நுட்பவியலாளராகப் பணியாற்றுதல்`,
          'தனியார் நிறுவனங்கள், அரச கூட்டுத்தாபனங்கள் மற்றும் அங்கீகரிக்கப்பட்ட சேவை நிலையங்களில் வேலைவாய்ப்பு',
          'அனுபவத்துடன் மேற்பார்வையாளர் அல்லது சிரேஷ்ட தொழில்நுட்ப நிபுணராகப் பதவி உயர்வு',
        ]
      : [
          `Qualified practitioner / technician within Sri Lanka’s ${loc.sector}`,
          'Employment in private enterprises, state corporations, and accredited service centres',
          'Technical supervisor or workshop specialist progression with experience',
        ];

  const intlCareers: string[] =
    course.international_careers?.length > 0 && lang === 'en'
      ? course.international_careers
      : lang === 'si'
      ? [
          'මැදපෙරදිග, නැගෙනහිර ආසියාව, යුරෝපය සහ ඕෂනියා කලාපීය තාක්ෂණික කර්මාන්තවල පවතින ජාත්‍යන්තර රැකියා අවස්ථා (අදාළ රටේ බලපත්‍ර අවශ්‍යතාවලට යටත්ව).',
          'TVEC ප්‍රමිතීන් යටතේ නිකුත් කෙරෙන NVQ 3 / 4 සහතිකපත් ලියාපදිංචි විදේශ රැකියා ආයතන හරහා පිළිගත් සුදුසුකම් ලෙස භාවිතා කළ හැක.',
        ]
      : lang === 'ta'
      ? [
          'மத்திய கிழக்கு, கிழக்கு ஆசியா, ஐரோப்பா மற்றும் ஓசியானியா தொழில்நுட்பத் துறைகளில் சர்வதேசத் தொழில் வாய்ப்புகள் (அந்நாட்டு உரிம விதிகளுக்கு உட்பட்டது).',
          'TVEC தரத்தின் கீழ் வழங்கப்படும் NVQ நிலை 3 / 4 சான்றிதழ்கள் வெளிநாட்டு வேலைவாய்ப்பு முகவர் நிலையங்கள் மூலம் அங்கீகரிக்கப்பட்ட தகுதிகளாகக் கருதப்படுகின்றன.',
        ]
      : [
          'General occupational alignment across Middle East, East Asia, Europe, and Oceania technical industries (subject to destination country licensing & employer recruitment).',
          'NVQ Level 3 / Level 4 certificates issued under TVEC standards serve as verified competency credentials when applying through licensed foreign employment agencies.',
        ];

  const careerDev: string[] =
    course.career_development?.length > 0 && lang === 'en'
      ? course.career_development
      : lang === 'si'
      ? [
          'ස්වයං රැකියා සහ ක්ෂුද්‍ර ව්‍යවසායකත්වය (තමන්ගේම වැඩමුළුවක් හෝ තාක්ෂණික සේවාවක් ආරම්භ කිරීම)',
          'NVQ මට්ටම 5 / මට්ටම 6 ජාතික ඩිප්ලෝමා දක්වා උසස් වෘත්තීය අධ්‍යාපනය',
          'වෘත්තීය තාක්ෂණ විශ්වවිද්‍යාලයෙන් (UNIVOTEC) උපාධි අධ්‍යාපනය සඳහා ප්‍රවේශය',
          'NAITA ජාතික පුහුණු ආයතන හරහා උපදේශක පුහුණුව සහ විශේෂිත කුසලතා සහතික ලබා ගැනීම',
        ]
      : lang === 'ta'
      ? [
          'சுயதொழில் மற்றும் நுண் தொழில்முனைவோர் (சொந்தப் பட்டறை அல்லது தொழில்நுட்ப சேவை மையம் தொடங்குதல்)',
          'NVQ நிலை 5 / நிலை 6 தேசிய டிப்ளோமா வரை மேலதிக தொழிற்கல்வி',
          'தொழில்நுட்பப் பல்கலைக்கழகத்தில் (UNIVOTEC) பட்டப்படிப்புத் தொடர்ச்சி',
          'NAITA தேசிய பயிற்சி நிலையங்கள் மூலம் பயிற்றுவிப்பாளர் பயிற்சி மற்றும் சிறப்புச் சான்றிதழ்கள்',
        ]
      : [
          'Self-Employment & Micro-Enterprise Entrepreneurship (starting an independent workshop or technical service)',
          'Further Vocational Education toward NVQ Level 5 / Level 6 National Diplomas',
          'Degree pathway progression at the University of Vocational Technology (UNIVOTEC)',
          'Instructor training or specialized equipment certification through NAITA National Institutes',
        ];

  const certificationText =
    course.certification && lang === 'en'
      ? course.certification
      : lang === 'si'
      ? `අවශ්‍ය නිපුණතා ඒකක සහ අවසන් ඇගයීම සාර්ථකව නිම කිරීමෙන් පසු, තෘතීයික හා වෘත්තීය අධ්‍යාපන කොමිෂන් සභාව (TVEC) සහ NAITA මඟින් අනුමත ${localizeNvqLevel(course.nvq_level, 'si')} සහතිකය පිරිනැමේ.`
      : lang === 'ta'
      ? `தேவையான திறன் அலகுகள் மற்றும் இறுதி மதிப்பீட்டை வெற்றிகரமாக நிறைவு செய்தபின், மூன்றாம் நிலை மற்றும் தொழிற்கல்வி ஆணைக்குழு (TVEC) மற்றும் NAITA ஆகியவற்றால் அங்கீகரிக்கப்பட்ட ${localizeNvqLevel(course.nvq_level, 'ta')} சான்றிதழ் வழங்கப்படும்.`
      : `Upon successful completion of required competency units and final assessment, graduates qualify for ${localizeNvqLevel(course.nvq_level, 'en')} certification accredited by the Tertiary and Vocational Education Commission (TVEC) and NAITA.`;

  const faqs =
    course.faqs?.length > 0 && lang === 'en'
      ? course.faqs
      : lang === 'si'
      ? [
          {
            q: 'පාඨමාලා ගාස්තුව නොමිලේද නැතහොත් ගාස්තු අය කෙරේද?',
            a: course.fee_verified
              ? `තහවුරු කළ පාඨමාලා ගාස්තුව ${course.fee_display}. ලියාපදිංචි ගාස්තුව: ${course.registration_fee_display || 'මධ්‍යස්ථානයෙන් විමසන්න'}.`
              : 'පාඨමාලා ගාස්තු තොරතුරු දැනට යාවත්කාලීන වෙමින් පවතී. කරුණාකර අදාළ NAITA පුහුණු මධ්‍යස්ථානය අමතන්න.',
          },
          {
            q: 'මාගේ ප්‍රායෝගික කුසලතා ඇගයීමට ලක් කරන්නේ කෙසේද?',
            a: 'ප්‍රායෝගික පුහුණු වාර්තා පොත් සහ කාර්ය සාධන පරීක්ෂණ ජාතික NVQ ප්‍රමිතීන් යටතේ TVEC අනුමත ඇගයීම්කරුවන් විසින් සිදු කෙරේ.',
          },
          {
            q: 'අයදුම්පත ඉදිරිපත් කළ හැක්කේ කොතැනින්ද?',
            a: 'මෙම පිටුවේ ඇති "දැන්ම අයදුම් කරන්න" බොත්තම ඔස්සේ මාර්ගගතව හෝ ඕනෑම NAITA දිස්ත්‍රික් කාර්යාලයකින් අයදුම් කළ හැක.',
          },
        ]
      : lang === 'ta'
      ? [
          {
            q: 'இப்பாடநெறி இலவசமா அல்லது கட்டணம் செலுத்த வேண்டுமா?',
            a: course.fee_verified
              ? `உறுதிப்படுத்தப்பட்ட கட்டணம் ${course.fee_display}. பதிவுக் கட்டணம்: ${course.registration_fee_display || 'பயிற்சி நிலையத்தில் அறியவும்'}.`
              : 'பாடநெறிக் கட்டண விபரங்கள் தற்போது புதுப்பிக்கப்பட்டு வருகின்றன. தயவுசெய்து தொடர்புடைய NAITA பயிற்சி நிலையத்தைத் தொடர்பு கொள்ளவும்.',
          },
          {
            q: 'எனது செயன்முறைத் திறன்கள் எவ்வாறு மதிப்பிடப்படும்?',
            a: 'பயிற்சிப் பதிவுப் புத்தகங்கள் மற்றும் செயன்முறை மதிப்பீடுகள் தேசிய NVQ தரங்களின் கீழ் TVEC சான்றிதழ் பெற்ற மதிப்பீட்டாளர்களால் நடத்தப்படும்.',
          },
          {
            q: 'எவ்வாறு விண்ணப்பிக்கலாம்?',
            a: 'இப்பக்கத்தில் உள்ள "இப்போதே விண்ணப்பிக்கவும்" பொத்தான் மூலமாக இணையவழியில் அல்லது எந்தவொரு NAITA மாவட்ட அலுவலகத்திலும் விண்ணப்பிக்கலாம்.',
          },
        ]
      : [
          {
            q: 'Is tuition free or are there course fees?',
            a: course.fee_verified
              ? `The verified tuition fee is ${course.fee_display}. Registration charge: ${course.registration_fee_display || 'Verify with centre'}.`
              : 'Course fee information is currently being updated. Please contact the relevant NAITA training centre.',
          },
          {
            q: 'How will my practical skills be assessed?',
            a: 'Practical workplace logbooks and competency demonstrations are evaluated by TVEC-certified assessors under national NVQ standards.',
          },
          {
            q: 'Where can I submit my application?',
            a: 'You can apply online right here using the Apply Now button or submit the printed application form at any NAITA District Office.',
          },
        ];

  return { localCareers, intlCareers, careerDev, certificationText, faqs };
}

