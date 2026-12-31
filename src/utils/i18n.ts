export type AppLang = 'en' | 'bn' | 'hi' | 'ar' | 'es';

export const LANG_OPTIONS: { id: AppLang; label: string; short: string; dir: 'ltr' | 'rtl' }[] = [
  { id: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { id: 'bn', label: 'বাংলা', short: 'BN', dir: 'ltr' },
  { id: 'hi', label: 'हिन्दी', short: 'HI', dir: 'ltr' },
  { id: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
  { id: 'es', label: 'Español', short: 'ES', dir: 'ltr' },
];

const LANG_STORAGE_KEY = 'vortexiq_lang_v1';

export function loadAppLang(): AppLang {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY);
    if (v === 'en' || v === 'bn' || v === 'hi' || v === 'ar' || v === 'es') return v;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function saveAppLang(lang: AppLang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export interface StudioStrings {
  brand: string;
  nav: {
    dashboard: string;
    chatbot: string;
    single: string;
    pair: string;
    triple: string;
    maker: string;
    history: string;
    browser: string;
  };
  markets: {
    '30S': string;
    '1M': string;
    '3M': string;
    '5M': string;
  };
  common: {
    refresh: string;
    downloadHtml: string;
    downloadedOnce: string;
    importData: string;
    storedPeriods: string;
    periods: string;
    last50: string;
    last100: string;
    big: string;
    small: string;
    red: string;
    green: string;
    violet: string;
    redViolet: string;
    greenViolet: string;
    before: string;
    after: string;
    target: string;
    period: string;
    order: string;
    noData: string;
    live: string;
    cached: string;
    pending: string;
    win: string;
    loss: string;
    copy: string;
    copiedSaved: string;
    clearAll: string;
    reset: string;
    open: string;
    reload: string;
    newTab: string;
    google: string;
    latest: string;
    swap: string;
    loadLatest: string;
    analyze: string;
    matches: string;
    total: string;
    times: string;
    none: string;
    amount: string;
    note: string;
    close: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    nextSignal: string;
    targetPeriod: string;
    predictedDir: string;
    predictedColor: string;
    topNumbers: string;
    confidenceNote: string;
    copySignal: string;
    stylishPreview: string;
    backtestTitle: string;
    backtestSub: string;
    dirAccuracy: string;
    colorAccuracy: string;
    streakLabel: string;
    regimeLabel: string;
    roadmapTitle: string;
    roadmapSub: string;
    freqTitle: string;
    freqSub: string;
    hotDigits: string;
    coldDigits: string;
    dueDigits: string;
    allMarketsTitle: string;
    openMaker: string;
  };
  chatbot: {
    title: string;
    subtitle: string;
    welcome: string;
    placeholder: string;
    askHeading: string;
    viewDetails: string;
    pLastSingle: string;
    pLastPair: string;
    pLastTriple: string;
    pSummary: string;
  };
  single: {
    title: string;
    subtitle: string;
    pickDigit: string;
    useLatest: string;
    appearedIn: string;
    compareWindow: string;
    lastGap: string;
    nextTrend: string;
    afterChart: string;
    beforeChart: string;
    tableTitle: string;
    notSeen: string;
    justNow: string;
    drawsAgo: string;
    verifiedRange: string;
    gapWarn: string;
  };
  sequence: {
    pairTitle: string;
    tripleTitle: string;
    subtitle: string;
    slot1: string;
    slot2: string;
    slot3: string;
    matchedIn: string;
    compareIn: string;
    analyzed: string;
    trendAfter: string;
    afterChart: string;
    beforeChart: string;
    tableTitle: string;
    periodRange: string;
    noMatch: string;
    foundIn100: string;
    consecutiveNote: string;
  };
  maker: {
    title: string;
    subtitle: string;
    viewHistory: string;
    selectMarket: string;
    targetPeriod: string;
    fillLivePeriod: string;
    direction: string;
    colorOpt: string;
    numbersOpt: string;
    clearNums: string;
    stakeLabel: string;
    noteLabel: string;
    styleLabel: string;
    copyAndSave: string;
    downloadPng: string;
    pickAtLeastOne: string;
    tip: string;
  };
  history: {
    title: string;
    subtitle: string;
    totalSignals: string;
    wins: string;
    losses: string;
    winRate: string;
    netPnl: string;
    allMarkets: string;
    allStatus: string;
    emptyFirst: string;
    emptyFilter: string;
    createFirst: string;
    colMarket: string;
    colSignal: string;
    colResult: string;
    colStatus: string;
    colPnl: string;
    colAction: string;
    awaiting: string;
  };
  browser: {
    title: string;
    subtitle: string;
    pastePlaceholder: string;
    searchPlaceholder: string;
    bookmarks: string;
    openDefault: string;
    overlayOn: string;
    overlayOff: string;
    embedNote: string;
    invalidUrl: string;
    bookmarkNeedUrl: string;
  };
}

export const STRINGS: Record<AppLang, StudioStrings> = {
  en: {
    brand: 'VORTEXIQ',
    nav: {
      dashboard: 'Dashboard',
      chatbot: 'Analysis Bot',
      single: 'Single Number',
      pair: 'Pair Pattern',
      triple: 'Triple Pattern',
      maker: 'Signal Maker',
      history: 'P/L History',
      browser: 'Club Browser',
    },
    markets: { '30S': '30 Sec', '1M': '1 Min', '3M': '3 Min', '5M': '5 Min' },
    common: {
      refresh: 'Refresh',
      downloadHtml: 'Download HTML',
      downloadedOnce: 'Downloaded',
      importData: 'Import Data',
      storedPeriods: 'Stored',
      periods: 'periods',
      last50: 'Last 50',
      last100: 'Last 100',
      big: 'BIG',
      small: 'SMALL',
      red: 'RED',
      green: 'GREEN',
      violet: 'VIOLET',
      redViolet: 'RED+VIOLET',
      greenViolet: 'GREEN+VIOLET',
      before: 'Before',
      after: 'After',
      target: 'Target',
      period: 'Period',
      order: '#',
      noData: 'No data',
      live: 'Live',
      cached: 'Cached',
      pending: 'Pending',
      win: 'WIN',
      loss: 'LOSS',
      copy: 'Copy',
      copiedSaved: 'Signal copied and logged to P/L History automatically.',
      clearAll: 'Clear All',
      reset: 'Reset',
      open: 'Open',
      reload: 'Reload',
      newTab: 'New Tab',
      google: 'Google',
      latest: 'Latest',
      swap: 'Reverse Order',
      loadLatest: 'Use Latest',
      analyze: 'Analyze',
      matches: 'matches',
      total: 'Total',
      times: 'times',
      none: 'None',
      amount: 'Amount',
      note: 'Note',
      close: 'Close',
    },
    dashboard: {
      title: 'Live Market Trend & Signal Forecast',
      subtitle: 'Multi-window analysis across real historical periods with self-calibrated direction, color, and digit selection.',
      nextSignal: 'Next Signal Forecast',
      targetPeriod: 'Target Period',
      predictedDir: 'Direction',
      predictedColor: 'Color',
      topNumbers: 'Top Numbers',
      confidenceNote: 'Based on real history patterns, Markov transitions, analog sequences, and recent draw reversion.',
      copySignal: 'Copy & Log Signal',
      stylishPreview: 'Stylish Format',
      backtestTitle: 'Rolling Historical Backtest',
      backtestSub: 'Measured on real completed draws',
      dirAccuracy: 'Direction Hit Rate',
      colorAccuracy: 'Color Hit Rate',
      streakLabel: 'Active Streak',
      regimeLabel: 'Detected Pattern',
      roadmapTitle: 'Recent 36 Draws Roadmap',
      roadmapSub: 'Newest draw on top-left · B = Big, S = Small',
      freqTitle: 'Digit Distribution (Last 50 vs 100)',
      freqSub: 'Exact observed count per digit',
      hotDigits: 'Hot (Most Frequent)',
      coldDigits: 'Cold (Least Frequent)',
      dueDigits: 'Longest Gap (Due)',
      allMarketsTitle: 'All 4 Markets Live Snapshot',
      openMaker: 'Customize in Signal Maker',
    },
    chatbot: {
      title: 'WinGo Pattern Analysis Bot',
      subtitle: 'Ask about any single digit, pair, triple, or live market trend across 50 and 100 real periods.',
      welcome: 'Type any number (e.g. 5), pair (e.g. 0 5), or triple (e.g. 2 3 1). I instantly inspect real 50 & 100 period history and report exact periods, before/after results, and observed ratios.',
      placeholder: 'Try: 5 or 0 5 or 2 3 1 or summary...',
      askHeading: 'Ask Market Analyzer',
      viewDetails: 'Open full page',
      pLastSingle: 'Last Number',
      pLastPair: 'Last Pair',
      pLastTriple: 'Last Triple',
      pSummary: 'Market Summary',
    },
    single: {
      title: 'Single Number Pattern',
      subtitle: 'Exact count, verified period IDs, and what appeared immediately before and after this digit.',
      pickDigit: 'Select Digit:',
      useLatest: 'Use Latest:',
      appearedIn: 'Appeared In Window',
      compareWindow: 'Compare Window',
      lastGap: 'Last Seen Gap',
      nextTrend: 'Observed After Trend',
      afterChart: 'What Came After Digit',
      beforeChart: 'What Came Before Digit',
      tableTitle: 'Verified Period Occurrences',
      notSeen: 'This digit did not appear inside this window.',
      justNow: 'Latest',
      drawsAgo: 'draws ago',
      verifiedRange: 'Verified Range',
      gapWarn: 'Missing adjacent period',
    },
    sequence: {
      pairTitle: 'Pair Pattern (2 Digits)',
      tripleTitle: 'Triple Pattern (3 Digits)',
      subtitle: 'Consecutive exact-period sequence matching with full before/after outcomes.',
      slot1: '1st Digit (Earlier)',
      slot2: '2nd Digit',
      slot3: '3rd Digit (Later)',
      matchedIn: 'Matched In Window',
      compareIn: 'Compare Window',
      analyzed: 'Periods Checked',
      trendAfter: 'Observed After Trend',
      afterChart: 'What Came After Pattern',
      beforeChart: 'What Came Before Pattern',
      tableTitle: 'Verified Sequence Matches',
      periodRange: 'Period Range',
      noMatch: 'Sequence not found in this consecutive period window.',
      foundIn100: 'Found in Last 100 Periods — View Now',
      consecutiveNote: 'Only verified consecutive periods are matched for 100% accuracy.',
    },
    maker: {
      title: 'Stylish Signal Maker',
      subtitle: 'Generate bold Unicode signals in multiple luxury formats. Copying automatically logs the signal to P/L History.',
      viewHistory: 'View P/L History',
      selectMarket: 'Select Market',
      targetPeriod: 'Target Period Number',
      fillLivePeriod: 'Use Live Next Period',
      direction: 'Direction (Big / Small)',
      colorOpt: 'Color (Optional)',
      numbersOpt: 'Exact Numbers (Optional)',
      clearNums: 'Clear',
      stakeLabel: 'Amount / Stake (Optional)',
      noteLabel: 'Custom Note (Optional)',
      styleLabel: 'Stylish Text Format',
      copyAndSave: 'Copy & Save to History',
      downloadPng: 'Card PNG',
      pickAtLeastOne: 'Select at least a direction, color, or number.',
      tip: 'Every copied signal is logged in P/L History and automatically graded WIN or LOSS once the real draw publishes.',
    },
    history: {
      title: 'Signal History & Profit/Loss',
      subtitle: 'Automatically verified against live WinGo draws for every market and period.',
      totalSignals: 'Total Signals',
      wins: 'Wins',
      losses: 'Losses',
      winRate: 'Win Rate',
      netPnl: 'Net Profit / Loss',
      allMarkets: 'All Markets',
      allStatus: 'All',
      emptyFirst: 'No signals logged yet.',
      emptyFilter: 'No signals match this filter.',
      createFirst: 'Create First Signal',
      colMarket: 'Market / Period',
      colSignal: 'Signal Target',
      colResult: 'Actual Result',
      colStatus: 'Status',
      colPnl: 'P/L',
      colAction: 'Action',
      awaiting: 'Awaiting draw',
    },
    browser: {
      title: 'Club Trading Browser',
      subtitle: 'Paste any club URL to open it directly here, or search clubs on Google. Toggle the floating signal orb anytime.',
      pastePlaceholder: 'Paste any club URL (e.g. https://hgnice.biz)',
      searchPlaceholder: 'Search any club on Google...',
      bookmarks: 'Saved Clubs:',
      openDefault: 'Open HGNICE',
      overlayOn: 'Hide Floating Orb',
      overlayOff: 'Launch Floating Orb',
      embedNote: 'Some sites block in-app frames for security. Use New Tab if a site does not render inside.',
      invalidUrl: 'Enter a valid website link (e.g. https://example.com or hgnice.biz).',
      bookmarkNeedUrl: 'Enter a valid URL before saving a bookmark.',
    },
  },
  bn: {
    brand: 'VORTEXIQ',
    nav: {
      dashboard: 'ড্যাশবোর্ড',
      chatbot: 'এনালাইসিস বট',
      single: 'সিঙ্গেল নাম্বার',
      pair: 'জোড়া প্যাটার্ন',
      triple: 'তিন নাম্বার',
      maker: 'সিগন্যাল মেকার',
      history: 'লাভ-লস হিস্ট্রি',
      browser: 'ক্লাব ব্রাউজার',
    },
    markets: { '30S': '৩০ সেকেন্ড', '1M': '১ মিনিট', '3M': '৩ মিনিট', '5M': '৫ মিনিট' },
    common: {
      refresh: 'রিফ্রেশ',
      downloadHtml: 'HTML ডাউনলোড',
      downloadedOnce: 'ডাউনলোড হয়েছে',
      importData: 'ডাটা ইমপোর্ট',
      storedPeriods: 'সংরক্ষিত',
      periods: 'পিরিয়ড',
      last50: 'গত ৫০',
      last100: 'গত ১০০',
      big: 'বড়',
      small: 'ছোট',
      red: 'লাল',
      green: 'সবুজ',
      violet: 'বেগুনি',
      redViolet: 'লাল+বেগুনি',
      greenViolet: 'সবুজ+বেগুনি',
      before: 'আগে',
      after: 'পরে',
      target: 'টার্গেট',
      period: 'পিরিয়ড',
      order: 'ক্রম',
      noData: 'ডাটা নেই',
      live: 'লাইভ',
      cached: 'ক্যাশড',
      pending: 'অপেক্ষমান',
      win: 'জিত',
      loss: 'হার',
      copy: 'কপি',
      copiedSaved: 'সিগন্যাল কপি হয়েছে ও অটোমেটিক হিস্ট্রিতে সেভ হয়েছে।',
      clearAll: 'সব মুছুন',
      reset: 'রিসেট',
      open: 'ওপেন',
      reload: 'রিলোড',
      newTab: 'নতুন ট্যাব',
      google: 'গুগল',
      latest: 'সর্বশেষ',
      swap: 'ক্রম উল্টান',
      loadLatest: 'সর্বশেষ বসান',
      analyze: 'বিশ্লেষণ',
      matches: 'ম্যাচ',
      total: 'মোট',
      times: 'বার',
      none: 'বাদ দিন',
      amount: 'অ্যামাউন্ট',
      note: 'নোট',
      close: 'বন্ধ করুন',
    },
    dashboard: {
      title: 'লাইভ মার্কেট ট্রেন্ড ও সিগন্যাল ফোরকাস্ট',
      subtitle: 'আসল হিস্ট্রি পিরিয়ড ও ট্রেন্ড বিশ্লেষণ করে পরবর্তী ডিরেকশন, কালার এবং নাম্বারের পূর্বাভাস।',
      nextSignal: 'পরবর্তী সিগন্যাল পূর্বাভাস',
      targetPeriod: 'টার্গেট পিরিয়ড',
      predictedDir: 'ডিরেকশন',
      predictedColor: 'কালার',
      topNumbers: 'শীর্ষ নাম্বার',
      confidenceNote: 'প্যাটার্ন ব্যাংক, মার্কভ ট্রানজিশন, অ্যানালগ ম্যাচ ও সাম্প্রতিক গ্যাপের আসল বিশ্লেষণ।',
      copySignal: 'কপি ও হিস্ট্রিতে সেভ',
      stylishPreview: 'স্টাইলিশ ফরম্যাট',
      backtestTitle: 'সাম্প্রতিক ব্যাকটেস্ট ফলাফল',
      backtestSub: 'আসল ড্রয়ের ওপর পরিমাপ করা',
      dirAccuracy: 'ডিরেকশন হিট রেট',
      colorAccuracy: 'কালার হিট রেট',
      streakLabel: 'চলমান স্ট্রিক',
      regimeLabel: 'মার্কেট প্যাটার্ন',
      roadmapTitle: 'সর্বশেষ ৩৬ ড্রয়ের রোডম্যাপ',
      roadmapSub: 'উপরে-বামে সবচেয়ে নতুন · B = বড়, S = ছোট',
      freqTitle: 'নাম্বার ফ্রিকোয়েন্সি (৫০ বনাম ১০০)',
      freqSub: 'প্রতিটি নাম্বার ঠিক কতবার এসেছে',
      hotDigits: 'হট (বেশি এসেছে)',
      coldDigits: 'কোল্ড (কম এসেছে)',
      dueDigits: 'দীর্ঘ গ্যাপ (বাকি)',
      allMarketsTitle: '৪টি মার্কেটের লাইভ চিত্র',
      openMaker: 'সিগন্যাল মেকারে কাস্টমাইজ করুন',
    },
    chatbot: {
      title: 'উইনগো প্যাটার্ন এনালাইসিস বট',
      subtitle: 'সিঙ্গেল, জোড়া, তিন নাম্বার বা ট্রেন্ড লিখে প্রশ্ন করুন — ৫০ ও ১০০ পিরিয়ডের আসল তথ্য পান।',
      welcome: 'যেকোনো নাম্বার (5), জোড়া (0 5) অথবা তিন নাম্বার (2 3 1) লিখে পাঠান। সাথে সাথে আসল ৫০ ও ১০০ পিরিয়ড বিশ্লেষণ করে দেখানো হবে।',
      placeholder: 'লিখুন: 5 অথবা 0 5 অথবা 2 3 1 বা সামারি...',
      askHeading: 'মার্কেট এনালাইজার চ্যাট',
      viewDetails: 'বিস্তারিত পেজ',
      pLastSingle: 'লাস্ট নাম্বার',
      pLastPair: 'লাস্ট জোড়া',
      pLastTriple: 'তিন নাম্বার',
      pSummary: 'মার্কেট সামারি',
    },
    single: {
      title: 'সিঙ্গেল নাম্বার প্যাটার্ন',
      subtitle: 'সঠিক কতবার এসেছে, কোন পিরিয়ডে এসেছে এবং আগে ও পরে কী এসেছে।',
      pickDigit: 'নাম্বার বেছে নিন:',
      useLatest: 'লাস্ট নাম্বার:',
      appearedIn: 'এই উইন্ডোতে এসেছে',
      compareWindow: 'অন্য উইন্ডোর তুলনা',
      lastGap: 'সর্বশেষ গ্যাপ',
      nextTrend: 'পরে আসা ট্রেন্ড',
      afterChart: 'এই নাম্বারের পরে কী এসেছে',
      beforeChart: 'এই নাম্বারের আগে কী ছিল',
      tableTitle: 'যাচাইকৃত পিরিয়ড তালিকা',
      notSeen: 'এই উইন্ডোর মধ্যে এই নাম্বারটি আসেনি।',
      justNow: 'এইমাত্র',
      drawsAgo: 'ড্র আগে',
      verifiedRange: 'যাচাইকৃত রেঞ্জ',
      gapWarn: 'পাশের পিরিয়ড নেই',
    },
    sequence: {
      pairTitle: 'জোড়া প্যাটার্ন (২ নাম্বার)',
      tripleTitle: 'তিন নাম্বার প্যাটার্ন (৩ নাম্বার)',
      subtitle: 'ধারাবাহিক সঠিক পিরিয়ডে ম্যাচ করা প্যাটার্ন ও আগে-পরের বিস্তারিত তথ্য।',
      slot1: '১ম নাম্বার (আগের)',
      slot2: '২য় নাম্বার',
      slot3: '৩য় নাম্বার (পরের)',
      matchedIn: 'এই উইন্ডোতে মিলেছে',
      compareIn: 'অন্য উইন্ডোতে',
      analyzed: 'মোট পিরিয়ড',
      trendAfter: 'প্যাটার্নের পর ট্রেন্ড',
      afterChart: 'এই প্যাটার্নের পরে কী এসেছে',
      beforeChart: 'এই প্যাটার্নের আগে কী ছিল',
      tableTitle: 'যাচাইকৃত ম্যাচ তালিকা',
      periodRange: 'পিরিয়ড রেঞ্জ',
      noMatch: 'এই ধারাবাহিক উইন্ডোতে প্যাটার্নটি পাওয়া যায়নি।',
      foundIn100: 'গত ১০০ পিরিয়ডে পাওয়া গেছে — দেখুন',
      consecutiveNote: '১০০% সঠিকতার জন্য শুধুমাত্র ধারাবাহিক পিরিয়ড মিলানো হয়।',
    },
    maker: {
      title: 'স্টাইলিশ সিগন্যাল মেকার',
      subtitle: 'বোল্ড ইউনিকোড স্টাইলে সিগন্যাল বানান। কপি করলেই অটোমেটিক লাভ-লস হিস্ট্রিতে সেভ হবে।',
      viewHistory: 'লাভ-লস হিস্ট্রি দেখুন',
      selectMarket: 'মার্কেট নির্বাচন',
      targetPeriod: 'টার্গেট পিরিয়ড নাম্বার',
      fillLivePeriod: 'বর্তমান পিরিয়ড বসান',
      direction: 'ডিরেকশন (বড় / ছোট)',
      colorOpt: 'কালার (ঐচ্ছিক)',
      numbersOpt: 'নির্দিষ্ট নাম্বার (ঐচ্ছিক)',
      clearNums: 'মুছুন',
      stakeLabel: 'অ্যামাউন্ট (ঐচ্ছিক)',
      noteLabel: 'নোট (ঐচ্ছিক)',
      styleLabel: 'স্টাইলিশ টেক্সট ডিজাইন',
      copyAndSave: 'কপি করুন ও হিস্ট্রিতে সেভ',
      downloadPng: 'কার্ড PNG',
      pickAtLeastOne: 'অন্তত ডিরেকশন, কালার বা নাম্বার নির্বাচন করুন।',
      tip: 'কপি করা প্রতিটি সিগন্যাল অটোমেটিক হিস্ট্রিতে যোগ হয় এবং আসল রেজাল্ট এলেই জিত/হার হিসাব হয়।',
    },
    history: {
      title: 'সিগন্যাল হিস্ট্রি ও লাভ-লস',
      subtitle: 'আসল লাইভ রেজাল্টের সাথে প্রতিটি সিগন্যাল অটোমেটিক মিলিয়ে হিসাব করা হয়।',
      totalSignals: 'মোট সিগন্যাল',
      wins: 'জিত',
      losses: 'হার',
      winRate: 'উইন রেট',
      netPnl: 'নিট লাভ / লস',
      allMarkets: 'সব মার্কেট',
      allStatus: 'সব',
      emptyFirst: 'এখনো কোনো সিগন্যাল সেভ হয়নি।',
      emptyFilter: 'এই ফিল্টারে কোনো ডাটা নেই।',
      createFirst: 'প্রথম সিগন্যাল বানান',
      colMarket: 'মার্কেট / পিরিয়ড',
      colSignal: 'টার্গেট সিগন্যাল',
      colResult: 'আসল রেজাল্ট',
      colStatus: 'অবস্থা',
      colPnl: 'লাভ / লস',
      colAction: 'অ্যাকশন',
      awaiting: 'রেজাল্ট অপেক্ষায়',
    },
    browser: {
      title: 'ক্লাব ট্রেডিং ব্রাউজার',
      subtitle: 'যেকোনো ক্লাবের লিংক পেস্ট করে ওপেন করুন অথবা গুগলে খুঁজুন।',
      pastePlaceholder: 'যেকোনো ক্লাবের লিংক পেস্ট করুন (https://hgnice.biz)',
      searchPlaceholder: 'গুগলে ক্লাব খুঁজুন...',
      bookmarks: 'সংরক্ষিত ক্লাব:',
      openDefault: 'HGNICE ওপেন করুন',
      overlayOn: 'ফ্লোটিং অর্ব বন্ধ',
      overlayOff: 'ফ্লোটিং অর্ব চালু',
      embedNote: 'কিছু ওয়েবসাইট নিরাপত্তার কারণে ভেতরে ওপেন হয় না, তখন নতুন ট্যাব বাটন ব্যবহার করুন।',
      invalidUrl: 'সঠিক ওয়েবসাইট লিংক দিন।',
      bookmarkNeedUrl: 'আগে একটি সঠিক লিংক লিখুন।',
    },
  },
  hi: {
    brand: 'VORTEXIQ',
    nav: {
      dashboard: 'डैशबोर्ड',
      chatbot: 'एनालिसिस बॉट',
      single: 'सिंगल नंबर',
      pair: 'पेयर पैटर्न',
      triple: 'ट्रिपल पैटर्न',
      maker: 'सिग्नल मेकर',
      history: 'लाभ-हानि हिस्ट्री',
      browser: 'क्लब ब्राउज़र',
    },
    markets: { '30S': '30 सेकंड', '1M': '1 मिनट', '3M': '3 मिनट', '5M': '5 मिनट' },
    common: {
      refresh: 'रिफ्रेश',
      downloadHtml: 'HTML डाउनलोड',
      downloadedOnce: 'डाउनलोड हुआ',
      importData: 'डेटा इम्पोर्ट',
      storedPeriods: 'सहेजे गए',
      periods: 'पीरियड',
      last50: 'पिछले 50',
      last100: 'पिछले 100',
      big: 'BIG',
      small: 'SMALL',
      red: 'लाल',
      green: 'हरा',
      violet: 'बैंगनी',
      redViolet: 'लाल+बैंगनी',
      greenViolet: 'हरा+बैंगनी',
      before: 'पहले',
      after: 'बाद में',
      target: 'टारगेट',
      period: 'पीरियड',
      order: '#',
      noData: 'डेटा नहीं',
      live: 'लाइव',
      cached: 'कैश',
      pending: 'बाकी',
      win: 'WIN',
      loss: 'LOSS',
      copy: 'कॉपी',
      copiedSaved: 'सिग्नल कॉपी हो गया और हिस्ट्री में सेव हो गया।',
      clearAll: 'सब हटाएं',
      reset: 'रीसेट',
      open: 'खोलें',
      reload: 'रीलोड',
      newTab: 'नया टैब',
      google: 'गूगल',
      latest: 'ताज़ा',
      swap: 'क्रम बदलें',
      loadLatest: 'ताज़ा भरें',
      analyze: 'विश्लेषण',
      matches: 'मैच',
      total: 'कुल',
      times: 'बार',
      none: 'नहीं',
      amount: 'राशि',
      note: 'नोट',
      close: 'बंद करें',
    },
    dashboard: {
      title: 'लाइव ट्रेंड और सिग्नल पूर्वानुमान',
      subtitle: 'असली हिस्ट्री डेटा से अगले पीरियड की दिशा, रंग और नंबर का विश्लेषण।',
      nextSignal: 'अगला सिग्नल अनुमान',
      targetPeriod: 'टारगेट पीरियड',
      predictedDir: 'दिशा',
      predictedColor: 'रंग',
      topNumbers: 'मुख्य नंबर',
      confidenceNote: 'पैटर्न बैंक, मार्कोव ट्रांजिशन और ताज़ा ड्रॉ के वास्तविक आंकड़ों पर आधारित।',
      copySignal: 'कॉपी और सेव करें',
      stylishPreview: 'स्टाइलिश फॉर्मेट',
      backtestTitle: 'हालिया बैकटेस्ट परिणाम',
      backtestSub: 'असली पूर्ण ड्रॉ पर मापा गया',
      dirAccuracy: 'दिशा सटीकता',
      colorAccuracy: 'रंग सटीकता',
      streakLabel: 'सक्रिय स्ट्रीक',
      regimeLabel: 'पैटर्न प्रकार',
      roadmapTitle: 'पिछले 36 ड्रॉ का रोडमैप',
      roadmapSub: 'ऊपर-बाएं सबसे नया · B = Big, S = Small',
      freqTitle: 'नंबर फ्रीक्वेंसी (50 बनाम 100)',
      freqSub: 'हर अंक कितनी बार आया',
      hotDigits: 'हॉट (अधिक बार)',
      coldDigits: 'कोल्ड (कम बार)',
      dueDigits: 'सबसे बड़ा गैप',
      allMarketsTitle: 'सभी 4 मार्केट का लाइव व्यू',
      openMaker: 'सिग्नल मेकर में बदलें',
    },
    chatbot: {
      title: 'विनगो पैटर्न एनालिसिस बॉट',
      subtitle: 'सिंगल, पेयर या ट्रिपल नंबर लिखकर 50 और 100 पीरियड का असली डेटा जानें।',
      welcome: 'कोई नंबर (5), जोड़ा (0 5) या तीन नंबर (2 3 1) लिखें और तुरंत पहले/बाद का पूरा विवरण देखें।',
      placeholder: 'लिखें: 5 या 0 5 या 2 3 1 या summary...',
      askHeading: 'मार्केट एनालाइज़र',
      viewDetails: 'पूरा पेज देखें',
      pLastSingle: 'ताज़ा नंबर',
      pLastPair: 'ताज़ा जोड़ा',
      pLastTriple: 'ताज़ा ट्रिपल',
      pSummary: 'मार्केट सारांश',
    },
    single: {
      title: 'सिंगल नंबर पैटर्न',
      subtitle: 'सटीक गिनती, पीरियड नंबर और पहले/बाद का विवरण।',
      pickDigit: 'नंबर चुनें:',
      useLatest: 'ताज़ा नंबर:',
      appearedIn: 'इस विंडो में आया',
      compareWindow: 'तुलना विंडो',
      lastGap: 'पिछला गैप',
      nextTrend: 'बाद का ट्रेंड',
      afterChart: 'इस नंबर के बाद क्या आया',
      beforeChart: 'इस नंबर से पहले क्या था',
      tableTitle: 'सत्यापित पीरियड सूची',
      notSeen: 'इस विंडो में यह नंबर नहीं आया।',
      justNow: 'अभी',
      drawsAgo: 'ड्रॉ पहले',
      verifiedRange: 'सत्यापित रेंज',
      gapWarn: 'अगला पीरियड नहीं मिला',
    },
    sequence: {
      pairTitle: 'पेयर पैटर्न (2 नंबर)',
      tripleTitle: 'ट्रिपल पैटर्न (3 नंबर)',
      subtitle: 'लगातार सही पीरियड में आए पैटर्न और पहले/बाद का डेटा।',
      slot1: 'पहला अंक',
      slot2: 'दूसरा अंक',
      slot3: 'तीसरा अंक',
      matchedIn: 'मैच हुए',
      compareIn: 'तुलना विंडो',
      analyzed: 'कुल पीरियड',
      trendAfter: 'बाद का ट्रेंड',
      afterChart: 'इस पैटर्न के बाद क्या आया',
      beforeChart: 'इस पैटर्न से पहले क्या था',
      tableTitle: 'सत्यापित मैच सूची',
      periodRange: 'पीरियड रेंज',
      noMatch: 'इस लगातार विंडो में पैटर्न नहीं मिला।',
      foundIn100: 'पिछले 100 में मिला — देखें',
      consecutiveNote: '100% सटीकता के लिए केवल लगातार पीरियड मिलाए जाते हैं।',
    },
    maker: {
      title: 'स्टाइलिश सिग्नल मेकर',
      subtitle: 'बोल्ड यूनिकोड सिग्नल बनाएं और कॉपी करते ही हिस्ट्री में सेव करें।',
      viewHistory: 'हिस्ट्री देखें',
      selectMarket: 'मार्केट चुनें',
      targetPeriod: 'टारगेट पीरियड',
      fillLivePeriod: 'लाइव पीरियड भरें',
      direction: 'दिशा (BIG / SMALL)',
      colorOpt: 'रंग (वैकल्पिक)',
      numbersOpt: 'नंबर (वैकल्पिक)',
      clearNums: 'हटाएं',
      stakeLabel: 'राशि (वैकल्पिक)',
      noteLabel: 'नोट (वैकल्पिक)',
      styleLabel: 'स्टाइल चुनें',
      copyAndSave: 'कॉपी और हिस्ट्री में सेव',
      downloadPng: 'कार्ड PNG',
      pickAtLeastOne: 'कम से कम दिशा, रंग या नंबर चुनें।',
      tip: 'हर कॉपी किया सिग्नल असली परिणाम आने पर खुद WIN या LOSS हो जाएगा।',
    },
    history: {
      title: 'सिग्नल हिस्ट्री और लाभ-हानि',
      subtitle: 'असली मार्केट ड्रॉ से अपने आप जांचा गया।',
      totalSignals: 'कुल सिग्नल',
      wins: 'जीत',
      losses: 'हार',
      winRate: 'जीत दर',
      netPnl: 'शुद्ध लाभ/हानि',
      allMarkets: 'सभी मार्केट',
      allStatus: 'सभी',
      emptyFirst: 'अभी कोई सिग्नल सेव नहीं है।',
      emptyFilter: 'इस फ़िल्टर में कोई सिग्नल नहीं।',
      createFirst: 'पहला सिग्नल बनाएं',
      colMarket: 'मार्केट / पीरियड',
      colSignal: 'सिग्नल',
      colResult: 'परिणाम',
      colStatus: 'स्थिति',
      colPnl: 'लाभ/हानि',
      colAction: 'एक्शन',
      awaiting: 'परिणाम बाकी',
    },
    browser: {
      title: 'क्लब ट्रेडिंग ब्राउज़र',
      subtitle: 'किसी भी क्लब का लिंक पेस्ट करें या गूगल पर खोजें।',
      pastePlaceholder: 'क्लब लिंक पेस्ट करें (https://hgnice.biz)',
      searchPlaceholder: 'गूगल पर क्लब खोजें...',
      bookmarks: 'सेव क्लब:',
      openDefault: 'HGNICE खोलें',
      overlayOn: 'फ्लोटिंग ऑर्ब छुपाएं',
      overlayOff: 'फ्लोटिंग ऑर्ब खोलें',
      embedNote: 'कुछ साइटें अंदर लोड नहीं होतीं, तब नया टैब बटन उपयोग करें।',
      invalidUrl: 'सही वेबसाइट लिंक डालें।',
      bookmarkNeedUrl: 'बुकमार्क से पहले सही लिंक डालें।',
    },
  },
  ar: {
    brand: 'VORTEXIQ',
    nav: {
      dashboard: 'لوحة التحكم',
      chatbot: 'بوت التحليل',
      single: 'رقم مفرد',
      pair: 'نمط زوجي',
      triple: 'نمط ثلاثي',
      maker: 'صانع الإشارة',
      history: 'سجل الأرباح',
      browser: 'متصفح الأندية',
    },
    markets: { '30S': '30 ثانية', '1M': '1 دقيقة', '3M': '3 دقائق', '5M': '5 دقائق' },
    common: {
      refresh: 'تحديث',
      downloadHtml: 'تحميل HTML',
      downloadedOnce: 'تم التحميل',
      importData: 'استيراد بيانات',
      storedPeriods: 'المحفوظ',
      periods: 'جولة',
      last50: 'آخر 50',
      last100: 'آخر 100',
      big: 'BIG',
      small: 'SMALL',
      red: 'أحمر',
      green: 'أخضر',
      violet: 'بنفسجي',
      redViolet: 'أحمر+بنفسجي',
      greenViolet: 'أخضر+بنفسجي',
      before: 'قبل',
      after: 'بعد',
      target: 'الهدف',
      period: 'الجولة',
      order: '#',
      noData: 'لا توجد بيانات',
      live: 'مباشر',
      cached: 'محفوظ',
      pending: 'انتظار',
      win: 'ربح',
      loss: 'خسارة',
      copy: 'نسخ',
      copiedSaved: 'تم نسخ الإشارة وحفظها تلقائيًا في السجل.',
      clearAll: 'مسح الكل',
      reset: 'إعادة',
      open: 'فتح',
      reload: 'إعادة تحميل',
      newTab: 'تبويب جديد',
      google: 'جوجل',
      latest: 'الأحدث',
      swap: 'عكس الترتيب',
      loadLatest: 'استخدم الأحدث',
      analyze: 'تحليل',
      matches: 'تطابق',
      total: 'الإجمالي',
      times: 'مرة',
      none: 'بدون',
      amount: 'المبلغ',
      note: 'ملاحظة',
      close: 'إغلاق',
    },
    dashboard: {
      title: 'تحليل الاتجاه وتوقع الإشارة القادمة',
      subtitle: 'تحليل حقيقي للجولات السابقة لاختيار الاتجاه واللون والأرقام المرشحة.',
      nextSignal: 'توقع الإشارة التالية',
      targetPeriod: 'الجولة المستهدفة',
      predictedDir: 'الاتجاه',
      predictedColor: 'اللون',
      topNumbers: 'أهم الأرقام',
      confidenceNote: 'يعتمد على الأنماط الفعلية وانتقالات ماركوف وتاريخ الجولات الحقيقي.',
      copySignal: 'نسخ وحفظ الإشارة',
      stylishPreview: 'تنسيق أنيق',
      backtestTitle: 'نتائج الاختبار الخلفي',
      backtestSub: 'محسوبة على نتائج حقيقية مكتملة',
      dirAccuracy: 'دقة الاتجاه',
      colorAccuracy: 'دقة اللون',
      streakLabel: 'السلسلة الحالية',
      regimeLabel: 'حالة السوق',
      roadmapTitle: 'خريطة آخر 36 نتيجة',
      roadmapSub: 'الأحدث أولًا · B = كبير, S = صغير',
      freqTitle: 'توزيع الأرقام (50 مقابل 100)',
      freqSub: 'عدد مرات ظهور كل رقم بدقة',
      hotDigits: 'الأكثر ظهورًا',
      coldDigits: 'الأقل ظهورًا',
      dueDigits: 'أطول غياب',
      allMarketsTitle: 'ملخص الأسواق الأربعة',
      openMaker: 'تعديل في صانع الإشارات',
    },
    chatbot: {
      title: 'بوت تحليل أنماط وين جو',
      subtitle: 'اسأل عن رقم أو زوج أو ثلاثي أو ملخص السوق لآخر 50 و100 جولة.',
      welcome: 'اكتب أي رقم (5) أو زوج (0 5) أو ثلاثي (2 3 1) لعرض التفاصيل الحقيقية قبل وبعد فورًا.',
      placeholder: 'مثال: 5 أو 0 5 أو 2 3 1...',
      askHeading: 'المحلل الفوري',
      viewDetails: 'الصفحة الكاملة',
      pLastSingle: 'آخر رقم',
      pLastPair: 'آخر زوج',
      pLastTriple: 'آخر ثلاثي',
      pSummary: 'ملخص السوق',
    },
    single: {
      title: 'نمط الرقم المفرد',
      subtitle: 'العدد الدقيق وأرقام الجولات وما ظهر قبل وبعد هذا الرقم.',
      pickDigit: 'اختر رقمًا:',
      useLatest: 'الأحدث:',
      appearedIn: 'ظهر في الفترة',
      compareWindow: 'مقارنة الفترة',
      lastGap: 'آخر غياب',
      nextTrend: 'الاتجاه بعده',
      afterChart: 'ما ظهر بعد الرقم',
      beforeChart: 'ما ظهر قبل الرقم',
      tableTitle: 'الجولات الموثقة',
      notSeen: 'لم يظهر هذا الرقم في هذه الفترة.',
      justNow: 'الآن',
      drawsAgo: 'جولات سابقة',
      verifiedRange: 'النطاق الموثق',
      gapWarn: 'فجوة زمنية',
    },
    sequence: {
      pairTitle: 'النمط الزوجي (رقمان)',
      tripleTitle: 'النمط الثلاثي (3 أرقام)',
      subtitle: 'مطابقة الجولات المتتالية بدقة مع نتائج قبل وبعد.',
      slot1: 'الرقم الأول',
      slot2: 'الرقم الثاني',
      slot3: 'الرقم الثالث',
      matchedIn: 'التطابقات',
      compareIn: 'مقارنة',
      analyzed: 'الجولات المفحوصة',
      trendAfter: 'الاتجاه بعده',
      afterChart: 'ما ظهر بعد النمط',
      beforeChart: 'ما ظهر قبل النمط',
      tableTitle: 'سجل التطابقات الموثق',
      periodRange: 'نطاق الجولات',
      noMatch: 'لم يُعثر على النمط في هذه الفترة المتتالية.',
      foundIn100: 'وُجد في آخر 100 جولة — عرض',
      consecutiveNote: 'تُطابق الجولات المتتالية فقط لضمان دقة 100%.',
    },
    maker: {
      title: 'صانع الإشارات الأنيقة',
      subtitle: 'أنشئ إشارات بخطوط يونيكود بارزة واحفظها تلقائيًا عند النسخ.',
      viewHistory: 'عرض السجل',
      selectMarket: 'اختر السوق',
      targetPeriod: 'رقم الجولة',
      fillLivePeriod: 'استخدام الجولة القادمة',
      direction: 'الاتجاه',
      colorOpt: 'اللون (اختياري)',
      numbersOpt: 'الأرقام (اختياري)',
      clearNums: 'مسح',
      stakeLabel: 'المبلغ (اختياري)',
      noteLabel: 'ملاحظة (اختياري)',
      styleLabel: 'تصميم النص',
      copyAndSave: 'نسخ وحفظ بالسجل',
      downloadPng: 'صورة PNG',
      pickAtLeastOne: 'اختر الاتجاه أو اللون أو رقمًا واحدًا على الأقل.',
      tip: 'كل إشارة منسوخة تُقيّم تلقائيًا عند صدور النتيجة الحقيقية.',
    },
    history: {
      title: 'سجل الإشارات والأرباح والخسائر',
      subtitle: 'مطابقة تلقائية مع نتائج الأسواق المباشرة.',
      totalSignals: 'إجمالي الإشارات',
      wins: 'ربح',
      losses: 'خسارة',
      winRate: 'نسبة النجاح',
      netPnl: 'صافي الربح/الخسارة',
      allMarkets: 'كل الأسواق',
      allStatus: 'الكل',
      emptyFirst: 'لا توجد إشارات محفوظة بعد.',
      emptyFilter: 'لا توجد نتائج لهذا الفلتر.',
      createFirst: 'إنشاء أول إشارة',
      colMarket: 'السوق / الجولة',
      colSignal: 'الإشارة',
      colResult: 'النتيجة',
      colStatus: 'الحالة',
      colPnl: 'الربح/الخسارة',
      colAction: 'إجراء',
      awaiting: 'بانتظار النتيجة',
    },
    browser: {
      title: 'متصفح أندية التداول',
      subtitle: 'الصق رابط أي نادي أو ابحث عنه في جوجل.',
      pastePlaceholder: 'الصق رابط النادي (https://hgnice.biz)',
      searchPlaceholder: 'ابحث عن أي نادي في جوجل...',
      bookmarks: 'الأندية المحفوظة:',
      openDefault: 'فتح HGNICE',
      overlayOn: 'إخفاء الأداة العائمة',
      overlayOff: 'تشغيل الأداة العائمة',
      embedNote: 'بعض المواقع تمنع العرض المضمن؛ استخدم زر تبويب جديد.',
      invalidUrl: 'أدخل رابط موقع صحيح.',
      bookmarkNeedUrl: 'أدخل رابطًا صحيحًا أولًا.',
    },
  },
  es: {
    brand: 'VORTEXIQ',
    nav: {
      dashboard: 'Panel',
      chatbot: 'Bot Analítico',
      single: 'Número Simple',
      pair: 'Patrón Par',
      triple: 'Patrón Triple',
      maker: 'Creador',
      history: 'Historial P/L',
      browser: 'Navegador',
    },
    markets: { '30S': '30 Seg', '1M': '1 Min', '3M': '3 Min', '5M': '5 Min' },
    common: {
      refresh: 'Actualizar',
      downloadHtml: 'Descargar HTML',
      downloadedOnce: 'Descargado',
      importData: 'Importar Datos',
      storedPeriods: 'Guardados',
      periods: 'periodos',
      last50: 'Últimos 50',
      last100: 'Últimos 100',
      big: 'BIG',
      small: 'SMALL',
      red: 'ROJO',
      green: 'VERDE',
      violet: 'VIOLETA',
      redViolet: 'ROJO+VIOLETA',
      greenViolet: 'VERDE+VIOLETA',
      before: 'Antes',
      after: 'Después',
      target: 'Objetivo',
      period: 'Periodo',
      order: '#',
      noData: 'Sin datos',
      live: 'En vivo',
      cached: 'Caché',
      pending: 'Pendiente',
      win: 'WIN',
      loss: 'LOSS',
      copy: 'Copiar',
      copiedSaved: 'Señal copiada y guardada automáticamente en Historial.',
      clearAll: 'Borrar Todo',
      reset: 'Reiniciar',
      open: 'Abrir',
      reload: 'Recargar',
      newTab: 'Nueva Pestaña',
      google: 'Google',
      latest: 'Último',
      swap: 'Invertir Orden',
      loadLatest: 'Usar Último',
      analyze: 'Analizar',
      matches: 'coincidencias',
      total: 'Total',
      times: 'veces',
      none: 'Ninguno',
      amount: 'Monto',
      note: 'Nota',
      close: 'Cerrar',
    },
    dashboard: {
      title: 'Tendencias en Vivo y Pronóstico de Señal',
      subtitle: 'Análisis multi-ventana con historial real para dirección, color y números probables.',
      nextSignal: 'Próximo Pronóstico',
      targetPeriod: 'Periodo Objetivo',
      predictedDir: 'Dirección',
      predictedColor: 'Color',
      topNumbers: 'Números Clave',
      confidenceNote: 'Calculado sobre patrones reales, transiciones de Markov y secuencias análogas.',
      copySignal: 'Copiar y Guardar',
      stylishPreview: 'Formato Estilizado',
      backtestTitle: 'Backtest Reciente',
      backtestSub: 'Medido en sorteos reales completados',
      dirAccuracy: 'Acierto Dirección',
      colorAccuracy: 'Acierto Color',
      streakLabel: 'Racha Activa',
      regimeLabel: 'Patrón Actual',
      roadmapTitle: 'Mapa de los Últimos 36 Resultados',
      roadmapSub: 'Más reciente primero · B = Big, S = Small',
      freqTitle: 'Distribución de Dígitos (50 vs 100)',
      freqSub: 'Conteo real observado por dígito',
      hotDigits: 'Calientes (Más)',
      coldDigits: 'Fríos (Menos)',
      dueDigits: 'Mayor Brecha',
      allMarketsTitle: 'Resumen en Vivo de 4 Mercados',
      openMaker: 'Personalizar en Creador',
    },
    chatbot: {
      title: 'Bot Analizador de Patrones WinGo',
      subtitle: 'Consulta cualquier número, par, triple o tendencia en 50 y 100 periodos reales.',
      welcome: 'Escribe un número (5), par (0 5) o triple (2 3 1) para ver periodos exactos y qué salió antes y después.',
      placeholder: 'Escribe: 5 o 0 5 o 2 3 1 o summary...',
      askHeading: 'Analizador Rápido',
      viewDetails: 'Ver página completa',
      pLastSingle: 'Último Número',
      pLastPair: 'Último Par',
      pLastTriple: 'Último Triple',
      pSummary: 'Resumen',
    },
    single: {
      title: 'Patrón de Número Simple',
      subtitle: 'Conteo exacto, periodos verificados y resultados antes y después.',
      pickDigit: 'Elegir Dígito:',
      useLatest: 'Usar Último:',
      appearedIn: 'Apariciones',
      compareWindow: 'Comparación',
      lastGap: 'Brecha Actual',
      nextTrend: 'Tendencia Posterior',
      afterChart: 'Qué Salió Después',
      beforeChart: 'Qué Salió Antes',
      tableTitle: 'Periodos Verificados',
      notSeen: 'Este dígito no salió en esta ventana.',
      justNow: 'Ahora',
      drawsAgo: 'atrás',
      verifiedRange: 'Rango Verificado',
      gapWarn: 'Salto de periodo',
    },
    sequence: {
      pairTitle: 'Patrón Par (2 Dígitos)',
      tripleTitle: 'Patrón Triple (3 Dígitos)',
      subtitle: 'Coincidencias exactas consecutivas con resultados antes y después.',
      slot1: '1.er Dígito',
      slot2: '2.º Dígito',
      slot3: '3.er Dígito',
      matchedIn: 'Coincidencias',
      compareIn: 'Comparación',
      analyzed: 'Periodos Revisados',
      trendAfter: 'Tendencia Posterior',
      afterChart: 'Qué Salió Después',
      beforeChart: 'Qué Salió Antes',
      tableTitle: 'Coincidencias Verificadas',
      periodRange: 'Rango de Periodos',
      noMatch: 'Sin coincidencias en periodos consecutivos.',
      foundIn100: 'Encontrado en últimos 100 — Ver',
      consecutiveNote: 'Solo se coinciden periodos consecutivos reales.',
    },
    maker: {
      title: 'Creador de Señales Estilizadas',
      subtitle: 'Crea señales Unicode llamativas. Al copiar se guardan automáticamente en Historial.',
      viewHistory: 'Ver Historial',
      selectMarket: 'Seleccionar Mercado',
      targetPeriod: 'Periodo Objetivo',
      fillLivePeriod: 'Usar Próximo en Vivo',
      direction: 'Dirección',
      colorOpt: 'Color (Opcional)',
      numbersOpt: 'Números (Opcional)',
      clearNums: 'Limpiar',
      stakeLabel: 'Monto (Opcional)',
      noteLabel: 'Nota (Opcional)',
      styleLabel: 'Estilo de Texto',
      copyAndSave: 'Copiar y Guardar',
      downloadPng: 'Tarjeta PNG',
      pickAtLeastOne: 'Elige dirección, color o al menos un número.',
      tip: 'Cada señal copiada se califica WIN o LOSS al publicarse el resultado real.',
    },
    history: {
      title: 'Historial de Señales y P/L',
      subtitle: 'Verificado automáticamente contra sorteos reales.',
      totalSignals: 'Total Señales',
      wins: 'Ganadas',
      losses: 'Perdidas',
      winRate: 'Tasa Acierto',
      netPnl: 'P/L Neto',
      allMarkets: 'Todos',
      allStatus: 'Todos',
      emptyFirst: 'Aún no hay señales guardadas.',
      emptyFilter: 'Sin resultados para este filtro.',
      createFirst: 'Crear Primera Señal',
      colMarket: 'Mercado / Periodo',
      colSignal: 'Señal',
      colResult: 'Resultado',
      colStatus: 'Estado',
      colPnl: 'P/L',
      colAction: 'Acción',
      awaiting: 'Esperando',
    },
    browser: {
      title: 'Navegador de Clubes',
      subtitle: 'Pega cualquier enlace o busca clubes en Google.',
      pastePlaceholder: 'Pega enlace del club (https://hgnice.biz)',
      searchPlaceholder: 'Buscar club en Google...',
      bookmarks: 'Guardados:',
      openDefault: 'Abrir HGNICE',
      overlayOn: 'Ocultar Orbe Flotante',
      overlayOff: 'Mostrar Orbe Flotante',
      embedNote: 'Si un sitio bloquea iframe, ábrelo en Nueva Pestaña.',
      invalidUrl: 'Introduce un enlace válido.',
      bookmarkNeedUrl: 'Introduce un enlace válido primero.',
    },
  },
};
