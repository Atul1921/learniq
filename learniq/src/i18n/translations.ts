import type { LanguageCode } from '../types/gov'

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी (Hindi)',
  ta: 'தமிழ் (Tamil)',
}

const DICTIONARY: Record<LanguageCode, Record<string, string>> = {
  en: {
    currentWorkspace: 'CURRENT WORKSPACE',
    searchPlaceholder: 'Search pages, schools, UDISE+, masters...',
    helpSupport: 'Help & support',
    settings: 'Settings',
    allSystemsOperational: 'All systems operational',
    simulatedNotice: 'Simulated MIS & PAL Preview · No live PII',
    lowBandwidth: 'Low-bandwidth',
    overview: 'Overview',
    govDashboardTitle: 'Education Intelligence Command Center',
    baselineCoverage: 'Baseline coverage',
    foundationalMastery: 'Foundational mastery',
    gradeMastery: 'Grade-level mastery',
    studentParticipation: 'Student participation',
    teacherEngagement: 'Teacher engagement',
    schoolReadiness: 'School readiness',
    interventionEffectiveness: 'Intervention effectiveness',
    retentionVerification: 'Retention verification',
    programmeImplementation: 'Programme implementation',
  },
  hi: {
    currentWorkspace: 'वर्तमान कार्यक्षेत्र',
    searchPlaceholder: 'स्कूल, UDISE+, मास्टर्स खोजें...',
    helpSupport: 'सहायता और समर्थन',
    settings: 'सेटिंग्स',
    allSystemsOperational: 'सभी प्रणालियाँ सक्रिय हैं',
    simulatedNotice: 'सिम्युलेटेड MIS प्रीव्यू · कोई वास्तविक छात्र डेटा नहीं',
    lowBandwidth: 'कम-बैंडविड्थ',
    overview: 'अवलोकन',
    govDashboardTitle: 'शिक्षा विभाग कमांड सेंटर',
    baselineCoverage: 'बेसलाइन कवरेज',
    foundationalMastery: 'बुनियादी दक्षता',
    gradeMastery: 'कक्षा-स्तरीय दक्षता',
    studentParticipation: 'छात्र भागीदारी',
    teacherEngagement: 'शिक्षक सहभागिता',
    schoolReadiness: 'विद्यालय तत्परता',
    interventionEffectiveness: 'हस्तक्षेप प्रभावशीलता',
    retentionVerification: 'अवधारण सत्यापन',
    programmeImplementation: 'कार्यक्रम क्रियान्वयन',
  },
  ta: {
    currentWorkspace: 'தற்போதைய பணியிடம்',
    searchPlaceholder: 'பள்ளிகள், UDISE+, மாஸ்டர்கள் தேடுக...',
    helpSupport: 'உதவி மற்றும் ஆதரவு',
    settings: 'அமைப்புகள்',
    allSystemsOperational: 'அனைத்து அமைப்புகளும் இயங்குகின்றன',
    simulatedNotice: 'மாதிரி MIS முன்னோட்டம் · நேரடி தரவு இல்லை',
    lowBandwidth: 'குறைந்த அலைவரிசை',
    overview: 'மேலோட்டம்',
    govDashboardTitle: 'கல்வித் துறை கட்டளை மையம்',
    baselineCoverage: 'அடிப்படை மதிப்பீடு',
    foundationalMastery: 'அடிப்படைத் தேர்ச்சி',
    gradeMastery: 'வகுப்பு நிலைத் தேர்ச்சி',
    studentParticipation: 'மாணவர் பங்கேற்பு',
    teacherEngagement: 'ஆசிரியர் ஈடுபாடு',
    schoolReadiness: 'பள்ளி தயார்நிலை',
    interventionEffectiveness: 'தலையீட்டுத் திறன்',
    retentionVerification: 'தக்கவைப்பு சரிபார்ப்பு',
    programmeImplementation: 'திட்ட செயலாக்கம்',
  },
}

export function t(lang: LanguageCode, key: string): string {
  return DICTIONARY[lang]?.[key] ?? DICTIONARY.en[key] ?? key
}
