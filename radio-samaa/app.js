/* Radio Samaa Web App (Round 3)
 * Plain JavaScript, zero frameworks, works from file:// or any static web host.
 */
(function () {
  'use strict';

  /* SITE_CONFIG_START */
  /* Single setting for the app name in all three languages, site address, and live indexing switch. */
  const CONFIG = {
    name: 'Radio Samaa',
    name_ar: 'راديو سماع',
    name_fr: 'Radio Samaa',
    defaultLang: 'en',
    siteUrl: 'https://radiosamaa.com',
    live: false,
    publicUrl: ''
  };
  /* SITE_CONFIG_END */

  /* Resolve static asset base cleanly for both file:// and nested static SEO pages. */
  const ASSET_PREFIX = document.documentElement.getAttribute('data-asset-prefix') || './';
  const SITE_BASE_URL = (function () {
    try {
      return new URL(ASSET_PREFIX, window.location.href).href.replace(/\/+$/, '') + '/';
    } catch (_e) {
      return './';
    }
  })();
  const SITE_BASE_PATH = (function () {
    try {
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        return new URL(ASSET_PREFIX, window.location.href).pathname.replace(/\/+$/, '') + '/';
      }
    } catch (_e) {}
    return './';
  })();
  const IS_STATIC_SITE_MODE = Boolean(
    document.documentElement.getAttribute('data-seo-route') !== null &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  );

  /* Allowed local SVG covers and brand marks to prevent unsafe paths from data. */
  const ALLOWED_COVERS = new Set([
    'cover_qasida.svg',
    'cover_burda.svg',
    'cover_mawlid.svg',
    'cover_layla.svg',
    'cover_archive.svg',
    'cover_archive_80s90s.svg',
    'cover_archive_1.svg',
    'cover_archive_casa.svg',
    'cover_talks.svg',
    'cover_soundtest.svg',
    'cover_video_qasida.svg',
    'cover_video_mawlid.svg',
    'cover_video_burda.svg',
    'cover_v_ouijdane_qamarun.svg',
    'cover_v_ouijdane_ya_imam_al_rusli.svg',
    'cover_v_ouijdane_qamarun_vocals.svg',
    'cover_v_ouijdane_kun_ma_allah.svg',
    'cover_v_safaa_tashawwaqat_ruhi.svg',
    'cover_v_safaa_rufiat_astaru.svg',
    'cover_v_safaa_ikon_gallery.svg',
    'cover_v_safaa_wahdartana.svg',
    'cover_v_safaa_ya_arusal_hadra.svg',
    'cover_v_safaa_al_fiyashiyya.svg',
    'cover_v_safaa_hadhi_layla.svg',
    'app_icon.svg',
    'favicon.svg',
    'logo_mark.svg',
    'logo_mark_ui.svg',
    'logo_mark_small.svg',
    'og_share_card.svg',
    'icon.svg',
    'icon-maskable.svg'
  ]);

  /* Known place names localised cleanly across EN / AR / FR. */
  const PLACE_NAMES = {
    'Madagh': { en: 'Madagh', ar: 'مداغ', fr: 'Madagh' },
    'Casablanca': { en: 'Casablanca', ar: 'الدار البيضاء', fr: 'Casablanca' },
    'Morocco': { en: 'Morocco', ar: 'المغرب', fr: 'Maroc' },
    'UK': { en: 'UK', ar: 'المملكة المتحدة', fr: 'Royaume-Uni' },
    'Birmingham': { en: 'Birmingham', ar: 'برمنغهام', fr: 'Birmingham' },
    'Birmingham, UK': { en: 'Birmingham, UK', ar: 'برمنغهام، المملكة المتحدة', fr: 'Birmingham, Royaume-Uni' }
  };

  /* Translations (plain, respectful, no dashes in English sentences, no emojis). */
  const I18N = {
    en: {
      skipToContent: 'Skip to content',
      brandSubtitle: 'Samaa Library',
      ariaPrimaryNav: 'Primary navigation',
      ariaLanguage: 'Language',
      ariaMainSections: 'Main sections',
      ariaSwitchLang: 'Choose language',
      ariaOpenMenu: 'Open menu',
      ariaAudioPlayer: 'Audio player',
      ariaOpenQueue: 'Open queue',
      ariaMobileNav: 'Mobile navigation',
      ariaCloseQueue: 'Close queue',
      ariaCloseMenu: 'Close menu',
      ariaCloseShare: 'Close share window',
      moreOptions: 'More options',
      navHome: 'Home',
      navBrowse: 'Browse',
      navVideos: 'Videos',
      navTalks: 'Talks',
      navHistory: 'History',
      navSearch: 'Search',
      navFavourites: 'Favourites',
      navFavouritesShort: 'Saved',
      navAbout: 'About',
      collections: 'Collections',
      queue: 'Queue',
      clearQueue: 'Clear',
      menu: 'Menu',
      close: 'Close',
      back: 'Back',
      play: 'Play',
      pause: 'Pause',
      next: 'Next',
      previous: 'Previous',
      shuffle: 'Shuffle',
      repeatOff: 'Repeat off',
      repeatAll: 'Repeat all',
      repeatOne: 'Repeat one',
      mute: 'Mute',
      unmute: 'Unmute',
      volume: 'Volume',
      seek: 'Seek audio',
      openPlayer: 'Open full player',
      collapsePlayer: 'Collapse player',
      share: 'Share',
      shareWhatsApp: 'Share on WhatsApp',
      shareNative: 'Share via device',
      copyLink: 'Copy link',
      copyText: 'Copy share text',
      linkCopied: 'Link copied to clipboard.',
      textCopied: 'Share text copied to clipboard.',
      copyFailed: 'Could not copy automatically. Please copy the text above.',
      favouriteAdd: 'Save to favourites',
      favouriteRemove: 'Remove from favourites',
      favouriteAdded: 'Saved to favourites.',
      favouriteRemoved: 'Removed from favourites.',
      playAll: 'Play all',
      playNext: 'Play next',
      addToQueue: 'Add to queue',
      addedToQueue: 'Added to queue.',
      willPlayNext: 'Added to play next.',
      queueCleared: 'Queue cleared.',
      queueEmpty: 'Your queue is empty. Open Browse to add recordings.',
      endOfQueue: 'End of queue.',
      audioLoadError: 'Could not load this recording. Check your connection and try again.',
      videoLoadError: 'Could not load this video. Check your connection and try again.',
      catalogueLoadError: 'Could not load the library right now. Check your connection and try again.',
      retry: 'Retry',
      storageFull: 'Device storage is full. Could not save this change.',
      offlineNotice: 'You are offline. Saved screens remain open, while audio and video need a connection.',
      offlineVideoNotice: 'Connect to the internet to watch this video.',
      bufferingSlowNotice: 'Taking longer than usual to load.',
      undo: 'Undo',
      queueRestored: 'Queue restored.',
      skipBack15: 'Back 15 seconds',
      skipForward15: 'Forward 15 seconds',
      autoContinueLabel: 'Auto continue',
      autoContinueOn: 'Auto continue on.',
      autoContinueOff: 'Auto continue off.',
      wordsTitle: 'Words',
      wordsArabic: 'Arabic text',
      wordsTranslation: 'Translation',
      playlistsTitle: 'Playlists',
      playlistsSub: 'Saved on this device only.',
      createPlaylist: 'New playlist',
      newPlaylistPlaceholder: 'Playlist name',
      renamePlaylist: 'Rename',
      deletePlaylist: 'Delete',
      addToPlaylist: 'Add to playlist',
      addedToPlaylist: 'Added to playlist.',
      alreadyInPlaylist: 'Already in this playlist.',
      removedFromPlaylist: 'Removed from playlist.',
      playlistEmpty: 'No recordings in this playlist yet.',
      playlistsEmpty: 'No playlists yet. Create one to group your favourite recordings on this device.',
      playlistCreated: 'Playlist created.',
      playlistRenamed: 'Playlist renamed.',
      playlistDeleted: 'Playlist deleted.',
      playlistRestored: 'Playlist restored.',
      save: 'Save',
      cancel: 'Cancel',
      installApp: 'Install app',
      installIosHeading: 'On iPhone or iPad',
      installIosStep1: '1. Tap the Share button in Safari.',
      installIosStep2: '2. Choose Add to Home Screen.',
      appInstalled: 'App installed.',
      favouritesVideosEmpty: 'No saved videos yet. Tap the heart icon on any video to keep it here.',
      favouritesAlbumsEmpty: 'No saved albums yet. Tap the heart icon on any album to keep it here.',
      srOf: 'of',
      srHours: 'hr',
      srMinutes: 'min',
      srSeconds: 'sec',
      moveUp: 'Move up',
      moveDown: 'Move down',
      remove: 'Remove',
      nowPlaying: 'Now playing',
      readyToListen: 'Ready to listen',
      loadingAudio: 'Loading',
      recordingToBeAdded: 'Recording to be added',
      audioSoon: 'Audio soon',
      availabilityNotice: 'These recordings are waiting for the audio files.',
      videoAvailabilityNotice: 'Recordings will appear here once they are added.',
      recordingUnavailableToast: 'This recording is waiting for its audio file. Try the Sound test in About to check playback.',
      soundTestTitle: 'Sound test',
      soundTestBadge: 'Browser test tone',
      soundTestSectionHeading: 'Check audio playback',
      trySoundTest: 'Play sound test',
      backToNowPlaying: 'Return to now playing',
      heroSub: 'Moroccan samaa, classical praise poetry, Sufi talks, and video gatherings organised for quiet listening.',
      watchVideos: 'Watch videos',
      browseLibrary: 'Browse library',
      continueListening: 'Continue listening',
      featuredGatherings: 'Featured gatherings',
      moreCollections: 'More collections',
      allCollections: 'All collections',
      videosToWatch: 'Videos to watch',
      videoEnsembles: 'Video ensembles',
      cataloguedTracks: 'Catalogued recordings',
      seeAll: 'See all',
      noRecordingsYet: 'Recordings to be added',
      notYetCatalogued: 'Not yet catalogued',
      detailsNotYetCatalogued: 'Details not yet catalogued',
      filtersHeading: 'Filters',
      filterGroup: 'Collection',
      filterType: 'Type',
      filterSinger: 'Singer or group',
      filterPlace: 'Place',
      filterYear: 'Year',
      filterLength: 'Length',
      allCollectionsFilter: 'All collections',
      allTypes: 'All types',
      allSingers: 'All singers',
      allPlaces: 'All places',
      allYears: 'All years',
      allLengths: 'All lengths',
      lenUnder5: 'Under 5 min',
      len5to15: '5 to 15 min',
      len15to30: '15 to 30 min',
      lenOver30: 'Over 30 min',
      sortLabel: 'Sort by',
      sortRecommended: 'Recommended',
      sortNewest: 'Newest',
      sortShortest: 'Shortest',
      sortLongest: 'Longest',
      sortAlpha: 'A to Z',
      viewTracks: 'Recordings',
      viewAlbums: 'Albums',
      clearAllFilters: 'Clear',
      noMatches: 'No items match these filters.',
      resetFilters: 'Reset filters',
      type_qasida: 'Qasida',
      type_burda: 'Burda',
      type_mawlid: 'Mawlid',
      type_layla: 'Layla',
      type_archive: 'Archive',
      type_talk: 'Sufi Talk',
      metaSinger: 'Singer or group',
      metaPlace: 'Place',
      metaYear: 'Year',
      metaDate: 'Date',
      metaDuration: 'Length',
      metaCollection: 'Collection',
      relatedAlbums: 'Related albums',
      relatedVideos: 'Other ensembles',
      albumEmptyNote: 'Recordings will appear here once they are added.',
      speedLabel: 'Playback speed',
      speedShort: 'Speed',
      speedTalkHint: 'Adjustable for talks. Sung samaa plays at 1x.',
      sleepTimerLabel: 'Sleep timer',
      sleepShort: 'Sleep',
      sleepOff: 'Off',
      sleep15: '15 min',
      sleep30: '30 min',
      sleep45: '45 min',
      sleep60: '60 min',
      sleepEnd: 'End of track',
      sleepSet: 'Sleep timer set.',
      sleepCancelled: 'Sleep timer turned off.',
      sleepPaused: 'Playback paused by sleep timer.',
      videosTitle: 'Video Gatherings',
      videosSub: 'Video gatherings from samaa and nasheed ensembles.',
      allEnsembles: 'All ensembles',
      featuredEnsemble: 'Featured video',
      watchStagePending: 'Recordings will appear here once they are added.',
      playVideo: 'Play video',
      watchOnYouTube: 'Watch on YouTube',
      videoChannelLabel: 'Channel',
      videoPrivacyHint: 'Loads YouTube privacy enhanced player only after you tap play.',
      talksTitle: 'Sufi Talks',
      talksSub: 'Spoken reflections and lessons with speed controls from 0.75x to 2x.',
      talksEmptyTitle: 'No talks added yet',
      talksEmptyBody: 'Recordings will appear here once they are added.',
      historyTitle: 'History of Samaa',
      historySub: 'Verified notes on Moroccan samaa, classical praise poetry, and living devotional heritage.',
      backToHistory: 'All history notes',
      relatedStories: 'More history notes',
      timelineHeading: 'Confirmed milestones',
      glossaryTitle: 'Glossary of ten words',
      sourceLabel: 'Source',
      exploreRecordings: 'Explore recordings',
      searchPlaceholder: 'Search titles, places, or Arabic',
      searchClear: 'Clear search',
      searchAll: 'All',
      recentSearches: 'Recent searches',
      clearHistory: 'Clear',
      browseOccasions: 'Explore by occasion or place',
      browseCollections: 'Browse collections',
      historyAndGlossary: 'History and glossary',
      topMatch: 'Top match',
      noSearchResults: 'No matching recordings, albums, or ensembles found.',
      favouritesTitle: 'Favourites',
      favouritesSub: 'Saved recordings remembered on this device.',
      favouritesEmpty: 'No saved recordings yet. Tap the heart icon on any track to keep it here.',
      recentlyPlayed: 'Recently played',
      aboutTitle: 'About {name}',
      aboutAppHeading: 'About the app',
      aboutAppBody1: '{name} brings together Moroccan samaa, classical praise poetry, Sufi talks and video gatherings in one calm place, in English, Arabic and French.',
      aboutAppBody2: 'There are no adverts, no fees, no sign up forms, and no tracking. All audio and video recordings belong to their respective owners. Recordings will appear here once they are added.',
      aboutShortcutsHeading: 'Keyboard shortcuts',
      aboutShortcutsNote: 'Arrow keys adjust seeking and volume when the full player is open or the player bar is focused.',
      shortcutSpace: 'Play or pause',
      shortcutSeek: 'Seek 10 seconds in player',
      shortcutVol: 'Adjust volume in player',
      shortcutNextPrev: 'Next or previous track',
      shortcutMute: 'Mute or unmute',
      shortcutEsc: 'Close open panels',
      aboutInstallHeading: 'Install on your phone',
      aboutInstallBody: 'You can add {name} to your phone home screen from your browser menu for quick access. Only the app screen is saved on your device, never audio or video files.',
      shareTextTemplate: 'Listen on {name}: {title} ({group}) {url}',
      shareTextNoUrl: 'Listen on {name}: {title} ({group})',
      shareTextNoGroup: 'Listen on {name}: {title} {url}',
      shareTextNoGroupNoUrl: 'Listen on {name}: {title}',
      shareVideoTextTemplate: 'Watch on {name}: {title} ({group}) {url}',
      shareVideoTextNoUrl: 'Watch on {name}: {title} ({group})',
      shareVideoTextNoGroup: 'Watch on {name}: {title} {url}',
      shareVideoTextNoGroupNoUrl: 'Watch on {name}: {title}',
      notFoundTitle: 'Item not found',
      notFoundBody: 'This item is unavailable.',
      goHome: 'Return home'
    },
    ar: {
      skipToContent: 'انتقل إلى المحتوى',
      brandSubtitle: 'مكتبة السماع',
      ariaPrimaryNav: 'التنقل الرئيسي',
      ariaLanguage: 'اللغة',
      ariaMainSections: 'الأقسام الرئيسية',
      ariaSwitchLang: 'اختيار اللغة',
      ariaOpenMenu: 'فتح القائمة',
      ariaAudioPlayer: 'مشغل الصوت',
      ariaOpenQueue: 'فتح قائمة التشغيل',
      ariaMobileNav: 'التنقل على الهاتف',
      ariaCloseQueue: 'إغلاق قائمة التشغيل',
      ariaCloseMenu: 'إغلاق القائمة',
      ariaCloseShare: 'إغلاق نافذة المشاركة',
      moreOptions: 'خيارات إضافية',
      navHome: 'الرئيسية',
      navBrowse: 'تصفح',
      navVideos: 'مرئيات',
      navTalks: 'دروس',
      navHistory: 'التاريخ',
      navSearch: 'بحث',
      navFavourites: 'المفضلة',
      navFavouritesShort: 'المفضلة',
      navAbout: 'حول التطبيق',
      collections: 'المجموعات',
      queue: 'قائمة التشغيل',
      clearQueue: 'مسح',
      menu: 'القائمة',
      close: 'إغلاق',
      back: 'رجوع',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      next: 'التالي',
      previous: 'السابق',
      shuffle: 'ترتيب عشوائي',
      repeatOff: 'التكرار متوقف',
      repeatAll: 'تكرار الكل',
      repeatOne: 'تكرار المقطع',
      mute: 'كتم الصوت',
      unmute: 'إلغاء الكتم',
      volume: 'مستوى الصوت',
      seek: 'تقديم أو تأخير الصوت',
      openPlayer: 'فتح المشغل الكامل',
      collapsePlayer: 'تصغير المشغل',
      share: 'مشاركة',
      shareWhatsApp: 'مشاركة عبر واتساب',
      shareNative: 'مشاركة عبر الجهاز',
      copyLink: 'نسخ الرابط',
      copyText: 'نسخ نص المشاركة',
      linkCopied: 'تم نسخ الرابط.',
      textCopied: 'تم نسخ نص المشاركة.',
      copyFailed: 'تعذر النسخ التلقائي. يرجى نسخ النص أعلاه.',
      favouriteAdd: 'حفظ في المفضلة',
      favouriteRemove: 'إزالة من المفضلة',
      favouriteAdded: 'تم الحفظ في المفضلة.',
      favouriteRemoved: 'تمت الإزالة من المفضلة.',
      playAll: 'تشغيل الكل',
      playNext: 'تشغيل تالياً',
      addToQueue: 'إضافة إلى القائمة',
      addedToQueue: 'تمت الإضافة إلى قائمة التشغيل.',
      willPlayNext: 'تمت الإضافة للتشغيل تالياً.',
      queueCleared: 'تم مسح قائمة التشغيل.',
      queueEmpty: 'قائمة التشغيل فارغة. انتقل إلى «تصفح» لإضافة تسجيلات.',
      endOfQueue: 'نهاية قائمة التشغيل.',
      audioLoadError: 'تعذر تحميل هذا التسجيل. تحقق من اتصالك بالإنترنت وحاول مجدداً.',
      videoLoadError: 'تعذر تحميل هذا الفيديو. تحقق من اتصالك بالإنترنت وحاول مجدداً.',
      catalogueLoadError: 'تعذر تحميل المكتبة الآن. تحقق من اتصالك وحاول مجدداً.',
      retry: 'إعادة المحاولة',
      storageFull: 'مساحة التخزين على الجهاز ممتلئة. تعذر حفظ هذا التغيير.',
      offlineNotice: 'أنت غير متصل بالإنترنت. تبقى الشاشات المحفوظة متاحة، بينما يحتاج الصوت والفيديو إلى اتصال.',
      offlineVideoNotice: 'اتصل بالإنترنت لمشاهدة هذا الفيديو.',
      bufferingSlowNotice: 'يستغرق التحميل وقتاً أطول من المعتاد.',
      undo: 'تراجع',
      queueRestored: 'تمت استعادة قائمة التشغيل.',
      skipBack15: 'تأخير 15 ثانية',
      skipForward15: 'تقديم 15 ثانية',
      autoContinueLabel: 'تشغيل تلقائي',
      autoContinueOn: 'تم تفعيل التشغيل التلقائي.',
      autoContinueOff: 'تم إيقاف التشغيل التلقائي.',
      wordsTitle: 'الكلمات',
      wordsArabic: 'النص العربي',
      wordsTranslation: 'الترجمة',
      playlistsTitle: 'قوائمي',
      playlistsSub: 'محفوظة على هذا الجهاز فقط.',
      createPlaylist: 'قائمة جديدة',
      newPlaylistPlaceholder: 'اسم القائمة',
      renamePlaylist: 'إعادة تسمية',
      deletePlaylist: 'حذف',
      addToPlaylist: 'إضافة إلى قائمة',
      addedToPlaylist: 'تمت الإضافة إلى القائمة.',
      alreadyInPlaylist: 'موجود بالفعل في هذه القائمة.',
      removedFromPlaylist: 'تمت الإزالة من القائمة.',
      playlistEmpty: 'لا توجد تسجيلات في هذه القائمة بعد.',
      playlistsEmpty: 'لا توجد قوائم بعد. أنشئ قائمة لجمع تسجيلاتك المفضلة على هذا الجهاز.',
      playlistCreated: 'تم إنشاء القائمة.',
      playlistRenamed: 'تم تغيير اسم القائمة.',
      playlistDeleted: 'تم حذف القائمة.',
      playlistRestored: 'تمت استعادة القائمة.',
      save: 'حفظ',
      cancel: 'إلغاء',
      installApp: 'تثبيت التطبيق',
      installIosHeading: 'على آيفون أو آيباد',
      installIosStep1: '1. اضغط على زر المشاركة في متصفح سفاري.',
      installIosStep2: '2. اختر إضافة إلى الشاشة الرئيسية.',
      appInstalled: 'تم تثبيت التطبيق.',
      favouritesVideosEmpty: 'لا توجد مرئيات محفوظة بعد. اضغط على رمز القلب لحفظ أي فيديو هنا.',
      favouritesAlbumsEmpty: 'لا توجد ألبومات محفوظة بعد. اضغط على رمز القلب لحفظ أي ألبوم هنا.',
      srOf: 'من',
      srHours: 'ساعة',
      srMinutes: 'دقيقة',
      srSeconds: 'ثانية',
      moveUp: 'تحريك لأعلى',
      moveDown: 'تحريك لأسفل',
      remove: 'إزالة',
      nowPlaying: 'قيد التشغيل',
      readyToListen: 'جاهز للاستماع',
      loadingAudio: 'جارٍ التحميل',
      recordingToBeAdded: 'سيُضاف التسجيل لاحقاً',
      audioSoon: 'الصوت قريباً',
      availabilityNotice: 'هذه التسجيلات بانتظار إضافة الملفات الصوتية.',
      videoAvailabilityNotice: 'ستظهر التسجيلات هنا فور إضافتها.',
      recordingUnavailableToast: 'هذا التسجيل بانتظار ملفه الصوتي. يمكنك تجربة اختبار الصوت في صفحة «حول التطبيق».',
      soundTestTitle: 'اختبار الصوت',
      soundTestBadge: 'نغمة اختبار عبر المتصفح',
      soundTestSectionHeading: 'تجربة تشغيل الصوت',
      trySoundTest: 'تشغيل اختبار الصوت',
      backToNowPlaying: 'العودة إلى المقطع الحالي',
      heroSub: 'السماع المغربي والمديح النبوي والدروس الصوفية والمجالس المرئية منظمة للاستماع الهادئ.',
      watchVideos: 'شاهد المرئيات',
      browseLibrary: 'تصفح المكتبة',
      continueListening: 'متابعة الاستماع',
      featuredGatherings: 'مجالس مختارة',
      moreCollections: 'مجموعات أخرى',
      allCollections: 'جميع المجموعات',
      videosToWatch: 'مرئيات للمشاهدة',
      videoEnsembles: 'فرق المرئيات',
      cataloguedTracks: 'التسجيلات المفهرسة',
      seeAll: 'عرض الكل',
      noRecordingsYet: 'ستُضاف التسجيلات لاحقاً',
      notYetCatalogued: 'غير مفهرس بعد',
      detailsNotYetCatalogued: 'التفاصيل غير مفهرسة بعد',
      filtersHeading: 'التصفية',
      filterGroup: 'المجموعة',
      filterType: 'النوع',
      filterSinger: 'المنشد أو الفرقة',
      filterPlace: 'المكان',
      filterYear: 'السنة',
      filterLength: 'المدة',
      allCollectionsFilter: 'جميع المجموعات',
      allTypes: 'جميع الأنواع',
      allSingers: 'جميع المنشدين',
      allPlaces: 'جميع الأماكن',
      allYears: 'جميع السنوات',
      allLengths: 'جميع المدد',
      lenUnder5: 'أقل من 5 دقائق',
      len5to15: 'من 5 إلى 15 دقيقة',
      len15to30: 'من 15 إلى 30 دقيقة',
      lenOver30: 'أكثر من 30 دقيقة',
      sortLabel: 'الترتيب',
      sortRecommended: 'المقترح',
      sortNewest: 'الأحدث',
      sortShortest: 'الأقصر',
      sortLongest: 'الأطول',
      sortAlpha: 'أبجدياً',
      viewTracks: 'التسجيلات',
      viewAlbums: 'الألبومات',
      clearAllFilters: 'مسح',
      noMatches: 'لا توجد تسجيلات مطابقة لخيارات التصفية.',
      resetFilters: 'إعادة ضبط التصفية',
      type_qasida: 'قصيدة',
      type_burda: 'البردة',
      type_mawlid: 'المولد',
      type_layla: 'ليلة',
      type_archive: 'أرشيف',
      type_talk: 'درس صوفي',
      metaSinger: 'المنشد أو الفرقة',
      metaPlace: 'المكان',
      metaYear: 'السنة',
      metaDate: 'التاريخ',
      metaDuration: 'المدة',
      metaCollection: 'المجموعة',
      relatedAlbums: 'ألبومات ذات صلة',
      relatedVideos: 'فرق أخرى',
      albumEmptyNote: 'ستظهر التسجيلات هنا فور إضافتها.',
      speedLabel: 'سرعة التشغيل',
      speedShort: 'السرعة',
      speedTalkHint: 'قابلة للتعديل للدروس، ويعمل السماع المنشد بالسرعة الطبيعية.',
      sleepTimerLabel: 'مؤقت النوم',
      sleepShort: 'المؤقت',
      sleepOff: 'متوقف',
      sleep15: '15 دقيقة',
      sleep30: '30 دقيقة',
      sleep45: '45 دقيقة',
      sleep60: '60 دقيقة',
      sleepEnd: 'نهاية المقطع',
      sleepSet: 'تم ضبط مؤقت النوم.',
      sleepCancelled: 'تم إيقاف مؤقت النوم.',
      sleepPaused: 'توقف التشغيل بانتهاء مؤقت النوم.',
      videosTitle: 'المجالس المرئية',
      videosSub: 'مجالس مرئية لفرق السماع والإنشاد.',
      allEnsembles: 'جميع الفرق',
      featuredEnsemble: 'مجلس مرئي مختار',
      watchStagePending: 'ستظهر التسجيلات هنا فور إضافتها.',
      playVideo: 'تشغيل الفيديو',
      watchOnYouTube: 'شاهد على يوتيوب',
      videoChannelLabel: 'القناة',
      videoPrivacyHint: 'يُحمّل مشغل يوتيوب المعزّز للخصوصية فقط بعد الضغط على التشغيل.',
      talksTitle: 'دروس ومحاضرات صوفية',
      talksSub: 'كلمات ودروس صوتية مع تحكم كامل في سرعة التشغيل من 0.75x إلى 2x.',
      talksEmptyTitle: 'لا توجد دروس مضافة بعد',
      talksEmptyBody: 'ستظهر التسجيلات هنا فور إضافتها.',
      historyTitle: 'تاريخ السماع',
      historySub: 'نبذ موثقة حول السماع المغربي والمديح النبوي والتراث الروحي الحي.',
      backToHistory: 'جميع نبذ التاريخ',
      relatedStories: 'نبذ أخرى من التاريخ',
      timelineHeading: 'محطات تاريخية موثقة',
      glossaryTitle: 'عشرة مصطلحات أساسية',
      sourceLabel: 'المصدر',
      exploreRecordings: 'استكشف التسجيلات',
      searchPlaceholder: 'ابحث في العناوين أو الأماكن',
      searchClear: 'مسح البحث',
      searchAll: 'الكل',
      recentSearches: 'عمليات البحث الأخيرة',
      clearHistory: 'مسح',
      browseOccasions: 'استكشف حسب المناسبة أو المكان',
      browseCollections: 'تصفح المجموعات',
      historyAndGlossary: 'التاريخ والمعجم',
      topMatch: 'أفضل نتيجة',
      noSearchResults: 'لا توجد تسجيلات أو ألبومات أو فرق مطابقة.',
      favouritesTitle: 'المفضلة',
      favouritesSub: 'التسجيلات المحفوظة على هذا الجهاز.',
      favouritesEmpty: 'لا توجد تسجيلات محفوظة بعد. اضغط على رمز القلب لحفظ أي تسجيل هنا.',
      recentlyPlayed: 'استمعت إليه مؤخراً',
      aboutTitle: 'حول {name}',
      aboutAppHeading: 'عن التطبيق',
      aboutAppBody1: 'يجمع {name} السماع المغربي وقصائد المديح والدروس الصوفية والمجالس المرئية في مكان واحد هادئ، بالعربية والإنجليزية والفرنسية.',
      aboutAppBody2: 'لا توجد إعلانات ولا رسوم ولا حسابات ولا أدوات تتبع. جميع التسجيلات الصوتية والمرئية تعود إلى أصحابها، وستظهر التسجيلات هنا فور إضافتها.',
      aboutShortcutsHeading: 'اختصارات لوحة المفاتيح',
      aboutShortcutsNote: 'يعمل سهما اليمين واليسار وسهما الأعلى والأسفل داخل المشغل الكامل أو عند التركيز على شريط التشغيل.',
      shortcutSpace: 'التشغيل أو الإيقاف المؤقت',
      shortcutSeek: 'التقديم والتأخير عشر ثوانٍ',
      shortcutVol: 'ضبط مستوى الصوت',
      shortcutNextPrev: 'التالي أو السابق',
      shortcutMute: 'كتم الصوت أو إعادته',
      shortcutEsc: 'إغلاق النوافذ المفتوحة',
      aboutInstallHeading: 'التثبيت على الهاتف',
      aboutInstallBody: 'يمكنك إضافة {name} إلى الشاشة الرئيسية لهاتفك من قائمة المتصفح للوصول السريع. يحفظ التطبيق واجهته فقط على جهازك ولا يخزن التسجيلات الصوتية أو المرئية.',
      shareTextTemplate: 'استمع عبر {name}: {title} ({group}) {url}',
      shareTextNoUrl: 'استمع عبر {name}: {title} ({group})',
      shareTextNoGroup: 'استمع عبر {name}: {title} {url}',
      shareTextNoGroupNoUrl: 'استمع عبر {name}: {title}',
      shareVideoTextTemplate: 'شاهد عبر {name}: {title} ({group}) {url}',
      shareVideoTextNoUrl: 'شاهد عبر {name}: {title} ({group})',
      shareVideoTextNoGroup: 'شاهد عبر {name}: {title} {url}',
      shareVideoTextNoGroupNoUrl: 'شاهد عبر {name}: {title}',
      notFoundTitle: 'العنصر غير موجود',
      notFoundBody: 'هذا العنصر غير متاح حالياً.',
      goHome: 'العودة إلى الرئيسية'
    },
    fr: {
      skipToContent: 'Aller au contenu',
      brandSubtitle: 'Bibliothèque de Samâa',
      ariaPrimaryNav: 'Navigation principale',
      ariaLanguage: 'Langue',
      ariaMainSections: 'Sections principales',
      ariaSwitchLang: 'Choisir la langue',
      ariaOpenMenu: 'Ouvrir le menu',
      ariaAudioPlayer: 'Lecteur audio',
      ariaOpenQueue: 'Ouvrir la file d\'attente',
      ariaMobileNav: 'Navigation mobile',
      ariaCloseQueue: 'Fermer la file d\'attente',
      ariaCloseMenu: 'Fermer le menu',
      ariaCloseShare: 'Fermer la fenêtre de partage',
      moreOptions: 'Plus d\'options',
      navHome: 'Accueil',
      navBrowse: 'Explorer',
      navVideos: 'Vidéos',
      navTalks: 'Conférences',
      navHistory: 'Histoire',
      navSearch: 'Recherche',
      navFavourites: 'Favoris',
      navFavouritesShort: 'Favoris',
      navAbout: 'À propos',
      collections: 'Collections',
      queue: 'File d\'attente',
      clearQueue: 'Vider',
      menu: 'Menu',
      close: 'Fermer',
      back: 'Retour',
      play: 'Lire',
      pause: 'Pause',
      next: 'Suivant',
      previous: 'Précédent',
      shuffle: 'Aléatoire',
      repeatOff: 'Répétition désactivée',
      repeatAll: 'Tout répéter',
      repeatOne: 'Répéter le titre',
      mute: 'Couper le son',
      unmute: 'Rétablir le son',
      volume: 'Volume',
      seek: 'Position de lecture',
      openPlayer: 'Ouvrir le lecteur complet',
      collapsePlayer: 'Réduire le lecteur',
      share: 'Partager',
      shareWhatsApp: 'Partager sur WhatsApp',
      shareNative: 'Partager via l\'appareil',
      copyLink: 'Copier le lien',
      copyText: 'Copier le texte',
      linkCopied: 'Lien copié.',
      textCopied: 'Texte de partage copié.',
      copyFailed: 'Impossible de copier automatiquement. Veuillez copier le texte ci-dessus.',
      favouriteAdd: 'Ajouter aux favoris',
      favouriteRemove: 'Retirer des favoris',
      favouriteAdded: 'Ajouté aux favoris.',
      favouriteRemoved: 'Retiré des favoris.',
      playAll: 'Tout lire',
      playNext: 'Lire ensuite',
      addToQueue: 'Ajouter à la file',
      addedToQueue: 'Ajouté à la file d\'attente.',
      willPlayNext: 'Ajouté en lecture suivante.',
      queueCleared: 'File d\'attente vidée.',
      queueEmpty: 'Votre file d\'attente est vide. Ouvrez la section Explorer pour ajouter des enregistrements.',
      endOfQueue: 'Fin de la file d\'attente.',
      audioLoadError: 'Impossible de charger cet enregistrement. Vérifiez votre connexion et réessayez.',
      videoLoadError: 'Impossible de charger cette vidéo. Vérifiez votre connexion et réessayez.',
      catalogueLoadError: 'Impossible de charger la bibliothèque pour le moment. Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer',
      storageFull: 'La mémoire de l\'appareil est pleine. Impossible d\'enregistrer ce changement.',
      offlineNotice: 'Vous êtes hors ligne. Les écrans enregistrés restent ouverts, mais l\'audio et la vidéo nécessitent une connexion.',
      offlineVideoNotice: 'Connectez-vous à Internet pour regarder cette vidéo.',
      bufferingSlowNotice: 'Le chargement prend plus de temps que d\'habitude.',
      undo: 'Annuler',
      queueRestored: 'File d\'attente restaurée.',
      skipBack15: 'Reculer de 15 secondes',
      skipForward15: 'Avancer de 15 secondes',
      autoContinueLabel: 'Enchaîner',
      autoContinueOn: 'Lecture continue activée.',
      autoContinueOff: 'Lecture continue désactivée.',
      wordsTitle: 'Paroles',
      wordsArabic: 'Texte arabe',
      wordsTranslation: 'Traduction',
      playlistsTitle: 'Listes de lecture',
      playlistsSub: 'Conservées uniquement sur cet appareil.',
      createPlaylist: 'Nouvelle liste',
      newPlaylistPlaceholder: 'Nom de la liste',
      renamePlaylist: 'Renommer',
      deletePlaylist: 'Supprimer',
      addToPlaylist: 'Ajouter à une liste',
      addedToPlaylist: 'Ajouté à la liste.',
      alreadyInPlaylist: 'Déjà présent dans cette liste.',
      removedFromPlaylist: 'Retiré de la liste.',
      playlistEmpty: 'Aucun enregistrement dans cette liste pour le moment.',
      playlistsEmpty: 'Aucune liste de lecture pour le moment. Créez-en une pour regrouper vos enregistrements sur cet appareil.',
      playlistCreated: 'Liste créée.',
      playlistRenamed: 'Liste renommée.',
      playlistDeleted: 'Liste supprimée.',
      playlistRestored: 'Liste restaurée.',
      save: 'Enregistrer',
      cancel: 'Annuler',
      installApp: 'Installer l\'application',
      installIosHeading: 'Sur iPhone ou iPad',
      installIosStep1: '1. Touchez le bouton Partager dans Safari.',
      installIosStep2: '2. Choisissez Sur l\'écran d\'accueil.',
      appInstalled: 'Application installée.',
      favouritesVideosEmpty: 'Aucune vidéo favorite pour le moment. Touchez le cœur sur une vidéo pour la garder ici.',
      favouritesAlbumsEmpty: 'Aucun album favori pour le moment. Touchez le cœur sur un album pour le garder ici.',
      srOf: 'sur',
      srHours: 'h',
      srMinutes: 'min',
      srSeconds: 's',
      moveUp: 'Monter',
      moveDown: 'Descendre',
      remove: 'Retirer',
      nowPlaying: 'En cours de lecture',
      readyToListen: 'Prêt à écouter',
      loadingAudio: 'Chargement',
      recordingToBeAdded: 'Enregistrement à ajouter',
      audioSoon: 'Audio bientôt',
      availabilityNotice: 'Ces enregistrements attendent leurs fichiers audio.',
      videoAvailabilityNotice: 'Les enregistrements apparaîtront ici dès qu\'ils seront ajoutés.',
      recordingUnavailableToast: 'Cet enregistrement attend son fichier audio. Essayez le test audio dans À propos pour vérifier le lecteur.',
      soundTestTitle: 'Test audio',
      soundTestBadge: 'Tonalité de test du navigateur',
      soundTestSectionHeading: 'Vérifier la lecture audio',
      trySoundTest: 'Lancer le test audio',
      backToNowPlaying: 'Revenir à la lecture',
      heroSub: 'Samâa marocain, poésie de louange classique, conférences soufies et veillées vidéo réunis pour une écoute paisible.',
      watchVideos: 'Regarder les vidéos',
      browseLibrary: 'Explorer la bibliothèque',
      continueListening: 'Reprendre l\'écoute',
      featuredGatherings: 'Veillées choisies',
      moreCollections: 'Autres collections',
      allCollections: 'Toutes les collections',
      videosToWatch: 'Vidéos à regarder',
      videoEnsembles: 'Ensembles vidéo',
      cataloguedTracks: 'Enregistrements catalogués',
      seeAll: 'Tout voir',
      noRecordingsYet: 'Enregistrements à ajouter',
      notYetCatalogued: 'Non encore catalogué',
      detailsNotYetCatalogued: 'Détails non encore catalogués',
      filtersHeading: 'Filtres',
      filterGroup: 'Collection',
      filterType: 'Type',
      filterSinger: 'Munshid ou ensemble',
      filterPlace: 'Lieu',
      filterYear: 'Année',
      filterLength: 'Durée',
      allCollectionsFilter: 'Toutes les collections',
      allTypes: 'Tous les types',
      allSingers: 'Tous les munshids',
      allPlaces: 'Tous les lieux',
      allYears: 'Toutes les années',
      allLengths: 'Toutes les durées',
      lenUnder5: 'Moins de 5 min',
      len5to15: '5 à 15 min',
      len15to30: '15 à 30 min',
      lenOver30: 'Plus de 30 min',
      sortLabel: 'Trier par',
      sortRecommended: 'Recommandé',
      sortNewest: 'Plus récent',
      sortShortest: 'Plus court',
      sortLongest: 'Plus long',
      sortAlpha: 'De A à Z',
      viewTracks: 'Enregistrements',
      viewAlbums: 'Albums',
      clearAllFilters: 'Effacer',
      noMatches: 'Aucun élément ne correspond à ces filtres.',
      resetFilters: 'Réinitialiser les filtres',
      type_qasida: 'Qasida',
      type_burda: 'Burda',
      type_mawlid: 'Mawlid',
      type_layla: 'Layla',
      type_archive: 'Archive',
      type_talk: 'Conférence soufie',
      metaSinger: 'Munshid ou ensemble',
      metaPlace: 'Lieu',
      metaYear: 'Année',
      metaDate: 'Date',
      metaDuration: 'Durée',
      metaCollection: 'Collection',
      relatedAlbums: 'Albums associés',
      relatedVideos: 'Autres ensembles',
      albumEmptyNote: 'Les enregistrements apparaîtront ici dès qu\'ils seront ajoutés.',
      speedLabel: 'Vitesse de lecture',
      speedShort: 'Vitesse',
      speedTalkHint: 'Réglable pour les conférences. Le samâa chanté reste à 1×.',
      sleepTimerLabel: 'Minuteur de mise en veille',
      sleepShort: 'Minuteur',
      sleepOff: 'Désactivé',
      sleep15: '15 min',
      sleep30: '30 min',
      sleep45: '45 min',
      sleep60: '60 min',
      sleepEnd: 'Fin du titre',
      sleepSet: 'Minuteur activé.',
      sleepCancelled: 'Minuteur désactivé.',
      sleepPaused: 'Lecture mise en pause par le minuteur.',
      videosTitle: 'Veillées vidéo',
      videosSub: 'Veillées vidéo d\'ensembles de samâa et de chant dévotionnel.',
      allEnsembles: 'Tous les ensembles',
      featuredEnsemble: 'Vidéo choisie',
      watchStagePending: 'Les enregistrements apparaîtront ici dès qu\'ils seront ajoutés.',
      playVideo: 'Lire la vidéo',
      watchOnYouTube: 'Regarder sur YouTube',
      videoChannelLabel: 'Chaîne',
      videoPrivacyHint: 'Le lecteur YouTube respectueux de la vie privée ne se charge qu\'après votre clic.',
      talksTitle: 'Conférences soufies',
      talksSub: 'Paroles et enseignements avec réglage de la vitesse de 0,75× à 2×.',
      talksEmptyTitle: 'Aucune conférence pour le moment',
      talksEmptyBody: 'Les enregistrements apparaîtront ici dès qu\'ils seront ajoutés.',
      historyTitle: 'Histoire du Samâa',
      historySub: 'Repères vérifiés sur le samâa marocain, la poésie de louange et ce patrimoine spirituel vivant.',
      backToHistory: 'Toute l\'histoire',
      relatedStories: 'Autres repères',
      timelineHeading: 'Repères historiques vérifiés',
      glossaryTitle: 'Glossaire en dix mots',
      sourceLabel: 'Source',
      exploreRecordings: 'Explorer les enregistrements',
      searchPlaceholder: 'Rechercher titres, lieux ou arabe',
      searchClear: 'Effacer la recherche',
      searchAll: 'Tout',
      recentSearches: 'Recherches récentes',
      clearHistory: 'Effacer',
      browseOccasions: 'Explorer par occasion ou lieu',
      browseCollections: 'Parcourir les collections',
      historyAndGlossary: 'Histoire et glossaire',
      topMatch: 'Meilleur résultat',
      noSearchResults: 'Aucun enregistrement, album ou ensemble trouvé.',
      favouritesTitle: 'Favoris',
      favouritesSub: 'Enregistrements conservés sur cet appareil.',
      favouritesEmpty: 'Aucun favori pour le moment. Touchez le cœur sur un titre pour le garder ici.',
      recentlyPlayed: 'Écoutés récemment',
      aboutTitle: 'À propos de {name}',
      aboutAppHeading: 'À propos de l\'application',
      aboutAppBody1: '{name} réunit le samâa marocain, la poésie de louange classique, les conférences soufies et les rencontres en vidéo dans un même lieu paisible, en français, en arabe et en anglais.',
      aboutAppBody2: 'L\'application ne contient ni publicité, ni frais, ni inscription, ni traceurs. Tous les enregistrements audio et vidéo appartiennent à leurs ayants droit. Les enregistrements apparaîtront ici dès qu\'ils seront ajoutés.',
      aboutShortcutsHeading: 'Raccourcis clavier',
      aboutShortcutsNote: 'Les flèches fonctionnent lorsque le lecteur complet est ouvert ou que la barre de lecture est active.',
      shortcutSpace: 'Lancer ou mettre en pause',
      shortcutSeek: 'Reculer ou avancer de 10 s',
      shortcutVol: 'Régler le volume',
      shortcutNextPrev: 'Titre suivant ou précédent',
      shortcutMute: 'Couper ou rétablir le son',
      shortcutEsc: 'Fermer les panneaux ouverts',
      aboutInstallHeading: 'Installer sur votre téléphone',
      aboutInstallBody: 'Vous pouvez ajouter {name} à l\'écran d\'accueil de votre téléphone depuis le menu du navigateur pour un accès rapide. Seule l\'interface est conservée hors ligne, jamais les enregistrements audio ou vidéo.',
      shareTextTemplate: 'Écoutez sur {name}\u00A0: {title} ({group}) {url}',
      shareTextNoUrl: 'Écoutez sur {name}\u00A0: {title} ({group})',
      shareTextNoGroup: 'Écoutez sur {name}\u00A0: {title} {url}',
      shareTextNoGroupNoUrl: 'Écoutez sur {name}\u00A0: {title}',
      shareVideoTextTemplate: 'Regardez sur {name}\u00A0: {title} ({group}) {url}',
      shareVideoTextNoUrl: 'Regardez sur {name}\u00A0: {title} ({group})',
      shareVideoTextNoGroup: 'Regardez sur {name}\u00A0: {title} {url}',
      shareVideoTextNoGroupNoUrl: 'Regardez sur {name}\u00A0: {title}',
      notFoundTitle: 'Élément introuvable',
      notFoundBody: 'Cet élément est indisponible.',
      goHome: 'Retour à l\'accueil'
    }
  };

  /* Search quick occasion suggestions localised per language. */
  const SEARCH_OCCASIONS = {
    en: ['Madagh', 'Mawlid', 'Burda', 'Hamzia', 'Archives', 'Manzil Al Wisal'],
    ar: ['مداغ', 'المولد', 'البردة', 'الهمزية', 'الأرشيف', 'منزل الوصال'],
    fr: ['Madagh', 'Mawlid', 'Burda', 'Hamziyya', 'Archives', 'Manzil Al Wisal']
  };

  /* HISTORY_DATA_START */
  /* Confirmed Historical Timeline (Facts Notes #22: verified dates with URLs only). */
  const HISTORY_TIMELINE = [
    {
      era: { en: '1162 to 1236', ar: '1162 إلى 1236', fr: '1162 à 1236' },
      text: {
        en: 'Scholar Abu al Abbas al Azafi lives in Ceuta and promotes public Mawlid observances.',
        ar: 'عاش الفقيه أبو العباس العزفي في سبتة ودعا إلى الاحتفاء العام بالمولد النبوي.',
        fr: 'Le savant Abu al Abbas al Azafi vit à Ceuta et encourage la célébration publique du Mawlid.'
      },
      sources: [
        {
          label: { en: 'Wikipedia (al Azafi)', ar: 'ويكيبيديا (العزفي)', fr: 'Wikipédia (al Azafi)' },
          url: 'https://en.wikipedia.org/wiki/Abu_al-Abbas_al-Azafi'
        }
      ]
    },
    {
      era: { en: 'Around 1212 to 1295', ar: 'نحو 1212 إلى 1295', fr: 'Vers 1212 à 1295' },
      text: {
        en: 'Imam al Busiri composes the Burda and the Hamziyya in Egypt.',
        ar: 'نظم الإمام البوصيري قصيدتي البردة والهمزية في مصر.',
        fr: 'L\'imam al Busiri compose la Burda et la Hamziyya en Égypte.'
      },
      sources: [
        {
          label: { en: 'Britannica', ar: 'الموسوعة البريطانية', fr: 'Britannica' },
          url: 'https://www.britannica.com/biography/al-Busiri'
        },
        {
          label: { en: 'Wikipedia (Al Hamziyya)', ar: 'ويكيبيديا (الهمزية)', fr: 'Wikipédia (Al Hamziyya)' },
          url: 'https://en.wikipedia.org/wiki/Al-Hamziyya'
        }
      ]
    },
    {
      era: { en: 'Mid 13th to 15th century', ar: 'منتصف القرن 13 إلى 15', fr: 'Milieu XIIIe au XVe siècle' },
      text: {
        en: 'Marinid rulers adopt public Mawlid observances across Morocco.',
        ar: 'تبنت الدولة المرينية الاحتفاء العام بالمولد النبوي في أرجاء المغرب.',
        fr: 'Les souverains mérinides adoptent la célébration publique du Mawlid à travers le Maroc.'
      },
      sources: [
        {
          label: { en: 'Wikipedia (Mawlid)', ar: 'ويكيبيديا (المولد النبوي)', fr: 'Wikipédia (Mawlid)' },
          url: 'https://en.wikipedia.org/wiki/Mawlid'
        }
      ]
    },
    {
      era: { en: '2008, 2019, 2023', ar: '2008، 2019، 2023', fr: '2008, 2019, 2023' },
      text: {
        en: 'UNESCO inscribes Mevlevi Sema (2008), Moroccan Gnawa (2019), and Moroccan Malhun (2023).',
        ar: 'أدرجت اليونسكو السماع المولوي (2008) وكناوة المغربي (2019) والملحون المغربي (2023).',
        fr: 'L\'UNESCO inscrit le Sema mevlevi (2008), le Gnawa marocain (2019) et le Malhoun marocain (2023).'
      },
      note: {
        en: 'These listings are related traditions, and Moroccan samaa itself is not listed.',
        ar: 'هذه الإدراجات تخص تقاليد قريبة، أما السماع المغربي نفسه فغير مدرج.',
        fr: 'Ces inscriptions concernent des traditions voisines, et le samâa marocain lui-même n\'est pas inscrit.'
      },
      sources: [
        {
          label: { en: 'UNESCO (Mevlevi Sema)', ar: 'اليونسكو (السماع المولوي)', fr: 'UNESCO (Sema mevlevi)' },
          url: 'https://ich.unesco.org/en/RL/mevlevi-sema-ceremony-00100'
        },
        {
          label: { en: 'UNESCO (Gnawa)', ar: 'اليونسكو (كناوة)', fr: 'UNESCO (Gnawa)' },
          url: 'https://ich.unesco.org/en/RL/gnawa-01170'
        },
        {
          label: { en: 'UNESCO (Malhun)', ar: 'اليونسكو (الملحون)', fr: 'UNESCO (Malhoun)' },
          url: 'https://ich.unesco.org/en/RL/malhun-a-popular-poetic-and-musical-art-01592'
        }
      ]
    }
  ];

  /* Verified History Essays (Facts Notes #1-#8 win on facts; Language Notes #12-#14 win on wording). */
  const HISTORY_CARDS = [
    {
      id: 'what-samaa-means',
      title: {
        en: 'What Samaa Means',
        ar: 'معنى السماع',
        fr: 'Ce que signifie le Samâa'
      },
      body: {
        en: 'Samaa is an Arabic word meaning listening. In Sufi tradition, it is a devotional practice of listening to sung poetry, chanting, and music alongside dhikr, the remembrance of God, to focus the heart on contemplation.',
        ar: 'السماع كلمة عربية تعني الاستماع. وفي التراث الصوفي يشير إلى ممارسة تعبدية تقوم على الاستماع إلى الشعر الصوفي المنشد والذكر والموسيقى الروحية لتوجيه القلب نحو التأمل وذكر الله.',
        fr: 'Samâa est un mot arabe qui signifie « écoute ». Dans la tradition soufie, il désigne une pratique dévotionnelle d\'écoute de poésie chantée, de chants et de musique liée au dhikr, le rappel de Dieu, afin d\'orienter le cœur vers la contemplation.'
      },
      sources: [
        {
          label: { en: 'Wikipedia (Sama)', ar: 'ويكيبيديا (السماع)', fr: 'Wikipédia (Samâa)' },
          url: 'https://en.wikipedia.org/wiki/Sama_(Sufism)'
        }
      ]
    },
    {
      id: 'samaa-and-madih-morocco',
      title: {
        en: 'Andalusi Tradition and Madih in Morocco',
        ar: 'التراث الأندلسي والمديح النبوي في المغرب',
        fr: 'Tradition andalouse et Madîh au Maroc'
      },
      body: {
        en: 'In Morocco, Andalusi classical music, known as al Ala, developed in historic centres such as Fez, Tetouan, and Rabat around suites called nawbat. Alongside it, madih nabawi is the vocal art of praising the Prophet Muhammad, drawing on shared classical Arabic poetic forms such as the muwashshah and zajal.',
        ar: 'في المغرب تطورت الموسيقى الأندلسية المعروفة بالآلة في حواضر تاريخية مثل فاس وتطوان والرباط حول متتاليات تسمى النوبات. وإلى جانبها يقوم المديح النبوي على إنشاد الشعر في مدح النبي محمد صلى الله عليه وسلم، مستلهماً قوالب شعرية عربية مشتركة مثل الموشح والزجل.',
        fr: 'Au Maroc, la musique classique andalouse, connue sous le nom d\'al Ala, s\'est développée dans des centres historiques comme Fès, Tétouan et Rabat autour de suites appelées nawbat. À ses côtés, le madîh nabawi est l\'art vocal de la louange du Prophète Muhammad, qui puise dans des formes poétiques arabes classiques comme le muwashshah et le zajal.'
      },
      browseHash: '#browse?group=samaa-morocco&view=albums',
      sources: [
        {
          label: { en: 'Wikipedia (Andalusi music)', ar: 'ويكيبيديا (الموسيقى الأندلسية)', fr: 'Wikipédia (musique andalouse)' },
          url: 'https://en.wikipedia.org/wiki/Andalusi_classical_music'
        },
        {
          label: { en: 'Wikipedia (Madih nabawi)', ar: 'ويكيبيديا (المديح النبوي)', fr: 'Wikipédia (Madîh nabawi)' },
          url: 'https://en.wikipedia.org/wiki/Madih_nabawi'
        }
      ]
    },
    {
      id: 'imam-al-busiri-burda',
      title: {
        en: 'Imam al Busiri and the Burda',
        ar: 'الإمام البوصيري وقصيدة البردة',
        fr: 'L\'imam al Busiri et la Burda'
      },
      body: {
        en: 'Imam al Busiri (around 1212 to 1295) was a thirteenth century Arabic poet of Berber descent who lived in Egypt. His celebrated ode, the Burda, praises the Prophet Muhammad. Traditional accounts tell of his healing from partial paralysis after dreaming that the Prophet wrapped him in a mantle.',
        ar: 'الإمام البوصيري (نحو 1212 إلى 1295) شاعر عربي من القرن الثالث عشر الميلادي من أصول أمازيغية عاش في مصر. وتشتهر قصيدته «البردة» بمدح النبي محمد صلى الله عليه وسلم، وتذكر الروايات المتوارثة شفاءه من شلل نصفي بعد رؤيا النبي صلى الله عليه وسلم يلفه ببردة شريفة.',
        fr: 'L\'imam al Busiri (vers 1212 à 1295) était un poète arabe du treizième siècle d\'origine berbère ayant vécu en Égypte. Son ode célèbre, la Burda, loue le Prophète Muhammad. La tradition rapporte sa guérison d\'une paralysie partielle après avoir rêvé que le Prophète l\'enveloppait d\'un manteau.'
      },
      browseHash: '#browse?type=burda',
      sources: [
        {
          label: { en: 'Britannica', ar: 'الموسوعة البريطانية', fr: 'Britannica' },
          url: 'https://www.britannica.com/biography/al-Busiri'
        }
      ]
    },
    {
      id: 'hamziyya-ode',
      title: {
        en: 'The Hamziyya Ode',
        ar: 'القصيدة الهمزية',
        fr: 'L\'ode de la Hamziyya'
      },
      body: {
        en: 'Alongside the Burda, Imam al Busiri composed the thirteenth century praise ode al Hamziyya in honour of the Prophet Muhammad. Written in the classical bahr al khafif metre, it runs to 457 verses rhyming on the Arabic letter hamza.',
        ar: 'إلى جانب البردة نظم الإمام البوصيري في القرن الثالث عشر الميلادي القصيدة الهمزية في مدح النبي محمد صلى الله عليه وسلم. كُتبت القصيدة على بحر الخفيف وتبلغ 457 بيتاً على قافية الهمزة.',
        fr: 'Aux côtés de la Burda, l\'imam al Busiri composa au treizième siècle l\'ode de louange al Hamziyya en l\'honneur du Prophète Muhammad. Écrite dans le mètre classique bahr al khafif, elle compte 457 vers rimant tous sur la lettre arabe hamza.'
      },
      browseHash: '#browse?type=qasida',
      sources: [
        {
          label: { en: 'Wikipedia (Al Hamziyya)', ar: 'ويكيبيديا (الهمزية)', fr: 'Wikipédia (Al Hamziyya)' },
          url: 'https://en.wikipedia.org/wiki/Al-Hamziyya'
        }
      ]
    },
    {
      id: 'mawlid-morocco',
      title: {
        en: 'Mawlid Observances in Morocco',
        ar: 'المولد النبوي في المغرب',
        fr: 'Les veillées du Mawlid au Maroc'
      },
      body: {
        en: 'Mawlid marks the birth of the Prophet Muhammad, observed by Sunni Muslims on the twelfth of Rabi al Awwal. In thirteenth century Ceuta, scholar Abu al Abbas al Azafi promoted public observances, later adopted by Marinid rulers across Morocco. Gatherings feature Quran recitation, prayers, and praise poetry.',
        ar: 'يحيي المولد النبوي ذكرى مولد النبي محمد صلى الله عليه وسلم، ويوافق لدى أهل السنة الثاني عشر من ربيع الأول. وفي سبتة خلال القرن الثالث عشر الميلادي دعا الفقيه أبو العباس العزفي إلى الاحتفاء العام به، وتبنته الدولة المرينية لاحقاً في المغرب، وتُحيا مجالسه بتلاوة القرآن والدعاء والمديح النبوي.',
        fr: 'Le Mawlid commémore la naissance du Prophète Muhammad, célébrée par les musulmans sunnites le 12 du mois de Rabi al Awwal. Au treizième siècle à Ceuta, le savant Abu al Abbas al Azafi encouragea sa célébration publique, reprise ensuite par les souverains mérinides au Maroc. Ses veillées réunissent récitation du Coran, prières et poésie de louange.'
      },
      browseHash: '#browse?group=mawlid',
      sources: [
        {
          label: { en: 'Wikipedia (Mawlid)', ar: 'ويكيبيديا (المولد النبوي)', fr: 'Wikipédia (Mawlid)' },
          url: 'https://en.wikipedia.org/wiki/Mawlid'
        },
        {
          label: { en: 'Wikipedia (al Azafi)', ar: 'ويكيبيديا (العزفي)', fr: 'Wikipédia (al Azafi)' },
          url: 'https://en.wikipedia.org/wiki/Abu_al-Abbas_al-Azafi'
        }
      ]
    },
    {
      id: 'role-of-munshid',
      title: {
        en: 'The Role of the Munshid',
        ar: 'دور المنشد في المجلس',
        fr: 'Le rôle du munshid'
      },
      body: {
        en: 'A munshid is a specialist vocalist who performs inshad dini, the chanting of religious poetry. In research on twentieth century Egypt, ethnomusicologist Michael Frishkopf notes that the munshid serves a devotional role distinct from commercial entertainment, using vocal craft rooted in religious recitation.',
        ar: 'المنشد هو مؤدٍّ متخصص في الإنشاد الديني وتلاوة الشعر الروحي بلحن. وفي دراسة حول مصر في القرن العشرين، يوضح الباحث مايكل فريشكوف أن المنشد يؤدي دوراً تعبدياً متميزاً عن الغناء التجاري، معتمداً على أداء صوتي قريب من التلاوة الدينية.',
        fr: 'Le munshid est un chantre spécialisé dans l\'inshad dini, le chant de poésie religieuse. Dans son étude sur l\'Égypte du vingtième siècle, l\'ethnomusicologue Michael Frishkopf souligne que le munshid remplit un rôle dévotionnel distinct du divertissement commercial, par un art vocal proche de la récitation religieuse.'
      },
      sources: [
        {
          label: { en: 'Frishkopf, MESA Bulletin (2000)', ar: 'فريشكوف، نشرة MESA (2000)', fr: 'Frishkopf, MESA Bulletin (2000)' },
          url: 'https://doi.org/10.2307/23064126'
        }
      ]
    },
    {
      id: 'madagh-boutchichiyya',
      title: {
        en: 'Madagh and the Boutchichiyya Order',
        ar: 'مداغ والطريقة القادرية البودشيشية',
        fr: 'Madagh et la voie Boutchichiyya'
      },
      body: {
        en: 'The Qadiriyya Boutchichiyya is a Moroccan Sufi order in the Qadiriyya lineage whose Boutchich branch traces its roots to the eighteenth century in north eastern Morocco. Its main zawiya stands in Madagh, near Berkane, where large Mawlid gatherings include dhikr and samaa.',
        ar: 'الطريقة القادرية البودشيشية طريقة صوفية مغربية تنتسب إلى السلسلة القادرية وتعود جذور فرعها البودشيشي إلى القرن الثامن عشر في شمال شرق المغرب. وتقع زاويتها الرئيسية في مداغ قرب بركان، حيث تقام مجالس كبرى للمولد النبوي تشمل الذكر والسماع.',
        fr: 'La Qadiriyya Boutchichiyya est une confrérie soufie marocaine rattachée à la lignée qadirie dont la branche boutchichie remonte au dix-huitième siècle dans le nord-est du Maroc. Sa zaouïa principale se trouve à Madagh, près de Berkane, où de grands rassemblements du Mawlid réunissent dhikr et samâa.'
      },
      browseHash: '#browse?group=madagh-nights',
      sources: [
        {
          label: { en: 'Wikipedia (Boutchichiyya)', ar: 'ويكيبيديا (البودشيشية)', fr: 'Wikipédia (Boutchichiyya)' },
          url: 'https://fr.wikipedia.org/wiki/Boutchichiyya'
        }
      ]
    },
    {
      id: 'living-heritage-unesco',
      title: {
        en: 'Living Heritage and Recognition',
        ar: 'التراث الحي والاعتراف الثقافي',
        fr: 'Patrimoine vivant et reconnaissance'
      },
      body: {
        en: 'On UNESCO\'s Representative List of the Intangible Cultural Heritage of Humanity, Türkiye\'s Mevlevi Sema ceremony was inscribed in 2008, Moroccan Gnawa in 2019, and Moroccan Malhun in 2023. Moroccan samaa and madih do not currently hold a separate UNESCO inscription.',
        ar: 'أدرجت اليونسكو في القائمة التمثيلية للتراث الثقافي غير المادي للبشرية طقس السماع المولوي في تركيا سنة 2008، وفن كناوة المغربي سنة 2019، وفن الملحون المغربي سنة 2023. ولا يحمل السماع والمديح المغربي حالياً إدراجاً مستقلاً لدى اليونسكو.',
        fr: 'Sur la Liste représentative du patrimoine culturel immatériel de l\'humanité de l\'UNESCO figurent la cérémonie du Sema mevlevi de Türkiye (2008), le Gnawa du Maroc (2019) et le Malhoun du Maroc (2023). Le samâa et le madîh marocains ne font actuellement l\'objet d\'aucune inscription distincte à l\'UNESCO.'
      },
      sources: [
        {
          label: { en: 'UNESCO (Mevlevi Sema)', ar: 'اليونسكو (السماع المولوي)', fr: 'UNESCO (Sema mevlevi)' },
          url: 'https://ich.unesco.org/en/RL/mevlevi-sema-ceremony-00100'
        },
        {
          label: { en: 'UNESCO (Gnawa)', ar: 'اليونسكو (كناوة)', fr: 'UNESCO (Gnawa)' },
          url: 'https://ich.unesco.org/en/RL/gnawa-01170'
        },
        {
          label: { en: 'UNESCO (Malhun)', ar: 'اليونسكو (الملحون)', fr: 'UNESCO (Malhoun)' },
          url: 'https://ich.unesco.org/en/RL/malhun-a-popular-poetic-and-musical-art-01592'
        }
      ]
    }
  ];

  /* Verified Glossary of 10 Words (Facts #10-#19 + Language #5 & #12). */
  const GLOSSARY_TERMS = [
    {
      term: 'Samaa',
      term_fr: 'Samâa',
      ar: 'سماع',
      en: 'Literally listening. In Sufi tradition, a devotional practice of listening to chanting, music, and sacred poetry alongside remembrance of God.',
      ar_def: 'يعني لغةً الاستماع، وفي التراث الصوفي هو ممارسة تعبدية تقوم على الاستماع إلى الإنشاد والموسيقى والشعر الصوفي إلى جانب ذكر الله.',
      fr: 'Littéralement « écoute ». Dans la tradition soufie, pratique dévotionnelle consistant à écouter des chants, de la musique et de la poésie sacrée avec le rappel de Dieu.',
      sourceLabel: { en: 'Wikipedia', ar: 'ويكيبيديا', fr: 'Wikipédia' },
      sourceUrl: 'https://en.wikipedia.org/wiki/Sama_(Sufism)'
    },
    {
      term: 'Madih',
      term_fr: 'Madîh',
      ar: 'مديح',
      en: 'Arabic praise poetry. In devotional contexts, especially madih nabawi, it refers to sung or recited poetry praising the Prophet Muhammad.',
      ar_def: 'شعر الثناء والمدح في العربية. وفي السياق الديني، خصوصاً المديح النبوي، يشير إلى الشعر المنشد أو المتلو في مدح النبي محمد صلى الله عليه وسلم.',
      fr: 'Poésie arabe d\'éloge. Dans le contexte dévotionnel, en particulier le madîh nabawi, elle désigne la poésie chantée ou récitée en louange du Prophète Muhammad.',
      sourceLabel: { en: 'Wikipedia', ar: 'ويكيبيديا', fr: 'Wikipédia' },
      sourceUrl: 'https://en.wikipedia.org/wiki/Madih_nabawi'
    },
    {
      term: 'Munshid',
      term_fr: 'Munshid',
      ar: 'منشد',
      en: 'A specialist vocalist who performs inshad, the melodic chanting of religious poetry in devotional settings.',
      ar_def: 'مؤدٍّ صوتي متخصص في الإنشاد الديني للشعر الروحي في المجالس التعبدية.',
      fr: 'Chantre spécialisé dans l\'inshâd, le chant mélodique de la poésie religieuse dans un cadre dévotionnel.',
      sourceLabel: { en: 'Frishkopf (2000)', ar: 'فريشكوف (2000)', fr: 'Frishkopf (2000)' },
      sourceUrl: 'https://doi.org/10.2307/23064126'
    },
    {
      term: 'Inshad',
      term_fr: 'Inshâd',
      ar: 'إنشاد',
      en: 'The vocal art of chanting religious and devotional poetry, especially in Islamic spiritual gatherings.',
      ar_def: 'الفن الصوتي لإنشاد الشعر الديني والروحي، لا سيما في المجالس التعبدية الإسلامية.',
      fr: 'Art vocal consistant à chanter la poésie religieuse et dévotionnelle, en particulier lors des assemblées spirituelles islamiques.',
      sourceLabel: { en: 'Frishkopf (2000)', ar: 'فريشكوف (2000)', fr: 'Frishkopf (2000)' },
      sourceUrl: 'https://doi.org/10.2307/23064126'
    },
    {
      term: 'Qasida',
      term_fr: 'Qasîda',
      ar: 'قصيدة',
      en: 'A classical Arabic ode written in a single metre and unifying end rhyme, with each verse divided into two half lines, as in the Burda and the Hamziyya.',
      ar_def: 'نص شعري عربي أصيل يلتزم وزناً واحداً وقافية موحدة، وينقسم كل بيت فيه إلى شطرين، كما في البردة والهمزية.',
      fr: 'Ode arabe classique construite sur un même mètre et une rime unique, chaque vers étant divisé en deux hémistiches, comme la Burda et la Hamziyya.',
      sourceLabel: { en: 'Britannica', ar: 'الموسوعة البريطانية', fr: 'Britannica' },
      sourceUrl: 'https://www.britannica.com/art/qasidah'
    },
    {
      term: 'Dhikr',
      term_fr: 'Dhikr',
      ar: 'ذكر',
      en: 'Remembrance of God through the repetitive recitation of divine names or sacred formulas, performed silently or aloud, alone or in a group.',
      ar_def: 'استحضار الله وتعظيمه بالترديد المتكرر لأسمائه الحسنى أو الصيغ المأثورة، سراً أو جهراً، بشكل فردي أو جماعي.',
      fr: 'Rappel de Dieu par la récitation répétitive des noms divins ou de formules sacrées, en silence ou à voix haute, seul ou en groupe.',
      sourceLabel: { en: 'Britannica', ar: 'الموسوعة البريطانية', fr: 'Britannica' },
      sourceUrl: 'https://www.britannica.com/topic/dhikr'
    },
    {
      term: 'Zawiya',
      term_fr: 'Zaouïa',
      ar: 'زاوية',
      en: 'A Sufi lodge or religious complex, especially prominent in North and West Africa, serving as a centre for worship, Islamic teaching, and hospitality.',
      ar_def: 'مؤسسة أو دار صوفية ودينية بارزة خصوصاً في شمال وغرب إفريقيا، تخدم مركزاً للعبادة والتعليم الديني والضيافة.',
      fr: 'Complexe religieux ou centre soufi, particulièrement répandu en Afrique du Nord et de l\'Ouest, consacré à la prière, à l\'enseignement religieux et à l\'hospitalité.',
      sourceLabel: { en: 'Britannica', ar: 'الموسوعة البريطانية', fr: 'Britannica' },
      sourceUrl: 'https://www.britannica.com/topic/zawiya'
    },
    {
      term: 'Tariqa',
      term_fr: 'Tarîqa',
      ar: 'طريقة',
      en: 'Literally a path or way. In Sufism, both the spiritual path toward God and an organised Sufi order following a chain of spiritual lineage and shared practice.',
      ar_def: 'تعني لغةً الطريق أو المسلك. وفي التصوف تشير إلى المسار الروحي نحو الله وإلى الجماعة الصوفية المنظمة ذات السند الروحي والممارسة المشتركة.',
      fr: 'Littéralement « voie » ou « chemin ». Dans le soufisme, désigne à la fois le chemin spirituel vers Dieu et un ordre soufi organisé suivant une lignée spirituelle et des pratiques communes.',
      sourceLabel: { en: 'Britannica', ar: 'الموسوعة البريطانية', fr: 'Britannica' },
      sourceUrl: 'https://www.britannica.com/topic/tariqah'
    },
    {
      term: 'Mawlid',
      term_fr: 'Mawlid',
      ar: 'مولد',
      en: 'The annual commemoration of the birth of the Prophet Muhammad in the Islamic lunar month of Rabi al Awwal, observed in many communities with prayers, charity, and recited praise poetry.',
      ar_def: 'الاحتفاء السنوي بذكرى مولد النبي محمد صلى الله عليه وسلم في شهر ربيع الأول، ويُحيا في كثير من المجتمعات بالدعاء والصدقة وإنشاد قصائد المديح النبوي.',
      fr: 'Commémoration annuelle de la naissance du Prophète Muhammad au mois lunaire de Rabi al Awwal, marquée dans de nombreuses communautés par des prières, la charité et la poésie de louange.',
      sourceLabel: { en: 'Britannica', ar: 'الموسوعة البريطانية', fr: 'Britannica' },
      sourceUrl: 'https://www.britannica.com/topic/Mawlid'
    },
    {
      term: 'Nawba',
      term_fr: 'Nouba',
      ar: 'نوبة',
      en: 'A classical Andalusi musical suite preserved across North Africa, including Morocco, built around a single melodic mode (tab) and structured rhythmic cycles (mizan).',
      ar_def: 'متتالية موسيقية أندلسية أصيلة محفوظة في شمال إفريقيا ومنها المغرب، تقوم على طبع لحني واحد وإيقاعات محددة تسمى الموازين.',
      fr: 'Suite musicale classique andalouse préservée en Afrique du Nord, notamment au Maroc, construite autour d\'un seul mode mélodique (tab) et de cycles rythmiques précis (mizan).',
      sourceLabel: { en: 'Wikipedia', ar: 'ويكيبيديا', fr: 'Wikipédia' },
      sourceUrl: 'https://en.wikipedia.org/wiki/Andalusi_nubah'
    }
  ];
  /* HISTORY_DATA_END */

  /* Exact original 5 figure paths from logo_mark.svg (never altered, spun, or distorted) */
  const SAMAA_FIGURE_PATHS =
    '<path d="M192.5 53.0 C184.0 55.8 176.8 63.4 175.0 70.8 C173.6 76.4 185.0 93.2 195.8 107.6 C203.8 118.2 209.6 127.8 212.6 131.0 C214.6 133.0 217.6 132.4 219.2 129.4 C222.2 121.0 225.4 113.0 230.8 107.4 C235.6 102.4 242.6 100.4 246.2 98.8 C248.2 97.8 248.0 95.2 245.6 93.0 C235.6 84.0 215.6 66.8 202.2 55.6 C198.2 52.4 195.4 52.0 192.5 53.0 Z"/>' +
    '<path d="M413.6 68.4 C409.0 64.6 400.8 62.6 391.2 62.8 C380.6 63.0 366.8 69.6 352.0 77.2 C334.4 86.2 315.4 99.6 298.6 111.6 C284.8 121.4 271.2 130.8 262.8 141.2 C267.4 154.0 276.6 181.2 281.4 199.6 C283.0 206.0 283.2 213.8 281.4 215.6 C280.0 216.8 278.4 214.0 275.4 207.2 C268.8 192.6 258.4 183.6 244.4 173.0 C235.6 166.4 227.6 157.8 222.6 153.4 C220.6 152.2 217.8 153.4 212.4 155.8 C198.2 162.2 183.2 169.4 164.0 170.4 C148.6 171.2 136.6 167.2 128.4 162.4 C122.4 158.8 118.4 154.4 115.8 153.2 C113.8 152.4 112.2 157.4 109.2 158.4 C105.6 159.4 99.6 154.4 96.4 152.2 C94.2 151.0 93.0 153.2 94.4 156.4 C97.6 162.4 103.6 169.2 110.8 172.6 C117.2 175.6 125.6 177.2 128.6 179.6 C130.6 181.4 130.2 192.6 131.0 197.6 C131.8 201.4 137.8 204.2 145.8 206.0 C158.8 209.0 176.0 209.2 195.8 206.6 C208.2 205.0 216.8 206.6 221.4 212.4 C225.4 217.6 233.2 237.4 235.4 244.4 C236.2 246.8 234.8 248.8 231.2 251.8 C214.4 264.8 180.6 285.4 152.0 303.2 C131.6 316.0 116.8 331.4 106.2 348.2 C99.6 358.8 94.2 369.6 94.0 374.8 C94.0 376.6 95.8 377.0 97.6 374.8 C104.2 364.2 115.6 349.6 131.4 336.6 C148.6 322.6 168.4 312.0 192.6 302.4 C221.2 291.0 251.8 280.6 273.6 266.8 C286.4 258.6 294.6 246.8 301.4 236.2 C305.8 229.4 307.2 216.2 306.2 204.6 C305.0 191.4 302.6 180.8 305.6 170.2 C309.2 157.8 317.8 145.6 327.6 136.4 C339.4 125.4 358.8 117.4 373.0 105.4 C375.2 103.4 375.2 91.6 376.0 86.6 C376.8 83.2 379.4 82.0 384.6 81.8 C390.6 81.6 396.4 82.0 398.8 81.4 C400.6 80.8 400.6 78.6 399.0 76.2 C397.8 74.4 398.2 73.8 401.2 73.2 C405.4 72.4 410.6 71.8 413.0 70.8 C414.6 70.0 414.6 69.0 413.6 68.4 Z"/>' +
    '<path d="M302.4 272.8 C300.6 272.8 299.8 275.2 299.2 281.4 C297.2 303.6 293.8 322.8 284.2 346.6 C273.8 372.4 256.8 394.6 233.6 414.6 C221.4 425.2 208.8 433.0 202.6 437.2 C201.6 438.0 202.2 439.0 203.8 438.4 C212.2 435.0 232.6 423.4 249.4 409.0 C269.6 391.6 286.2 365.4 295.6 340.6 C302.6 322.2 305.6 299.4 305.0 280.4 C304.8 275.0 303.8 272.8 302.4 272.8 Z"/>' +
    '<path d="M313.6 247.8 C312.4 248.0 312.4 250.4 313.4 255.6 C318.2 279.6 320.6 307.6 319.4 332.2 C318.0 359.0 309.6 384.6 294.6 410.2 C281.8 432.0 266.6 447.8 255.2 459.4 C254.0 460.8 255.0 462.0 256.8 461.2 C267.8 455.4 287.2 438.4 302.6 419.4 C319.0 399.2 329.8 375.8 333.6 347.4 C336.4 326.4 335.2 303.6 329.6 284.4 C325.2 269.4 319.4 255.4 315.4 249.4 C314.6 248.2 314.2 247.8 313.6 247.8 Z"/>' +
    '<path d="M328.2 247.4 C326.8 247.8 327.0 249.6 329.4 252.8 C346.6 275.4 363.6 298.8 377.6 323.4 C394.4 353.0 408.2 387.8 418.4 433.6 C419.2 437.2 420.6 438.4 421.6 436.2 C423.2 432.6 423.0 422.4 421.4 409.4 C417.4 377.8 408.2 347.6 393.8 321.0 C378.4 292.6 358.2 269.6 334.4 249.8 C331.4 247.4 329.6 247.0 328.2 247.4 Z"/>';

  function renderAnimatedLogoSvg(opts) {
    const o = opts || {};
    const weight = o.weight === 'ui' ? 'ui' : 'hero';
    const logoState = o.state || 'ambient';
    const cls = 'samaa-logo' + (o.extraClass ? ' ' + o.extraClass : '');
    const idAttr = o.id ? ' id="' + escapeHtml(o.id) + '"' : '';
    const skipAttr = o.skipIntro ? ' data-skip-intro="true"' : '';
    const ariaAttrs = o.ariaLabel
      ? ' role="img" aria-label="' + escapeHtml(o.ariaLabel) + '"'
      : ' aria-hidden="true"';
    const rings = weight === 'ui'
      ? '<circle class="ring ring-3" cx="0" cy="0" r="238" stroke-width="9" style="--ring-len: 1496"/>' +
        '<circle class="ring ring-2" cx="0" cy="0" r="190" stroke-width="12" style="--ring-len: 1194"/>' +
        '<circle class="ring ring-1" cx="0" cy="0" r="142" stroke-width="15" style="--ring-len: 893"/>'
      : '<circle class="ring ring-3" cx="0" cy="0" r="238" stroke-width="5.5" style="--ring-len: 1496"/>' +
        '<circle class="ring ring-2" cx="0" cy="0" r="187" stroke-width="7.5" style="--ring-len: 1175"/>' +
        '<circle class="ring ring-1" cx="0" cy="0" r="136" stroke-width="10" style="--ring-len: 855"/>';
    const figScale = weight === 'ui' ? '0.50' : '0.495';
    return (
      '<svg class="' + escapeHtml(cls) + '"' + idAttr + ' viewBox="-64 -64 640 640" data-weight="' + weight + '" data-state="' + escapeHtml(logoState) + '"' + skipAttr + ariaAttrs + '>' +
        '<g class="wave-group" transform="translate(256 256)">' +
          '<circle class="wave wave-1" cx="0" cy="0" r="238"/>' +
          '<circle class="wave wave-2" cx="0" cy="0" r="238"/>' +
        '</g>' +
        '<g transform="translate(256 256) rotate(-90)">' +
          rings +
        '</g>' +
        '<g class="figure" fill="#D49B4B" transform="translate(256 256) scale(' + figScale + ') translate(-268 -256)">' +
          SAMAA_FIGURE_PATHS +
        '</g>' +
      '</svg>'
    );
  }

  function isBrandCover(track) {
    if (!track) return true;
    if (track.isSoundTest) return true;
    const c = track.cover || '';
    return !c || c === 'cover_soundtest.svg' || c === 'logo_mark.svg' || c === 'logo_mark_ui.svg' || c === 'app_icon.svg';
  }

  /* Calm 3-bar now-playing indicator (replaces blurry miniature rings) */
  const RING_INDICATOR_SVG =
    '<span class="samaa-ring-indicator samaa-bars" aria-hidden="true"><i></i><i></i><i></i></span>';

  function renderRingLoaderSvg() {
    return (
      '<span class="samaa-loader" role="status" aria-label="' + escapeHtml(t('loadingAudio')) + '">' +
        '<svg viewBox="0 0 40 40" width="24" height="24" aria-hidden="true">' +
          '<circle cx="20" cy="20" r="6"/>' +
          '<circle cx="20" cy="20" r="12"/>' +
          '<circle cx="20" cy="20" r="18"/>' +
        '</svg>' +
      '</span>'
    );
  }

  /* Monochrome 24px Line Icons. */
  const ICONS = {
    home: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/></svg>',
    browse: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>',
    videos: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><rect x="2.5" y="5" width="19" height="14" rx="2"/><polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none"/></svg>',
    talks: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/><path d="M8.5 21h7"/></svg>',
    history: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/><path d="M9 8h6M9 11.5h4"/></svg>',
    search: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>',
    heart: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 20.2S4 15 4 9.2A4.7 4.7 0 0 1 8.7 4.5c1.7 0 2.7.9 3.3 2 .6-1.1 1.6-2 3.3-2A4.7 4.7 0 0 1 20 9.2c0 5.8-8 11-8 11z"/></svg>',
    heartFilled: '<svg class="svg-icon" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 20.2S4 15 4 9.2A4.7 4.7 0 0 1 8.7 4.5c1.7 0 2.7.9 3.3 2 .6-1.1 1.6-2 3.3-2A4.7 4.7 0 0 1 20 9.2c0 5.8-8 11-8 11z"/></svg>',
    about: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><circle cx="12" cy="12" r="9"/><path d="M12 10.5v5.5"/><circle cx="12" cy="7.5" r="0.8" fill="currentColor" stroke="none"/></svg>',
    queue: '<svg class="svg-icon icon-dir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 6h16M4 11h12M4 16h8"/><polygon points="16,13.5 21,16.5 16,19.5" fill="currentColor" stroke="none"/></svg>',
    menu: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg class="svg-icon icon-dir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M15 5l-7 7 7 7"/></svg>',
    play: '<svg class="svg-icon" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,4.5 20,12 7,19.5"/></svg>',
    pause: '<svg class="svg-icon" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
    prev: '<svg class="svg-icon" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5.5" width="2.2" height="13" rx="0.8"/><polygon points="19,5.5 9,12 19,18.5"/></svg>',
    next: '<svg class="svg-icon" viewBox="0 0 24 24" fill="currentColor"><rect x="16.8" y="5.5" width="2.2" height="13" rx="0.8"/><polygon points="5,5.5 15,12 5,18.5"/></svg>',
    shuffle: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M16 4h4v4"/><path d="M4 18l5.5-5.5M14.5 9.5L20 4"/><path d="M16 20h4v-4"/><path d="M4 6l16 14"/></svg>',
    repeat: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/></svg>',
    repeatOne: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/><text x="12" y="15" text-anchor="middle" font-size="8" font-weight="700" fill="currentColor" stroke="none">1</text></svg>',
    volume: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><polygon points="4,9 8.5,9 13.5,5 13.5,19 8.5,15 4,15"/><path d="M17 9a4.5 4.5 0 0 1 0 6"/><path d="M19.5 6.5a8 8 0 0 1 0 11"/></svg>',
    volumeMute: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><polygon points="4,9 8.5,9 13.5,5 13.5,19 8.5,15 4,15"/><path d="M16.5 9.5l4.5 5M21 9.5l-4.5 5"/></svg>',
    share: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.8 10.7l6.4-3.8M8.8 13.3l6.4 3.8"/></svg>',
    expand: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M15 4h5v5M20 4l-6 6M9 20H4v-5M4 20l6-6"/></svg>',
    plus: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    up: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 9l6 6 6-6"/></svg>',
    trash: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 7h16M9.5 4h5M7 7l1 13h8l1-13"/></svg>',
    more: '<svg class="svg-icon" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="18.5" r="1.7"/></svg>',
    globe: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></svg>',
    moon: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/></svg>',
    speed: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.8 1.6"/><path d="M9.5 3h5"/></svg>',
    chevronDown: '<svg class="svg-icon lang-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    skipBack15: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7.5A8 8 0 1 1 4 13"/><path d="M6 3.5v4h4"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor" stroke="none">15</text></svg>',
    skipForward15: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 7.5A8 8 0 1 0 20 13"/><path d="M18 3.5v4h-4"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor" stroke="none">15</text></svg>',
    playlist: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h12M4 11h12M4 16h8"/><path d="M18 13v7M14.5 16.5h7"/></svg>',
    words: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v16H5z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/></svg>',
    edit: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5-10.5-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
    install: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>',
    autoplay: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="6,6 15,12 6,18" fill="currentColor" stroke="none"/><path d="M18 6v12"/></svg>'
  };

  /* Storage Keys */
  const STORAGE_KEYS = {
    lang: 'samaa_lang_v1',
    favourites: 'samaa_favourites_v1',
    favVideos: 'samaa_fav_videos_v1',
    favAlbums: 'samaa_fav_albums_v1',
    recent: 'samaa_recent_v1',
    searches: 'samaa_searches_v1',
    volume: 'samaa_volume_v1',
    playback: 'samaa_playback_v1',
    playlists: 'samaa_playlists_v1'
  };

  /* Application State */
  const state = {
    lang: CONFIG.defaultLang,
    catalogue: { groups: [], albums: [], tracks: [], videoGroups: [], videos: [] },
    catalogueLoadFailed: false,
    route: { page: 'home', id: null, params: {} },
    hasRenderedInitialRoute: false,
    navBuilt: false,
    lastNonPlayerHash: '#home',
    favourites: [],
    favVideos: [],
    favAlbums: [],
    favTab: 'tracks',
    playlists: [],
    recent: [],
    searches: [],
    searchQuery: '',
    searchFilter: 'all',
    videoFilterGroup: 'all',
    videoFilterYear: 'all',
    videoFilterLength: 'all',
    pendingFocusSelector: null,
    /* Player state (starts empty so dock stays hidden until user plays something) */
    queue: [],
    originalQueue: [],
    queueIndex: -1,
    currentTrackId: null,
    viewingTrackId: null,
    loadedSrc: '',
    isPlaying: false,
    isLoading: false,
    shuffle: false,
    repeat: 'off', /* off | all | one */
    autoContinue: true,
    playbackRate: 1,
    volume: 0.9,
    muted: false,
    savedPositions: {},
    pendingResumeTime: 0,
    lastDisplayedSecond: -1,
    sleepMode: 'off', /* off | 15 | 30 | 45 | 60 | end */
    sleepEndsAt: null,
    sleepIntervalId: null,
    sleepFadeIntervalId: null,
    openPlayerPopover: null, /* speed | sleep | null */
    soundTestUrl: null,
    /* Timers, offline & PWA */
    searchDebounceTimer: null,
    playbackSaveTimer: null,
    bufferingTimer: null,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
    deferredInstallPrompt: null,
    undoQueueSnapshot: null,
    undoPlaylistSnapshot: null,
    playlistModalContext: null,
    /* Modal / drawer focus restore */
    activeDialog: null,
    dialogCloseTimer: null,
    lastFocusedEl: null,
    sharePayload: null,
    toastTimer: null
  };

  /* DOM Cache */
  const els = {};

  /* Helpers */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeDecode(str) {
    if (typeof str !== 'string') return '';
    try {
      return decodeURIComponent(str);
    } catch (_e) {
      return str;
    }
  }

  function assetUrl(fileName) {
    if (!fileName) return '';
    return IS_STATIC_SITE_MODE ? SITE_BASE_PATH + fileName : ASSET_PREFIX + fileName;
  }

  function safeCover(coverName) {
    if (coverName && ALLOWED_COVERS.has(coverName)) {
      return assetUrl(coverName);
    }
    return assetUrl('cover_qasida.svg');
  }

  function renderBrandWordmarkHtml() {
    const raw = getAppName().trim();
    const spaceIdx = raw.indexOf(' ');
    if (spaceIdx === -1) {
      return '<span class="brand-word-second">' + escapeHtml(raw) + '</span>';
    }
    const first = raw.slice(0, spaceIdx);
    const second = raw.slice(spaceIdx + 1);
    return '<span class="brand-word-first">' + escapeHtml(first) + '</span> <span class="brand-word-second">' + escapeHtml(second) + '</span>';
  }

  function renderEmptyStateMark() {
    return '<img src="' + escapeHtml(assetUrl('logo_mark_ui.svg')) + '" alt="" class="empty-state-mark" width="68" height="68">';
  }

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_e) {
      return false;
    }
  }

  function triggerHeartPop(selector) {
    if (prefersReducedMotion()) return;
    document.querySelectorAll(selector).forEach(function (btn) {
      btn.classList.remove('is-heart-pop');
      void btn.offsetWidth;
      btn.classList.add('is-heart-pop');
      window.setTimeout(function () {
        btn.classList.remove('is-heart-pop');
      }, 280);
    });
  }

  function initOpeningSplash() {
    const splash = document.getElementById('samaa-splash');
    if (!splash) return;
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem('samaa_splash_seen_v1') === '1';
      if (!alreadySeen) window.sessionStorage.setItem('samaa_splash_seen_v1', '1');
    } catch (_e) {}
    if (alreadySeen || prefersReducedMotion()) {
      splash.remove();
      return;
    }
    window.setTimeout(function () {
      if (splash.parentNode) splash.remove();
    }, 1500);
  }

  function pauseAudioForVideo() {
    if (els.audio && !els.audio.paused) {
      els.audio.pause();
    }
    state.isPlaying = false;
    state.isLoading = false;
    updateDockUI();
    highlightCurrentTrackRows();
    const cur = getCurrentTrack();
    if (cur) updateMediaSession(cur);
    if (state.route.page === 'player' || state.route.page === 'track') {
      updateFullPlayerDynamic();
    }
  }

  function safeExternalUrl(url) {
    if (!url || typeof url !== 'string') return '#';
    const trimmed = url.trim();
    if (/^https:\/\//i.test(trimmed)) return trimmed;
    return '#';
  }

  function externalLinkAttrs(url) {
    const safe = safeExternalUrl(url);
    if (safe === '#') return 'href="#"';
    return 'href="' + escapeHtml(safe) + '" target="_blank" rel="noopener noreferrer"';
  }

  function safeMediaSrc(src) {
    if (!src || typeof src !== 'string') return '';
    const trimmed = src.trim();
    if (!trimmed) return '';
    if (/[\\\u0000-\u001f\u007f]/.test(trimmed)) return '';
    if (/^https:\/\//i.test(trimmed)) return trimmed;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !trimmed.startsWith('//') && trimmed.indexOf('..') === -1) {
      return trimmed;
    }
    return '';
  }

  function cssEscape(val) {
    if (window.CSS && typeof window.CSS.escape === 'function') {
      return window.CSS.escape(String(val));
    }
    return String(val).replace(/([^\w-])/g, '\\$1');
  }

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (_e) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function sanitizeStringList(raw, maxItems, maxItemLength) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      if (typeof raw[i] !== 'string') continue;
      let val = raw[i].trim();
      if (!val) continue;
      if (maxItemLength && val.length > maxItemLength) val = val.slice(0, maxItemLength);
      if (seen.has(val)) continue;
      seen.add(val);
      out.push(val);
      if (maxItems && out.length >= maxItems) break;
    }
    return out;
  }

  function getAppName() {
    if (state.lang === 'ar') return CONFIG.name_ar;
    if (state.lang === 'fr') return CONFIG.name_fr;
    return CONFIG.name;
  }

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.en;
    let text = dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        const replacement = String(vars[k]);
        text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), function () {
          return replacement;
        });
      });
    }
    return text;
  }

  function colonSep() {
    return state.lang === 'fr' ? '\u00A0: ' : ': ';
  }

  function formatSpeed(sp) {
    const num = Number(sp) || 1;
    if (state.lang === 'fr') {
      return String(num).replace('.', ',') + '×';
    }
    return String(num) + 'x';
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate || typeof isoDate !== 'string') return '';
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
    if (!match) return isoDate;
    const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    if (isNaN(d.getTime())) return isoDate;
    try {
      const locale = state.lang === 'ar' ? 'ar' : (state.lang === 'fr' ? 'fr-FR' : 'en-GB');
      return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
      }).format(d);
    } catch (_e) {
      return isoDate;
    }
  }

  function localizePlace(place) {
    if (!place) return '';
    const entry = PLACE_NAMES[place];
    if (entry) {
      return entry[state.lang] || entry.en;
    }
    return place;
  }

  /* Accurate EN / FR / AR plural formatting (Arabic mod100 + zero + videos; French 0 singular). */
  function formatCount(kind, n) {
    const count = Number(n) || 0;
    if (state.lang === 'ar') {
      const mod100 = count % 100;
      if (kind === 'tracks') {
        if (count === 0) return 'لا توجد تسجيلات';
        if (count === 1) return 'تسجيل واحد';
        if (count === 2) return 'تسجيلان';
        if (mod100 >= 3 && mod100 <= 10) return count + ' تسجيلات';
        if (mod100 >= 11 && mod100 <= 99) return count + ' تسجيلاً';
        return count + ' تسجيل';
      }
      if (kind === 'albums') {
        if (count === 0) return 'لا توجد ألبومات';
        if (count === 1) return 'ألبوم واحد';
        if (count === 2) return 'ألبومان';
        if (mod100 >= 3 && mod100 <= 10) return count + ' ألبومات';
        if (mod100 >= 11 && mod100 <= 99) return count + ' ألبوماً';
        return count + ' ألبوم';
      }
      if (kind === 'videos') {
        if (count === 0) return 'لا توجد مرئيات';
        if (count === 1) return 'مقطع مرئي واحد';
        if (count === 2) return 'مقطعان مرئيان';
        if (mod100 >= 3 && mod100 <= 10) return count + ' مقاطع مرئية';
        if (mod100 >= 11 && mod100 <= 99) return count + ' مقطعاً مرئياً';
        return count + ' مقطع مرئي';
      }
      if (kind === 'results') {
        if (count === 0) return 'لا توجد نتائج';
        if (count === 1) return 'نتيجة واحدة';
        if (count === 2) return 'نتيجتان';
        if (mod100 >= 3 && mod100 <= 10) return count + ' نتائج';
        return count + ' نتيجة';
      }
    }
    if (state.lang === 'fr') {
      if (kind === 'tracks') return count <= 1 ? count + ' enregistrement' : count + ' enregistrements';
      if (kind === 'albums') return count <= 1 ? count + ' album' : count + ' albums';
      if (kind === 'videos') return count <= 1 ? count + ' vidéo' : count + ' vidéos';
      if (kind === 'results') return count === 0 ? 'Aucun résultat' : (count === 1 ? '1 résultat' : count + ' résultats');
    }
    if (kind === 'tracks') return count === 1 ? '1 recording' : count + ' recordings';
    if (kind === 'albums') return count === 1 ? '1 album' : count + ' albums';
    if (kind === 'videos') return count === 1 ? '1 video' : count + ' videos';
    return count === 1 ? '1 result' : count + ' results';
  }

  function getLocalizedTitle(item) {
    if (!item) return '';
    if (state.lang === 'ar' && item.title_ar) return item.title_ar;
    if (state.lang === 'fr' && item.title_fr) return item.title_fr;
    return item.title || '';
  }

  function getLocalizedNotes(item) {
    if (!item) return '';
    if (state.lang === 'ar' && item.notes_ar) return item.notes_ar;
    if (state.lang === 'fr' && item.notes_fr) return item.notes_fr;
    return item.notes || '';
  }

  function getThemeForItem(item) {
    if (!item) return 'samaa-morocco';
    if (item.isSoundTest) return 'sound-test';
    if (item.group) return item.group;
    if (item.id && (
      item.id === 'madagh-nights' ||
      item.id === 'mawlid' ||
      item.id === 'samaa-morocco' ||
      item.id === 'archives' ||
      item.id === 'other' ||
      item.id === 'sufi-talks' ||
      item.id === 'manzil-al-wisal' ||
      item.id === 'ouijdane-nasheed-group' ||
      item.id === 'ensemble-safaa-uk'
    )) {
      return item.id;
    }
    if (item.type === 'layla') return 'madagh-nights';
    if (item.type === 'mawlid') return 'mawlid';
    if (item.type === 'burda') return 'other';
    if (item.type === 'archive') return 'archives';
    if (item.type === 'talk') return 'sufi-talks';
    return 'samaa-morocco';
  }

  function formatTime(seconds) {
    if (seconds === null || seconds === undefined || !isFinite(seconds) || seconds < 0) {
      return '00:00';
    }
    const whole = Math.floor(seconds);
    const hrs = Math.floor(whole / 3600);
    const mins = Math.floor((whole % 3600) / 60);
    const secs = whole % 60;
    const pad = function (n) { return n < 10 ? '0' + n : String(n); };
    if (hrs > 0) {
      return hrs + ':' + pad(mins) + ':' + pad(secs);
    }
    return pad(mins) + ':' + pad(secs);
  }

  function formatSpokenDuration(seconds) {
    if (seconds === null || seconds === undefined || !isFinite(seconds) || seconds < 0) {
      return '0 ' + t('srSeconds');
    }
    const whole = Math.floor(seconds);
    const hrs = Math.floor(whole / 3600);
    const mins = Math.floor((whole % 3600) / 60);
    const secs = whole % 60;
    const parts = [];
    if (hrs > 0) parts.push(hrs + ' ' + t('srHours'));
    if (mins > 0) parts.push(mins + ' ' + t('srMinutes'));
    if (secs > 0 || parts.length === 0) parts.push(secs + ' ' + t('srSeconds'));
    return parts.join(' ');
  }

  function setRangeVisualProgress(inputEl) {
    if (!inputEl) return;
    const min = Number(inputEl.min || 0);
    const max = Number(inputEl.max || 100);
    const val = Number(inputEl.value || 0);
    const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    inputEl.style.setProperty('--range-pct', pct.toFixed(2) + '%');
  }

  /* Normalise text for accent-insensitive Latin/French, phonetic transliteration variants,
   * diacritic-insensitive Arabic (stripping leading ال >3 chars), and Arabic-Indic digits. */
  function normalizeSearchToken(tok) {
    let s = tok;
    if (/^ال/.test(s) && s.length > 3 && s !== 'الله') {
      s = s.slice(2);
    }
    if (/^[a-z0-9]+$/.test(s)) {
      s = s
        .replace(/^m[ouaw]+l[ouiy]+d$/, 'mawlid')
        .replace(/tch|dsh|dch/g, 'sh')
        .replace(/ch/g, 'sh')
        .replace(/ou/g, 'u')
        .replace(/th/g, 't')
        .replace(/dh/g, 'z')
        .replace(/iy|yi|yy/g, 'i')
        .replace(/([a-z])\1+/g, '$1');
    }
    return s;
  }

  function normalizeSearch(str) {
    if (!str) return '';
    let s = String(str);
    if (typeof s.normalize === 'function') {
      s = s.normalize('NFD');
    }
    s = s.replace(/[\u0300-\u036f]/g, '');
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
    s = s
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/['’`\-_\/.,:;!?()]+/g, ' ');
    const tokens = s.toLowerCase().split(/\s+/).filter(Boolean).map(normalizeSearchToken);
    return tokens.join(' ').trim();
  }

  function announce(message) {
    if (els.srAnnouncer) {
      els.srAnnouncer.textContent = '';
      window.setTimeout(function () {
        els.srAnnouncer.textContent = message;
      }, 20);
    }
  }

  function showToast(message, opts) {
    if (!els.toast) return;
    const options = opts || {};
    const duration = typeof options.duration === 'number' ? options.duration : (options.actionLabel ? 5000 : 3200);
    els.toast.innerHTML = '';
    const msgSpan = document.createElement('span');
    msgSpan.className = 'toast-text';
    msgSpan.textContent = message;
    els.toast.appendChild(msgSpan);
    if (options.actionLabel && typeof options.onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action-btn';
      btn.textContent = options.actionLabel;
      btn.addEventListener('click', function () {
        els.toast.classList.remove('is-visible');
        if (state.toastTimer) window.clearTimeout(state.toastTimer);
        options.onAction();
      });
      els.toast.appendChild(btn);
      els.toast.classList.add('has-action');
    } else {
      els.toast.classList.remove('has-action');
    }
    els.toast.classList.add('is-visible');
    if (state.toastTimer) window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
      els.toast.classList.remove('has-action');
    }, duration);
  }

  function syncBodyPlayerClasses() {
    const hasAudio = Boolean(state.currentTrackId && getTrackById(state.currentTrackId));
    const isPlayer = state.route.page === 'player' || state.route.page === 'track';
    document.body.classList.toggle('has-active-audio', hasAudio);
    document.body.classList.toggle('is-player-open', isPlayer);
    if (els.appShell) {
      els.appShell.classList.toggle('is-player-open', isPlayer);
    }
    if (els.sidebar) {
      els.sidebar.inert = isPlayer;
      if (isPlayer) els.sidebar.setAttribute('aria-hidden', 'true');
      else els.sidebar.removeAttribute('aria-hidden');
    }
    if (els.mobileHeader) {
      els.mobileHeader.inert = isPlayer;
    }
    if (els.mobileTabs) {
      els.mobileTabs.inert = isPlayer;
    }
  }

  /* Strict filtering so restricted: true items NEVER appear anywhere. */
  function sanitizeCatalogue(raw) {
    const safe = raw && typeof raw === 'object' ? raw : {};
    const groups = (Array.isArray(safe.groups) ? safe.groups : []).filter(function (g) {
      return g && !g.restricted;
    });
    const publicGroupIds = new Set(groups.map(function (g) { return g.id; }));

    const albums = (Array.isArray(safe.albums) ? safe.albums : []).filter(function (a) {
      return a && !a.restricted && (!a.group || publicGroupIds.has(a.group));
    });
    const publicAlbumIds = new Set(albums.map(function (a) { return a.id; }));

    const tracks = (Array.isArray(safe.tracks) ? safe.tracks : []).filter(function (tr) {
      return tr && !tr.restricted &&
        (!tr.group || publicGroupIds.has(tr.group)) &&
        (!tr.album || publicAlbumIds.has(tr.album));
    });

    const videoGroups = (Array.isArray(safe.videoGroups) ? safe.videoGroups : []).filter(function (vg) {
      return vg && !vg.restricted;
    });
    const publicVideoGroupIds = new Set(videoGroups.map(function (vg) { return vg.id; }));

    const videos = (Array.isArray(safe.videos) ? safe.videos : []).filter(function (v) {
      return v && !v.restricted && (!v.group || publicVideoGroupIds.has(v.group));
    });

    return { groups: groups, albums: albums, tracks: tracks, videoGroups: videoGroups, videos: videos };
  }

  function getPublicTracks() {
    return state.catalogue.tracks.filter(function (tr) { return !tr.isSoundTest; });
  }

  function getGroupById(id) {
    return state.catalogue.groups.find(function (g) { return g.id === id; }) || null;
  }

  function getAlbumById(id) {
    return state.catalogue.albums.find(function (a) { return a.id === id; }) || null;
  }

  function getTrackById(id) {
    return state.catalogue.tracks.find(function (tr) { return tr.id === id; }) || null;
  }

  function getVideoGroupById(id) {
    return state.catalogue.videoGroups.find(function (vg) { return vg.id === id; }) || null;
  }

  function getVideoById(id) {
    return state.catalogue.videos.find(function (v) { return v.id === id; }) || null;
  }

  function getTracksForAlbum(albumId) {
    return state.catalogue.tracks.filter(function (tr) { return tr.album === albumId && !tr.isSoundTest; });
  }

  function getAlbumDuration(albumId) {
    const tracks = getTracksForAlbum(albumId);
    let total = 0;
    let hasDuration = false;
    tracks.forEach(function (tr) {
      if (typeof tr.seconds === 'number' && tr.seconds > 0) {
        total += tr.seconds;
        hasDuration = true;
      }
    });
    return hasDuration ? total : null;
  }

  function getTracksForGroup(groupId) {
    return state.catalogue.tracks.filter(function (tr) { return tr.group === groupId && !tr.isSoundTest; });
  }

  function getAlbumsForGroup(groupId) {
    return state.catalogue.albums.filter(function (a) { return a.group === groupId; });
  }

  function getVideosForGroup(groupId) {
    return state.catalogue.videos.filter(function (v) { return v.group === groupId; });
  }

  function getGroupTargetHash(group) {
    if (!group) return '#browse';
    if (group.id === 'sufi-talks') return '#talks';
    const tracks = getTracksForGroup(group.id);
    const albums = getAlbumsForGroup(group.id);
    if (tracks.length === 0 && albums.length > 0) {
      return '#browse?group=' + encodeURIComponent(group.id) + '&view=albums';
    }
    return '#browse?group=' + encodeURIComponent(group.id);
  }

  function isTrackPlayable(track) {
    return Boolean(track && typeof track.src === 'string' && track.src.trim().length > 0);
  }

  function canAdjustSpeedForTrack(track) {
    return Boolean(track && (track.type === 'talk' || track.isSoundTest));
  }

  function isFavourite(trackId) {
    return state.favourites.indexOf(trackId) !== -1;
  }

  function isFavVideo(videoId) {
    return state.favVideos.indexOf(videoId) !== -1;
  }

  function isFavAlbum(albumId) {
    return state.favAlbums.indexOf(albumId) !== -1;
  }

  function toggleFavourite(trackId) {
    const track = getTrackById(trackId);
    if (!track) return;
    const prev = state.favourites.slice();
    const idx = state.favourites.indexOf(trackId);
    const adding = idx === -1;
    if (adding) {
      state.favourites.unshift(trackId);
      if (state.favourites.length > 500) state.favourites = state.favourites.slice(0, 500);
    } else {
      state.favourites.splice(idx, 1);
    }
    if (!writeStorage(STORAGE_KEYS.favourites, state.favourites)) {
      state.favourites = prev;
      showToast(t('storageFull'));
      return;
    }
    showToast(adding ? t('favouriteAdded') : t('favouriteRemoved'));
    updateDockUI();
    if (state.route.page === 'favourites') {
      renderRoute();
    } else {
      syncFavouriteButtons();
      if (adding) {
        triggerHeartPop('[data-fav-id="' + cssEscape(trackId) + '"]');
        if (trackId === state.currentTrackId) triggerHeartPop('#mini-fav-btn');
      }
      if (state.route.page === 'player' || state.route.page === 'track') {
        updateFullPlayerDynamic();
      }
    }
  }

  function toggleFavVideo(videoId) {
    const video = getVideoById(videoId);
    if (!video) return;
    const prev = state.favVideos.slice();
    const idx = state.favVideos.indexOf(videoId);
    const adding = idx === -1;
    if (adding) {
      state.favVideos.unshift(videoId);
      if (state.favVideos.length > 500) state.favVideos = state.favVideos.slice(0, 500);
    } else {
      state.favVideos.splice(idx, 1);
    }
    if (!writeStorage(STORAGE_KEYS.favVideos, state.favVideos)) {
      state.favVideos = prev;
      showToast(t('storageFull'));
      return;
    }
    showToast(adding ? t('favouriteAdded') : t('favouriteRemoved'));
    if (state.route.page === 'favourites') {
      renderRoute();
    } else {
      syncFavouriteButtons();
      if (adding) triggerHeartPop('[data-fav-video-id="' + cssEscape(videoId) + '"]');
    }
  }

  function toggleFavAlbum(albumId) {
    const album = getAlbumById(albumId);
    if (!album) return;
    const prev = state.favAlbums.slice();
    const idx = state.favAlbums.indexOf(albumId);
    const adding = idx === -1;
    if (adding) {
      state.favAlbums.unshift(albumId);
      if (state.favAlbums.length > 500) state.favAlbums = state.favAlbums.slice(0, 500);
    } else {
      state.favAlbums.splice(idx, 1);
    }
    if (!writeStorage(STORAGE_KEYS.favAlbums, state.favAlbums)) {
      state.favAlbums = prev;
      showToast(t('storageFull'));
      return;
    }
    showToast(adding ? t('favouriteAdded') : t('favouriteRemoved'));
    if (state.route.page === 'favourites') {
      renderRoute();
    } else {
      syncFavouriteButtons();
      if (adding) triggerHeartPop('[data-fav-album-id="' + cssEscape(albumId) + '"]');
    }
  }

  function syncFavouriteButtons() {
    document.querySelectorAll('[data-fav-id]').forEach(function (btn) {
      const id = btn.getAttribute('data-fav-id');
      const fav = isFavourite(id);
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
      btn.setAttribute('aria-label', fav ? t('favouriteRemove') : t('favouriteAdd'));
      btn.classList.toggle('is-active', fav);
      if (btn.classList.contains('btn-ghost') || btn.classList.contains('btn-secondary')) {
        btn.innerHTML = (fav ? ICONS.heartFilled : ICONS.heart) + '<span>' + escapeHtml(fav ? t('favouriteRemove') : t('favouriteAdd')) + '</span>';
      } else {
        btn.innerHTML = fav ? ICONS.heartFilled : ICONS.heart;
      }
    });
    document.querySelectorAll('[data-fav-video-id]').forEach(function (btn) {
      const id = btn.getAttribute('data-fav-video-id');
      const fav = isFavVideo(id);
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
      btn.setAttribute('aria-label', fav ? t('favouriteRemove') : t('favouriteAdd'));
      btn.classList.toggle('is-active', fav);
      if (btn.classList.contains('btn-ghost') || btn.classList.contains('btn-secondary')) {
        btn.innerHTML = (fav ? ICONS.heartFilled : ICONS.heart) + '<span>' + escapeHtml(fav ? t('favouriteRemove') : t('favouriteAdd')) + '</span>';
      } else {
        btn.innerHTML = fav ? ICONS.heartFilled : ICONS.heart;
      }
    });
    document.querySelectorAll('[data-fav-album-id]').forEach(function (btn) {
      const id = btn.getAttribute('data-fav-album-id');
      const fav = isFavAlbum(id);
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
      btn.setAttribute('aria-label', fav ? t('favouriteRemove') : t('favouriteAdd'));
      btn.classList.toggle('is-active', fav);
      if (btn.classList.contains('btn-ghost') || btn.classList.contains('btn-secondary')) {
        btn.innerHTML = (fav ? ICONS.heartFilled : ICONS.heart) + '<span>' + escapeHtml(fav ? t('favouriteRemove') : t('favouriteAdd')) + '</span>';
      } else {
        btn.innerHTML = fav ? ICONS.heartFilled : ICONS.heart;
      }
    });
  }

  /* Device-Only Playlists */
  function savePlaylistsToStorage() {
    if (!writeStorage(STORAGE_KEYS.playlists, state.playlists)) {
      showToast(t('storageFull'));
      return false;
    }
    return true;
  }

  function getPlaylistById(playlistId) {
    return state.playlists.find(function (pl) { return pl.id === playlistId; }) || null;
  }

  function createPlaylist(name, initialTrackId) {
    const clean = String(name || '').trim().slice(0, 80);
    if (!clean) return null;
    const pl = {
      id: 'pl-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      name: clean,
      trackIds: initialTrackId && getTrackById(initialTrackId) ? [initialTrackId] : []
    };
    const prev = state.playlists.slice();
    state.playlists.unshift(pl);
    if (state.playlists.length > 100) state.playlists = state.playlists.slice(0, 100);
    if (!savePlaylistsToStorage()) {
      state.playlists = prev;
      return null;
    }
    showToast(t('playlistCreated'));
    if (state.route.page === 'favourites' || state.route.page === 'playlist') renderRoute();
    return pl;
  }

  function renamePlaylist(playlistId, newName) {
    const clean = String(newName || '').trim().slice(0, 80);
    const pl = getPlaylistById(playlistId);
    if (!pl || !clean) return false;
    const oldName = pl.name;
    pl.name = clean;
    if (!savePlaylistsToStorage()) {
      pl.name = oldName;
      return false;
    }
    showToast(t('playlistRenamed'));
    if (state.route.page === 'favourites' || state.route.page === 'playlist') renderRoute();
    return true;
  }

  function addTrackToPlaylist(playlistId, trackId) {
    const pl = getPlaylistById(playlistId);
    if (!pl || !getTrackById(trackId)) return false;
    if (pl.trackIds.indexOf(trackId) !== -1) {
      showToast(t('alreadyInPlaylist'));
      return true;
    }
    pl.trackIds.push(trackId);
    if (pl.trackIds.length > 500) pl.trackIds = pl.trackIds.slice(0, 500);
    if (!savePlaylistsToStorage()) {
      pl.trackIds.pop();
      return false;
    }
    showToast(t('addedToPlaylist'));
    if (state.route.page === 'favourites' || state.route.page === 'playlist') renderRoute();
    return true;
  }

  function removeTrackFromPlaylist(playlistId, index) {
    const pl = getPlaylistById(playlistId);
    if (!pl || index < 0 || index >= pl.trackIds.length) return;
    const removed = pl.trackIds.splice(index, 1);
    if (!savePlaylistsToStorage()) {
      pl.trackIds.splice(index, 0, removed[0]);
      return;
    }
    showToast(t('removedFromPlaylist'));
    if (state.route.page === 'favourites' || state.route.page === 'playlist') renderRoute();
  }

  function moveTrackInPlaylist(playlistId, index, delta) {
    const pl = getPlaylistById(playlistId);
    if (!pl) return;
    const target = index + delta;
    if (index < 0 || index >= pl.trackIds.length || target < 0 || target >= pl.trackIds.length) return;
    const item = pl.trackIds[index];
    pl.trackIds.splice(index, 1);
    pl.trackIds.splice(target, 0, item);
    savePlaylistsToStorage();
    if (state.route.page === 'favourites' || state.route.page === 'playlist') renderRoute();
  }

  function deletePlaylist(playlistId) {
    const idx = state.playlists.findIndex(function (pl) { return pl.id === playlistId; });
    if (idx === -1) return;
    const snapshot = {
      index: idx,
      playlist: Object.assign({}, state.playlists[idx], { trackIds: state.playlists[idx].trackIds.slice() })
    };
    state.playlists.splice(idx, 1);
    if (!savePlaylistsToStorage()) {
      state.playlists.splice(idx, 0, snapshot.playlist);
      return;
    }
    state.undoPlaylistSnapshot = snapshot;
    if (state.route.page === 'playlist' && state.route.id === playlistId) {
      state.favTab = 'playlists';
      navigate('#favourites');
    } else if (state.route.page === 'favourites') {
      renderRoute();
    }
    showToast(t('playlistDeleted'), {
      duration: 5000,
      actionLabel: t('undo'),
      onAction: function () {
        if (!state.undoPlaylistSnapshot) return;
        const snap = state.undoPlaylistSnapshot;
        state.undoPlaylistSnapshot = null;
        const insertAt = Math.min(snap.index, state.playlists.length);
        state.playlists.splice(insertAt, 0, snap.playlist);
        savePlaylistsToStorage();
        showToast(t('playlistRestored'));
        if (state.route.page === 'favourites' || state.route.page === 'playlist') renderRoute();
      }
    });
  }

  function getTrackWords(track) {
    if (!track) return null;
    const raw = track.words || track.lyrics;
    if (!raw) return null;
    if (typeof raw === 'string' && raw.trim()) {
      return { ar: raw.trim(), en: '', fr: '' };
    }
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      const ar = typeof raw.ar === 'string' ? raw.ar.trim() : '';
      const en = typeof raw.en === 'string' ? raw.en.trim() : '';
      const fr = typeof raw.fr === 'string' ? raw.fr.trim() : '';
      if (ar || en || fr) return { ar: ar, en: en, fr: fr };
    }
    return null;
  }

  /* Persistent Playback State (position, queue, speed, repeat, auto-continue) */
  function savePlaybackState() {
    const curTrack = getCurrentTrack();
    const curTime = curTrack && isTrackPlayable(curTrack) && els.audio && isFinite(els.audio.currentTime)
      ? Math.floor(els.audio.currentTime)
      : (state.pendingResumeTime || 0);
    if (curTrack && !curTrack.isSoundTest && curTime > 0) {
      state.savedPositions[curTrack.id] = curTime;
      const keys = Object.keys(state.savedPositions);
      if (keys.length > 50) {
        delete state.savedPositions[keys[0]];
      }
    }
    const payload = {
      trackId: curTrack && !curTrack.isSoundTest ? curTrack.id : null,
      time: curTrack && !curTrack.isSoundTest ? curTime : 0,
      queue: state.queue.filter(function (id) {
        const tr = getTrackById(id);
        return Boolean(tr && !tr.isSoundTest);
      }).slice(0, 200),
      originalQueue: state.originalQueue.filter(function (id) {
        const tr = getTrackById(id);
        return Boolean(tr && !tr.isSoundTest);
      }).slice(0, 200),
      queueIndex: state.queueIndex,
      shuffle: Boolean(state.shuffle),
      repeat: state.repeat,
      rate: state.playbackRate,
      autoContinue: Boolean(state.autoContinue),
      positions: state.savedPositions
    };
    writeStorage(STORAGE_KEYS.playback, payload);
  }

  function startPlaybackSaveTimer() {
    stopPlaybackSaveTimer();
    state.playbackSaveTimer = window.setInterval(function () {
      if (state.isPlaying && state.currentTrackId) {
        savePlaybackState();
      }
    }, 5000);
  }

  function stopPlaybackSaveTimer() {
    if (state.playbackSaveTimer) {
      window.clearInterval(state.playbackSaveTimer);
      state.playbackSaveTimer = null;
    }
  }

  function startBufferingTimer() {
    clearBufferingTimer();
    if (!state.currentTrackId) return;
    state.bufferingTimer = window.setTimeout(function () {
      if (state.isLoading && state.currentTrackId) {
        const retryId = state.currentTrackId;
        showToast(t('bufferingSlowNotice'), {
          duration: 8000,
          actionLabel: t('retry'),
          onAction: function () {
            state.loadedSrc = '';
            loadAndPlayTrack(retryId, { autoplay: true, queueIndex: state.queueIndex });
          }
        });
      }
    }, 10000);
  }

  function clearBufferingTimer() {
    if (state.bufferingTimer) {
      window.clearTimeout(state.bufferingTimer);
      state.bufferingTimer = null;
    }
  }

  function recordRecent(trackId) {
    const tr = getTrackById(trackId);
    if (!tr || !isTrackPlayable(tr) || tr.isSoundTest) return;
    state.recent = [trackId].concat(state.recent.filter(function (id) { return id !== trackId; })).slice(0, 12);
    writeStorage(STORAGE_KEYS.recent, state.recent);
  }

  /* =========================================================================
   * Web Audio Sound Test Generator (renders a calm harmonic chord to PCM WAV)
   * ========================================================================= */
  function encodeWavFromSamples(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  function synthesizeFallbackTone(durationSec, sampleRate) {
    const total = Math.floor(durationSec * sampleRate);
    const samples = new Float32Array(total);
    const freqs = [146.83, 220.0, 293.66, 440.0];
    const gains = [0.22, 0.16, 0.11, 0.05];
    for (let i = 0; i < total; i++) {
      const time = i / sampleRate;
      const env1 = Math.min(1, time / 0.8) * Math.exp(-time * 0.28);
      const env2 = time > 7 ? Math.min(1, (time - 7) / 0.6) * Math.exp(-(time - 7) * 0.35) : 0;
      const fadeOut = time > durationSec - 1.2 ? Math.max(0, (durationSec - time) / 1.2) : 1;
      let val = 0;
      for (let f = 0; f < freqs.length; f++) {
        val += Math.sin(2 * Math.PI * freqs[f] * time) * gains[f];
      }
      samples[i] = val * (env1 + env2 * 0.75) * fadeOut * 0.55;
    }
    return encodeWavFromSamples(samples, sampleRate);
  }

  function ensureSoundTestUrl() {
    if (state.soundTestUrl) {
      return Promise.resolve(state.soundTestUrl);
    }
    const durationSec = 14;
    const sampleRate = 22050;
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;

    if (!OfflineCtx) {
      const blob = synthesizeFallbackTone(durationSec, sampleRate);
      state.soundTestUrl = URL.createObjectURL(blob);
      return Promise.resolve(state.soundTestUrl);
    }

    try {
      const ctx = new OfflineCtx(1, durationSec * sampleRate, sampleRate);
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, 0);
      master.gain.exponentialRampToValueAtTime(0.28, 0.9);
      master.gain.exponentialRampToValueAtTime(0.08, 6.8);
      master.gain.exponentialRampToValueAtTime(0.24, 7.6);
      master.gain.exponentialRampToValueAtTime(0.0001, durationSec - 0.15);
      master.connect(ctx.destination);

      const tones = [
        { freq: 146.83, gain: 0.45 },
        { freq: 220.0, gain: 0.30 },
        { freq: 293.66, gain: 0.18 },
        { freq: 440.0, gain: 0.07 }
      ];
      tones.forEach(function (tone) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(tone.freq, 0);
        g.gain.setValueAtTime(tone.gain, 0);
        osc.connect(g);
        g.connect(master);
        osc.start(0);
        osc.stop(durationSec);
      });

      return ctx.startRendering().then(function (rendered) {
        const channel = rendered.getChannelData(0);
        const blob = encodeWavFromSamples(channel, sampleRate);
        state.soundTestUrl = URL.createObjectURL(blob);
        return state.soundTestUrl;
      }).catch(function () {
        const blob = synthesizeFallbackTone(durationSec, sampleRate);
        state.soundTestUrl = URL.createObjectURL(blob);
        return state.soundTestUrl;
      });
    } catch (_err) {
      const blob = synthesizeFallbackTone(durationSec, sampleRate);
      state.soundTestUrl = URL.createObjectURL(blob);
      return Promise.resolve(state.soundTestUrl);
    }
  }

  /* =========================================================================
   * Real HTML Audio Player Engine
   * ========================================================================= */
  function getCurrentTrack() {
    return getTrackById(state.currentTrackId);
  }

  function getDisplayedPlayerTrack() {
    if (state.route.page === 'track' && state.route.id) {
      return getTrackById(state.route.id);
    }
    if (state.viewingTrackId) {
      const vTrack = getTrackById(state.viewingTrackId);
      if (vTrack) return vTrack;
    }
    return getCurrentTrack() || getTrackById('sound-test') || state.catalogue.tracks[0] || null;
  }

  function setPlaybackRate(rate, announceChange) {
    const activeTrack = getDisplayedPlayerTrack() || getCurrentTrack();
    if (activeTrack && !canAdjustSpeedForTrack(activeTrack) && rate !== 1) {
      showToast(t('speedTalkHint'));
      return;
    }
    state.playbackRate = rate;
    if (els.audio) {
      els.audio.playbackRate = rate;
    }
    if (announceChange) {
      showToast(t('speedLabel') + colonSep() + formatSpeed(rate));
    }
    savePlaybackState();
    updateMediaSessionPosition();
    if (state.route.page === 'player' || state.route.page === 'track') {
      updateFullPlayerDynamic();
    }
  }

  function toggleAutoContinue() {
    state.autoContinue = !state.autoContinue;
    savePlaybackState();
    showToast(state.autoContinue ? t('autoContinueOn') : t('autoContinueOff'));
    if (state.route.page === 'player' || state.route.page === 'track') {
      updateFullPlayerDynamic();
    }
  }

  function findAutoContinueNextTrack(currentTrack) {
    if (!currentTrack || currentTrack.isSoundTest) return null;
    let pool = [];
    if (currentTrack.album) {
      pool = getTracksForAlbum(currentTrack.album).filter(isTrackPlayable);
    }
    if (pool.length <= 1 && currentTrack.group) {
      pool = getTracksForGroup(currentTrack.group).filter(isTrackPlayable);
    }
    if (pool.length <= 1) {
      pool = getPublicTracks().filter(isTrackPlayable);
    }
    const curIdx = pool.findIndex(function (tr) { return tr.id === currentTrack.id; });
    if (curIdx !== -1 && curIdx + 1 < pool.length) {
      return pool[curIdx + 1];
    }
    return null;
  }

  function loadAndPlayTrack(trackId, opts) {
    const options = opts || {};
    const track = getTrackById(trackId);
    if (!track) return;

    if (!isTrackPlayable(track)) {
      if (options.autoplay !== false) {
        showToast(t('recordingUnavailableToast'));
      }
      if (options.openViewer) {
        state.viewingTrackId = track.id;
      }
      return;
    }

    state.viewingTrackId = null;
    state.currentTrackId = track.id;
    recordRecent(track.id);

    /* Ensure only playable tracks enter queue */
    if (options.replaceQueue && Array.isArray(options.replaceQueue)) {
      const validIds = options.replaceQueue.filter(function (id) {
        return isTrackPlayable(getTrackById(id));
      });
      if (validIds.indexOf(track.id) === -1) validIds.unshift(track.id);
      state.originalQueue = validIds.slice();
      state.queue = validIds.slice();
      state.queueIndex = state.queue.indexOf(track.id);
      if (state.shuffle) {
        applyShuffleToUpcoming();
      }
    } else if (typeof options.queueIndex === 'number' && state.queue[options.queueIndex] === track.id) {
      state.queueIndex = options.queueIndex;
    } else if (state.queue.indexOf(track.id) === -1) {
      state.queue.push(track.id);
      state.originalQueue.push(track.id);
      state.queueIndex = state.queue.length - 1;
    } else {
      state.queueIndex = state.queue.indexOf(track.id);
    }

    if (!canAdjustSpeedForTrack(track)) {
      state.playbackRate = 1;
    } else if (options.rate) {
      state.playbackRate = options.rate;
    }

    syncBodyPlayerClasses();
    updateQueueBadge();
    updateDockUI();
    highlightCurrentTrackRows();

    const resolveSrc = track.src === 'webaudio:test-tone'
      ? ensureSoundTestUrl()
      : Promise.resolve(safeMediaSrc(track.src));

    resolveSrc.then(function (resolvedUrl) {
      if (state.currentTrackId !== track.id) return;
      if (!resolvedUrl) {
        state.isPlaying = false;
        updateDockUI();
        showToast(t('audioLoadError'));
        return;
      }

      if (state.loadedSrc !== resolvedUrl || els.audio.getAttribute('src') !== resolvedUrl) {
        state.loadedSrc = resolvedUrl;
        els.audio.src = resolvedUrl;
      } else if (els.audio.ended || (isFinite(els.audio.duration) && els.audio.currentTime >= els.audio.duration - 0.1)) {
        els.audio.currentTime = 0;
      }
      const resumeAt = typeof options.resumeTime === 'number' && options.resumeTime > 0
        ? options.resumeTime
        : (options.useSavedPosition && state.savedPositions[track.id] > 0 ? state.savedPositions[track.id] : 0);
      state.pendingResumeTime = resumeAt;
      if (resumeAt > 0 && els.audio.readyState >= 1) {
        const maxDur = isFinite(els.audio.duration) && els.audio.duration > 0 ? els.audio.duration : resumeAt;
        els.audio.currentTime = Math.min(resumeAt, Math.max(0, maxDur - 1));
        state.pendingResumeTime = 0;
      }
      state.lastDisplayedSecond = -1;
      els.audio.playbackRate = state.playbackRate;
      els.audio.volume = state.muted ? 0 : state.volume;
      updateMediaSession(track);
      savePlaybackState();

      if (options.autoplay === false) {
        state.isPlaying = false;
        updateDockUI();
        if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
        return;
      }

      const playPromise = els.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(function () {
          state.isPlaying = true;
          updateDockUI();
          highlightCurrentTrackRows();
          updateMediaSession(track);
          if (state.route.page === 'player' || state.route.page === 'track') {
            if (options.rerenderPlayer) renderRoute();
            else updateFullPlayerDynamic();
          }
        }).catch(function (err) {
          state.isPlaying = false;
          updateDockUI();
          highlightCurrentTrackRows();
          if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
          if (err && err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
            showToast(t('audioLoadError'));
          }
        });
      }
    });
  }

  function togglePlayPause() {
    const displayed = (state.route.page === 'player' || state.route.page === 'track')
      ? getDisplayedPlayerTrack()
      : getCurrentTrack();

    if (displayed && !isTrackPlayable(displayed)) {
      showToast(t('recordingUnavailableToast'));
      return;
    }

    const track = displayed || getCurrentTrack();
    if (!track) return;

    if (track.id !== state.currentTrackId) {
      loadAndPlayTrack(track.id, { autoplay: true });
      return;
    }

    if (els.audio.paused) {
      if (!els.audio.getAttribute('src')) {
        loadAndPlayTrack(track.id, { autoplay: true, queueIndex: state.queueIndex });
      } else {
        els.audio.play().then(function () {
          state.isPlaying = true;
          updateDockUI();
          highlightCurrentTrackRows();
          updateMediaSession(track);
          if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
        }).catch(function (err) {
          state.isPlaying = false;
          updateDockUI();
          if (err && err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
            showToast(t('audioLoadError'));
          }
        });
      }
    } else {
      els.audio.pause();
      state.isPlaying = false;
      updateDockUI();
      highlightCurrentTrackRows();
      updateMediaSession(track);
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    }
  }

  function findNextPlayableIndex(startIdx, wrap) {
    const len = state.queue.length;
    if (len === 0) return -1;
    for (let i = startIdx; i < len; i++) {
      if (isTrackPlayable(getTrackById(state.queue[i]))) return i;
    }
    if (wrap) {
      for (let j = 0; j < Math.min(startIdx, len); j++) {
        if (isTrackPlayable(getTrackById(state.queue[j]))) return j;
      }
    }
    return -1;
  }

  function findPrevPlayableIndex(startIdx, wrap) {
    const len = state.queue.length;
    if (len === 0) return -1;
    for (let i = startIdx; i >= 0; i--) {
      if (isTrackPlayable(getTrackById(state.queue[i]))) return i;
    }
    if (wrap) {
      for (let j = len - 1; j > Math.max(startIdx, -1); j--) {
        if (isTrackPlayable(getTrackById(state.queue[j]))) return j;
      }
    }
    return -1;
  }

  function playNextTrack(fromEnded) {
    if (fromEnded && state.sleepMode === 'end') {
      cancelSleepTimer(false);
      els.audio.pause();
      state.isPlaying = false;
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
      showToast(t('sleepPaused'));
      return;
    }
    const current = getCurrentTrack();
    if (fromEnded && state.repeat === 'one' && current && isTrackPlayable(current)) {
      els.audio.currentTime = 0;
      els.audio.play().catch(function () {});
      return;
    }
    if (state.queue.length === 0) return;

    const wrap = state.repeat === 'all';
    const nextPlayable = findNextPlayableIndex(state.queueIndex + 1, wrap);

    if (fromEnded) {
      if (nextPlayable !== -1 && (state.autoContinue || state.repeat === 'all')) {
        loadAndPlayTrack(state.queue[nextPlayable], { queueIndex: nextPlayable, autoplay: true, rerenderPlayer: true });
        if (state.route.page === 'track') navigate('#player');
      } else if (state.autoContinue && state.repeat === 'off') {
        const autoNext = findAutoContinueNextTrack(current);
        if (autoNext) {
          state.queue.push(autoNext.id);
          state.originalQueue.push(autoNext.id);
          loadAndPlayTrack(autoNext.id, { queueIndex: state.queue.length - 1, autoplay: true, rerenderPlayer: true });
          if (state.route.page === 'track') navigate('#player');
        } else {
          els.audio.pause();
          state.isPlaying = false;
          savePlaybackState();
          updateDockUI();
          highlightCurrentTrackRows();
          if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
        }
      } else {
        els.audio.pause();
        state.isPlaying = false;
        savePlaybackState();
        updateDockUI();
        highlightCurrentTrackRows();
        if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
      }
      return;
    }

    if (nextPlayable !== -1) {
      loadAndPlayTrack(state.queue[nextPlayable], { queueIndex: nextPlayable, autoplay: true, rerenderPlayer: true });
      if (state.route.page === 'track') navigate('#player');
      return;
    }

    showToast(t('endOfQueue'));
  }

  function playPreviousTrack() {
    if (els.audio && !els.audio.paused && els.audio.currentTime > 3) {
      els.audio.currentTime = 0;
      updateTimeDisplays(true);
      return;
    }
    if (state.queue.length === 0) return;
    const wrap = state.repeat === 'all';
    const prevPlayable = findPrevPlayableIndex(state.queueIndex - 1, wrap);
    if (prevPlayable !== -1) {
      loadAndPlayTrack(state.queue[prevPlayable], { queueIndex: prevPlayable, autoplay: true, rerenderPlayer: true });
      if (state.route.page === 'track') navigate('#player');
    } else if (els.audio && isTrackPlayable(getCurrentTrack())) {
      els.audio.currentTime = 0;
      updateTimeDisplays(true);
    }
  }

  function seekToSeconds(sec) {
    const track = getCurrentTrack();
    if (!track || !isTrackPlayable(track)) return;
    const dur = isFinite(els.audio.duration) && els.audio.duration > 0 ? els.audio.duration : (track.seconds || 0);
    if (!dur) return;
    const clamped = Math.max(0, Math.min(dur, sec));
    els.audio.currentTime = clamped;
    updateTimeDisplays(true);
    updateMediaSessionPosition();
    savePlaybackState();
  }

  function seekByDelta(delta) {
    seekToSeconds((els.audio.currentTime || 0) + delta);
  }

  function applyShuffleToUpcoming() {
    if (state.queue.length <= 2) return;
    const head = state.queue.slice(0, state.queueIndex + 1);
    const tail = state.queue.slice(state.queueIndex + 1);
    for (let i = tail.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = tail[i];
      tail[i] = tail[j];
      tail[j] = tmp;
    }
    state.queue = head.concat(tail);
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    if (state.shuffle) {
      applyShuffleToUpcoming();
    } else if (state.originalQueue.length > 0) {
      const curId = state.currentTrackId;
      state.queue = state.originalQueue.slice();
      state.queueIndex = Math.max(0, state.queue.indexOf(curId));
    }
    savePlaybackState();
    updateDockUI();
    if (state.activeDialog === 'queue') renderQueueDrawer();
    if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
  }

  function cycleRepeat() {
    const modes = ['off', 'all', 'one'];
    const idx = modes.indexOf(state.repeat);
    state.repeat = modes[(idx + 1) % modes.length];
    savePlaybackState();
    updateDockUI();
    if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    const labelKey = state.repeat === 'off' ? 'repeatOff' : (state.repeat === 'all' ? 'repeatAll' : 'repeatOne');
    showToast(t(labelKey));
  }

  function setVolume(val) {
    const clamped = Math.max(0, Math.min(1, Number(val)));
    state.volume = clamped;
    if (clamped > 0 && state.muted) state.muted = false;
    els.audio.volume = state.muted ? 0 : state.volume;
    writeStorage(STORAGE_KEYS.volume, state.volume);
    updateDockUI();
    if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
  }

  function toggleMute() {
    state.muted = !state.muted;
    els.audio.volume = state.muted ? 0 : state.volume;
    updateDockUI();
    if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
  }

  /* Queue Operations (playable tracks only) */
  function addToQueue(trackId) {
    const tr = getTrackById(trackId);
    if (!tr || !isTrackPlayable(tr)) {
      showToast(t('recordingUnavailableToast'));
      return;
    }
    state.queue.push(trackId);
    state.originalQueue.push(trackId);
    savePlaybackState();
    updateQueueBadge();
    if (state.activeDialog === 'queue') renderQueueDrawer();
    showToast(t('addedToQueue'));
  }

  function playNextInQueue(trackId) {
    const tr = getTrackById(trackId);
    if (!tr || !isTrackPlayable(tr)) {
      showToast(t('recordingUnavailableToast'));
      return;
    }
    const insertAt = state.queueIndex >= 0 ? state.queueIndex + 1 : 0;
    state.queue.splice(insertAt, 0, trackId);
    state.originalQueue.splice(insertAt, 0, trackId);
    savePlaybackState();
    updateQueueBadge();
    if (state.activeDialog === 'queue') renderQueueDrawer();
    showToast(t('willPlayNext'));
  }

  function removeFromQueue(index) {
    if (index < 0 || index >= state.queue.length) return;
    const wasCurrent = index === state.queueIndex;
    const wasPlaying = state.isPlaying;
    const removedId = state.queue[index];
    state.queue.splice(index, 1);
    const origIdx = state.originalQueue.indexOf(removedId);
    if (origIdx !== -1) state.originalQueue.splice(origIdx, 1);

    if (index < state.queueIndex) {
      state.queueIndex -= 1;
    } else if (wasCurrent) {
      const nextPlayableIdx = findNextPlayableIndex(Math.min(index, state.queue.length - 1), true);
      if (nextPlayableIdx !== -1) {
        const nextId = state.queue[nextPlayableIdx];
        state.queueIndex = nextPlayableIdx;
        loadAndPlayTrack(nextId, { queueIndex: nextPlayableIdx, autoplay: wasPlaying, rerenderPlayer: true });
      } else {
        els.audio.pause();
        els.audio.removeAttribute('src');
        els.audio.load();
        state.loadedSrc = '';
        state.currentTrackId = null;
        state.queueIndex = -1;
        state.isPlaying = false;
        clearMediaSession();
        syncBodyPlayerClasses();
        updateDockUI();
        highlightCurrentTrackRows();
        if (state.route.page === 'player') renderRoute();
      }
    }

    savePlaybackState();
    updateQueueBadge();
    const nextFocusIdx = state.queue.length > 0 ? Math.min(index, state.queue.length - 1) : -1;
    renderQueueDrawer(nextFocusIdx >= 0 ? { action: 'queue-remove', index: nextFocusIdx } : null);
  }

  function moveQueueItem(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.queue.length) return;
    const item = state.queue[index];
    state.queue.splice(index, 1);
    state.queue.splice(target, 0, item);
    if (!state.shuffle) {
      state.originalQueue = state.queue.slice();
    }
    if (state.queueIndex === index) {
      state.queueIndex = target;
    } else if (index < state.queueIndex && target >= state.queueIndex) {
      state.queueIndex -= 1;
    } else if (index > state.queueIndex && target <= state.queueIndex) {
      state.queueIndex += 1;
    }
    savePlaybackState();
    renderQueueDrawer({ action: delta < 0 ? 'queue-up' : 'queue-down', index: target });
  }

  function clearQueue() {
    if (state.queue.length === 0) return;
    const snapshot = {
      queue: state.queue.slice(),
      originalQueue: state.originalQueue.slice(),
      queueIndex: state.queueIndex,
      currentTrackId: state.currentTrackId,
      currentTime: els.audio && isFinite(els.audio.currentTime) ? els.audio.currentTime : 0,
      wasPlaying: state.isPlaying
    };
    state.undoQueueSnapshot = snapshot;

    const current = state.currentTrackId;
    if (state.queue.length > 1 && current && isTrackPlayable(getTrackById(current))) {
      state.queue = [current];
      state.originalQueue = [current];
      state.queueIndex = 0;
    } else {
      if (els.audio) {
        els.audio.pause();
        els.audio.removeAttribute('src');
        els.audio.load();
      }
      state.loadedSrc = '';
      state.currentTrackId = null;
      state.queue = [];
      state.originalQueue = [];
      state.queueIndex = -1;
      state.isPlaying = false;
      state.isLoading = false;
      clearMediaSession();
      syncBodyPlayerClasses();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player') renderRoute();
    }
    savePlaybackState();
    updateQueueBadge();
    renderQueueDrawer();
    showToast(t('queueCleared'), {
      duration: 5000,
      actionLabel: t('undo'),
      onAction: function () {
        if (!state.undoQueueSnapshot) return;
        const snap = state.undoQueueSnapshot;
        state.undoQueueSnapshot = null;
        state.queue = snap.queue.slice();
        state.originalQueue = snap.originalQueue.slice();
        state.queueIndex = snap.queueIndex;
        if (snap.currentTrackId && state.currentTrackId !== snap.currentTrackId) {
          loadAndPlayTrack(snap.currentTrackId, {
            queueIndex: snap.queueIndex,
            autoplay: snap.wasPlaying,
            resumeTime: snap.currentTime,
            rerenderPlayer: true
          });
        } else {
          savePlaybackState();
          updateQueueBadge();
          updateDockUI();
        }
        if (state.activeDialog === 'queue') renderQueueDrawer();
        showToast(t('queueRestored'));
      }
    });
  }

  function updateQueueBadge() {
    if (els.sidebarQueueCount) {
      els.sidebarQueueCount.textContent = String(state.queue.length);
      els.sidebarQueueCount.hidden = state.queue.length === 0;
    }
  }

  /* Sleep Timer with live badges in both Full Player and Mini Dock */
  function getSleepDisplayText() {
    if (state.sleepMode === 'off') return '';
    if (state.sleepMode === 'end') return t('sleepEnd');
    if (state.sleepEndsAt) {
      const remSec = Math.max(0, Math.ceil((state.sleepEndsAt - Date.now()) / 1000));
      return formatTime(remSec);
    }
    return '';
  }

  function updateSleepBadges() {
    const text = getSleepDisplayText();
    const show = Boolean(text);

    const fullBadge = document.getElementById('sleep-countdown');
    if (fullBadge) {
      fullBadge.hidden = !show;
      fullBadge.textContent = text;
    }
    const sleepTriggerLabel = document.getElementById('full-sleep-trigger-label');
    if (sleepTriggerLabel) {
      sleepTriggerLabel.textContent = show ? text : t('sleepShort');
    }
    const sleepTriggerBtn = document.getElementById('full-sleep-btn');
    if (sleepTriggerBtn) {
      sleepTriggerBtn.classList.toggle('is-active', show);
    }
    if (els.miniSleepBadge) {
      els.miniSleepBadge.hidden = !show;
      els.miniSleepBadge.textContent = text;
    }
    if (els.miniSleepBadgeMobile) {
      els.miniSleepBadgeMobile.hidden = !show;
      els.miniSleepBadgeMobile.textContent = text;
    }
  }

  function setSleepTimer(mode) {
    cancelSleepTimer(false);
    state.sleepMode = mode;
    if (mode === 'off') {
      showToast(t('sleepCancelled'));
      updateSleepBadges();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
      return;
    }
    if (mode === 'end') {
      showToast(t('sleepSet'));
      updateSleepBadges();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
      return;
    }
    const mins = Number(mode);
    if (!mins) return;
    state.sleepEndsAt = Date.now() + mins * 60 * 1000;
    state.sleepIntervalId = window.setInterval(function () {
      const remaining = state.sleepEndsAt - Date.now();
      if (remaining <= 5000 && !state.sleepFadeIntervalId && els.audio && !els.audio.paused) {
        const startVol = state.muted ? 0 : state.volume;
        const fadeStart = Date.now();
        const fadeDur = Math.max(200, remaining);
        state.sleepFadeIntervalId = window.setInterval(function () {
          const frac = Math.max(0, 1 - (Date.now() - fadeStart) / fadeDur);
          if (els.audio) els.audio.volume = startVol * frac;
          if (frac <= 0) {
            window.clearInterval(state.sleepFadeIntervalId);
            state.sleepFadeIntervalId = null;
          }
        }, 100);
      }
      if (remaining <= 0) {
        if (els.audio) {
          els.audio.pause();
        }
        cancelSleepTimer(false);
        if (els.audio) {
          els.audio.volume = state.muted ? 0 : state.volume;
        }
        state.isPlaying = false;
        savePlaybackState();
        updateDockUI();
        highlightCurrentTrackRows();
        showToast(t('sleepPaused'));
        if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
      } else {
        updateSleepBadges();
      }
    }, 1000);
    showToast(t('sleepSet'));
    updateSleepBadges();
    if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
  }

  function cancelSleepTimer(announceOff) {
    if (state.sleepIntervalId) {
      window.clearInterval(state.sleepIntervalId);
      state.sleepIntervalId = null;
    }
    if (state.sleepFadeIntervalId) {
      window.clearInterval(state.sleepFadeIntervalId);
      state.sleepFadeIntervalId = null;
      if (els.audio) els.audio.volume = state.muted ? 0 : state.volume;
    }
    state.sleepEndsAt = null;
    state.sleepMode = 'off';
    updateSleepBadges();
    if (announceOff) showToast(t('sleepCancelled'));
  }

  /* Media Session API (Lock Screen Controls) */
  function absoluteAssetUrl(fileName) {
    try {
      return new URL(assetUrl(fileName), window.location.href).href;
    } catch (_e) {
      return assetUrl(fileName);
    }
  }

  function clearMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
    } catch (_e) {}
  }

  function updateMediaSession(track) {
    if (!('mediaSession' in navigator)) return;
    if (!track) {
      clearMediaSession();
      return;
    }
    try {
      const group = getGroupById(track.group);
      const album = getAlbumById(track.album);
      navigator.mediaSession.metadata = new MediaMetadata({
        title: getLocalizedTitle(track),
        artist: track.singer || (group ? getLocalizedTitle(group) : getAppName()),
        album: album ? getLocalizedTitle(album) : getAppName(),
        artwork: [
          { src: absoluteAssetUrl('icon-192.png'), sizes: '192x192', type: 'image/png' },
          { src: absoluteAssetUrl('icon-512.png'), sizes: '512x512', type: 'image/png' }
        ]
      });
      navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused';
      updateMediaSessionPosition();
    } catch (_e) {}
  }

  function updateMediaSessionPosition() {
    if (!('mediaSession' in navigator) || typeof navigator.mediaSession.setPositionState !== 'function') return;
    try {
      const dur = els.audio.duration;
      if (isFinite(dur) && dur > 0) {
        navigator.mediaSession.setPositionState({
          duration: dur,
          playbackRate: els.audio.playbackRate || 1,
          position: Math.min(dur, els.audio.currentTime || 0)
        });
      }
    } catch (_e) {}
  }

  function setupMediaSessionHandlers() {
    if (!('mediaSession' in navigator)) return;
    const handlers = [
      ['play', function () { if (!state.isPlaying) togglePlayPause(); }],
      ['pause', function () { if (state.isPlaying) togglePlayPause(); }],
      ['previoustrack', function () { playPreviousTrack(); }],
      ['nexttrack', function () { playNextTrack(false); }],
      ['seekbackward', function (d) { seekByDelta(-(d && d.seekOffset ? d.seekOffset : 15)); }],
      ['seekforward', function (d) { seekByDelta(d && d.seekOffset ? d.seekOffset : 15); }],
      ['seekto', function (d) { if (d && typeof d.seekTime === 'number') seekToSeconds(d.seekTime); }],
      ['stop', function () {
        if (els.audio) {
          els.audio.pause();
          els.audio.currentTime = 0;
        }
        state.isPlaying = false;
        clearMediaSession();
        savePlaybackState();
        updateDockUI();
      }]
    ];
    handlers.forEach(function (pair) {
      try {
        navigator.mediaSession.setActionHandler(pair[0], pair[1]);
      } catch (_e) {}
    });
  }

  /* =========================================================================
   * Mini Dock & Full Player Live Sync (in-place updates, preserves focus)
   * ========================================================================= */
  function updateTimeDisplays(force) {
    const track = getCurrentTrack();
    const playable = isTrackPlayable(track);
    const cur = playable ? (els.audio.currentTime || 0) : 0;
    const dur = playable && isFinite(els.audio.duration) && els.audio.duration > 0
      ? els.audio.duration
      : (track && track.seconds ? track.seconds : 0);
    const wholeCur = Math.floor(cur);
    const secondChanged = force === true || wholeCur !== state.lastDisplayedSecond;
    if (!secondChanged) return;
    state.lastDisplayedSecond = wholeCur;

    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    const spokenSeek = formatSpokenDuration(cur) + ' ' + t('srOf') + ' ' + formatSpokenDuration(dur);

    if (els.miniProgressFill) els.miniProgressFill.style.width = pct + '%';
    if (els.miniTimeCurrent) els.miniTimeCurrent.textContent = formatTime(cur);
    if (els.miniTimeTotal) els.miniTimeTotal.textContent = formatTime(dur);
    if (els.miniSeek) {
      els.miniSeek.max = dur > 0 ? String(dur) : '100';
      els.miniSeek.value = String(cur);
      els.miniSeek.disabled = !playable;
      els.miniSeek.setAttribute('aria-valuetext', spokenSeek);
      setRangeVisualProgress(els.miniSeek);
    }

    const fullSeek = document.getElementById('full-player-seek');
    const fullCur = document.getElementById('full-time-current');
    const fullTot = document.getElementById('full-time-total');
    if (fullSeek) {
      const displayed = getDisplayedPlayerTrack();
      const sameTrack = Boolean(displayed && track && displayed.id === track.id);
      const dispPlayable = isTrackPlayable(displayed);
      const dCur = sameTrack && dispPlayable ? cur : 0;
      const dDur = sameTrack && dispPlayable ? dur : (displayed && displayed.seconds ? displayed.seconds : 0);
      fullSeek.max = dDur > 0 ? String(dDur) : '100';
      fullSeek.value = String(dCur);
      fullSeek.disabled = !dispPlayable || !sameTrack;
      fullSeek.setAttribute('aria-valuetext', formatSpokenDuration(dCur) + ' ' + t('srOf') + ' ' + formatSpokenDuration(dDur));
      setRangeVisualProgress(fullSeek);
      if (fullCur) fullCur.textContent = formatTime(dCur);
      if (fullTot) fullTot.textContent = formatTime(dDur);
    }
  }

  function syncPlayerPopovers(focusOpened) {
    const speedPop = document.getElementById('player-speed-popover');
    const sleepPop = document.getElementById('player-sleep-popover');
    const speedBtn = document.getElementById('full-speed-btn');
    const sleepBtn = document.getElementById('full-sleep-btn');
    if (speedPop) speedPop.hidden = state.openPlayerPopover !== 'speed';
    if (sleepPop) sleepPop.hidden = state.openPlayerPopover !== 'sleep';
    if (speedBtn) speedBtn.setAttribute('aria-expanded', state.openPlayerPopover === 'speed' ? 'true' : 'false');
    if (sleepBtn) sleepBtn.setAttribute('aria-expanded', state.openPlayerPopover === 'sleep' ? 'true' : 'false');
    if (focusOpened) {
      const activePop = state.openPlayerPopover === 'speed' ? speedPop : (state.openPlayerPopover === 'sleep' ? sleepPop : null);
      if (activePop && !activePop.hidden) {
        const opt = activePop.querySelector('button[aria-pressed="true"]:not([disabled])') || activePop.querySelector('button:not([disabled])');
        if (opt) opt.focus();
      }
    }
  }

  function updateFullPlayerDynamic() {
    const displayed = getDisplayedPlayerTrack();
    const current = getCurrentTrack();
    const sameTrack = Boolean(displayed && current && displayed.id === current.id);
    const playable = isTrackPlayable(displayed);
    const playingThis = sameTrack && state.isPlaying;
    const loadingThis = sameTrack && state.isLoading;

    const fullPlayerEl = document.querySelector('.full-player');
    if (fullPlayerEl) {
      fullPlayerEl.setAttribute('data-state', loadingThis ? 'loading' : (playingThis ? 'playing' : 'paused'));
    }

    const fullLogoEl = document.getElementById('full-player-logo-svg');
    if (fullLogoEl) {
      fullLogoEl.setAttribute('data-state', playingThis ? 'playing' : 'paused');
    }

    const fullPlay = document.getElementById('full-play-btn');
    if (fullPlay) {
      fullPlay.innerHTML = playingThis ? ICONS.pause : ICONS.play;
      fullPlay.setAttribute('aria-label', playingThis ? t('pause') : t('play'));
      fullPlay.classList.toggle('is-unavailable', !playable);
      fullPlay.disabled = !playable;
    }

    const disablePrevNext = (!playable && !sameTrack) || state.queue.length === 0;
    const fullPrev = document.getElementById('full-prev-btn');
    const fullNext = document.getElementById('full-next-btn');
    if (fullPrev) fullPrev.disabled = disablePrevNext;
    if (fullNext) fullNext.disabled = disablePrevNext;

    const skipDisabled = !playable || !sameTrack;
    const fullSkipBack = document.getElementById('full-skip-back-btn');
    const fullSkipFwd = document.getElementById('full-skip-fwd-btn');
    if (fullSkipBack) fullSkipBack.disabled = skipDisabled;
    if (fullSkipFwd) fullSkipFwd.disabled = skipDisabled;

    const fullShuffle = document.getElementById('full-shuffle-btn');
    if (fullShuffle) {
      fullShuffle.setAttribute('aria-pressed', state.shuffle ? 'true' : 'false');
      fullShuffle.classList.toggle('is-active', state.shuffle);
      fullShuffle.setAttribute('aria-label', t('shuffle'));
    }

    const fullRepeat = document.getElementById('full-repeat-btn');
    if (fullRepeat) {
      fullRepeat.innerHTML = state.repeat === 'one' ? ICONS.repeatOne : ICONS.repeat;
      fullRepeat.classList.toggle('is-active', state.repeat !== 'off');
      fullRepeat.setAttribute('aria-label', t(state.repeat === 'off' ? 'repeatOff' : (state.repeat === 'all' ? 'repeatAll' : 'repeatOne')));
    }

    const fullMute = document.getElementById('full-mute-btn');
    if (fullMute) {
      fullMute.innerHTML = state.muted || state.volume === 0 ? ICONS.volumeMute : ICONS.volume;
      fullMute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
      fullMute.setAttribute('aria-label', state.muted ? t('unmute') : t('mute'));
    }

    const fullVol = document.getElementById('full-volume');
    if (fullVol) {
      const volVal = state.muted ? 0 : state.volume;
      fullVol.value = String(volVal);
      fullVol.setAttribute('aria-valuetext', Math.round(volVal * 100) + '%');
      setRangeVisualProgress(fullVol);
    }

    const allowSpeed = canAdjustSpeedForTrack(displayed);
    const speedTriggerLabel = document.getElementById('full-speed-trigger-label');
    if (speedTriggerLabel) {
      speedTriggerLabel.textContent = formatSpeed(allowSpeed ? state.playbackRate : 1);
    }
    const speedBtn = document.getElementById('full-speed-btn');
    if (speedBtn) {
      speedBtn.hidden = !allowSpeed;
      speedBtn.classList.toggle('is-active', allowSpeed && state.playbackRate !== 1);
    }
    if (!allowSpeed && state.openPlayerPopover === 'speed') {
      state.openPlayerPopover = null;
    }

    const autoBtn = document.getElementById('full-auto-continue-btn');
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', state.autoContinue ? 'true' : 'false');
      autoBtn.classList.toggle('is-active', state.autoContinue);
    }

    const wordsBtn = document.getElementById('full-words-btn');
    if (wordsBtn) {
      wordsBtn.hidden = !getTrackWords(displayed);
    }

    document.querySelectorAll('[data-speed]').forEach(function (btn) {
      const sp = Number(btn.getAttribute('data-speed'));
      const effectiveRate = allowSpeed ? state.playbackRate : 1;
      btn.setAttribute('aria-pressed', sp === effectiveRate ? 'true' : 'false');
      btn.disabled = !allowSpeed && sp !== 1;
    });

    document.querySelectorAll('[data-sleep]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-sleep') === state.sleepMode ? 'true' : 'false');
    });

    syncPlayerPopovers(false);
    updateSleepBadges();
    syncFavouriteButtons();
    updateTimeDisplays(true);
  }

  function updateDockUI() {
    const track = getCurrentTrack();
    const playable = isTrackPlayable(track);

    syncBodyPlayerClasses();

    if (els.playerDock) {
      els.playerDock.setAttribute('data-theme', getThemeForItem(track));
      els.playerDock.setAttribute('data-state', state.isLoading ? 'loading' : (state.isPlaying ? 'playing' : 'paused'));
    }
    if (els.miniRingSlot) {
      if (state.isLoading) {
        els.miniRingSlot.innerHTML = renderRingLoaderSvg();
      } else if (state.isPlaying) {
        els.miniRingSlot.innerHTML = RING_INDICATOR_SVG;
      } else {
        els.miniRingSlot.innerHTML = '';
      }
    }

    if (track) {
      const group = getGroupById(track.group);
      els.miniCover.src = safeCover(track.cover);
      els.miniTitle.textContent = getLocalizedTitle(track);
      els.miniOpenPlayer.setAttribute('aria-label', t('openPlayer') + colonSep() + getLocalizedTitle(track));
      if (!playable) {
        els.miniSubtitle.textContent = t('recordingToBeAdded');
      } else if (state.isLoading) {
        els.miniSubtitle.textContent = t('loadingAudio');
      } else if (track.isSoundTest) {
        els.miniSubtitle.textContent = t('soundTestBadge');
      } else {
        els.miniSubtitle.textContent = group ? getLocalizedTitle(group) : t('readyToListen');
      }
    } else {
      els.miniCover.src = assetUrl('app_icon.svg');
      els.miniTitle.textContent = getAppName();
      els.miniSubtitle.textContent = t('readyToListen');
      els.miniOpenPlayer.setAttribute('aria-label', t('openPlayer'));
    }

    els.miniPlayBtn.innerHTML = state.isPlaying ? ICONS.pause : ICONS.play;
    els.miniPlayBtn.setAttribute('aria-label', state.isPlaying ? t('pause') : t('play'));
    els.miniPlayBtn.classList.toggle('is-unavailable', !playable);

    els.miniShuffleBtn.setAttribute('aria-pressed', state.shuffle ? 'true' : 'false');
    els.miniShuffleBtn.classList.toggle('is-active', state.shuffle);
    els.miniShuffleBtn.setAttribute('aria-label', t('shuffle'));

    els.miniRepeatBtn.innerHTML = state.repeat === 'one' ? ICONS.repeatOne : ICONS.repeat;
    els.miniRepeatBtn.classList.toggle('is-active', state.repeat !== 'off');
    els.miniRepeatBtn.setAttribute('aria-label', t(state.repeat === 'off' ? 'repeatOff' : (state.repeat === 'all' ? 'repeatAll' : 'repeatOne')));

    const fav = track ? isFavourite(track.id) : false;
    els.miniFavBtn.innerHTML = fav ? ICONS.heartFilled : ICONS.heart;
    els.miniFavBtn.setAttribute('aria-pressed', fav ? 'true' : 'false');
    els.miniFavBtn.setAttribute('aria-label', fav ? t('favouriteRemove') : t('favouriteAdd'));
    els.miniFavBtn.classList.toggle('is-active', fav);

    const volVal = state.muted ? 0 : state.volume;
    els.miniMuteBtn.innerHTML = volVal === 0 ? ICONS.volumeMute : ICONS.volume;
    els.miniMuteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    els.miniMuteBtn.setAttribute('aria-label', state.muted ? t('unmute') : t('mute'));
    els.miniVolume.value = String(volVal);
    els.miniVolume.setAttribute('aria-valuetext', Math.round(volVal * 100) + '%');
    setRangeVisualProgress(els.miniVolume);

    updateSleepBadges();
    updateTimeDisplays(true);
  }

  function highlightCurrentTrackRows() {
    document.querySelectorAll('.track-row[data-track-id]').forEach(function (row) {
      const id = row.getAttribute('data-track-id');
      const tr = getTrackById(id);
      const isCur = id === state.currentTrackId;
      const playing = isCur && state.isPlaying;
      const loading = isCur && state.isLoading;
      row.classList.toggle('is-current', isCur);
      row.setAttribute('data-playing', playing ? 'true' : 'false');
      row.setAttribute('data-loading', loading ? 'true' : 'false');
      const btn = row.querySelector('button[data-action="play-track"]');
      if (btn) {
        btn.innerHTML = playing ? ICONS.pause : ICONS.play;
        btn.setAttribute('aria-label', (playing ? t('pause') : t('play')) + (tr ? ' ' + getLocalizedTitle(tr) : ''));
      }
      const slot = row.querySelector('.track-ring-slot');
      if (slot) {
        if (loading) {
          slot.innerHTML = renderRingLoaderSvg();
        } else if (isCur) {
          slot.innerHTML = RING_INDICATOR_SVG;
        } else {
          slot.innerHTML = '';
        }
      }
    });
  }

  /* =========================================================================
   * Dual-Mode Routing (Clean /en/ /fr/ /ar/ URLs on static host + #hash on file://)
   * ========================================================================= */
  function parseQueryString(qs) {
    const params = {};
    if (!qs) return params;
    qs.replace(/^\?/, '').split('&').forEach(function (pair) {
      if (!pair) return;
      const eqIdx = pair.indexOf('=');
      const k = safeDecode(eqIdx === -1 ? pair : pair.slice(0, eqIdx));
      const v = safeDecode(eqIdx === -1 ? '' : pair.slice(eqIdx + 1));
      if (!k) return;
      if (params[k]) {
        if (Array.isArray(params[k])) params[k].push(v);
        else params[k] = [params[k], v];
      } else {
        params[k] = v;
      }
    });
    return params;
  }

  function parseHashString(hashStr) {
    const raw = (hashStr || '#home').replace(/^#/, '');
    const parts = raw.split('?');
    const pathParts = parts[0].split('/').filter(Boolean);
    const page = pathParts[0] || 'home';
    const id = pathParts[1] ? safeDecode(pathParts[1]) : null;
    const params = parseQueryString(parts[1] || '');
    return { page: page, id: id, params: params };
  }

  function parseHash() {
    return parseHashString(window.location.hash || '#home');
  }

  function parseSeoRouteSegments(segments, params) {
    const rest = Array.isArray(segments) ? segments : [];
    const p = params || {};
    if (rest.length === 0) return { page: 'home', id: null, params: p };
    if (rest[0] === 'browse') return { page: 'browse', id: null, params: p };
    if (rest[0] === 'collections' && rest[1]) {
      const merged = Object.assign({ group: safeDecode(rest[1]) }, p);
      return { page: 'browse', id: null, params: merged };
    }
    if (rest[0] === 'albums' && rest[1]) return { page: 'album', id: safeDecode(rest[1]), params: p };
    if (rest[0] === 'recordings' && rest[1]) return { page: 'track', id: safeDecode(rest[1]), params: p };
    if (rest[0] === 'videos' && rest[1] === 'ensembles' && rest[2]) return { page: 'ensemble', id: safeDecode(rest[2]), params: p };
    if (rest[0] === 'videos' && rest[1]) return { page: 'video', id: safeDecode(rest[1]), params: p };
    if (rest[0] === 'videos') return { page: 'videos', id: null, params: p };
    if (rest[0] === 'talks') return { page: 'talks', id: null, params: p };
    if (rest[0] === 'history') return { page: 'history', id: rest[1] ? safeDecode(rest[1]) : null, params: p };
    if (rest[0] === 'about') return { page: 'about', id: null, params: p };
    if (rest[0] === 'search') return { page: 'search', id: null, params: p };
    if (rest[0] === 'favourites') return { page: 'favourites', id: null, params: p };
    return { page: 'notfound', id: null, params: p };
  }

  function serializeQueryParams(params) {
    if (!params) return '';
    const pairs = [];
    Object.keys(params).forEach(function (k) {
      const val = params[k];
      if (val === undefined || val === null || val === '') return;
      if (Array.isArray(val)) {
        val.forEach(function (v) {
          if (v) pairs.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
        });
      } else {
        pairs.push(encodeURIComponent(k) + '=' + encodeURIComponent(val));
      }
    });
    return pairs.length ? '?' + pairs.join('&') : '';
  }

  function routeToCleanPath(lang, routeObj) {
    const l = (lang === 'en' || lang === 'fr' || lang === 'ar') ? lang : CONFIG.defaultLang;
    const base = SITE_BASE_PATH + l + '/';
    if (!routeObj || routeObj.page === 'home') return base;
    if (routeObj.page === 'browse') {
      const p = routeObj.params || {};
      const keys = Object.keys(p).filter(function (k) { return p[k] !== undefined && p[k] !== null && p[k] !== ''; });
      if (keys.length === 1 && keys[0] === 'group' && !Array.isArray(p.group)) {
        if (p.group === 'sufi-talks') return base + 'talks/';
        return base + 'collections/' + encodeURIComponent(p.group) + '/';
      }
      return base + 'browse/' + serializeQueryParams(p);
    }
    if (routeObj.page === 'album' && routeObj.id) return base + 'albums/' + encodeURIComponent(routeObj.id) + '/';
    if (routeObj.page === 'track' && routeObj.id) return base + 'recordings/' + encodeURIComponent(routeObj.id) + '/';
    if (routeObj.page === 'videos') return base + 'videos/' + serializeQueryParams(routeObj.params);
    if (routeObj.page === 'ensemble' && routeObj.id) return base + 'videos/ensembles/' + encodeURIComponent(routeObj.id) + '/';
    if (routeObj.page === 'video' && routeObj.id) return base + 'videos/' + encodeURIComponent(routeObj.id) + '/';
    if (routeObj.page === 'talks') return base + 'talks/';
    if (routeObj.page === 'history') return routeObj.id ? base + 'history/' + encodeURIComponent(routeObj.id) + '/' : base + 'history/';
    if (routeObj.page === 'about') return base + 'about/';
    if (routeObj.page === 'search') return base + 'search/';
    if (routeObj.page === 'favourites') return base + 'favourites/';
    return base;
  }

  function routeHref(hashStr) {
    if (!IS_STATIC_SITE_MODE) return hashStr;
    if (hashStr === '#player' || hashStr.indexOf('#playlist/') === 0) return hashStr;
    return routeToCleanPath(state.lang, parseHashString(hashStr));
  }

  function parseCurrentLocation() {
    if (IS_STATIC_SITE_MODE) {
      if (window.location.hash === '#player') {
        return { page: 'player', id: null, params: {} };
      }
      if (window.location.hash && window.location.hash.indexOf('#playlist/') === 0) {
        return parseHash();
      }
      if (window.location.hash && window.location.hash.length > 1) {
        const legacy = parseHash();
        const cleanUrl = routeToCleanPath(state.lang, legacy);
        try { window.history.replaceState(null, '', cleanUrl); } catch (_e) {}
        return legacy;
      }
      let relPath = window.location.pathname;
      if (SITE_BASE_PATH !== '/' && relPath.indexOf(SITE_BASE_PATH) === 0) {
        relPath = relPath.slice(SITE_BASE_PATH.length);
      }
      const parts = relPath.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
      const hasLang = parts[0] === 'en' || parts[0] === 'fr' || parts[0] === 'ar';
      if (hasLang && parts[0] !== state.lang) {
        state.lang = parts[0];
        document.documentElement.lang = state.lang === 'en' ? 'en-GB' : state.lang;
        document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
        state.navBuilt = false;
      }
      const rest = hasLang ? parts.slice(1) : parts;
      return parseSeoRouteSegments(rest, parseQueryString(window.location.search));
    }

    /* On file:// opening of a static page from samaa_site, respect data-seo-route when hash is empty. */
    if (!window.location.hash && document.documentElement.getAttribute('data-seo-route') !== null) {
      const seoRoute = (document.documentElement.getAttribute('data-seo-route') || '').replace(/^\/+|\/+$/g, '');
      const segments = seoRoute ? seoRoute.split('/').filter(Boolean) : [];
      return parseSeoRouteSegments(segments, {});
    }

    return parseHash();
  }

  function navigate(hash) {
    if (IS_STATIC_SITE_MODE) {
      if (hash === '#player' || hash.indexOf('#playlist/') === 0) {
        if (window.location.hash !== hash) {
          window.location.hash = hash;
        } else {
          handleRouteChange();
        }
        return;
      }
      const parsed = hash.startsWith('#') ? parseHashString(hash) : null;
      const targetUrl = parsed ? routeToCleanPath(state.lang, parsed) : hash;
      if (window.location.pathname + window.location.search !== targetUrl || window.location.hash) {
        window.history.pushState(null, '', targetUrl);
      }
      handleRouteChange();
      return;
    }

    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  function buildBrowseHash(filters) {
    const parts = [];
    ['group', 'type', 'singer', 'place', 'year', 'length'].forEach(function (cat) {
      const vals = filters[cat] || [];
      vals.forEach(function (v) {
        if (v && v !== 'all') {
          parts.push(encodeURIComponent(cat) + '=' + encodeURIComponent(v));
        }
      });
    });
    if (filters.sort && filters.sort !== 'recommended') {
      parts.push('sort=' + encodeURIComponent(filters.sort));
    }
    if (filters.explicitView) {
      parts.push('view=' + encodeURIComponent(filters.explicitView));
    } else if (filters.view && filters.view !== 'tracks') {
      parts.push('view=' + encodeURIComponent(filters.view));
    }
    return parts.length ? '#browse?' + parts.join('&') : '#browse';
  }

  function buildVideosHash(group, year, length) {
    const parts = [];
    if (group && group !== 'all') parts.push('group=' + encodeURIComponent(group));
    if (year && year !== 'all') parts.push('year=' + encodeURIComponent(year));
    if (length && length !== 'all') parts.push('length=' + encodeURIComponent(length));
    return parts.length ? '#videos?' + parts.join('&') : '#videos';
  }

  function getBrowseFiltersFromRoute() {
    const p = state.route.params || {};
    function arr(key) {
      if (!p[key]) return [];
      return Array.isArray(p[key]) ? p[key] : [p[key]];
    }
    const explicitView = p.view === 'albums' ? 'albums' : (p.view === 'tracks' ? 'tracks' : null);
    return {
      group: arr('group'),
      type: arr('type'),
      singer: arr('singer'),
      place: arr('place'),
      year: arr('year'),
      length: arr('length'),
      sort: typeof p.sort === 'string' ? p.sort : 'recommended',
      view: explicitView || 'tracks',
      explicitView: explicitView
    };
  }

  function handleRouteChange() {
    const prevPage = state.route.page;
    const prevId = state.route.id;
    closeDialogs(false);
    state.openPlayerPopover = null;
    const parsed = parseCurrentLocation();
    if (parsed.page !== 'player' && parsed.page !== 'track') {
      state.lastNonPlayerHash = IS_STATIC_SITE_MODE
        ? (window.location.pathname + window.location.search)
        : (window.location.hash || '#home');
      state.viewingTrackId = null;
    }
    if (parsed.page === 'videos') {
      const vp = parsed.params || {};
      state.videoFilterGroup = typeof vp.group === 'string' && vp.group ? vp.group : 'all';
      state.videoFilterYear = typeof vp.year === 'string' && vp.year ? vp.year : 'all';
      state.videoFilterLength = typeof vp.length === 'string' && vp.length ? vp.length : 'all';
    }
    state.route = parsed;
    syncBodyPlayerClasses();
    renderNavigation(false);
    const pageChanged = parsed.page !== prevPage || parsed.id !== prevId;
    renderRoute(pageChanged);

    if (state.pendingFocusSelector) {
      const elToFocus = els.viewContainer.querySelector(state.pendingFocusSelector);
      state.pendingFocusSelector = null;
      if (elToFocus && elToFocus.offsetParent !== null && typeof elToFocus.focus === 'function') {
        elToFocus.focus();
      }
    } else if (pageChanged) {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch (_e) {
        window.scrollTo(0, 0);
      }
      if (state.hasRenderedInitialRoute && els.mainContent) {
        try {
          els.mainContent.focus({ preventScroll: true });
        } catch (_e) {
          els.mainContent.focus();
        }
      }
    }
    state.hasRenderedInitialRoute = true;
  }

  /* =========================================================================
   * Shared UI Builders (All dynamic text escaped, zero inline styles)
   * ========================================================================= */
  function renderAvailabilityNotice(messageKey) {
    return '<p class="availability-notice" role="status">' + escapeHtml(t(messageKey || 'availabilityNotice')) + '</p>';
  }

  function renderTrackRow(track, indexNum, queueContextIds) {
    const group = getGroupById(track.group);
    const playable = isTrackPlayable(track);
    const isCurrent = track.id === state.currentTrackId;
    const fav = isFavourite(track.id);

    const metaParts = [];
    if (group) metaParts.push(escapeHtml(getLocalizedTitle(group)));
    if (track.singer) metaParts.push(escapeHtml(track.singer));
    if (track.place) metaParts.push(escapeHtml(localizePlace(track.place)));
    if (track.date) metaParts.push(escapeHtml(formatDisplayDate(track.date)));
    else if (track.year) metaParts.push(escapeHtml(String(track.year)));

    const durationStr = track.seconds ? formatTime(track.seconds) : '';
    const qAttr = queueContextIds ? ' data-queue-ctx="' + escapeHtml(queueContextIds.join(',')) + '"' : '';
    const playLabel = playable
      ? (isCurrent && state.isPlaying ? t('pause') : t('play')) + ' ' + getLocalizedTitle(track)
      : t('recordingToBeAdded') + colonSep() + getLocalizedTitle(track);

    const isPlayingRow = isCurrent && state.isPlaying;
    const isLoadingRow = isCurrent && state.isLoading;
    const ringHtml = isLoadingRow ? renderRingLoaderSvg() : (isCurrent ? RING_INDICATOR_SVG : '');

    const leadHtml = playable
      ? '<button type="button" class="icon-btn track-play-btn" data-action="play-track" data-id="' + escapeHtml(track.id) + '"' + qAttr +
          ' aria-label="' + escapeHtml(playLabel) + '">' +
          (isPlayingRow ? ICONS.pause : ICONS.play) +
        '</button>'
      : '<span class="track-index tabular" aria-hidden="true">' + escapeHtml(indexNum ? String(indexNum) : '·') + '</span>';

    return (
      '<div class="track-row' + (isCurrent ? ' is-current' : '') + (!playable ? ' is-unavailable' : '') + '" data-track-id="' + escapeHtml(track.id) + '" data-playing="' + (isPlayingRow ? 'true' : 'false') + '" data-loading="' + (isLoadingRow ? 'true' : 'false') + '">' +
        '<div class="track-row-lead">' + leadHtml + '</div>' +
        '<button type="button" class="track-row-main" data-action="open-track-player" data-id="' + escapeHtml(track.id) + '"' + qAttr + '>' +
          '<img class="track-thumb" src="' + escapeHtml(safeCover(track.cover)) + '" alt="" loading="eager" decoding="async" width="44" height="44">' +
          '<span class="track-text">' +
            '<span class="track-title-row">' +
              '<span class="track-title">' +
                '<bdi>' + escapeHtml(getLocalizedTitle(track)) + '</bdi>' +
              '</span>' +
              '<span class="track-ring-slot">' + ringHtml + '</span>' +
            '</span>' +
            '<span class="track-sub">' +
              (metaParts.length ? '<span>' + metaParts.join(' &middot; ') + '</span>' : '') +
              (durationStr ? '<span class="track-sub-duration tabular">' + escapeHtml(durationStr) + '</span>' : '') +
              (!playable ? '<span class="audio-soon-badge track-sub-soon">' + escapeHtml(t('audioSoon')) + '</span>' : '') +
            '</span>' +
          '</span>' +
        '</button>' +
        '<div class="track-meta-col">' +
          (!playable ? '<span class="audio-soon-badge track-desktop-soon">' + escapeHtml(t('audioSoon')) + '</span>' : '') +
          '<span class="track-duration">' + escapeHtml(durationStr) + '</span>' +
        '</div>' +
        '<div class="track-actions">' +
          '<button type="button" class="icon-btn' + (fav ? ' is-active' : '') + '" data-fav-id="' + escapeHtml(track.id) + '" data-action="toggle-fav" data-id="' + escapeHtml(track.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + escapeHtml(fav ? t('favouriteRemove') : t('favouriteAdd')) + '">' +
            (fav ? ICONS.heartFilled : ICONS.heart) +
          '</button>' +
          '<button type="button" class="icon-btn track-action-extra" data-action="open-add-playlist" data-id="' + escapeHtml(track.id) + '" aria-label="' + escapeHtml(t('addToPlaylist')) + '" title="' + escapeHtml(t('addToPlaylist')) + '">' + ICONS.playlist + '</button>' +
          (playable ? '<button type="button" class="icon-btn track-action-extra" data-action="play-next-queue" data-id="' + escapeHtml(track.id) + '" aria-label="' + escapeHtml(t('playNext')) + '" title="' + escapeHtml(t('playNext')) + '">' + ICONS.queue + '</button>' : '') +
          (playable ? '<button type="button" class="icon-btn track-action-extra" data-action="add-queue" data-id="' + escapeHtml(track.id) + '" aria-label="' + escapeHtml(t('addToQueue')) + '" title="' + escapeHtml(t('addToQueue')) + '">' + ICONS.plus + '</button>' : '') +
          '<button type="button" class="icon-btn track-action-extra" data-action="share-track" data-id="' + escapeHtml(track.id) + '" aria-label="' + escapeHtml(t('share')) + '" title="' + escapeHtml(t('share')) + '">' + ICONS.share + '</button>' +
          '<button type="button" class="icon-btn track-action-more" data-action="track-menu" data-id="' + escapeHtml(track.id) + '" aria-haspopup="dialog" aria-controls="track-menu-modal" aria-label="' + escapeHtml(t('moreOptions') + colonSep() + getLocalizedTitle(track)) + '">' + ICONS.more + '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderAlbumCard(album) {
    const group = getGroupById(album.group);
    const tracks = getTracksForAlbum(album.id);
    const theme = getThemeForItem(album);
    const fav = isFavAlbum(album.id);
    const href = routeHref('#album/' + encodeURIComponent(album.id));
    const metaBits = [];
    if (group) metaBits.push(escapeHtml(getLocalizedTitle(group)));
    if (album.place) metaBits.push(escapeHtml(localizePlace(album.place)));
    if (album.year) metaBits.push(escapeHtml(String(album.year)));
    if (tracks.length > 0) metaBits.push(escapeHtml(formatCount('tracks', tracks.length)));

    return (
      '<article class="media-card" data-theme="' + escapeHtml(theme) + '">' +
        '<div class="cover-frame">' +
          '<a href="' + escapeHtml(href) + '" class="cover-card-link">' +
            '<img src="' + escapeHtml(safeCover(album.cover)) + '" alt="" loading="eager" decoding="async" width="400" height="400">' +
          '</a>' +
          '<button type="button" class="icon-btn card-fav-btn' + (fav ? ' is-active' : '') + '" data-fav-album-id="' + escapeHtml(album.id) + '" data-action="toggle-fav-album" data-id="' + escapeHtml(album.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + escapeHtml((fav ? t('favouriteRemove') : t('favouriteAdd')) + colonSep() + getLocalizedTitle(album)) + '">' +
            (fav ? ICONS.heartFilled : ICONS.heart) +
          '</button>' +
        '</div>' +
        '<h3 class="card-title"><a href="' + escapeHtml(href) + '" class="card-title-link">' + escapeHtml(getLocalizedTitle(album)) + '</a></h3>' +
        (metaBits.length ? '<p class="card-meta">' + metaBits.join(' &middot; ') + '</p>' : '') +
      '</article>'
    );
  }

  function renderGroupCard(group) {
    const tracks = getTracksForGroup(group.id);
    const albums = getAlbumsForGroup(group.id);
    const countLabel = tracks.length > 0
      ? formatCount('tracks', tracks.length)
      : formatCount('albums', albums.length);
    const targetHash = getGroupTargetHash(group);

    return (
      '<a href="' + escapeHtml(routeHref(targetHash)) + '" class="media-card" data-theme="' + escapeHtml(group.id) + '">' +
        '<div class="cover-frame">' +
          '<img src="' + escapeHtml(safeCover(group.cover)) + '" alt="" loading="eager" decoding="async" width="400" height="400">' +
        '</div>' +
        '<h3 class="card-title">' + escapeHtml(getLocalizedTitle(group)) + '</h3>' +
        '<p class="card-meta">' + escapeHtml(countLabel) + '</p>' +
      '</a>'
    );
  }

  function renderVideoGroupCard(vg) {
    const vids = getVideosForGroup(vg.id);
    const metaParts = [];
    if (vg.place) metaParts.push(escapeHtml(localizePlace(vg.place)));
    if (vids.length > 0) metaParts.push(escapeHtml(formatCount('videos', vids.length)));
    else metaParts.push('<span class="card-meta-muted">' + escapeHtml(t('noRecordingsYet')) + '</span>');

    return (
      '<a href="' + escapeHtml(routeHref('#ensemble/' + encodeURIComponent(vg.id))) + '" class="media-card" data-theme="' + escapeHtml(vg.id) + '">' +
        '<div class="cover-frame cover-frame-video">' +
          '<img src="' + escapeHtml(safeCover(vg.cover)) + '" alt="" loading="eager" decoding="async" width="640" height="360">' +
        '</div>' +
        '<h3 class="card-title">' + escapeHtml(getLocalizedTitle(vg)) + '</h3>' +
        (metaParts.length ? '<p class="card-meta">' + metaParts.join(' &middot; ') + '</p>' : '') +
      '</a>'
    );
  }

  function isVideoPlayable(video) {
    if (!video) return false;
    const hasYt = typeof video.youtubeId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(video.youtubeId.trim());
    const hasSrc = Boolean(safeMediaSrc(video.src));
    return hasYt || hasSrc;
  }

  function renderVideoCard(video) {
    const vg = getVideoGroupById(video.group);
    const theme = vg ? vg.id : 'manzil-al-wisal';
    const playable = isVideoPlayable(video);
    const fav = isFavVideo(video.id);
    const href = routeHref('#video/' + encodeURIComponent(video.id));
    const metaBits = [];
    if (vg) metaBits.push(escapeHtml(getLocalizedTitle(vg)));
    else if (video.channelName) metaBits.push(escapeHtml(video.channelName));
    if (video.place) metaBits.push(escapeHtml(localizePlace(video.place)));
    if (video.year) metaBits.push(escapeHtml(String(video.year)));
    if (video.seconds) metaBits.push(escapeHtml(formatTime(video.seconds)));

    return (
      '<article class="media-card" data-theme="' + escapeHtml(theme) + '">' +
        '<div class="cover-frame cover-frame-video">' +
          '<a href="' + escapeHtml(href) + '" class="cover-card-link">' +
            '<img src="' + escapeHtml(safeCover(video.cover)) + '" alt="" loading="eager" decoding="async" width="640" height="360">' +
            (playable ? '<span class="video-card-play-badge" aria-hidden="true">' + ICONS.play + '</span>' : '') +
          '</a>' +
          '<button type="button" class="icon-btn card-fav-btn' + (fav ? ' is-active' : '') + '" data-fav-video-id="' + escapeHtml(video.id) + '" data-action="toggle-fav-video" data-id="' + escapeHtml(video.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + escapeHtml((fav ? t('favouriteRemove') : t('favouriteAdd')) + colonSep() + getLocalizedTitle(video)) + '">' +
            (fav ? ICONS.heartFilled : ICONS.heart) +
          '</button>' +
        '</div>' +
        '<h3 class="card-title"><a href="' + escapeHtml(href) + '" class="card-title-link">' + escapeHtml(getLocalizedTitle(video)) + '</a></h3>' +
        (metaBits.length ? '<p class="card-meta">' + metaBits.join(' &middot; ') + '</p>' : '') +
      '</article>'
    );
  }

  /* =========================================================================
   * Screen Renderers (All Screens)
   * ========================================================================= */
  function renderHome() {
    const isCatEmpty = state.catalogue.groups.length === 0 &&
      state.catalogue.albums.length === 0 &&
      getPublicTracks().length === 0 &&
      state.catalogue.videos.length === 0;
    if (state.catalogueLoadFailed || isCatEmpty) {
      return (
        '<div class="empty-state">' +
          renderEmptyStateMark() +
          '<p>' + escapeHtml(t('catalogueLoadError')) + '</p>' +
          '<button type="button" class="btn-primary" data-action="retry-catalogue">' + escapeHtml(t('retry')) + '</button>' +
        '</div>'
      );
    }

    const allCollections = state.catalogue.groups;
    const videoGroups = state.catalogue.videoGroups;
    const allVideos = state.catalogue.videos;
    const videosToWatch = (function () {
      if (allVideos.length <= 8) return allVideos;
      const byGroup = new Map();
      allVideos.forEach(function (v) {
        const key = v.group || '_other';
        if (!byGroup.has(key)) byGroup.set(key, []);
        byGroup.get(key).push(v);
      });
      const picked = [];
      const lists = Array.from(byGroup.values());
      let idx = 0;
      while (picked.length < 8) {
        let added = false;
        lists.forEach(function (list) {
          if (picked.length < 8 && list[idx]) {
            picked.push(list[idx]);
            added = true;
          }
        });
        if (!added) break;
        idx += 1;
      }
      return picked;
    })();
    const cataloguedTracks = getPublicTracks().slice(0, 5);
    const cataloguedIds = cataloguedTracks.map(function (tr) { return tr.id; });
    const hasUnplayableTracks = cataloguedTracks.some(function (tr) { return !isTrackPlayable(tr); });

    const recentId = state.recent.find(function (id) {
      const tr = getTrackById(id);
      return Boolean(tr && isTrackPlayable(tr) && !tr.isSoundTest);
    });
    const recentTrack = recentId ? getTrackById(recentId) : null;

    let continueBlock = '';
    if (recentTrack) {
      const rGroup = getGroupById(recentTrack.group);
      const savedSec = state.savedPositions[recentTrack.id] || 0;
      const totalSec = recentTrack.seconds || 0;
      const progPct = totalSec > 0 && savedSec > 0 ? Math.min(100, Math.round((savedSec / totalSec) * 100)) : 0;
      const timeMeta = savedSec > 0 && totalSec > 0
        ? formatTime(savedSec) + ' / ' + formatTime(totalSec)
        : formatTime(totalSec);
      continueBlock = (
        '<section class="section-block">' +
          '<div class="section-header"><h2 class="section-heading">' + escapeHtml(t('continueListening')) + '</h2></div>' +
          '<div class="continue-card">' +
            '<img class="continue-cover" src="' + escapeHtml(safeCover(recentTrack.cover)) + '" alt="" width="56" height="56">' +
            '<div class="continue-body">' +
              '<p class="micro-label">' + escapeHtml(rGroup ? getLocalizedTitle(rGroup) : getAppName()) + '</p>' +
              '<h3 class="continue-title">' + escapeHtml(getLocalizedTitle(recentTrack)) + '</h3>' +
              '<p class="card-meta tabular">' + escapeHtml(timeMeta) + '</p>' +
              (progPct > 0 ? (
                '<div class="continue-progress" aria-hidden="true">' +
                  '<div class="continue-progress-fill" style="width:' + progPct + '%"></div>' +
                '</div>'
              ) : '') +
            '</div>' +
            '<button type="button" class="play-btn play-btn-sm" data-action="play-track" data-resume="true" data-id="' + escapeHtml(recentTrack.id) + '" aria-label="' + escapeHtml(t('play')) + '">' + ICONS.play + '</button>' +
          '</div>' +
        '</section>'
      );
    }

    const latinName = state.lang === 'fr' ? CONFIG.name_fr : CONFIG.name;
    const titleLockupHtml = state.lang === 'ar'
      ? '<h1 class="home-title-ar" lang="ar" dir="rtl">' + escapeHtml(CONFIG.name_ar) + '</h1>' +
        '<span class="home-title-en" lang="en" dir="ltr">' + escapeHtml(latinName) + '</span>'
      : '<h1 class="home-title-en">' + escapeHtml(latinName) + '</h1>' +
        '<span class="home-title-ar" lang="ar" dir="rtl">' + escapeHtml(CONFIG.name_ar) + '</span>';

    return (
      '<section class="home-scene">' +
        '<img src="' + escapeHtml(assetUrl('cover_layla.svg')) + '" alt="" class="home-scene-art-secondary" aria-hidden="true">' +
        '<div class="home-scene-art-primary" aria-hidden="true">' +
          renderAnimatedLogoSvg({ weight: 'hero', state: 'ambient', extraClass: 'home-scene-logo' }) +
        '</div>' +
        '<div class="home-scene-copy">' +
          '<div class="home-title-lockup">' + titleLockupHtml + '</div>' +
          '<p class="hero-subtitle">' + escapeHtml(t('heroSub')) + '</p>' +
          '<div class="hero-actions">' +
            '<a href="' + escapeHtml(routeHref('#videos')) + '" class="btn-primary">' + escapeHtml(t('watchVideos')) + '</a>' +
            '<a href="' + escapeHtml(routeHref('#browse')) + '" class="btn-secondary">' + escapeHtml(t('browseLibrary')) + '</a>' +
            '<a href="' + escapeHtml(routeHref('#history')) + '" class="btn-frosted">' + escapeHtml(t('navHistory')) + '</a>' +
          '</div>' +
        '</div>' +
      '</section>' +
      continueBlock +
      (videosToWatch.length > 0 ? (
        '<section class="section-block">' +
          '<div class="section-header">' +
            '<h2 class="section-heading">' + escapeHtml(t('videosToWatch')) + '</h2>' +
            '<a href="' + escapeHtml(routeHref('#videos')) + '" class="text-btn">' + escapeHtml(t('seeAll')) + '</a>' +
          '</div>' +
          '<div class="card-grid card-grid-home-videos home-rail-video">' + videosToWatch.map(renderVideoCard).join('') + '</div>' +
        '</section>'
      ) : '') +
      '<section class="section-block">' +
        '<div class="section-header">' +
          '<h2 class="section-heading">' + escapeHtml(t('allCollections')) + '</h2>' +
          '<a href="' + escapeHtml(routeHref('#browse')) + '" class="text-btn">' + escapeHtml(t('seeAll')) + '</a>' +
        '</div>' +
        '<div class="card-grid card-grid-collections home-rail-square">' + allCollections.map(renderGroupCard).join('') + '</div>' +
      '</section>' +
      '<section class="section-block">' +
        '<div class="section-header">' +
          '<h2 class="section-heading">' + escapeHtml(t('videoEnsembles')) + '</h2>' +
          '<a href="' + escapeHtml(routeHref('#videos')) + '" class="text-btn">' + escapeHtml(t('seeAll')) + '</a>' +
        '</div>' +
        '<div class="card-grid card-grid-ensembles home-rail-video">' + videoGroups.map(renderVideoGroupCard).join('') + '</div>' +
      '</section>' +
      '<section class="section-block">' +
        '<div class="section-header">' +
          '<h2 class="section-heading">' + escapeHtml(t('cataloguedTracks')) + '</h2>' +
          '<a href="' + escapeHtml(routeHref('#browse')) + '" class="text-btn">' + escapeHtml(t('seeAll')) + '</a>' +
        '</div>' +
        (hasUnplayableTracks ? renderAvailabilityNotice('availabilityNotice') : '') +
        '<div class="track-list">' +
          cataloguedTracks.map(function (tr, i) { return renderTrackRow(tr, i + 1, cataloguedIds); }).join('') +
        '</div>' +
      '</section>'
    );
  }

  function matchesLengthBucket(seconds, bucket) {
    if (seconds === null || seconds === undefined) return false;
    if (bucket === 'under5') return seconds < 300;
    if (bucket === '5to15') return seconds >= 300 && seconds < 900;
    if (bucket === '15to30') return seconds >= 900 && seconds < 1800;
    if (bucket === 'over30') return seconds >= 1800;
    return true;
  }

  /* Collect strictly known (non-null, non-empty) values for filters. */
  function collectKnownValues(items, field, sortDesc) {
    const vals = new Set();
    items.forEach(function (item) {
      const v = item[field];
      if (v !== null && v !== undefined && String(v).trim() !== '') {
        vals.add(String(v));
      }
    });
    return Array.from(vals).sort(function (a, b) {
      if (sortDesc) return Number(b) - Number(a);
      return a.localeCompare(b, state.lang);
    });
  }

  function renderBrowse() {
    const f = getBrowseFiltersFromRoute();
    const groups = state.catalogue.groups;
    const publicTracks = getPublicTracks();
    const allBrowseItems = publicTracks.concat(state.catalogue.albums);

    const availableTypes = ['qasida', 'burda', 'mawlid', 'layla', 'archive', 'talk'].filter(function (tp) {
      return allBrowseItems.some(function (it) { return it.type === tp; });
    });
    const singers = collectKnownValues(allBrowseItems, 'singer', false);
    const places = collectKnownValues(allBrowseItems, 'place', false);
    const years = collectKnownValues(allBrowseItems, 'year', true);
    const lengths = [
      { id: 'under5', label: t('lenUnder5') },
      { id: '5to15', label: t('len5to15') },
      { id: '15to30', label: t('len15to30') },
      { id: 'over30', label: t('lenOver30') }
    ];

    let filteredTracks = publicTracks.filter(function (tr) {
      if (f.group.length && f.group.indexOf(tr.group || '') === -1) return false;
      if (f.type.length && f.type.indexOf(tr.type || '') === -1) return false;
      if (f.singer.length && f.singer.indexOf(tr.singer || '') === -1) return false;
      if (f.place.length && f.place.indexOf(tr.place || '') === -1) return false;
      if (f.year.length && f.year.indexOf(tr.year ? String(tr.year) : '') === -1) return false;
      if (f.length.length) {
        const anyLen = f.length.some(function (b) { return matchesLengthBucket(tr.seconds, b); });
        if (!anyLen) return false;
      }
      return true;
    });

    let filteredAlbums = state.catalogue.albums.filter(function (al) {
      if (f.group.length && f.group.indexOf(al.group || '') === -1) return false;
      if (f.type.length && f.type.indexOf(al.type || '') === -1) return false;
      if (f.singer.length && f.singer.indexOf(al.singer || '') === -1) return false;
      if (f.place.length && f.place.indexOf(al.place || '') === -1) return false;
      if (f.year.length && f.year.indexOf(al.year ? String(al.year) : '') === -1) return false;
      if (f.length.length) {
        const totalDur = getAlbumDuration(al.id);
        const anyLen = f.length.some(function (b) { return matchesLengthBucket(totalDur, b); });
        if (!anyLen) return false;
      }
      return true;
    });

    /* Auto-switch to Albums when matching tracks are empty but matching albums exist and no explicit view was set. */
    let activeView = f.view;
    if (!f.explicitView && filteredTracks.length === 0 && filteredAlbums.length > 0) {
      activeView = 'albums';
    }

    function sortList(list, isTrack) {
      const copy = list.slice();
      if (f.sort === 'newest') {
        copy.sort(function (a, b) { return (b.year || 0) - (a.year || 0); });
      } else if (f.sort === 'shortest') {
        copy.sort(function (a, b) {
          const da = isTrack ? (a.seconds || 999999) : (getAlbumDuration(a.id) || 999999);
          const db = isTrack ? (b.seconds || 999999) : (getAlbumDuration(b.id) || 999999);
          return da - db;
        });
      } else if (f.sort === 'longest') {
        copy.sort(function (a, b) {
          const da = isTrack ? (a.seconds || 0) : (getAlbumDuration(a.id) || 0);
          const db = isTrack ? (b.seconds || 0) : (getAlbumDuration(b.id) || 0);
          return db - da;
        });
      } else if (f.sort === 'alpha') {
        copy.sort(function (a, b) {
          return getLocalizedTitle(a).localeCompare(getLocalizedTitle(b), state.lang);
        });
      }
      return copy;
    }

    filteredTracks = sortList(filteredTracks, true);
    filteredAlbums = sortList(filteredAlbums, false);

    const activeCount = f.group.length + f.type.length + f.singer.length + f.place.length + f.year.length + f.length.length;
    const totalShown = activeView === 'albums' ? filteredAlbums.length : filteredTracks.length;
    const hasUnplayableTracks = activeView === 'tracks' && filteredTracks.some(function (tr) { return !isTrackPlayable(tr); });

    function filterSelect(cat, label, allLabel, options) {
      const currentVal = f[cat][0] || 'all';
      return (
        '<select class="filter-select' + (currentVal !== 'all' ? ' is-filtered' : '') + '" data-browse-select="' + escapeHtml(cat) + '" aria-label="' + escapeHtml(label) + '">' +
          '<option value="all"' + (currentVal === 'all' ? ' selected' : '') + '>' + escapeHtml(allLabel) + '</option>' +
          options.map(function (opt) {
            return '<option value="' + escapeHtml(opt.value) + '"' + (currentVal === opt.value ? ' selected' : '') + '>' + escapeHtml(opt.label) + '</option>';
          }).join('') +
        '</select>'
      );
    }

    const selectControls = [];
    if (groups.length > 0) {
      selectControls.push(filterSelect('group', t('filterGroup'), t('allCollectionsFilter'), groups.map(function (g) {
        return { value: g.id, label: getLocalizedTitle(g) };
      })));
    }
    if (availableTypes.length > 0) {
      selectControls.push(filterSelect('type', t('filterType'), t('allTypes'), availableTypes.map(function (tp) {
        return { value: tp, label: t('type_' + tp) };
      })));
    }
    if (singers.length > 0) {
      selectControls.push(filterSelect('singer', t('filterSinger'), t('allSingers'), singers.map(function (sg) {
        return { value: sg, label: sg };
      })));
    }
    if (places.length > 0) {
      selectControls.push(filterSelect('place', t('filterPlace'), t('allPlaces'), places.map(function (pl) {
        return { value: pl, label: localizePlace(pl) };
      })));
    }
    if (years.length > 0) {
      selectControls.push(filterSelect('year', t('filterYear'), t('allYears'), years.map(function (yr) {
        return { value: yr, label: yr };
      })));
    }
    selectControls.push(filterSelect('length', t('filterLength'), t('allLengths'), lengths.map(function (ln) {
      return { value: ln.id, label: ln.label };
    })));

    let resultsHtml = '';
    if (totalShown === 0) {
      resultsHtml = (
        '<div class="empty-state">' +
          renderEmptyStateMark() +
          '<p>' + escapeHtml(t('noMatches')) + '</p>' +
          '<button type="button" class="btn-primary" data-action="reset-filters">' + escapeHtml(t('resetFilters')) + '</button>' +
        '</div>'
      );
    } else if (activeView === 'albums') {
      resultsHtml = '<div class="card-grid">' + filteredAlbums.map(renderAlbumCard).join('') + '</div>';
    } else {
      const ids = filteredTracks.map(function (tr) { return tr.id; });
      resultsHtml =
        (hasUnplayableTracks ? renderAvailabilityNotice('availabilityNotice') : '') +
        '<div class="track-list">' + filteredTracks.map(function (tr, i) { return renderTrackRow(tr, i + 1, ids); }).join('') + '</div>';
    }

    return (
      '<section class="section-block">' +
        '<div class="browse-header">' +
          '<h1 class="display-hero">' + escapeHtml(t('navBrowse')) + '</h1>' +
          '<span class="section-sub tabular">' + escapeHtml(formatCount('results', totalShown)) + '</span>' +
        '</div>' +

        '<div class="browse-filter-bar">' +
          '<div class="filter-select-row">' +
            selectControls.join('') +
            (activeCount > 0 ? '<button type="button" class="text-btn" data-action="reset-filters">' + escapeHtml(t('clearAllFilters')) + ' (' + activeCount + ')</button>' : '') +
          '</div>' +
          '<div class="chip-row">' +
            '<div class="segmented" role="group" aria-label="' + escapeHtml(t('navBrowse')) + '">' +
              '<button type="button" class="segmented-btn" data-browse-view="tracks" aria-pressed="' + (activeView === 'tracks' ? 'true' : 'false') + '">' + escapeHtml(t('viewTracks')) + '</button>' +
              '<button type="button" class="segmented-btn" data-browse-view="albums" aria-pressed="' + (activeView === 'albums' ? 'true' : 'false') + '">' + escapeHtml(t('viewAlbums')) + '</button>' +
            '</div>' +
            '<label class="sr-only" for="browse-sort">' + escapeHtml(t('sortLabel')) + '</label>' +
            '<select class="select-input" id="browse-sort">' +
              '<option value="recommended"' + (f.sort === 'recommended' ? ' selected' : '') + '>' + escapeHtml(t('sortRecommended')) + '</option>' +
              '<option value="newest"' + (f.sort === 'newest' ? ' selected' : '') + '>' + escapeHtml(t('sortNewest')) + '</option>' +
              '<option value="shortest"' + (f.sort === 'shortest' ? ' selected' : '') + '>' + escapeHtml(t('sortShortest')) + '</option>' +
              '<option value="longest"' + (f.sort === 'longest' ? ' selected' : '') + '>' + escapeHtml(t('sortLongest')) + '</option>' +
              '<option value="alpha"' + (f.sort === 'alpha' ? ' selected' : '') + '>' + escapeHtml(t('sortAlpha')) + '</option>' +
            '</select>' +
          '</div>' +
        '</div>' +

        resultsHtml +
      '</section>'
    );
  }

  function renderAlbum(albumId) {
    const album = getAlbumById(albumId);
    if (!album) return renderNotFound();

    const group = getGroupById(album.group);
    const theme = getThemeForItem(album);
    const tracks = getTracksForAlbum(album.id);
    const playableCount = tracks.filter(isTrackPlayable).length;
    const trackIds = tracks.map(function (tr) { return tr.id; });
    const totalSeconds = getAlbumDuration(album.id) || 0;
    const related = state.catalogue.albums.filter(function (a) { return a.id !== album.id; }).slice(0, 4);

    /* Only display known fields; if singer, place, and year are all unknown, show one quiet note. */
    const knownPairs = [];
    if (album.singer) knownPairs.push('<span class="meta-pair"><strong>' + escapeHtml(t('metaSinger')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(album.singer) + '</span>');
    if (album.place) knownPairs.push('<span class="meta-pair"><strong>' + escapeHtml(t('metaPlace')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(localizePlace(album.place)) + '</span>');
    if (album.year) knownPairs.push('<span class="meta-pair"><strong>' + escapeHtml(t('metaYear')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(String(album.year)) + '</span>');
    if (totalSeconds > 0) knownPairs.push('<span class="meta-pair tabular"><strong>' + escapeHtml(t('metaDuration')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(formatTime(totalSeconds)) + '</span>');
    const allMainMetaUnknown = !album.singer && !album.place && !album.year;

    const disablePlayback = playableCount === 0;
    const disAttr = disablePlayback ? ' disabled' : '';
    const unavailCls = disablePlayback ? ' btn-unavailable' : '';

    let tracksBlock = '';
    if (tracks.length === 0) {
      tracksBlock = (
        '<div class="empty-state">' +
          renderEmptyStateMark() +
          '<p>' + escapeHtml(t('albumEmptyNote')) + '</p>' +
        '</div>'
      );
    } else {
      tracksBlock =
        (playableCount < tracks.length ? renderAvailabilityNotice('availabilityNotice') : '') +
        '<div class="track-list">' + tracks.map(function (tr, i) { return renderTrackRow(tr, i + 1, trackIds); }).join('') + '</div>';
    }

    const albumNotes = getLocalizedNotes(album);
    const favAlb = isFavAlbum(album.id);

    return (
      '<section class="section-block">' +
        '<div><a href="' + escapeHtml(routeHref('#browse')) + '" class="btn-ghost">' + ICONS.back + '<span>' + escapeHtml(t('navBrowse')) + '</span></a></div>' +
        '<div class="detail-header" data-theme="' + escapeHtml(theme) + '">' +
          '<img class="detail-cover" src="' + escapeHtml(safeCover(album.cover)) + '" alt="" width="240" height="240">' +
          '<div class="detail-info">' +
            '<span class="status-pill status-pill-theme">' + escapeHtml(group ? getLocalizedTitle(group) : t('collections')) + '</span>' +
            '<h1 class="display-hero">' + escapeHtml(getLocalizedTitle(album)) + '</h1>' +
            (knownPairs.length ? '<div class="meta-grid">' + knownPairs.join('') + '</div>' : '') +
            (allMainMetaUnknown ? '<p class="meta-unknown-note">' + escapeHtml(t('detailsNotYetCatalogued')) + '</p>' : '') +
            (albumNotes ? '<p class="section-sub">' + escapeHtml(albumNotes) + '</p>' : '') +
            '<div class="detail-actions">' +
              '<button type="button" class="btn-primary' + unavailCls + '" data-action="play-album" data-id="' + escapeHtml(album.id) + '"' + disAttr + '>' + ICONS.play + '<span>' + escapeHtml(t('playAll')) + '</span></button>' +
              '<button type="button" class="btn-secondary' + unavailCls + '" data-action="shuffle-album" data-id="' + escapeHtml(album.id) + '"' + disAttr + '>' + ICONS.shuffle + '<span>' + escapeHtml(t('shuffle')) + '</span></button>' +
              '<button type="button" class="btn-secondary' + unavailCls + '" data-action="queue-album" data-id="' + escapeHtml(album.id) + '"' + disAttr + '>' + ICONS.plus + '<span>' + escapeHtml(t('addToQueue')) + '</span></button>' +
              '<button type="button" class="btn-ghost' + (favAlb ? ' is-active' : '') + '" data-fav-album-id="' + escapeHtml(album.id) + '" data-action="toggle-fav-album" data-id="' + escapeHtml(album.id) + '" aria-pressed="' + (favAlb ? 'true' : 'false') + '">' + (favAlb ? ICONS.heartFilled : ICONS.heart) + '<span>' + escapeHtml(favAlb ? t('favouriteRemove') : t('favouriteAdd')) + '</span></button>' +
              '<button type="button" class="btn-ghost" data-action="share-album" data-id="' + escapeHtml(album.id) + '">' + ICONS.share + '<span>' + escapeHtml(t('share')) + '</span></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        tracksBlock +
      '</section>' +
      '<section class="section-block">' +
        '<h2 class="section-heading">' + escapeHtml(t('relatedAlbums')) + '</h2>' +
        '<div class="card-grid">' + related.map(renderAlbumCard).join('') + '</div>' +
      '</section>'
    );
  }

  function renderFullPlayer(explicitTrackId) {
    const track = explicitTrackId ? getTrackById(explicitTrackId) : getDisplayedPlayerTrack();
    if (!track) return renderNotFound();

    const current = getCurrentTrack();
    const sameTrack = Boolean(current && current.id === track.id);
    const group = getGroupById(track.group);
    const album = getAlbumById(track.album);
    const theme = getThemeForItem(track);
    const playable = isTrackPlayable(track);
    const playingThis = sameTrack && state.isPlaying;
    const isUnplayablePreview = !playable && !sameTrack;
    const hasActiveOther = Boolean(current && isTrackPlayable(current) && current.id !== track.id);
    const fav = isFavourite(track.id);
    const allowSpeed = canAdjustSpeedForTrack(track);
    const effectiveRate = allowSpeed ? state.playbackRate : 1;

    const speeds = [0.75, 1, 1.25, 1.5, 1.75, 2];
    const sleepModes = [
      { id: 'off', label: t('sleepOff') },
      { id: '15', label: t('sleep15') },
      { id: '30', label: t('sleep30') },
      { id: '45', label: t('sleep45') },
      { id: '60', label: t('sleep60') },
      { id: 'end', label: t('sleepEnd') }
    ];
    const hasWords = Boolean(getTrackWords(track));

    const cur = sameTrack && playable ? (els.audio.currentTime || 0) : 0;
    const dur = sameTrack && playable && isFinite(els.audio.duration) && els.audio.duration > 0 ? els.audio.duration : (track.seconds || 0);
    const sleepText = getSleepDisplayText();
    const notesText = getLocalizedNotes(track);

    const metaParts = [
      group ? getLocalizedTitle(group) : null,
      track.singer || null,
      track.place ? localizePlace(track.place) : null,
      track.date ? formatDisplayDate(track.date) : (track.year ? String(track.year) : null)
    ].filter(Boolean);
    const metaLine = metaParts.length > 0 ? metaParts.join(' · ') : (track.isSoundTest ? t('soundTestBadge') : t('detailsNotYetCatalogued'));

    let statusBanner = '';
    if (!playable) {
      statusBanner = (
        '<div class="full-player-status-banner">' +
          '<span>' + escapeHtml(t('availabilityNotice')) + '</span>' +
          '<div class="full-player-status-actions">' +
            (hasActiveOther ? '<button type="button" class="btn-secondary btn-compact" data-action="return-now-playing">' + escapeHtml(t('backToNowPlaying')) + '</button>' : '') +
            '<button type="button" class="btn-primary btn-compact" data-action="play-sound-test">' + ICONS.play + '<span>' + escapeHtml(t('trySoundTest')) + '</span></button>' +
          '</div>' +
        '</div>'
      );
    }

    const disablePrevNext = isUnplayablePreview || state.queue.length === 0;
    const disableSkip = !playable || !sameTrack;
    const loadingThis = sameTrack && state.isLoading;
    const playerStateAttr = loadingThis ? 'loading' : (playingThis ? 'playing' : 'paused');
    const spokenSeek = formatSpokenDuration(cur) + ' ' + t('srOf') + ' ' + formatSpokenDuration(dur);
    const volPct = Math.round((state.muted ? 0 : state.volume) * 100) + '%';

    return (
      '<section class="full-player" data-theme="' + escapeHtml(theme) + '" data-state="' + escapeHtml(playerStateAttr) + '">' +
        '<div class="full-player-backdrop" aria-hidden="true">' +
          '<img src="' + escapeHtml(safeCover(track.cover)) + '" alt="">' +
        '</div>' +

        '<div class="full-player-top">' +
          '<button type="button" class="btn-ghost" data-action="collapse-player">' + ICONS.back + '<span>' + escapeHtml(t('back')) + '</span></button>' +
          (album ? '<a href="' + escapeHtml(routeHref('#album/' + encodeURIComponent(album.id))) + '" class="status-pill status-pill-link">' + escapeHtml(getLocalizedTitle(album)) + '</a>' : '') +
          '<div class="chip-row">' +
            '<button type="button" class="icon-btn" data-action="open-add-playlist" data-id="' + escapeHtml(track.id) + '" aria-label="' + escapeHtml(t('addToPlaylist')) + '" title="' + escapeHtml(t('addToPlaylist')) + '">' + ICONS.playlist + '</button>' +
            '<button type="button" class="icon-btn" data-action="open-queue" aria-label="' + escapeHtml(t('queue')) + '">' + ICONS.queue + '</button>' +
            '<button type="button" class="icon-btn" data-action="share-track" data-id="' + escapeHtml(track.id) + '" aria-label="' + escapeHtml(t('share')) + '">' + ICONS.share + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="full-player-stage">' +
          (isBrandCover(track)
            ? '<div class="full-player-art-wrap is-brand-logo">' +
                renderAnimatedLogoSvg({
                  id: 'full-player-logo-svg',
                  weight: 'hero',
                  state: playingThis ? 'playing' : 'paused',
                  extraClass: 'full-player-logo',
                  ariaLabel: getAppName()
                }) +
              '</div>'
            : '<div class="full-player-art-wrap">' +
                '<div class="player-art-halo" aria-hidden="true"><span></span></div>' +
                '<img class="full-player-art" src="' + escapeHtml(safeCover(track.cover)) + '" alt="" width="400" height="400">' +
              '</div>'
          ) +

          '<div class="full-player-controls-col">' +
            '<div class="full-player-titles">' +
              '<h1 class="section-heading"><bdi>' + escapeHtml(getLocalizedTitle(track)) + '</bdi></h1>' +
              '<p class="section-sub">' + escapeHtml(metaLine) + '</p>' +
              (notesText ? '<p class="full-player-notes">' + escapeHtml(notesText) + '</p>' : '') +
            '</div>' +

            statusBanner +

            '<div class="full-player-seek">' +
              '<input type="range" class="range-slider" id="full-player-seek" min="0" max="' + escapeHtml(String(dur || 100)) + '" step="5" value="' + escapeHtml(String(cur)) + '" aria-valuetext="' + escapeHtml(spokenSeek) + '"' + (!playable || !sameTrack ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('seek')) + '">' +
              '<div class="seek-times">' +
                '<span id="full-time-current">' + escapeHtml(formatTime(cur)) + '</span>' +
                '<span id="full-time-total">' + escapeHtml(formatTime(dur)) + '</span>' +
              '</div>' +
            '</div>' +

            '<div class="full-player-transport">' +
              '<button type="button" class="icon-btn' + (state.shuffle ? ' is-active' : '') + '" id="full-shuffle-btn" data-action="toggle-shuffle" aria-pressed="' + (state.shuffle ? 'true' : 'false') + '" aria-label="' + escapeHtml(t('shuffle')) + '">' + ICONS.shuffle + '</button>' +
              '<button type="button" class="icon-btn" id="full-prev-btn" data-action="prev-track"' + (disablePrevNext ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('previous')) + '">' + ICONS.prev + '</button>' +
              '<button type="button" class="icon-btn skip-15-btn" id="full-skip-back-btn" data-action="skip-back-15"' + (disableSkip ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('skipBack15')) + '" title="' + escapeHtml(t('skipBack15')) + '">' + ICONS.skipBack15 + '</button>' +
              '<button type="button" class="play-btn' + (!playable ? ' is-unavailable' : '') + '" id="full-play-btn" data-action="toggle-play"' + (!playable ? ' disabled' : '') + ' aria-label="' + escapeHtml(playingThis ? t('pause') : t('play')) + '">' + (playingThis ? ICONS.pause : ICONS.play) + '</button>' +
              '<button type="button" class="icon-btn skip-15-btn" id="full-skip-fwd-btn" data-action="skip-fwd-15"' + (disableSkip ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('skipForward15')) + '" title="' + escapeHtml(t('skipForward15')) + '">' + ICONS.skipForward15 + '</button>' +
              '<button type="button" class="icon-btn" id="full-next-btn" data-action="next-track"' + (disablePrevNext ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('next')) + '">' + ICONS.next + '</button>' +
              '<button type="button" class="icon-btn' + (state.repeat !== 'off' ? ' is-active' : '') + '" id="full-repeat-btn" data-action="cycle-repeat" aria-label="' + escapeHtml(t(state.repeat === 'off' ? 'repeatOff' : (state.repeat === 'all' ? 'repeatAll' : 'repeatOne'))) + '">' + (state.repeat === 'one' ? ICONS.repeatOne : ICONS.repeat) + '</button>' +
            '</div>' +

            '<div class="full-player-utility-row">' +
              '<div class="full-player-utility-left">' +
                '<button type="button" class="icon-btn' + (fav ? ' is-active' : '') + '" data-fav-id="' + escapeHtml(track.id) + '" data-action="toggle-fav" data-id="' + escapeHtml(track.id) + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + escapeHtml(fav ? t('favouriteRemove') : t('favouriteAdd')) + '">' +
                  (fav ? ICONS.heartFilled : ICONS.heart) +
                '</button>' +
                '<div class="volume-control-wrap">' +
                  '<button type="button" class="icon-btn" id="full-mute-btn" data-action="toggle-mute" aria-pressed="' + (state.muted ? 'true' : 'false') + '" aria-label="' + escapeHtml(state.muted ? t('unmute') : t('mute')) + '">' + (state.muted || state.volume === 0 ? ICONS.volumeMute : ICONS.volume) + '</button>' +
                  '<input type="range" class="range-slider volume-slider" id="full-volume" min="0" max="1" step="0.02" value="' + escapeHtml(String(state.muted ? 0 : state.volume)) + '" aria-valuetext="' + escapeHtml(volPct) + '" aria-label="' + escapeHtml(t('volume')) + '">' +
                '</div>' +
              '</div>' +

              '<div class="full-player-utility-right">' +
                '<button type="button" class="utility-pill-btn" id="full-words-btn" data-action="open-words" data-id="' + escapeHtml(track.id) + '" aria-haspopup="dialog" aria-controls="words-drawer"' + (hasWords ? '' : ' hidden') + '>' +
                  ICONS.words +
                  '<span>' + escapeHtml(t('wordsTitle')) + '</span>' +
                '</button>' +
                '<button type="button" class="utility-pill-btn' + (state.autoContinue ? ' is-active' : '') + '" id="full-auto-continue-btn" data-action="toggle-auto-continue" aria-pressed="' + (state.autoContinue ? 'true' : 'false') + '">' +
                  ICONS.autoplay +
                  '<span>' + escapeHtml(t('autoContinueLabel')) + '</span>' +
                '</button>' +
                '<button type="button" class="utility-pill-btn' + (allowSpeed && state.playbackRate !== 1 ? ' is-active' : '') + '" id="full-speed-btn" data-action="toggle-speed-popover" aria-expanded="' + (state.openPlayerPopover === 'speed' ? 'true' : 'false') + '" aria-controls="player-speed-popover"' + (allowSpeed ? '' : ' hidden') + '>' +
                  ICONS.speed +
                  '<span id="full-speed-trigger-label" dir="ltr">' + escapeHtml(formatSpeed(effectiveRate)) + '</span>' +
                '</button>' +
                '<button type="button" class="utility-pill-btn' + (sleepText ? ' is-active' : '') + '" id="full-sleep-btn" data-action="toggle-sleep-popover" aria-expanded="' + (state.openPlayerPopover === 'sleep' ? 'true' : 'false') + '" aria-controls="player-sleep-popover">' +
                  ICONS.moon +
                  '<span id="full-sleep-trigger-label" class="tabular">' + escapeHtml(sleepText || t('sleepShort')) + '</span>' +
                '</button>' +
              '</div>' +

              '<div class="player-popover" id="player-speed-popover"' + (state.openPlayerPopover === 'speed' ? '' : ' hidden') + '>' +
                '<div class="player-popover-head">' +
                  '<span class="micro-label">' + escapeHtml(t('speedLabel')) + '</span>' +
                '</div>' +
                '<div class="tool-options" dir="ltr">' +
                  speeds.map(function (sp) {
                    const disabled = !allowSpeed && sp !== 1;
                    return '<button type="button" class="mini-pill-btn" data-speed="' + sp + '" aria-pressed="' + (effectiveRate === sp ? 'true' : 'false') + '"' + (disabled ? ' disabled' : '') + '>' + escapeHtml(formatSpeed(sp)) + '</button>';
                  }).join('') +
                '</div>' +
                '<span class="card-meta">' + escapeHtml(t('speedTalkHint')) + '</span>' +
              '</div>' +

              '<div class="player-popover" id="player-sleep-popover"' + (state.openPlayerPopover === 'sleep' ? '' : ' hidden') + '>' +
                '<div class="player-popover-head">' +
                  '<span class="micro-label">' + escapeHtml(t('sleepTimerLabel')) + '</span>' +
                  '<span class="status-pill status-pill-brass tabular" id="sleep-countdown"' + (sleepText ? '' : ' hidden') + '>' + escapeHtml(sleepText) + '</span>' +
                '</div>' +
                '<div class="tool-options">' +
                  sleepModes.map(function (sm) {
                    return '<button type="button" class="mini-pill-btn" data-sleep="' + escapeHtml(sm.id) + '" aria-pressed="' + (state.sleepMode === sm.id ? 'true' : 'false') + '">' + escapeHtml(sm.label) + '</button>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderVideos() {
    const groups = state.catalogue.videoGroups;
    const allVideos = state.catalogue.videos;
    const years = collectKnownValues(allVideos, 'year', true);
    const lengths = [
      { id: 'under5', label: t('lenUnder5') },
      { id: '5to15', label: t('len5to15') },
      { id: '15to30', label: t('len15to30') },
      { id: 'over30', label: t('lenOver30') }
    ];

    const filteredVideos = allVideos.filter(function (v) {
      if (state.videoFilterGroup !== 'all' && v.group !== state.videoFilterGroup) return false;
      if (state.videoFilterYear !== 'all' && String(v.year || '') !== state.videoFilterYear) return false;
      if (state.videoFilterLength !== 'all' && !matchesLengthBucket(v.seconds, state.videoFilterLength)) return false;
      return true;
    });

    const filteredGroups = state.videoFilterGroup === 'all'
      ? groups
      : groups.filter(function (vg) { return vg.id === state.videoFilterGroup; });

    const showFeatured = state.videoFilterGroup === 'all' &&
      state.videoFilterYear === 'all' &&
      state.videoFilterLength === 'all' &&
      filteredVideos.length > 1;
    const featuredVideo = showFeatured ? filteredVideos[0] : null;
    const remainingVideos = featuredVideo ? filteredVideos.slice(1) : filteredVideos;

    const activeVideoFilters = (state.videoFilterGroup !== 'all' ? 1 : 0) +
      (state.videoFilterYear !== 'all' ? 1 : 0) +
      (state.videoFilterLength !== 'all' ? 1 : 0);

    function videoFilterSelect(cat, label, allLabel, currentVal, options) {
      return (
        '<select class="filter-select' + (currentVal !== 'all' ? ' is-filtered' : '') + '" data-video-select="' + escapeHtml(cat) + '" aria-label="' + escapeHtml(label) + '">' +
          '<option value="all"' + (currentVal === 'all' ? ' selected' : '') + '>' + escapeHtml(allLabel) + '</option>' +
          options.map(function (opt) {
            return '<option value="' + escapeHtml(opt.value) + '"' + (currentVal === opt.value ? ' selected' : '') + '>' + escapeHtml(opt.label) + '</option>';
          }).join('') +
        '</select>'
      );
    }

    const videoSelects = [];
    if (groups.length > 0) {
      videoSelects.push(videoFilterSelect('group', t('videoEnsembles'), t('allEnsembles'), state.videoFilterGroup, groups.map(function (vg) {
        return { value: vg.id, label: getLocalizedTitle(vg) };
      })));
    }
    if (allVideos.length > 0 && years.length > 0) {
      videoSelects.push(videoFilterSelect('year', t('filterYear'), t('allYears'), state.videoFilterYear, years.map(function (yr) {
        return { value: yr, label: yr };
      })));
    }
    if (allVideos.length > 0) {
      videoSelects.push(videoFilterSelect('length', t('filterLength'), t('allLengths'), state.videoFilterLength, lengths.map(function (ln) {
        return { value: ln.id, label: ln.label };
      })));
    }

    let bodyHtml = '';
    const selectedEnsemble = state.videoFilterGroup !== 'all' ? getVideoGroupById(state.videoFilterGroup) : null;
    const isEmptyEnsembleOnly = Boolean(
      selectedEnsemble &&
      getVideosForGroup(selectedEnsemble.id).length === 0 &&
      state.videoFilterYear === 'all' &&
      state.videoFilterLength === 'all'
    );

    if (allVideos.length === 0) {
      bodyHtml =
        renderAvailabilityNotice('videoAvailabilityNotice') +
        '<div class="card-grid card-grid-ensembles">' + filteredGroups.map(renderVideoGroupCard).join('') + '</div>';
    } else if (isEmptyEnsembleOnly) {
      bodyHtml =
        renderAvailabilityNotice('videoAvailabilityNotice') +
        '<div class="card-grid card-grid-ensembles">' + renderVideoGroupCard(selectedEnsemble) + '</div>';
    } else if (filteredVideos.length === 0) {
      bodyHtml = (
        '<div class="empty-state">' +
          renderEmptyStateMark() +
          '<p>' + escapeHtml(t('noMatches')) + '</p>' +
          '<button type="button" class="btn-primary" data-action="reset-video-filters">' + escapeHtml(t('resetFilters')) + '</button>' +
        '</div>'
      );
    } else {
      const featMeta = [];
      const featGroup = featuredVideo ? getVideoGroupById(featuredVideo.group) : null;
      const featFav = featuredVideo ? isFavVideo(featuredVideo.id) : false;
      if (featuredVideo) {
        if (featGroup) featMeta.push(escapeHtml(getLocalizedTitle(featGroup)));
        else if (featuredVideo.channelName) featMeta.push(escapeHtml(featuredVideo.channelName));
        if (featuredVideo.place) featMeta.push(escapeHtml(localizePlace(featuredVideo.place)));
        if (featuredVideo.year) featMeta.push(escapeHtml(String(featuredVideo.year)));
        if (featuredVideo.seconds) featMeta.push(escapeHtml(formatTime(featuredVideo.seconds)));
      }
      const featHref = featuredVideo ? routeHref('#video/' + encodeURIComponent(featuredVideo.id)) : '';
      bodyHtml = (
        (featuredVideo ? (
          '<article class="featured-video-card" data-theme="' + escapeHtml(featuredVideo.group || 'manzil-al-wisal') + '">' +
            '<a href="' + escapeHtml(featHref) + '" class="featured-video-media" aria-label="' + escapeHtml(t('playVideo') + colonSep() + getLocalizedTitle(featuredVideo)) + '">' +
              '<img src="' + escapeHtml(safeCover(featuredVideo.cover)) + '" alt="" loading="eager" decoding="async" width="800" height="450">' +
            '</a>' +
            '<div class="featured-video-info">' +
              '<span class="micro-label">' + escapeHtml(t('featuredEnsemble')) + '</span>' +
              '<h2 class="section-heading"><a href="' + escapeHtml(featHref) + '" class="featured-video-title-link">' + escapeHtml(getLocalizedTitle(featuredVideo)) + '</a></h2>' +
              (featMeta.length ? '<p class="card-meta">' + featMeta.join(' &middot; ') + '</p>' : '') +
              '<div class="featured-video-actions">' +
                (isVideoPlayable(featuredVideo) ? '<a href="' + escapeHtml(featHref) + '" class="btn-primary">' + ICONS.play + '<span>' + escapeHtml(t('playVideo')) + '</span></a>' : '') +
                '<button type="button" class="btn-secondary' + (featFav ? ' is-active' : '') + '" data-fav-video-id="' + escapeHtml(featuredVideo.id) + '" data-action="toggle-fav-video" data-id="' + escapeHtml(featuredVideo.id) + '" aria-pressed="' + (featFav ? 'true' : 'false') + '">' + (featFav ? ICONS.heartFilled : ICONS.heart) + '<span>' + escapeHtml(featFav ? t('favouriteRemove') : t('favouriteAdd')) + '</span></button>' +
              '</div>' +
            '</div>' +
          '</article>'
        ) : '') +
        (remainingVideos.length > 0 ? '<div class="card-grid card-grid-videos">' + remainingVideos.map(renderVideoCard).join('') + '</div>' : '')
      );
    }

    const showEnsemblesRow = allVideos.length > 0 &&
      state.videoFilterGroup === 'all' &&
      state.videoFilterYear === 'all' &&
      state.videoFilterLength === 'all' &&
      groups.length > 0;

    return (
      '<section class="section-block">' +
        '<div class="section-header-copy">' +
          '<h1 class="display-hero">' + escapeHtml(t('videosTitle')) + '</h1>' +
          '<p class="section-sub">' + escapeHtml(t('videosSub')) + '</p>' +
        '</div>' +

        '<div class="browse-filter-bar">' +
          '<div class="filter-select-row">' +
            videoSelects.join('') +
            (activeVideoFilters > 0 ? '<button type="button" class="text-btn" data-action="reset-video-filters">' + escapeHtml(t('clearAllFilters')) + ' (' + activeVideoFilters + ')</button>' : '') +
          '</div>' +
        '</div>' +

        bodyHtml +
      '</section>' +
      (showEnsemblesRow ? (
        '<section class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('videoEnsembles')) + '</h2>' +
          '<div class="card-grid card-grid-ensembles">' + groups.map(renderVideoGroupCard).join('') + '</div>' +
        '</section>'
      ) : '')
    );
  }

  function renderEnsembleDetail(groupId) {
    const vg = getVideoGroupById(groupId);
    if (!vg) return renderNotFound();

    const vids = getVideosForGroup(vg.id);
    const otherGroups = state.catalogue.videoGroups.filter(function (x) { return x.id !== vg.id; }).slice(0, 4);
    const notesText = getLocalizedNotes(vg);

    return (
      '<section class="section-block">' +
        '<div><a href="' + escapeHtml(routeHref('#videos')) + '" class="btn-ghost">' + ICONS.back + '<span>' + escapeHtml(t('navVideos')) + '</span></a></div>' +
        '<div class="video-stage">' +
          '<img src="' + escapeHtml(safeCover(vg.cover)) + '" alt="" width="1280" height="720">' +
          (vids.length === 0 ? (
            '<div class="video-stage-overlay">' +
              '<p class="section-sub">' + escapeHtml(t('watchStagePending')) + '</p>' +
            '</div>'
          ) : '') +
        '</div>' +
        '<div class="detail-meta-bar">' +
          '<div class="section-header">' +
            '<div class="section-header-copy">' +
              '<h1 class="display-hero">' + escapeHtml(getLocalizedTitle(vg)) + '</h1>' +
              (vg.place ? '<p class="section-sub">' + escapeHtml(t('metaPlace') + colonSep() + localizePlace(vg.place)) + '</p>' : '') +
              (vids.length > 0 ? '<p class="meta-unknown-note">' + escapeHtml(formatCount('videos', vids.length)) + '</p>' : '') +
              (!vg.place && vids.length === 0 ? '<p class="meta-unknown-note">' + escapeHtml(t('detailsNotYetCatalogued')) + '</p>' : '') +
            '</div>' +
            '<button type="button" class="btn-secondary" data-action="share-ensemble" data-id="' + escapeHtml(vg.id) + '">' + ICONS.share + '<span>' + escapeHtml(t('share')) + '</span></button>' +
          '</div>' +
          (notesText ? '<p class="section-sub">' + escapeHtml(notesText) + '</p>' : '') +
        '</div>' +
        (vids.length > 0 ? '<div class="card-grid card-grid-videos">' + vids.map(renderVideoCard).join('') + '</div>' : '') +
      '</section>' +
      (otherGroups.length > 0 ? (
        '<section class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('relatedVideos')) + '</h2>' +
          '<div class="card-grid card-grid-2">' + otherGroups.map(renderVideoGroupCard).join('') + '</div>' +
        '</section>'
      ) : '')
    );
  }

  function renderVideoDetail(videoId) {
    const video = getVideoById(videoId);
    if (!video) return renderNotFound();

    const vg = getVideoGroupById(video.group);
    const related = state.catalogue.videos.filter(function (v) { return v.id !== video.id; }).slice(0, 4);
    const ytId = typeof video.youtubeId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(video.youtubeId.trim())
      ? video.youtubeId.trim()
      : '';
    const safeSrc = safeMediaSrc(video.src);
    const notesText = getLocalizedNotes(video);
    const channelName = (state.lang !== 'en' && vg)
      ? getLocalizedTitle(vg)
      : (video.channelName || (vg ? getLocalizedTitle(vg) : ''));
    const ytWatchUrl = ytId ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(ytId) : '';
    const favVid = isFavVideo(video.id);

    let stageHtml = '';
    if (ytId) {
      if (!state.isOnline) {
        stageHtml = (
          '<div class="video-stage video-stage-offline" id="video-stage">' +
            '<img src="' + escapeHtml(safeCover(video.cover)) + '" alt="" width="1280" height="720">' +
            '<div class="video-stage-overlay">' +
              '<p class="section-sub">' + escapeHtml(t('offlineVideoNotice')) + '</p>' +
            '</div>' +
          '</div>'
        );
      } else {
        stageHtml = (
          '<div class="video-stage" id="video-stage">' +
            '<button type="button" class="video-facade-btn" data-action="load-youtube-video" data-youtube-id="' + escapeHtml(ytId) + '" data-video-title="' + escapeHtml(getLocalizedTitle(video)) + '" aria-label="' + escapeHtml(t('playVideo') + colonSep() + getLocalizedTitle(video)) + '">' +
              '<img src="' + escapeHtml(safeCover(video.cover)) + '" alt="" width="1280" height="720">' +
              '<span class="video-facade-overlay">' +
                '<span class="video-play-circle" aria-hidden="true">' + ICONS.play + '</span>' +
                '<span class="video-facade-caption">' + escapeHtml(t('playVideo')) + '</span>' +
              '</span>' +
            '</button>' +
          '</div>'
        );
      }
    } else if (safeSrc) {
      stageHtml = (
        '<div class="video-stage" id="video-stage">' +
          '<button type="button" class="video-facade-btn" data-action="load-direct-video" data-video-src="' + escapeHtml(safeSrc) + '" data-video-poster="' + escapeHtml(video.cover || 'cover_qasida.svg') + '" aria-label="' + escapeHtml(t('playVideo') + colonSep() + getLocalizedTitle(video)) + '">' +
            '<img src="' + escapeHtml(safeCover(video.cover)) + '" alt="" width="1280" height="720">' +
            '<span class="video-facade-overlay">' +
              '<span class="video-play-circle" aria-hidden="true">' + ICONS.play + '</span>' +
              '<span class="video-facade-caption">' + escapeHtml(t('playVideo')) + '</span>' +
            '</span>' +
          '</button>' +
        '</div>'
      );
    } else {
      stageHtml = (
        '<div class="video-stage">' +
          '<img src="' + escapeHtml(safeCover(video.cover)) + '" alt="" width="1280" height="720">' +
          '<div class="video-stage-overlay">' +
            '<p class="section-sub">' + escapeHtml(t('watchStagePending')) + '</p>' +
          '</div>' +
        '</div>'
      );
    }

    let channelBarHtml = '';
    if (ytId) {
      channelBarHtml = (
        '<div class="video-channel-bar">' +
          '<div class="video-channel-info">' +
            (channelName ? '<span class="video-channel-name">' + escapeHtml(t('videoChannelLabel') + colonSep() + channelName) + '</span>' : '') +
            '<span class="card-meta">' + escapeHtml(t('videoPrivacyHint')) + '</span>' +
          '</div>' +
          '<a class="btn-secondary btn-compact" href="' + escapeHtml(ytWatchUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(t('watchOnYouTube')) + '</a>' +
        '</div>'
      );
    }

    const knownPairs = [];
    if (video.singer) knownPairs.push('<span class="meta-pair"><strong>' + escapeHtml(t('metaSinger')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(video.singer) + '</span>');
    if (video.place) knownPairs.push('<span class="meta-pair"><strong>' + escapeHtml(t('metaPlace')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(localizePlace(video.place)) + '</span>');
    if (video.date) knownPairs.push('<span class="meta-pair"><strong>' + escapeHtml(t('metaDate')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(formatDisplayDate(video.date)) + '</span>');
    else if (video.year) knownPairs.push('<span class="meta-pair"><strong>' + escapeHtml(t('metaYear')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(String(video.year)) + '</span>');
    if (video.seconds) knownPairs.push('<span class="meta-pair tabular"><strong>' + escapeHtml(t('metaDuration')) + escapeHtml(colonSep()) + '</strong>' + escapeHtml(formatTime(video.seconds)) + '</span>');
    const allMainMetaUnknown = !video.singer && !video.place && !video.year && !video.date;

    return (
      '<section class="section-block">' +
        '<div><a href="' + escapeHtml(routeHref('#videos')) + '" class="btn-ghost">' + ICONS.back + '<span>' + escapeHtml(t('navVideos')) + '</span></a></div>' +
        stageHtml +
        channelBarHtml +
        '<div class="detail-meta-bar">' +
          '<div class="section-header">' +
            '<h1 class="display-hero">' + escapeHtml(getLocalizedTitle(video)) + '</h1>' +
            '<div class="chip-row">' +
              '<button type="button" class="btn-secondary' + (favVid ? ' is-active' : '') + '" data-fav-video-id="' + escapeHtml(video.id) + '" data-action="toggle-fav-video" data-id="' + escapeHtml(video.id) + '" aria-pressed="' + (favVid ? 'true' : 'false') + '">' + (favVid ? ICONS.heartFilled : ICONS.heart) + '<span>' + escapeHtml(favVid ? t('favouriteRemove') : t('favouriteAdd')) + '</span></button>' +
              '<button type="button" class="btn-secondary" data-action="share-video" data-id="' + escapeHtml(video.id) + '">' + ICONS.share + '<span>' + escapeHtml(t('share')) + '</span></button>' +
            '</div>' +
          '</div>' +
          (knownPairs.length ? '<div class="meta-grid">' + knownPairs.join('') + '</div>' : '') +
          (allMainMetaUnknown ? '<p class="meta-unknown-note">' + escapeHtml(t('detailsNotYetCatalogued')) + '</p>' : '') +
          (notesText ? '<p class="section-sub">' + escapeHtml(notesText) + '</p>' : '') +
        '</div>' +
      '</section>' +
      (related.length > 0 ? (
        '<section class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('relatedVideos')) + '</h2>' +
          '<div class="card-grid card-grid-2">' + related.map(renderVideoCard).join('') + '</div>' +
        '</section>'
      ) : '')
    );
  }

  function renderTalks() {
    const talks = getPublicTracks().filter(function (tr) {
      return tr.type === 'talk' || tr.group === 'sufi-talks';
    });
    const talkIds = talks.map(function (tr) { return tr.id; });
    const speedList = [0.75, 1, 1.25, 1.5, 2].map(formatSpeed).join(' · ');

    return (
      '<section class="section-block">' +
        '<div class="talks-header" data-theme="sufi-talks">' +
          '<img src="' + escapeHtml(assetUrl('cover_talks.svg')) + '" alt="" class="talks-header-art" aria-hidden="true">' +
          '<h1 class="display-hero">' + escapeHtml(t('talksTitle')) + '</h1>' +
          '<p class="hero-subtitle">' + escapeHtml(t('talksSub')) + '</p>' +
          '<p class="talks-speed-note">' + escapeHtml(t('speedLabel') + colonSep()) + '<span dir="ltr">' + escapeHtml(speedList) + '</span></p>' +
        '</div>' +
        (talks.length > 0
          ? '<div class="track-list">' + talks.map(function (tr, i) { return renderTrackRow(tr, i + 1, talkIds); }).join('') + '</div>'
          : (
            '<div class="empty-state">' +
              renderEmptyStateMark() +
              '<h2 class="section-heading">' + escapeHtml(t('talksEmptyTitle')) + '</h2>' +
              '<p>' + escapeHtml(t('talksEmptyBody')) + '</p>' +
              '<a href="' + escapeHtml(routeHref('#browse')) + '" class="btn-secondary">' + escapeHtml(t('browseLibrary')) + '</a>' +
            '</div>'
          )
        ) +
      '</section>'
    );
  }

  function renderHistory(storyId) {
    const lang = state.lang;

    function renderSourcesLinks(sources) {
      if (!Array.isArray(sources) || sources.length === 0) return '';
      return sources.map(function (src) {
        const label = (src.label && src.label[lang]) || (src.label && src.label.en) || '';
        return (
          '<a class="story-source" ' + externalLinkAttrs(src.url) + '>' +
            escapeHtml(t('sourceLabel') + colonSep() + label) +
          '</a>'
        );
      }).join('');
    }

    if (storyId) {
      const story = HISTORY_CARDS.find(function (c) { return c.id === storyId; });
      if (!story) return renderNotFound();
      const others = HISTORY_CARDS.filter(function (c) { return c.id !== story.id; }).slice(0, 4);
      return (
        '<section class="section-block">' +
          '<div><a href="' + escapeHtml(routeHref('#history')) + '" class="btn-ghost">' + ICONS.back + '<span>' + escapeHtml(t('backToHistory')) + '</span></a></div>' +
          '<article class="history-story-single">' +
            '<h1 class="display-hero">' + escapeHtml(story.title[lang] || story.title.en) + '</h1>' +
            '<p>' + escapeHtml(story.body[lang] || story.body.en) + '</p>' +
            '<div class="story-footer">' +
              renderSourcesLinks(story.sources) +
              (story.browseHash ? '<a class="story-browse-link" href="' + escapeHtml(routeHref(story.browseHash)) + '">' + escapeHtml(t('exploreRecordings')) + '</a>' : '') +
            '</div>' +
          '</article>' +
        '</section>' +
        '<section class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('relatedStories')) + '</h2>' +
          '<div class="story-grid">' +
            others.map(function (card) {
              return (
                '<article class="story-card">' +
                  '<h3 class="card-title"><a class="story-title-link" href="' + escapeHtml(routeHref('#history/' + encodeURIComponent(card.id))) + '">' + escapeHtml(card.title[lang] || card.title.en) + '</a></h3>' +
                  '<p class="story-body">' + escapeHtml(card.body[lang] || card.body.en) + '</p>' +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</section>'
      );
    }

    const leadCard = HISTORY_CARDS[0];
    const restCards = HISTORY_CARDS.slice(1);

    return (
      '<section class="section-block">' +
        '<div class="section-header-copy">' +
          '<h1 class="display-hero">' + escapeHtml(t('historyTitle')) + '</h1>' +
          '<p class="section-sub">' + escapeHtml(t('historySub')) + '</p>' +
        '</div>' +

        '<article class="history-lead">' +
          '<h2><a class="story-title-link" href="' + escapeHtml(routeHref('#history/' + encodeURIComponent(leadCard.id))) + '">' + escapeHtml(leadCard.title[lang] || leadCard.title.en) + '</a></h2>' +
          '<p>' + escapeHtml(leadCard.body[lang] || leadCard.body.en) + '</p>' +
          '<div class="story-footer">' + renderSourcesLinks(leadCard.sources) + '</div>' +
        '</article>' +
      '</section>' +

      '<section class="section-block history-timeline-wrap">' +
        '<h2 class="section-heading">' + escapeHtml(t('timelineHeading')) + '</h2>' +
        '<div class="history-timeline">' +
          HISTORY_TIMELINE.map(function (ms) {
            const msSources = Array.isArray(ms.sources) && ms.sources.length > 0
              ? ms.sources
              : (ms.sourceUrl ? [{ label: ms.sourceLabel, url: ms.sourceUrl }] : []);
            const linksHtml = msSources.map(function (src) {
              const label = (src.label && src.label[lang]) || (src.label && src.label.en) || '';
              return (
                '<a class="story-source" ' + externalLinkAttrs(src.url) + '>' +
                  escapeHtml(label) +
                '</a>'
              );
            }).join('');
            const noteText = ms.note ? (ms.note[lang] || ms.note.en || '') : '';
            return (
              '<article class="timeline-item">' +
                '<span class="timeline-era">' + escapeHtml(ms.era[lang] || ms.era.en) + '</span>' +
                '<p class="timeline-text">' + escapeHtml(ms.text[lang] || ms.text.en) + '</p>' +
                (noteText ? '<p class="timeline-note">' + escapeHtml(noteText) + '</p>' : '') +
                (linksHtml ? '<div class="timeline-sources">' + linksHtml + '</div>' : '') +
              '</article>'
            );
          }).join('') +
        '</div>' +
      '</section>' +

      '<section class="section-block">' +
        '<div class="story-grid">' +
          restCards.map(function (card) {
            return (
              '<article class="story-card">' +
                '<h2 class="card-title"><a class="story-title-link" href="' + escapeHtml(routeHref('#history/' + encodeURIComponent(card.id))) + '">' + escapeHtml(card.title[lang] || card.title.en) + '</a></h2>' +
                '<p class="story-body">' + escapeHtml(card.body[lang] || card.body.en) + '</p>' +
                '<div class="story-footer">' +
                  renderSourcesLinks(card.sources) +
                  (card.browseHash ? '<a class="story-browse-link" href="' + escapeHtml(routeHref(card.browseHash)) + '">' + escapeHtml(t('exploreRecordings')) + '</a>' : '') +
                '</div>' +
              '</article>'
            );
          }).join('') +
        '</div>' +
      '</section>' +

      '<section class="section-block">' +
        '<h2 class="section-heading">' + escapeHtml(t('glossaryTitle')) + '</h2>' +
        '<div class="glossary-grid">' +
          GLOSSARY_TERMS.map(function (item) {
            const def = lang === 'ar' ? item.ar_def : (lang === 'fr' ? item.fr : item.en);
            const srcLabel = (item.sourceLabel && item.sourceLabel[lang]) || (item.sourceLabel && item.sourceLabel.en) || '';
            let termHeadingHtml = '';
            if (lang === 'ar') {
              termHeadingHtml =
                '<span class="glossary-ar" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</span>' +
                '<span class="glossary-secondary" dir="ltr">' + escapeHtml(item.term) + '</span>';
            } else if (lang === 'fr') {
              termHeadingHtml =
                '<span>' + escapeHtml(item.term_fr || item.term) + '</span>' +
                '<span class="glossary-ar" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</span>';
            } else {
              termHeadingHtml =
                '<span>' + escapeHtml(item.term) + '</span>' +
                '<span class="glossary-ar" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</span>';
            }
            return (
              '<article class="glossary-item">' +
                '<div class="glossary-term">' + termHeadingHtml + '</div>' +
                '<p class="story-body">' + escapeHtml(def) + '</p>' +
                '<a class="story-source" ' + externalLinkAttrs(item.sourceUrl) + '>' +
                  escapeHtml(t('sourceLabel') + colonSep() + srcLabel) +
                '</a>' +
              '</article>'
            );
          }).join('') +
        '</div>' +
      '</section>'
    );
  }

  function renderSearch() {
    const filters = [
      { id: 'all', label: t('searchAll') },
      { id: 'tracks', label: t('viewTracks') },
      { id: 'albums', label: t('viewAlbums') },
      { id: 'videos', label: t('navVideos') },
      { id: 'talks', label: t('navTalks') }
    ];

    return (
      '<section class="section-block">' +
        '<h1 class="display-hero">' + escapeHtml(t('navSearch')) + '</h1>' +
        '<div class="search-sticky">' +
          '<div class="search-box">' +
            '<span aria-hidden="true">' + ICONS.search + '</span>' +
            '<label class="sr-only" for="search-input">' + escapeHtml(t('navSearch')) + '</label>' +
            '<input type="search" id="search-input" class="search-input" autocomplete="off" placeholder="' + escapeHtml(t('searchPlaceholder')) + '" value="' + escapeHtml(state.searchQuery) + '">' +
            '<button type="button" class="icon-btn" id="search-clear-btn" aria-label="' + escapeHtml(t('searchClear')) + '"' + (state.searchQuery ? '' : ' hidden') + '>' + ICONS.close + '</button>' +
          '</div>' +
          '<div class="chip-row search-filter-chips">' +
            filters.map(function (fl) {
              return '<button type="button" class="filter-chip" data-search-filter="' + escapeHtml(fl.id) + '" aria-pressed="' + (state.searchFilter === fl.id ? 'true' : 'false') + '">' + escapeHtml(fl.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div id="search-results-area">' + buildSearchResultsHtml() + '</div>' +
      '</section>'
    );
  }

  function buildSearchResultsHtml() {
    let qNorm = normalizeSearch(state.searchQuery);
    /* Nonsense such as a repeated letter must not match everything. */
    if (qNorm.length === 1 && String(state.searchQuery).trim().length > 2) qNorm = String(state.searchQuery).trim().toLowerCase();
    if (!qNorm) {
      const occasions = SEARCH_OCCASIONS[state.lang] || SEARCH_OCCASIONS.en;
      let recentHtml = '';
      if (state.searches.length > 0) {
        recentHtml = (
          '<div class="section-block">' +
            '<div class="section-header">' +
              '<h2 class="section-heading">' + escapeHtml(t('recentSearches')) + '</h2>' +
              '<button type="button" class="text-btn" data-action="clear-searches">' + escapeHtml(t('clearHistory')) + '</button>' +
            '</div>' +
            '<div class="chip-row">' +
              state.searches.map(function (term) {
                return '<button type="button" class="filter-chip" data-quick-search="' + escapeHtml(term) + '">' + escapeHtml(term) + '</button>';
              }).join('') +
            '</div>' +
          '</div>'
        );
      }

      const collectionTiles = (
        '<div class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('browseCollections')) + '</h2>' +
          '<div class="search-browse-grid">' +
            state.catalogue.groups.map(function (g) {
              return (
                '<a href="' + escapeHtml(routeHref(getGroupTargetHash(g))) + '" class="search-browse-tile" data-theme="' + escapeHtml(g.id) + '">' +
                  '<span>' + escapeHtml(getLocalizedTitle(g)) + '</span>' +
                  '<img src="' + escapeHtml(safeCover(g.cover)) + '" alt="" loading="eager" decoding="async" width="104" height="104">' +
                '</a>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );

      return (
        '<div class="view-container search-results-stack">' +
          recentHtml +
          '<div class="section-block search-occasions-block">' +
            '<h2 class="section-heading">' + escapeHtml(t('browseOccasions')) + '</h2>' +
            '<div class="chip-row">' +
              occasions.map(function (term) {
                return '<button type="button" class="filter-chip" data-quick-search="' + escapeHtml(term) + '">' + escapeHtml(term) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          collectionTiles +
        '</div>'
      );
    }

    const qTokens = qNorm.split(' ').filter(Boolean);

    function allTokensMatch(text) {
      if (!text) return false;
      for (let i = 0; i < qTokens.length; i++) {
        if (text.indexOf(qTokens[i]) === -1) return false;
      }
      return true;
    }

    /* Forgive a small spelling slip: one letter wrong, or two in longer words. */
    function closeEnough(a, b, max) {
      if (Math.abs(a.length - b.length) > max) return false;
      let prev = [];
      for (let j = 0; j <= b.length; j++) prev[j] = j;
      for (let i = 1; i <= a.length; i++) {
        const row = [i];
        for (let j = 1; j <= b.length; j++) {
          row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        prev = row;
      }
      return prev[b.length] <= max;
    }

    function closeTokensMatch(text) {
      const words = text.split(' ');
      return qTokens.every(function (tok) {
        if (text.indexOf(tok) !== -1) return true;
        if (tok.length < 4) return false;
        const max = tok.length >= 7 ? 2 : 1;
        return words.some(function (w) { return w.length >= 4 && w[0] === tok[0] && closeEnough(tok, w, max); });
      });
    }

    function scoreItem(item, extraText) {
      const placeEntry = item.place && PLACE_NAMES[item.place] ? PLACE_NAMES[item.place] : null;
      const typeKey = item.type ? 'type_' + item.type : '';
      const typeLabels = typeKey
        ? [I18N.en[typeKey], I18N.ar[typeKey], I18N.fr[typeKey]].filter(Boolean)
        : [];
      const titles = [item.title, item.title_ar, item.title_fr].filter(Boolean).map(normalizeSearch);

      for (let i = 0; i < titles.length; i++) {
        if (titles[i] === qNorm) return 100;
      }
      for (let j = 0; j < titles.length; j++) {
        if (titles[j].indexOf(qNorm) === 0) return 85;
      }
      for (let k = 0; k < titles.length; k++) {
        if (titles[k].indexOf(qNorm) !== -1) return 70;
      }
      for (let m = 0; m < titles.length; m++) {
        if (qTokens.length > 1 && allTokensMatch(titles[m])) return 60;
      }

      const haystack = normalizeSearch([
        item.title,
        item.title_ar,
        item.title_fr,
        item.rawFilename,
        item.rawTitle,
        item.channelName,
        item.singer,
        item.place,
        placeEntry && placeEntry.ar,
        placeEntry && placeEntry.fr,
        item.year,
        item.date,
        item.date ? formatDisplayDate(item.date) : '',
        item.type,
        typeLabels.join(' '),
        item.notes,
        item.notes_ar,
        item.notes_fr,
        extraText || ''
      ].filter(Boolean).join(' '));
      if (haystack.indexOf(qNorm) !== -1) return 40;
      if (allTokensMatch(haystack)) return 30;
      return closeTokensMatch(haystack) ? 15 : 0;
    }

    function rankMatches(list, extraFn) {
      return list
        .map(function (it) { return { item: it, score: scoreItem(it, extraFn(it)) }; })
        .filter(function (entry) { return entry.score > 0; })
        .sort(function (a, b) { return b.score - a.score; })
        .map(function (entry) { return entry.item; });
    }

    /* Filter public tracks only so sound-test never leaks into Search. */
    const matchedTracks = rankMatches(getPublicTracks(), function (tr) {
      const g = getGroupById(tr.group);
      const a = getAlbumById(tr.album);
      return [g && g.title, g && g.title_ar, g && g.title_fr, a && a.title, a && a.title_ar, a && a.title_fr].filter(Boolean).join(' ');
    });

    const matchedTalks = matchedTracks.filter(function (tr) {
      return tr.type === 'talk' || tr.group === 'sufi-talks';
    });

    const matchedMusicTracks = matchedTracks.filter(function (tr) {
      return tr.type !== 'talk' && tr.group !== 'sufi-talks';
    });

    const matchedAlbums = rankMatches(state.catalogue.albums, function (al) {
      const g = getGroupById(al.group);
      return g ? [g.title, g.title_ar, g.title_fr].join(' ') : '';
    });

    const matchedVideos = rankMatches(state.catalogue.videos, function (v) {
      const vg = getVideoGroupById(v.group);
      return vg ? [vg.title, vg.title_ar, vg.title_fr].join(' ') : '';
    });

    const matchedVideoGroups = rankMatches(state.catalogue.videoGroups, function () { return ''; });

    /* Match History & Glossary entries so searching Busiri, Munshid, or Nawba returns helpful results. */
    const matchedHistory = HISTORY_CARDS.filter(function (card) {
      const hay = normalizeSearch([
        card.title.en, card.title.ar, card.title.fr,
        card.body.en, card.body.ar, card.body.fr
      ].join(' '));
      return allTokensMatch(hay);
    });
    const matchedGlossary = GLOSSARY_TERMS.filter(function (item) {
      const hay = normalizeSearch([
        item.term, item.term_fr, item.ar, item.en, item.ar_def, item.fr
      ].join(' '));
      return allTokensMatch(hay);
    });

    const sf = state.searchFilter;
    const showTracks = sf === 'all' || sf === 'tracks';
    const showAlbums = sf === 'all' || sf === 'albums';
    const showVideos = sf === 'all' || sf === 'videos';
    const showTalks = sf === 'all' || sf === 'talks';
    const showKnowledge = sf === 'all';

    const sections = [];
    let topKind = null;
    let topId = null;

    const totalMedia = matchedTracks.length + matchedAlbums.length + matchedVideos.length + matchedVideoGroups.length;
    if (sf === 'all' && totalMedia > 3) {
      if (matchedTracks[0]) {
        topKind = matchedTracks[0].type === 'talk' || matchedTracks[0].group === 'sufi-talks' ? 'talk' : 'track';
        topId = matchedTracks[0].id;
        const allMatchedIds = matchedTracks.map(function (tr) { return tr.id; });
        sections.push(
          '<div class="section-block">' +
            '<h2 class="section-heading">' + escapeHtml(t('topMatch')) + '</h2>' +
            '<div class="track-list">' + renderTrackRow(matchedTracks[0], null, allMatchedIds) + '</div>' +
          '</div>'
        );
      } else if (matchedAlbums[0]) {
        topKind = 'album';
        topId = matchedAlbums[0].id;
        sections.push(
          '<div class="section-block">' +
            '<h2 class="section-heading">' + escapeHtml(t('topMatch')) + '</h2>' +
            '<div class="card-grid card-grid-2">' + renderAlbumCard(matchedAlbums[0]) + '</div>' +
          '</div>'
        );
      } else if (matchedVideos[0]) {
        topKind = 'video';
        topId = matchedVideos[0].id;
        sections.push(
          '<div class="section-block">' +
            '<h2 class="section-heading">' + escapeHtml(t('topMatch')) + '</h2>' +
            '<div class="card-grid card-grid-2">' + renderVideoCard(matchedVideos[0]) + '</div>' +
          '</div>'
        );
      } else if (matchedVideoGroups[0]) {
        topKind = 'ensemble';
        topId = matchedVideoGroups[0].id;
        sections.push(
          '<div class="section-block">' +
            '<h2 class="section-heading">' + escapeHtml(t('topMatch')) + '</h2>' +
            '<div class="card-grid card-grid-2">' + renderVideoGroupCard(matchedVideoGroups[0]) + '</div>' +
          '</div>'
        );
      }
    }

    const listTracks = topKind === 'track'
      ? matchedMusicTracks.filter(function (tr) { return tr.id !== topId; })
      : matchedMusicTracks;
    const listAlbums = topKind === 'album'
      ? matchedAlbums.filter(function (al) { return al.id !== topId; })
      : matchedAlbums;
    const listVideos = topKind === 'video'
      ? matchedVideos.filter(function (v) { return v.id !== topId; })
      : matchedVideos;
    const listEnsembles = topKind === 'ensemble'
      ? matchedVideoGroups.filter(function (vg) { return vg.id !== topId; })
      : matchedVideoGroups;
    const listTalks = topKind === 'talk'
      ? matchedTalks.filter(function (tr) { return tr.id !== topId; })
      : matchedTalks;

    if (showTracks && listTracks.length > 0) {
      const ids = matchedMusicTracks.map(function (tr) { return tr.id; });
      const hasUnplayable = listTracks.some(function (tr) { return !isTrackPlayable(tr); });
      sections.push(
        '<div class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('viewTracks')) + ' (' + listTracks.length + ')</h2>' +
          (hasUnplayable ? renderAvailabilityNotice('availabilityNotice') : '') +
          '<div class="track-list">' + listTracks.map(function (tr, i) { return renderTrackRow(tr, i + 1, ids); }).join('') + '</div>' +
        '</div>'
      );
    }

    if (showAlbums && listAlbums.length > 0) {
      sections.push(
        '<div class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('viewAlbums')) + ' (' + listAlbums.length + ')</h2>' +
          '<div class="card-grid">' + listAlbums.map(renderAlbumCard).join('') + '</div>' +
        '</div>'
      );
    }

    if (showVideos && (listVideos.length > 0 || listEnsembles.length > 0)) {
      const videoCards = listVideos.map(renderVideoCard).concat(listEnsembles.map(renderVideoGroupCard));
      sections.push(
        '<div class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('navVideos')) + ' (' + videoCards.length + ')</h2>' +
          '<div class="card-grid card-grid-videos">' + videoCards.join('') + '</div>' +
        '</div>'
      );
    }

    if (showTalks && listTalks.length > 0) {
      const tIds = matchedTalks.map(function (tr) { return tr.id; });
      sections.push(
        '<div class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('talksTitle')) + ' (' + listTalks.length + ')</h2>' +
          '<div class="track-list">' + listTalks.map(function (tr, i) { return renderTrackRow(tr, i + 1, tIds); }).join('') + '</div>' +
        '</div>'
      );
    }

    if (showKnowledge && (matchedHistory.length > 0 || matchedGlossary.length > 0)) {
      const lang = state.lang;
      const knowledgeItems = [];
      matchedGlossary.slice(0, 4).forEach(function (g) {
        const heading = lang === 'ar' ? g.ar : (lang === 'fr' ? (g.term_fr || g.term) + ' · ' + g.ar : g.term + ' · ' + g.ar);
        const def = lang === 'ar' ? g.ar_def : (lang === 'fr' ? g.fr : g.en);
        knowledgeItems.push(
          '<a href="' + escapeHtml(routeHref('#history')) + '" class="search-history-item">' +
            '<span class="card-title">' + escapeHtml(heading) + '</span>' +
            '<span class="card-meta">' + escapeHtml(def) + '</span>' +
          '</a>'
        );
      });
      matchedHistory.slice(0, 4).forEach(function (c) {
        knowledgeItems.push(
          '<a href="' + escapeHtml(routeHref('#history/' + encodeURIComponent(c.id))) + '" class="search-history-item">' +
            '<span class="card-title">' + escapeHtml(c.title[lang] || c.title.en) + '</span>' +
            '<span class="card-meta">' + escapeHtml(c.body[lang] || c.body.en) + '</span>' +
          '</a>'
        );
      });
      sections.push(
        '<div class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('historyAndGlossary')) + ' (' + (matchedHistory.length + matchedGlossary.length) + ')</h2>' +
          '<div class="search-history-list">' + knowledgeItems.join('') + '</div>' +
        '</div>'
      );
    }

    const visibleCount =
      (showTracks ? matchedMusicTracks.length : 0) +
      (showAlbums ? matchedAlbums.length : 0) +
      (showVideos ? matchedVideos.length + matchedVideoGroups.length : 0) +
      (showTalks ? matchedTalks.length : 0) +
      (showKnowledge ? matchedHistory.length + matchedGlossary.length : 0);
    const liveCountHtml = '<p class="section-sub search-count-live tabular" role="status" aria-live="polite">' + escapeHtml(formatCount('results', visibleCount)) + '</p>';

    if (sections.length === 0) {
      return liveCountHtml + '<div class="empty-state">' + renderEmptyStateMark() + '<p>' + escapeHtml(t('noSearchResults')) + '</p></div>';
    }
    return '<div class="view-container search-results-stack">' + liveCountHtml + sections.join('') + '</div>';
  }

  function renderFavourites() {
    const favTracks = state.favourites.map(getTrackById).filter(Boolean);
    const playableFavs = favTracks.filter(isTrackPlayable);
    const favVideos = state.favVideos.map(getVideoById).filter(Boolean);
    const favAlbums = state.favAlbums.map(getAlbumById).filter(Boolean);
    const recentTracks = state.recent.map(getTrackById).filter(function (tr) { return Boolean(tr && isTrackPlayable(tr)); });
    const favIds = favTracks.map(function (tr) { return tr.id; });
    const recIds = recentTracks.map(function (tr) { return tr.id; });

    const tab = state.favTab || 'tracks';
    const tabs = [
      { id: 'tracks', label: t('viewTracks'), count: favTracks.length },
      { id: 'videos', label: t('navVideos'), count: favVideos.length },
      { id: 'albums', label: t('viewAlbums'), count: favAlbums.length },
      { id: 'playlists', label: t('playlistsTitle'), count: state.playlists.length }
    ];

    let tabBody = '';
    if (tab === 'videos') {
      tabBody = favVideos.length > 0
        ? '<div class="card-grid card-grid-videos">' + favVideos.map(renderVideoCard).join('') + '</div>'
        : '<div class="empty-state">' + renderEmptyStateMark() + '<p>' + escapeHtml(t('favouritesVideosEmpty')) + '</p><a href="' + escapeHtml(routeHref('#videos')) + '" class="btn-primary">' + escapeHtml(t('watchVideos')) + '</a></div>';
    } else if (tab === 'albums') {
      tabBody = favAlbums.length > 0
        ? '<div class="card-grid">' + favAlbums.map(renderAlbumCard).join('') + '</div>'
        : '<div class="empty-state">' + renderEmptyStateMark() + '<p>' + escapeHtml(t('favouritesAlbumsEmpty')) + '</p><a href="' + escapeHtml(routeHref('#browse?view=albums')) + '" class="btn-primary">' + escapeHtml(t('browseLibrary')) + '</a></div>';
    } else if (tab === 'playlists') {
      tabBody = (
        '<div class="playlists-header-bar">' +
          '<p class="section-sub">' + escapeHtml(t('playlistsSub')) + '</p>' +
          '<button type="button" class="btn-primary" data-action="open-create-playlist">' + ICONS.plus + '<span>' + escapeHtml(t('createPlaylist')) + '</span></button>' +
        '</div>' +
        (state.playlists.length > 0
          ? '<div class="playlist-list">' + state.playlists.map(function (pl) {
              const validTracks = pl.trackIds.map(getTrackById).filter(Boolean);
              const playableCount = validTracks.filter(isTrackPlayable).length;
              return (
                '<article class="playlist-card">' +
                  '<a href="' + escapeHtml(routeHref('#playlist/' + encodeURIComponent(pl.id))) + '" class="playlist-card-main">' +
                    '<span class="playlist-card-icon" aria-hidden="true">' + ICONS.playlist + '</span>' +
                    '<span class="playlist-card-info">' +
                      '<span class="card-title">' + escapeHtml(pl.name) + '</span>' +
                      '<span class="card-meta">' + escapeHtml(formatCount('tracks', validTracks.length)) + '</span>' +
                    '</span>' +
                  '</a>' +
                  '<div class="playlist-card-actions">' +
                    '<button type="button" class="icon-btn" data-action="play-playlist" data-id="' + escapeHtml(pl.id) + '"' + (playableCount === 0 ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('playAll') + colonSep() + pl.name) + '">' + ICONS.play + '</button>' +
                    '<button type="button" class="icon-btn" data-action="open-rename-playlist" data-id="' + escapeHtml(pl.id) + '" aria-label="' + escapeHtml(t('renamePlaylist') + colonSep() + pl.name) + '">' + ICONS.edit + '</button>' +
                    '<button type="button" class="icon-btn" data-action="delete-playlist" data-id="' + escapeHtml(pl.id) + '" aria-label="' + escapeHtml(t('deletePlaylist') + colonSep() + pl.name) + '">' + ICONS.trash + '</button>' +
                  '</div>' +
                '</article>'
              );
            }).join('') + '</div>'
          : '<div class="empty-state">' + renderEmptyStateMark() + '<p>' + escapeHtml(t('playlistsEmpty')) + '</p></div>'
        )
      );
    } else {
      tabBody = favTracks.length > 0
        ? (playableFavs.length < favTracks.length ? renderAvailabilityNotice('availabilityNotice') : '') +
          '<div class="track-list">' + favTracks.map(function (tr, i) { return renderTrackRow(tr, i + 1, favIds); }).join('') + '</div>'
        : '<div class="empty-state">' + renderEmptyStateMark() + '<p>' + escapeHtml(t('favouritesEmpty')) + '</p><a href="' + escapeHtml(routeHref('#browse')) + '" class="btn-primary">' + escapeHtml(t('browseLibrary')) + '</a></div>';
    }

    return (
      '<section class="section-block">' +
        '<div class="section-header">' +
          '<div class="section-header-copy">' +
            '<h1 class="display-hero">' + escapeHtml(t('favouritesTitle')) + '</h1>' +
            '<p class="section-sub">' + escapeHtml(t('favouritesSub')) + '</p>' +
          '</div>' +
          (tab === 'tracks' && favTracks.length > 0 ? '<button type="button" class="btn-primary' + (playableFavs.length === 0 ? ' btn-unavailable' : '') + '" data-action="play-favourites"' + (playableFavs.length === 0 ? ' disabled' : '') + '>' + ICONS.play + '<span>' + escapeHtml(t('playAll')) + '</span></button>' : '') +
        '</div>' +
        '<div class="segmented fav-tabs" role="tablist" aria-label="' + escapeHtml(t('favouritesTitle')) + '">' +
          tabs.map(function (tb) {
            const active = tb.id === tab;
            return '<button type="button" role="tab" class="segmented-btn" data-fav-tab="' + tb.id + '" aria-selected="' + (active ? 'true' : 'false') + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
              escapeHtml(tb.label) + (tb.count > 0 ? ' <span class="tabular">(' + tb.count + ')</span>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
        tabBody +
      '</section>' +
      (recentTracks.length > 0 ? (
        '<section class="section-block">' +
          '<h2 class="section-heading">' + escapeHtml(t('recentlyPlayed')) + '</h2>' +
          '<div class="track-list">' + recentTracks.map(function (tr, i) { return renderTrackRow(tr, i + 1, recIds); }).join('') + '</div>' +
        '</section>'
      ) : '')
    );
  }

  function renderPlaylistDetail(playlistId) {
    const pl = getPlaylistById(playlistId);
    if (!pl) return renderNotFound();
    const plTracks = pl.trackIds.map(getTrackById).filter(Boolean);
    const playableTracks = plTracks.filter(isTrackPlayable);
    const plIds = plTracks.map(function (tr) { return tr.id; });

    return (
      '<section class="section-block">' +
        '<div><button type="button" class="btn-ghost" data-action="back-to-playlists">' + ICONS.back + '<span>' + escapeHtml(t('playlistsTitle')) + '</span></button></div>' +
        '<div class="section-header">' +
          '<div class="section-header-copy">' +
            '<h1 class="display-hero">' + escapeHtml(pl.name) + '</h1>' +
            '<p class="section-sub">' + escapeHtml(formatCount('tracks', plTracks.length) + ' · ' + t('playlistsSub')) + '</p>' +
          '</div>' +
          '<div class="chip-row">' +
            '<button type="button" class="btn-primary' + (playableTracks.length === 0 ? ' btn-unavailable' : '') + '" data-action="play-playlist" data-id="' + escapeHtml(pl.id) + '"' + (playableTracks.length === 0 ? ' disabled' : '') + '>' + ICONS.play + '<span>' + escapeHtml(t('playAll')) + '</span></button>' +
            '<button type="button" class="btn-secondary" data-action="open-rename-playlist" data-id="' + escapeHtml(pl.id) + '">' + ICONS.edit + '<span>' + escapeHtml(t('renamePlaylist')) + '</span></button>' +
            '<button type="button" class="btn-ghost" data-action="delete-playlist" data-id="' + escapeHtml(pl.id) + '">' + ICONS.trash + '<span>' + escapeHtml(t('deletePlaylist')) + '</span></button>' +
          '</div>' +
        '</div>' +
        (plTracks.length > 0
          ? '<div class="playlist-track-list">' + plTracks.map(function (tr, idx) {
              const playable = isTrackPlayable(tr);
              return (
                '<div class="playlist-track-item">' +
                  '<button type="button" class="icon-btn" data-action="play-track" data-id="' + escapeHtml(tr.id) + '" data-queue-ctx="' + escapeHtml(plIds.join(',')) + '"' + (!playable ? ' disabled' : '') + ' aria-label="' + escapeHtml(t('play') + ' ' + getLocalizedTitle(tr)) + '">' + ICONS.play + '</button>' +
                  '<button type="button" class="track-text queue-item-btn" data-action="open-track-player" data-id="' + escapeHtml(tr.id) + '" data-queue-ctx="' + escapeHtml(plIds.join(',')) + '">' +
                    '<span class="track-title"><bdi>' + escapeHtml(getLocalizedTitle(tr)) + '</bdi></span>' +
                    '<span class="card-meta">' + escapeHtml(formatTime(tr.seconds)) + (!playable ? ' · ' + escapeHtml(t('audioSoon')) : '') + '</span>' +
                  '</button>' +
                  '<div class="queue-item-controls">' +
                    '<button type="button" class="icon-btn" data-action="pl-move-up" data-id="' + escapeHtml(pl.id) + '" data-index="' + idx + '" aria-label="' + escapeHtml(t('moveUp')) + '"' + (idx === 0 ? ' disabled' : '') + '>' + ICONS.up + '</button>' +
                    '<button type="button" class="icon-btn" data-action="pl-move-down" data-id="' + escapeHtml(pl.id) + '" data-index="' + idx + '" aria-label="' + escapeHtml(t('moveDown')) + '"' + (idx === plTracks.length - 1 ? ' disabled' : '') + '>' + ICONS.down + '</button>' +
                    '<button type="button" class="icon-btn" data-action="pl-remove-track" data-id="' + escapeHtml(pl.id) + '" data-index="' + idx + '" aria-label="' + escapeHtml(t('remove')) + '">' + ICONS.trash + '</button>' +
                  '</div>' +
                '</div>'
              );
            }).join('') + '</div>'
          : '<div class="empty-state">' + renderEmptyStateMark() + '<p>' + escapeHtml(t('playlistEmpty')) + '</p><a href="' + escapeHtml(routeHref('#browse')) + '" class="btn-primary">' + escapeHtml(t('browseLibrary')) + '</a></div>'
        ) +
      '</section>'
    );
  }

  function renderAbout() {
    const appName = getAppName();
    const soundTest = getTrackById('sound-test');

    const shortcuts = [
      { key: state.lang === 'fr' ? 'Espace' : (state.lang === 'ar' ? 'المسافة' : 'Space'), desc: t('shortcutSpace') },
      { key: '← / →', desc: t('shortcutSeek') },
      { key: '↑ / ↓', desc: t('shortcutVol') },
      { key: 'N / P', desc: t('shortcutNextPrev') },
      { key: 'M', desc: t('shortcutMute') },
      { key: state.lang === 'fr' ? 'Échap' : (state.lang === 'ar' ? 'خروج (Esc)' : 'Esc'), desc: t('shortcutEsc') }
    ];

    return (
      '<section class="section-block">' +
        '<h1 class="display-hero">' + escapeHtml(t('aboutTitle', { name: appName })) + '</h1>' +
        '<div class="about-column">' +
          '<div class="about-brand-banner">' +
            renderAnimatedLogoSvg({ weight: 'ui', state: 'ambient', extraClass: 'about-brand-mark about-brand-logo', ariaLabel: appName }) +
            '<p class="about-brand-wordmark">' + renderBrandWordmarkHtml() + '</p>' +
          '</div>' +

          '<div class="prose-card">' +
            '<h2 class="section-heading">' + escapeHtml(t('aboutAppHeading')) + '</h2>' +
            '<p>' + escapeHtml(t('aboutAppBody1', { name: appName })) + '</p>' +
            '<p>' + escapeHtml(t('aboutAppBody2')) + '</p>' +
          '</div>' +

          (soundTest ? (
            '<div class="prose-card">' +
              '<h2 class="section-heading">' + escapeHtml(t('soundTestSectionHeading')) + '</h2>' +
              '<div class="continue-card">' +
                '<img class="continue-cover" src="' + escapeHtml(safeCover(soundTest.cover)) + '" alt="" width="48" height="48">' +
                '<div class="continue-body">' +
                  '<h3 class="continue-title">' + escapeHtml(getLocalizedTitle(soundTest)) + '</h3>' +
                  '<p class="card-meta">' + escapeHtml(getLocalizedNotes(soundTest)) + '</p>' +
                '</div>' +
                '<button type="button" class="btn-secondary" data-action="play-sound-test">' + ICONS.play + '<span>' + escapeHtml(t('trySoundTest')) + '</span></button>' +
              '</div>' +
            '</div>'
          ) : '') +

          '<div class="prose-card about-shortcuts-card">' +
            '<h2 class="section-heading">' + escapeHtml(t('aboutShortcutsHeading')) + '</h2>' +
            '<p>' + escapeHtml(t('aboutShortcutsNote')) + '</p>' +
            '<div class="shortcut-grid">' +
              shortcuts.map(function (sc) {
                return (
                  '<div class="shortcut-row">' +
                    '<kbd class="shortcut-key" dir="ltr">' + escapeHtml(sc.key) + '</kbd>' +
                    '<span>' + escapeHtml(sc.desc) + '</span>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="prose-card">' +
            '<h2 class="section-heading">' + escapeHtml(t('aboutInstallHeading')) + '</h2>' +
            '<p>' + escapeHtml(t('aboutInstallBody', { name: appName })) + '</p>' +
            (state.deferredInstallPrompt ? (
              '<div class="install-cta-wrap">' +
                '<button type="button" class="btn-primary" data-action="install-app">' + ICONS.install + '<span>' + escapeHtml(t('installApp')) + '</span></button>' +
              '</div>'
            ) : '') +
            '<div class="ios-install-guide">' +
              '<p class="micro-label">' + escapeHtml(t('installIosHeading')) + '</p>' +
              '<p>' + escapeHtml(t('installIosStep1')) + '</p>' +
              '<p>' + escapeHtml(t('installIosStep2')) + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderNotFound() {
    return (
      '<div class="empty-state">' +
        renderEmptyStateMark() +
        '<h1 class="section-heading">' + escapeHtml(t('notFoundTitle')) + '</h1>' +
        '<p>' + escapeHtml(t('notFoundBody')) + '</p>' +
        '<a href="' + escapeHtml(routeHref('#home')) + '" class="btn-primary">' + escapeHtml(t('goHome')) + '</a>' +
      '</div>'
    );
  }

  function resetActiveVideoDecoder() {
    const activeVideo = document.getElementById('samaa-video');
    if (activeVideo) {
      try {
        activeVideo.pause();
        activeVideo.removeAttribute('src');
        activeVideo.querySelectorAll('source').forEach(function (s) { s.remove(); });
        activeVideo.load();
      } catch (_e) {}
    }
  }

  function renderRoute(animateView) {
    resetActiveVideoDecoder();
    const r = state.route;
    let html = '';
    if (r.page === 'home') html = renderHome();
    else if (r.page === 'browse') html = renderBrowse();
    else if (r.page === 'album') html = renderAlbum(r.id);
    else if (r.page === 'player') html = renderFullPlayer(null);
    else if (r.page === 'track') html = renderFullPlayer(r.id);
    else if (r.page === 'videos') html = renderVideos();
    else if (r.page === 'video') html = renderVideoDetail(r.id);
    else if (r.page === 'ensemble') html = renderEnsembleDetail(r.id);
    else if (r.page === 'talks') html = renderTalks();
    else if (r.page === 'history') html = renderHistory(r.id);
    else if (r.page === 'search') html = renderSearch();
    else if (r.page === 'favourites') html = renderFavourites();
    else if (r.page === 'playlist') html = renderPlaylistDetail(r.id);
    else if (r.page === 'about') html = renderAbout();
    else html = renderNotFound();

    els.viewContainer.classList.remove('view-entering');
    els.viewContainer.innerHTML = html;
    if (animateView && state.hasRenderedInitialRoute && !prefersReducedMotion()) {
      if (r.page === 'player' || r.page === 'track') {
        const fp = els.viewContainer.querySelector('.full-player');
        if (fp) {
          fp.classList.add('is-entering');
          window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
              fp.classList.remove('is-entering');
            });
          });
        }
      } else {
        void els.viewContainer.offsetWidth;
        els.viewContainer.classList.add('view-entering');
        els.viewContainer.addEventListener('animationend', function () {
          els.viewContainer.classList.remove('view-entering');
        }, { once: true });
      }
    }
    bindViewSpecificInputs();
  }

  function collapseFullPlayerSmooth() {
    state.viewingTrackId = null;
    state.openPlayerPopover = null;
    const dest = state.lastNonPlayerHash || '#home';
    const fp = document.querySelector('.full-player');
    if (fp && !prefersReducedMotion()) {
      fp.classList.add('is-closing');
      window.setTimeout(function () {
        navigate(dest);
      }, 210);
    } else {
      navigate(dest);
    }
  }

  function bindViewSpecificInputs() {
    document.querySelectorAll('[data-browse-select]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const cat = sel.getAttribute('data-browse-select');
        const val = sel.value;
        const f = getBrowseFiltersFromRoute();
        f[cat] = val && val !== 'all' ? [val] : [];
        /* Let auto-view switch naturally when collection changes. */
        if (cat === 'group') f.explicitView = null;
        state.pendingFocusSelector = '[data-browse-select="' + cssEscape(cat) + '"]';
        navigate(buildBrowseHash(f));
      });
    });

    document.querySelectorAll('[data-video-select]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const cat = sel.getAttribute('data-video-select');
        const val = sel.value || 'all';
        const nextGroup = cat === 'group' ? val : state.videoFilterGroup;
        const nextYear = cat === 'year' ? val : state.videoFilterYear;
        const nextLen = cat === 'length' ? val : state.videoFilterLength;
        state.pendingFocusSelector = '[data-video-select="' + cssEscape(cat) + '"]';
        navigate(buildVideosHash(nextGroup, nextYear, nextLen));
      });
    });

    const sortEl = document.getElementById('browse-sort');
    if (sortEl) {
      sortEl.addEventListener('change', function () {
        const f = getBrowseFiltersFromRoute();
        f.sort = sortEl.value;
        state.pendingFocusSelector = '#browse-sort';
        navigate(buildBrowseHash(f));
      });
    }

    const searchInput = document.getElementById('search-input');
    const clearBtn = document.getElementById('search-clear-btn');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.searchQuery = searchInput.value;
        if (clearBtn) clearBtn.hidden = !state.searchQuery;
        if (state.searchDebounceTimer) window.clearTimeout(state.searchDebounceTimer);
        state.searchDebounceTimer = window.setTimeout(function () {
          const area = document.getElementById('search-results-area');
          if (area) area.innerHTML = buildSearchResultsHtml();
        }, 150);
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && state.searchQuery.trim()) {
          saveSearchHistory(state.searchQuery.trim());
        }
      });
    }
    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', function () {
        if (state.searchDebounceTimer) window.clearTimeout(state.searchDebounceTimer);
        state.searchQuery = '';
        searchInput.value = '';
        clearBtn.hidden = true;
        const area = document.getElementById('search-results-area');
        if (area) area.innerHTML = buildSearchResultsHtml();
        searchInput.focus();
      });
    }

    const fullSeek = document.getElementById('full-player-seek');
    if (fullSeek) {
      setRangeVisualProgress(fullSeek);
      fullSeek.addEventListener('input', function () {
        seekToSeconds(Number(fullSeek.value));
      });
    }

    const fullVol = document.getElementById('full-volume');
    if (fullVol) {
      setRangeVisualProgress(fullVol);
      fullVol.addEventListener('input', function () {
        setVolume(fullVol.value);
      });
    }

    const videoEl = document.getElementById('samaa-video');
    if (videoEl) {
      videoEl.addEventListener('play', pauseAudioForVideo);
      videoEl.addEventListener('error', function () {
        showToast(t('videoLoadError'));
      });
    }
  }

  function saveSearchHistory(term) {
    const clean = String(term || '').trim().slice(0, 100);
    if (!clean) return;
    state.searches = [clean].concat(state.searches.filter(function (x) { return x !== clean; })).slice(0, 6);
    writeStorage(STORAGE_KEYS.searches, state.searches);
  }

  /* =========================================================================
   * Navigation, Language Switch, Drawers, and Modals
   * ========================================================================= */
  function renderLangButtons(container) {
    if (!container) return;
    const langs = [
      { id: 'en', label: 'EN' },
      { id: 'ar', label: 'العربية' },
      { id: 'fr', label: 'FR' }
    ];
    container.innerHTML = langs.map(function (l) {
      return '<button type="button" class="lang-btn" data-lang="' + l.id + '" aria-pressed="' + (state.lang === l.id ? 'true' : 'false') + '">' + l.label + '</button>';
    }).join('');
  }

  function updateMobileLangButton() {
    if (!els.mobileLangBtn) return;
    const labels = { en: 'EN / عربي', ar: 'عربي / EN', fr: 'FR / عربي' };
    const currentLabel = labels[state.lang] || 'EN / عربي';
    els.mobileLangBtn.innerHTML =
      '<span aria-hidden="true">' + ICONS.globe + '</span>' +
      '<span>' + escapeHtml(currentLabel) + '</span>' +
      '<span aria-hidden="true">' + ICONS.chevronDown + '</span>';
    els.mobileLangBtn.setAttribute('aria-label', t('ariaSwitchLang') + ' (' + currentLabel + ')');
  }

  function updateOfflineBanner() {
    if (!els.offlineBanner) return;
    els.offlineBanner.hidden = state.isOnline;
    if (!state.isOnline) {
      els.offlineBanner.textContent = t('offlineNotice');
    }
  }

  function renderLangModal() {
    if (!els.langModalBody) return;
    const options = [
      { id: 'en', native: 'English', code: 'EN' },
      { id: 'ar', native: 'العربية', code: 'AR' },
      { id: 'fr', native: 'Français', code: 'FR' }
    ];
    els.langModalBody.innerHTML = (
      '<div class="lang-picker-list">' +
        options.map(function (opt) {
          return (
            '<button type="button" class="lang-picker-option" data-lang="' + opt.id + '" data-close-lang="true" aria-pressed="' + (state.lang === opt.id ? 'true' : 'false') + '">' +
              '<span>' + escapeHtml(opt.native) + '</span>' +
              '<span class="micro-label">' + escapeHtml(opt.code) + '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>'
    );
  }

  function updateStaticAriaLabels() {
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });
    updateMobileLangButton();
  }

  function renderNavigation(forceRebuild) {
    const page = state.route.page;

    document.title = getAppName();
    document.querySelectorAll('[data-brand-name]').forEach(function (el) {
      el.innerHTML = renderBrandWordmarkHtml();
    });
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    if (els.skipLink) els.skipLink.textContent = t('skipToContent');
    updateStaticAriaLabels();
    updateOfflineBanner();

    if (forceRebuild || !state.navBuilt) {
      renderLangButtons(els.sidebarLangSwitch);

      const primaryLinks = [
        { page: 'home', hash: '#home', icon: ICONS.home, label: t('navHome') },
        { page: 'browse', hash: '#browse', icon: ICONS.browse, label: t('navBrowse') },
        { page: 'videos', hash: '#videos', icon: ICONS.videos, label: t('navVideos') },
        { page: 'talks', hash: '#talks', icon: ICONS.talks, label: t('navTalks') },
        { page: 'history', hash: '#history', icon: ICONS.history, label: t('navHistory') },
        { page: 'search', hash: '#search', icon: ICONS.search, label: t('navSearch') },
        { page: 'favourites', hash: '#favourites', icon: ICONS.heart, label: t('navFavourites') },
        { page: 'about', hash: '#about', icon: ICONS.about, label: t('navAbout') }
      ];

      const homeHref = routeHref('#home');
      const sbBrand = document.getElementById('sidebar-brand-link');
      const mbBrand = document.getElementById('mobile-brand-link');
      if (sbBrand) sbBrand.setAttribute('href', homeHref);
      if (mbBrand) mbBrand.setAttribute('href', homeHref);

      els.sidebarPrimaryNav.innerHTML = primaryLinks.map(function (item) {
        return '<a href="' + escapeHtml(routeHref(item.hash)) + '" class="nav-item" data-nav-page="' + item.page + '">' + item.icon + '<span>' + escapeHtml(item.label) + '</span></a>';
      }).join('');

      els.sidebarCollectionsNav.innerHTML = state.catalogue.groups.map(function (g) {
        const hash = getGroupTargetHash(g);
        return (
          '<a href="' + escapeHtml(routeHref(hash)) + '" class="nav-item sidebar-col-item" data-col-group="' + escapeHtml(g.id) + '" data-theme="' + escapeHtml(g.id) + '">' +
            '<span class="col-dot" aria-hidden="true"></span>' +
            '<span>' + escapeHtml(getLocalizedTitle(g)) + '</span>' +
          '</a>'
        );
      }).join('');

      /* Mobile Bottom Tabs (5 labelled tabs so Saved / Favourites is always 1 tap away). */
      const mobileTabs = [
        { page: 'home', hash: '#home', icon: ICONS.home, label: t('navHome') },
        { page: 'browse', hash: '#browse', icon: ICONS.browse, label: t('navBrowse') },
        { page: 'videos', hash: '#videos', icon: ICONS.videos, label: t('navVideos') },
        { page: 'favourites', hash: '#favourites', icon: ICONS.heart, label: t('navFavouritesShort') },
        { page: 'search', hash: '#search', icon: ICONS.search, label: t('navSearch') }
      ];

      els.mobileTabs.innerHTML = mobileTabs.map(function (tab) {
        return '<a href="' + escapeHtml(routeHref(tab.hash)) + '" class="mobile-tab" data-nav-page="' + tab.page + '">' + tab.icon + '<span>' + escapeHtml(tab.label) + '</span></a>';
      }).join('');

      state.navBuilt = true;
    }

    function isNavActive(navPage) {
      return page === navPage ||
        (navPage === 'videos' && (page === 'video' || page === 'ensemble')) ||
        (navPage === 'browse' && page === 'album') ||
        (navPage === 'favourites' && page === 'playlist');
    }

    els.sidebarPrimaryNav.querySelectorAll('[data-nav-page]').forEach(function (link) {
      const active = isNavActive(link.getAttribute('data-nav-page'));
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const browseGroups = page === 'browse' ? getBrowseFiltersFromRoute().group : [];
    els.sidebarCollectionsNav.querySelectorAll('[data-col-group]').forEach(function (link) {
      const gid = link.getAttribute('data-col-group');
      const active = (gid === 'sufi-talks' && page === 'talks') ||
        (page === 'browse' && browseGroups.indexOf(gid) !== -1);
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    els.mobileTabs.querySelectorAll('[data-nav-page]').forEach(function (tab) {
      const active = isNavActive(tab.getAttribute('data-nav-page'));
      tab.classList.toggle('is-active', active);
      if (active) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
  }

  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'ar' && lang !== 'fr') return;
    state.lang = lang;
    writeStorage(STORAGE_KEYS.lang, lang);
    document.documentElement.lang = lang === 'en' ? 'en-GB' : lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (IS_STATIC_SITE_MODE && state.route.page !== 'player') {
      const nextUrl = routeToCleanPath(lang, state.route);
      try { window.history.replaceState(null, '', nextUrl); } catch (_e) {}
    }
    renderNavigation(true);
    renderRoute();
    updateDockUI();
    if (state.activeDialog === 'queue') renderQueueDrawer();
    if (state.activeDialog === 'menu') renderMobileMenuDrawer();
    if (state.activeDialog === 'lang') renderLangModal();
  }

  /* Dialogs with Inert Background, Scroll Lock, Focus Trap, Smooth Transitions, and Safe Restore */
  function allDialogPanels() {
    return [
      els.queueDrawer,
      els.mobileMenuDrawer,
      els.shareModal,
      els.langModal,
      els.trackMenuModal,
      els.playlistModal,
      els.wordsDrawer
    ].filter(Boolean);
  }

  function hideDialogPanelsOnly() {
    allDialogPanels().forEach(function (el) {
      el.classList.remove('is-open');
      el.hidden = true;
    });
  }

  function openDialog(type, triggerEl) {
    if (state.dialogCloseTimer) {
      window.clearTimeout(state.dialogCloseTimer);
      state.dialogCloseTimer = null;
    }
    if (!state.activeDialog) {
      state.lastFocusedEl = triggerEl || document.activeElement;
    }
    hideDialogPanelsOnly();
    state.activeDialog = type;
    els.drawerBackdrop.hidden = false;

    if (els.appShell) {
      els.appShell.inert = true;
      els.appShell.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = 'hidden';

    let dialogEl = null;
    if (type === 'queue') {
      renderQueueDrawer();
      els.queueDrawer.hidden = false;
      dialogEl = els.queueDrawer;
    } else if (type === 'menu') {
      renderMobileMenuDrawer();
      els.mobileMenuDrawer.hidden = false;
      dialogEl = els.mobileMenuDrawer;
    } else if (type === 'lang' && els.langModal) {
      renderLangModal();
      els.langModal.hidden = false;
      dialogEl = els.langModal;
    } else if (type === 'share') {
      els.shareModal.hidden = false;
      dialogEl = els.shareModal;
    } else if (type === 'track-menu' && els.trackMenuModal) {
      els.trackMenuModal.hidden = false;
      dialogEl = els.trackMenuModal;
    } else if (type === 'playlist' && els.playlistModal) {
      els.playlistModal.hidden = false;
      dialogEl = els.playlistModal;
    } else if (type === 'words' && els.wordsDrawer) {
      els.wordsDrawer.hidden = false;
      dialogEl = els.wordsDrawer;
    }

    if (dialogEl) {
      void dialogEl.offsetWidth;
      els.drawerBackdrop.classList.add('is-open');
      dialogEl.classList.add('is-open');
      const focusable = dialogEl.querySelector('input:not([disabled]), button:not([disabled]), [href], select:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (focusable) focusable.focus();
    }
  }

  function closeDialogs(restoreFocus, instant) {
    if (state.dialogCloseTimer) {
      window.clearTimeout(state.dialogCloseTimer);
      state.dialogCloseTimer = null;
    }
    const hadDialog = Boolean(state.activeDialog);
    state.activeDialog = null;

    if (els.appShell) {
      els.appShell.inert = false;
      els.appShell.removeAttribute('aria-hidden');
    }
    document.body.style.overflow = '';
    syncBodyPlayerClasses();

    if (!hadDialog || instant || prefersReducedMotion()) {
      els.drawerBackdrop.classList.remove('is-open');
      els.drawerBackdrop.hidden = true;
      hideDialogPanelsOnly();
    } else {
      els.drawerBackdrop.classList.remove('is-open');
      allDialogPanels().forEach(function (el) { el.classList.remove('is-open'); });
      state.dialogCloseTimer = window.setTimeout(function () {
        state.dialogCloseTimer = null;
        if (!state.activeDialog) {
          els.drawerBackdrop.hidden = true;
          hideDialogPanelsOnly();
        }
      }, 240);
    }

    if (restoreFocus) {
      const el = state.lastFocusedEl;
      state.lastFocusedEl = null;
      if (el && document.body.contains(el) && !el.closest('[hidden]') && typeof el.focus === 'function') {
        el.focus();
      } else if (els.mainContent) {
        els.mainContent.focus();
      }
    } else {
      state.lastFocusedEl = null;
    }
  }

  function getActiveDialogEl() {
    if (state.activeDialog === 'queue') return els.queueDrawer;
    if (state.activeDialog === 'menu') return els.mobileMenuDrawer;
    if (state.activeDialog === 'lang') return els.langModal;
    if (state.activeDialog === 'share') return els.shareModal;
    if (state.activeDialog === 'track-menu') return els.trackMenuModal;
    if (state.activeDialog === 'playlist') return els.playlistModal;
    if (state.activeDialog === 'words') return els.wordsDrawer;
    return null;
  }

  function trapFocus(e) {
    if (e.key !== 'Tab' || !state.activeDialog) return;
    const dialogEl = getActiveDialogEl();
    if (!dialogEl || dialogEl.hidden) return;
    const focusables = dialogEl.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled])');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function renderQueueDrawer(focusTarget) {
    if (els.queueClearBtn) {
      els.queueClearBtn.disabled = state.queue.length === 0;
    }
    if (state.queue.length === 0) {
      els.queueDrawerBody.innerHTML = (
        '<div class="empty-state">' +
          renderEmptyStateMark() +
          '<p>' + escapeHtml(t('queueEmpty')) + '</p>' +
          '<a href="' + escapeHtml(routeHref('#browse')) + '" class="btn-primary">' + escapeHtml(t('navBrowse')) + '</a>' +
        '</div>'
      );
      if (focusTarget && els.queueCloseBtn) els.queueCloseBtn.focus();
      return;
    }
    els.queueDrawerBody.innerHTML = state.queue.map(function (id, idx) {
      const tr = getTrackById(id);
      if (!tr) return '';
      const isCur = idx === state.queueIndex;
      return (
        '<div class="queue-item' + (isCur ? ' is-current' : '') + '">' +
          '<img src="' + escapeHtml(safeCover(tr.cover)) + '" alt="" class="queue-thumb" width="40" height="40">' +
          '<button type="button" class="track-text queue-item-btn" data-action="play-queue-index" data-index="' + idx + '">' +
            '<span class="track-title"><bdi>' + escapeHtml(getLocalizedTitle(tr)) + '</bdi></span>' +
            '<span class="card-meta">' + escapeHtml(formatTime(tr.seconds)) + '</span>' +
          '</button>' +
          '<div class="queue-item-controls">' +
            '<button type="button" class="icon-btn" data-action="queue-up" data-index="' + idx + '" aria-label="' + escapeHtml(t('moveUp')) + '"' + (idx === 0 ? ' disabled' : '') + '>' + ICONS.up + '</button>' +
            '<button type="button" class="icon-btn" data-action="queue-down" data-index="' + idx + '" aria-label="' + escapeHtml(t('moveDown')) + '"' + (idx === state.queue.length - 1 ? ' disabled' : '') + '>' + ICONS.down + '</button>' +
            '<button type="button" class="icon-btn" data-action="queue-remove" data-index="' + idx + '" aria-label="' + escapeHtml(t('remove')) + '">' + ICONS.trash + '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    if (focusTarget) {
      const sel = '[data-action="' + focusTarget.action + '"][data-index="' + focusTarget.index + '"]';
      const nextBtn = els.queueDrawerBody.querySelector(sel);
      if (nextBtn && !nextBtn.disabled) {
        nextBtn.focus();
      } else {
        const fallbackBtn = els.queueDrawerBody.querySelector('[data-action="play-queue-index"][data-index="' + focusTarget.index + '"]') || els.queueCloseBtn;
        if (fallbackBtn) fallbackBtn.focus();
      }
    }
  }

  function renderMobileMenuDrawer() {
    const savedTotal = state.favourites.length + state.favVideos.length + state.favAlbums.length;
    const items = [
      { hash: '#favourites', icon: ICONS.heart, label: t('navFavourites'), count: savedTotal },
      { hash: '#talks', icon: ICONS.talks, label: t('navTalks') },
      { hash: '#history', icon: ICONS.history, label: t('navHistory') },
      { hash: '#about', icon: ICONS.about, label: t('navAbout') }
    ];
    els.mobileMenuBody.innerHTML = (
      '<div class="lang-switch" role="group" aria-label="' + escapeHtml(t('ariaLanguage')) + '" id="mobile-drawer-lang-switch"></div>' +
      '<nav class="sidebar-nav">' +
        items.map(function (it) {
          const countPill = typeof it.count === 'number' && it.count > 0
            ? '<span class="pill-count">' + it.count + '</span>'
            : '';
          return '<a href="' + escapeHtml(routeHref(it.hash)) + '" class="nav-item">' + it.icon + '<span>' + escapeHtml(it.label) + '</span>' + countPill + '</a>';
        }).join('') +
        '<button type="button" class="nav-item" data-action="open-queue">' + ICONS.queue + '<span>' + escapeHtml(t('queue')) + '</span>' + (state.queue.length > 0 ? '<span class="pill-count">' + state.queue.length + '</span>' : '') + '</button>' +
        (state.deferredInstallPrompt ? '<button type="button" class="nav-item" data-action="install-app">' + ICONS.install + '<span>' + escapeHtml(t('installApp')) + '</span></button>' : '') +
      '</nav>' +
      '<div class="sidebar-section">' +
        '<span class="micro-label sidebar-heading">' + escapeHtml(t('collections')) + '</span>' +
        '<nav class="sidebar-collections">' +
          state.catalogue.groups.map(function (g) {
            return (
              '<a href="' + escapeHtml(routeHref(getGroupTargetHash(g))) + '" class="nav-item sidebar-col-item" data-theme="' + escapeHtml(g.id) + '">' +
                '<span class="col-dot" aria-hidden="true"></span>' +
                '<span>' + escapeHtml(getLocalizedTitle(g)) + '</span>' +
              '</a>'
            );
          }).join('') +
        '</nav>' +
      '</div>'
    );
    renderLangButtons(document.getElementById('mobile-drawer-lang-switch'));
  }

  function openTrackMenu(trackId, triggerEl) {
    const tr = getTrackById(trackId);
    if (!tr || !els.trackMenuModal) return;
    const playable = isTrackPlayable(tr);
    const fav = isFavourite(tr.id);
    els.trackMenuTitle.textContent = getLocalizedTitle(tr);
    els.trackMenuBody.innerHTML = (
      '<div class="action-sheet-list">' +
        (playable ? '<button type="button" class="btn-secondary action-sheet-btn" data-action="play-next-queue" data-id="' + escapeHtml(tr.id) + '" data-close-sheet="true">' + ICONS.queue + '<span>' + escapeHtml(t('playNext')) + '</span></button>' : '') +
        (playable ? '<button type="button" class="btn-secondary action-sheet-btn" data-action="add-queue" data-id="' + escapeHtml(tr.id) + '" data-close-sheet="true">' + ICONS.plus + '<span>' + escapeHtml(t('addToQueue')) + '</span></button>' : '') +
        '<button type="button" class="btn-secondary action-sheet-btn" data-action="open-add-playlist" data-id="' + escapeHtml(tr.id) + '">' + ICONS.playlist + '<span>' + escapeHtml(t('addToPlaylist')) + '</span></button>' +
        '<button type="button" class="btn-secondary action-sheet-btn" data-action="toggle-fav" data-id="' + escapeHtml(tr.id) + '" data-close-sheet="true">' + (fav ? ICONS.heartFilled : ICONS.heart) + '<span>' + escapeHtml(fav ? t('favouriteRemove') : t('favouriteAdd')) + '</span></button>' +
        '<button type="button" class="btn-secondary action-sheet-btn" data-action="share-track" data-id="' + escapeHtml(tr.id) + '">' + ICONS.share + '<span>' + escapeHtml(t('share')) + '</span></button>' +
      '</div>'
    );
    openDialog('track-menu', triggerEl);
  }

  function openPlaylistModal(mode, opts, triggerEl) {
    if (!els.playlistModal || !els.playlistModalBody) return;
    const options = opts || {};
    state.playlistModalContext = {
      mode: mode,
      trackId: options.trackId || null,
      playlistId: options.playlistId || null
    };

    if (mode === 'rename') {
      const pl = getPlaylistById(options.playlistId);
      if (!pl) return;
      els.playlistModalTitle.textContent = t('renamePlaylist');
      els.playlistModalBody.innerHTML = (
        '<div class="playlist-form">' +
          '<label class="sr-only" for="playlist-name-input">' + escapeHtml(t('newPlaylistPlaceholder')) + '</label>' +
          '<input type="text" id="playlist-name-input" class="playlist-text-input" maxlength="80" placeholder="' + escapeHtml(t('newPlaylistPlaceholder')) + '" value="' + escapeHtml(pl.name) + '">' +
          '<div class="playlist-form-actions">' +
            '<button type="button" class="btn-primary" data-action="playlist-save">' + escapeHtml(t('save')) + '</button>' +
            '<button type="button" class="btn-secondary" data-action="close-dialog">' + escapeHtml(t('cancel')) + '</button>' +
          '</div>' +
        '</div>'
      );
    } else if (mode === 'create') {
      els.playlistModalTitle.textContent = t('createPlaylist');
      els.playlistModalBody.innerHTML = (
        '<div class="playlist-form">' +
          '<label class="sr-only" for="playlist-name-input">' + escapeHtml(t('newPlaylistPlaceholder')) + '</label>' +
          '<input type="text" id="playlist-name-input" class="playlist-text-input" maxlength="80" placeholder="' + escapeHtml(t('newPlaylistPlaceholder')) + '" value="">' +
          '<div class="playlist-form-actions">' +
            '<button type="button" class="btn-primary" data-action="playlist-save">' + escapeHtml(t('save')) + '</button>' +
            '<button type="button" class="btn-secondary" data-action="close-dialog">' + escapeHtml(t('cancel')) + '</button>' +
          '</div>' +
        '</div>'
      );
    } else {
      els.playlistModalTitle.textContent = t('addToPlaylist');
      const existingHtml = state.playlists.length > 0
        ? '<div class="action-sheet-list">' + state.playlists.map(function (pl) {
            return (
              '<button type="button" class="btn-secondary action-sheet-btn" data-action="playlist-pick-add" data-playlist-id="' + escapeHtml(pl.id) + '" data-id="' + escapeHtml(options.trackId || '') + '">' +
                ICONS.playlist +
                '<span>' + escapeHtml(pl.name) + '</span>' +
                '<span class="pill-count">' + pl.trackIds.length + '</span>' +
              '</button>'
            );
          }).join('') + '</div>'
        : '<p class="section-sub">' + escapeHtml(t('playlistsEmpty')) + '</p>';
      els.playlistModalBody.innerHTML = (
        existingHtml +
        '<div class="playlist-form playlist-form-divider">' +
          '<label class="sr-only" for="playlist-name-input">' + escapeHtml(t('newPlaylistPlaceholder')) + '</label>' +
          '<input type="text" id="playlist-name-input" class="playlist-text-input" maxlength="80" placeholder="' + escapeHtml(t('newPlaylistPlaceholder')) + '" value="">' +
          '<button type="button" class="btn-primary" data-action="playlist-save">' + ICONS.plus + '<span>' + escapeHtml(t('createPlaylist')) + '</span></button>' +
        '</div>'
      );
    }

    openDialog('playlist', triggerEl);
    const input = document.getElementById('playlist-name-input');
    if (input) {
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          submitPlaylistModalForm();
        }
      });
    }
  }

  function submitPlaylistModalForm() {
    const ctx = state.playlistModalContext;
    const input = document.getElementById('playlist-name-input');
    if (!ctx || !input) return;
    const val = input.value.trim();
    if (!val) {
      input.focus();
      return;
    }
    if (ctx.mode === 'rename' && ctx.playlistId) {
      if (renamePlaylist(ctx.playlistId, val)) closeDialogs(true);
    } else {
      const created = createPlaylist(val, ctx.trackId);
      if (created) closeDialogs(true);
    }
  }

  function openWordsDrawer(trackId, triggerEl) {
    const track = getTrackById(trackId);
    const words = getTrackWords(track);
    if (!track || !words || !els.wordsDrawer || !els.wordsDrawerBody) return;
    els.wordsDrawerTitle.textContent = getLocalizedTitle(track);
    const transText = state.lang === 'fr' ? (words.fr || words.en) : (words.en || words.fr);
    let bodyHtml = '';
    if (words.ar) {
      bodyHtml += (
        '<div class="words-block words-block-ar" lang="ar" dir="rtl">' +
          '<p class="micro-label">' + escapeHtml(t('wordsArabic')) + '</p>' +
          '<div class="words-text">' + escapeHtml(words.ar).replace(/\n/g, '<br>') + '</div>' +
        '</div>'
      );
    }
    if (transText) {
      bodyHtml += (
        '<div class="words-block">' +
          '<p class="micro-label">' + escapeHtml(t('wordsTranslation')) + '</p>' +
          '<div class="words-text">' + escapeHtml(transText).replace(/\n/g, '<br>') + '</div>' +
        '</div>'
      );
    }
    els.wordsDrawerBody.innerHTML = bodyHtml;
    openDialog('words', triggerEl);
  }

  function openShareDialog(title, groupTitle, hashTarget, triggerEl, isVideo) {
    const isLocalFile = window.location.protocol === 'file:';
    const configuredBase = typeof CONFIG.publicUrl === 'string' && /^https:\/\//i.test(CONFIG.publicUrl.trim())
      ? CONFIG.publicUrl.trim().replace(/#.*$/, '')
      : (CONFIG.live && typeof CONFIG.siteUrl === 'string' && /^https:\/\//i.test(CONFIG.siteUrl.trim())
        ? CONFIG.siteUrl.trim().replace(/\/+$/, '')
        : '');
    let shareUrl = '';
    if (IS_STATIC_SITE_MODE) {
      const cleanPath = routeToCleanPath(state.lang, parseHashString(hashTarget));
      shareUrl = window.location.origin + cleanPath;
    } else if (isLocalFile) {
      shareUrl = configuredBase ? configuredBase + hashTarget : '';
    } else {
      shareUrl = window.location.href.split('#')[0] + hashTarget;
    }

    const appName = getAppName();
    const cleanGroup = groupTitle && groupTitle !== appName ? groupTitle : '';
    const prefix = isVideo ? 'shareVideoText' : 'shareText';

    let message = '';
    if (cleanGroup) {
      message = shareUrl
        ? t(prefix + 'Template', { name: appName, title: title, group: cleanGroup, url: shareUrl })
        : t(prefix + 'NoUrl', { name: appName, title: title, group: cleanGroup });
    } else {
      message = shareUrl
        ? t(prefix + 'NoGroup', { name: appName, title: title, url: shareUrl })
        : t(prefix + 'NoGroupNoUrl', { name: appName, title: title });
    }

    state.sharePayload = { title: title, text: message, url: shareUrl };
    const waUrl = 'https://wa.me/?text=' + encodeURIComponent(message);
    const hasNativeShare = typeof navigator.share === 'function';
    const copyValue = shareUrl || message;
    const copyLabel = shareUrl ? t('copyLink') : t('copyText');

    els.shareModalBody.innerHTML = (
      '<div class="share-brand-row">' +
        '<img src="' + escapeHtml(assetUrl('logo_mark_small.svg')) + '" alt="" width="28" height="28">' +
        '<span class="brand-name">' + renderBrandWordmarkHtml() + '</span>' +
      '</div>' +
      '<div class="share-preview">' + escapeHtml(message) + '</div>' +
      '<div class="share-actions">' +
        (hasNativeShare ? '<button type="button" class="btn-primary" id="native-share-btn">' + ICONS.share + '<span>' + escapeHtml(t('shareNative')) + '</span></button>' : '') +
        '<a class="' + (hasNativeShare ? 'btn-secondary' : 'btn-primary') + '" href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer">' + ICONS.share + '<span>' + escapeHtml(t('shareWhatsApp')) + '</span></a>' +
        '<button type="button" class="btn-secondary" id="copy-share-btn" data-copy-text="' + escapeHtml(copyValue) + '" data-copy-kind="' + (shareUrl ? 'link' : 'text') + '">' + escapeHtml(copyLabel) + '</button>' +
      '</div>'
    );
    openDialog('share', triggerEl);
  }

  function copyTextToClipboard(text, isUrl) {
    const successMsg = isUrl ? t('linkCopied') : t('textCopied');
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    let ok = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (_e) {
      ok = false;
    }
    showToast(ok ? successMsg : t('copyFailed'));
  }

  /* =========================================================================
   * Global Click & Keyboard Delegation
   * ========================================================================= */
  function handleDocumentClick(e) {
    /* Close player speed/sleep popover if clicking outside it */
    if (state.openPlayerPopover && !e.target.closest('.player-popover') && !e.target.closest('[data-action="toggle-speed-popover"]') && !e.target.closest('[data-action="toggle-sleep-popover"]')) {
      state.openPlayerPopover = null;
      syncPlayerPopovers();
    }

    const target = e.target.closest('button, a');
    if (!target) return;

    /* Close drawer whenever any link inside mobile menu or queue drawer is tapped (even active route). */
    if (target.tagName === 'A' && target.closest('#mobile-menu-drawer, #queue-drawer')) {
      closeDialogs(false);
    }

    /* Smooth SPA pushState navigation for internal links on static SEO site without interrupting audio. */
    if (IS_STATIC_SITE_MODE && target.tagName === 'A' && !target.hasAttribute('target') && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      const rawHref = target.getAttribute('href') || '';
      if (rawHref.startsWith('#') && rawHref !== '#main-content') {
        e.preventDefault();
        navigate(rawHref);
        return;
      }
      if (rawHref.startsWith('/') || rawHref.startsWith(SITE_BASE_PATH)) {
        const stripped = (SITE_BASE_PATH !== '/' && rawHref.startsWith(SITE_BASE_PATH))
          ? rawHref.slice(SITE_BASE_PATH.length)
          : rawHref.replace(/^\/+/, '');
        if (/^(en|fr|ar)(\/|$)/.test(stripped)) {
          e.preventDefault();
          navigate(rawHref);
          return;
        }
      }
    }

    /* Record mobile/desktop search history whenever a result inside search area is tapped. */
    if (state.route.page === 'search' && state.searchQuery.trim() && target.closest('#search-results-area') && !target.hasAttribute('data-quick-search') && target.getAttribute('data-action') !== 'clear-searches') {
      saveSearchHistory(state.searchQuery.trim());
    }

    /* Language buttons */
    const langVal = target.getAttribute('data-lang');
    if (langVal) {
      const shouldCloseLang = target.getAttribute('data-close-lang') === 'true';
      setLanguage(langVal);
      if (shouldCloseLang) closeDialogs(true);
      return;
    }

    /* Browse view switch (tracks / albums) */
    const browseView = target.getAttribute('data-browse-view');
    if (browseView) {
      const f = getBrowseFiltersFromRoute();
      f.view = browseView;
      f.explicitView = browseView;
      state.pendingFocusSelector = '[data-browse-view="' + cssEscape(browseView) + '"]';
      navigate(buildBrowseHash(f));
      return;
    }

    /* Favourites tabs */
    const favTab = target.getAttribute('data-fav-tab');
    if (favTab) {
      state.favTab = favTab;
      state.pendingFocusSelector = '[data-fav-tab="' + cssEscape(favTab) + '"]';
      renderRoute();
      const tabBtn = els.viewContainer.querySelector(state.pendingFocusSelector);
      state.pendingFocusSelector = null;
      if (tabBtn) tabBtn.focus();
      return;
    }

    /* Video filters persisted in URL hash */
    const videoGroup = target.getAttribute('data-video-group');
    if (videoGroup) {
      navigate(buildVideosHash(videoGroup, state.videoFilterYear, state.videoFilterLength));
      return;
    }
    const videoYear = target.getAttribute('data-video-year');
    if (videoYear) {
      navigate(buildVideosHash(state.videoFilterGroup, videoYear, state.videoFilterLength));
      return;
    }
    const videoLength = target.getAttribute('data-video-length');
    if (videoLength) {
      navigate(buildVideosHash(state.videoFilterGroup, state.videoFilterYear, videoLength));
      return;
    }

    /* Search filter chips (in-place update to preserve keyboard focus) */
    const searchFilter = target.getAttribute('data-search-filter');
    if (searchFilter) {
      state.searchFilter = searchFilter;
      document.querySelectorAll('[data-search-filter]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-search-filter') === searchFilter ? 'true' : 'false');
      });
      const area = document.getElementById('search-results-area');
      if (area) area.innerHTML = buildSearchResultsHtml();
      return;
    }

    /* Quick search chip (in-place update + focus input cleanly) */
    const quickSearch = target.getAttribute('data-quick-search');
    if (quickSearch) {
      state.searchQuery = quickSearch;
      saveSearchHistory(quickSearch);
      const searchInput = document.getElementById('search-input');
      const clearBtn = document.getElementById('search-clear-btn');
      const area = document.getElementById('search-results-area');
      if (searchInput) searchInput.value = quickSearch;
      if (clearBtn) clearBtn.hidden = !quickSearch;
      if (area) area.innerHTML = buildSearchResultsHtml();
      if (searchInput) searchInput.focus();
      return;
    }

    /* Playback speed buttons */
    const speedAttr = target.getAttribute('data-speed');
    if (speedAttr) {
      setPlaybackRate(Number(speedAttr), true);
      state.openPlayerPopover = null;
      syncPlayerPopovers();
      return;
    }

    /* Sleep timer buttons */
    const sleepAttr = target.getAttribute('data-sleep');
    if (sleepAttr) {
      setSleepTimer(sleepAttr);
      state.openPlayerPopover = null;
      syncPlayerPopovers();
      return;
    }

    /* Native Web Share */
    if (target.id === 'native-share-btn' && state.sharePayload && typeof navigator.share === 'function') {
      const payload = { title: state.sharePayload.title, text: state.sharePayload.text };
      if (state.sharePayload.url) payload.url = state.sharePayload.url;
      navigator.share(payload).catch(function () {});
      return;
    }

    /* Copy share button */
    if (target.id === 'copy-share-btn') {
      const isUrl = target.getAttribute('data-copy-kind') === 'link';
      copyTextToClipboard(target.getAttribute('data-copy-text') || '', isUrl);
      return;
    }

    /* Named data-action handlers */
    const action = target.getAttribute('data-action');
    if (!action) return;

    const id = target.getAttribute('data-id');
    const qCtxRaw = target.getAttribute('data-queue-ctx');
    const qCtx = qCtxRaw ? qCtxRaw.split(',').filter(Boolean) : null;
    const shouldCloseSheet = target.getAttribute('data-close-sheet') === 'true';

    if (action === 'load-youtube-video') {
      const ytId = target.getAttribute('data-youtube-id') || '';
      const vTitle = target.getAttribute('data-video-title') || getAppName();
      const stage = document.getElementById('video-stage');
      if (stage && /^[A-Za-z0-9_-]{11}$/.test(ytId)) {
        if (!state.isOnline) {
          showToast(t('offlineVideoNotice'));
          renderRoute();
          return;
        }
        pauseAudioForVideo();
        stage.innerHTML =
          '<iframe tabindex="-1" src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '?autoplay=1&rel=0" ' +
            'title="' + escapeHtml(vTitle) + '" ' +
            'sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox" ' +
            'allow="autoplay; encrypted-media; fullscreen; picture-in-picture" ' +
            'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
        const frameEl = stage.querySelector('iframe');
        if (frameEl && typeof frameEl.focus === 'function') frameEl.focus();
      }
    } else if (action === 'load-direct-video') {
      const vSrc = safeMediaSrc(target.getAttribute('data-video-src') || '');
      const vPoster = safeCover(target.getAttribute('data-video-poster') || '');
      const stage = document.getElementById('video-stage');
      if (stage && vSrc) {
        pauseAudioForVideo();
        stage.innerHTML =
          '<video id="samaa-video" controls autoplay preload="metadata" poster="' + escapeHtml(vPoster) + '">' +
            '<source src="' + escapeHtml(vSrc) + '">' +
          '</video>';
        const videoEl = document.getElementById('samaa-video');
        if (videoEl) {
          videoEl.addEventListener('play', pauseAudioForVideo);
          videoEl.addEventListener('error', function () { showToast(t('videoLoadError')); });
          videoEl.focus();
        }
      }
    } else if (action === 'toggle-speed-popover') {
      state.openPlayerPopover = state.openPlayerPopover === 'speed' ? null : 'speed';
      syncPlayerPopovers(true);
    } else if (action === 'toggle-sleep-popover') {
      state.openPlayerPopover = state.openPlayerPopover === 'sleep' ? null : 'sleep';
      syncPlayerPopovers(true);
    } else if (action === 'skip-back-15') {
      seekByDelta(-15);
    } else if (action === 'skip-fwd-15') {
      seekByDelta(15);
    } else if (action === 'toggle-auto-continue') {
      toggleAutoContinue();
    } else if (action === 'open-words') {
      const displayed = getDisplayedPlayerTrack();
      openWordsDrawer(id || (displayed && displayed.id), target);
    } else if (action === 'open-add-playlist') {
      openPlaylistModal('pick', { trackId: id }, target);
    } else if (action === 'open-create-playlist') {
      openPlaylistModal('create', {}, target);
    } else if (action === 'open-rename-playlist') {
      openPlaylistModal('rename', { playlistId: id }, target);
    } else if (action === 'playlist-pick-add') {
      const plId = target.getAttribute('data-playlist-id');
      if (plId && id) {
        addTrackToPlaylist(plId, id);
        closeDialogs(true);
      }
    } else if (action === 'playlist-save') {
      submitPlaylistModalForm();
    } else if (action === 'close-dialog') {
      closeDialogs(true);
    } else if (action === 'play-playlist') {
      const pl = getPlaylistById(id);
      if (pl) {
        const playableIds = pl.trackIds.filter(function (tid) { return isTrackPlayable(getTrackById(tid)); });
        if (playableIds.length) {
          loadAndPlayTrack(playableIds[0], { autoplay: true, replaceQueue: playableIds });
        } else {
          showToast(t('recordingUnavailableToast'));
        }
      }
    } else if (action === 'delete-playlist') {
      deletePlaylist(id);
    } else if (action === 'back-to-playlists') {
      state.favTab = 'playlists';
      navigate('#favourites');
    } else if (action === 'pl-move-up') {
      moveTrackInPlaylist(id, Number(target.getAttribute('data-index')), -1);
    } else if (action === 'pl-move-down') {
      moveTrackInPlaylist(id, Number(target.getAttribute('data-index')), 1);
    } else if (action === 'pl-remove-track') {
      removeTrackFromPlaylist(id, Number(target.getAttribute('data-index')));
    } else if (action === 'toggle-fav-video') {
      toggleFavVideo(id);
    } else if (action === 'toggle-fav-album') {
      toggleFavAlbum(id);
    } else if (action === 'retry-catalogue') {
      loadCatalogueData(true).then(function (cat) {
        state.catalogue = cat;
        renderNavigation(true);
        renderRoute();
      });
    } else if (action === 'install-app') {
      if (state.deferredInstallPrompt) {
        const promptEv = state.deferredInstallPrompt;
        state.deferredInstallPrompt = null;
        promptEv.prompt();
        if (promptEv.userChoice && typeof promptEv.userChoice.then === 'function') {
          promptEv.userChoice.then(function () {
            if (state.route.page === 'about') renderRoute();
            if (state.activeDialog === 'menu') renderMobileMenuDrawer();
          }).catch(function () {});
        }
      }
    } else if (action === 'return-now-playing') {
      state.viewingTrackId = null;
      navigate('#player');
    } else if (action === 'play-track') {
      const tr = getTrackById(id);
      const useSaved = target.getAttribute('data-resume') === 'true';
      if (state.currentTrackId === id && isTrackPlayable(tr)) {
        togglePlayPause();
      } else {
        loadAndPlayTrack(id, { autoplay: true, replaceQueue: qCtx, useSavedPosition: useSaved });
      }
    } else if (action === 'open-track-player') {
      const tr = getTrackById(id);
      if (!tr) return;
      if (tr.id === state.currentTrackId) {
        state.viewingTrackId = null;
        navigate('#player');
      } else if (isTrackPlayable(tr)) {
        loadAndPlayTrack(id, { autoplay: true, replaceQueue: qCtx });
        navigate('#player');
      } else {
        state.viewingTrackId = tr.id;
        navigate('#player');
      }
    } else if (action === 'play-sound-test') {
      loadAndPlayTrack('sound-test', { autoplay: true });
      navigate('#player');
    } else if (action === 'play-sound-test-speed') {
      loadAndPlayTrack('sound-test', { autoplay: true, rate: 1.25 });
      navigate('#player');
    } else if (action === 'toggle-fav') {
      toggleFavourite(id);
      if (shouldCloseSheet) closeDialogs(true);
    } else if (action === 'add-queue') {
      addToQueue(id);
      if (shouldCloseSheet) closeDialogs(true);
    } else if (action === 'play-next-queue') {
      playNextInQueue(id);
      if (shouldCloseSheet) closeDialogs(true);
    } else if (action === 'track-menu') {
      openTrackMenu(id, target);
    } else if (action === 'play-album') {
      const tracks = getTracksForAlbum(id);
      const playableTracks = tracks.filter(isTrackPlayable);
      if (playableTracks.length) {
        loadAndPlayTrack(playableTracks[0].id, { autoplay: true, replaceQueue: playableTracks.map(function (tr) { return tr.id; }) });
      } else if (tracks.length) {
        showToast(t('recordingUnavailableToast'));
      } else {
        showToast(t('albumEmptyNote'));
      }
    } else if (action === 'shuffle-album') {
      const tracks = getTracksForAlbum(id);
      const playableTracks = tracks.filter(isTrackPlayable);
      if (playableTracks.length) {
        state.shuffle = true;
        const ids = playableTracks.map(function (tr) { return tr.id; });
        const start = ids[Math.floor(Math.random() * ids.length)];
        const reordered = [start].concat(ids.filter(function (x) { return x !== start; }));
        loadAndPlayTrack(start, { autoplay: true, replaceQueue: reordered });
      } else if (tracks.length) {
        showToast(t('recordingUnavailableToast'));
      } else {
        showToast(t('albumEmptyNote'));
      }
    } else if (action === 'queue-album') {
      const playableTracks = getTracksForAlbum(id).filter(isTrackPlayable);
      if (playableTracks.length) {
        playableTracks.forEach(function (tr) {
          state.queue.push(tr.id);
          state.originalQueue.push(tr.id);
        });
        updateQueueBadge();
        showToast(t('addedToQueue'));
      } else {
        showToast(t('recordingUnavailableToast'));
      }
    } else if (action === 'play-favourites') {
      const playableFavIds = state.favourites.filter(function (fid) { return isTrackPlayable(getTrackById(fid)); });
      if (playableFavIds.length) {
        loadAndPlayTrack(playableFavIds[0], { autoplay: true, replaceQueue: playableFavIds });
      } else {
        showToast(t('recordingUnavailableToast'));
      }
    } else if (action === 'share-track') {
      const tr = getTrackById(id);
      if (tr) {
        const g = getGroupById(tr.group);
        openShareDialog(getLocalizedTitle(tr), g ? getLocalizedTitle(g) : '', '#track/' + encodeURIComponent(tr.id), target);
      }
    } else if (action === 'share-album') {
      const al = getAlbumById(id);
      if (al) {
        const g = getGroupById(al.group);
        openShareDialog(getLocalizedTitle(al), g ? getLocalizedTitle(g) : '', '#album/' + encodeURIComponent(al.id), target);
      }
    } else if (action === 'share-video') {
      const v = getVideoById(id);
      if (v) {
        openShareDialog(getLocalizedTitle(v), t('navVideos'), '#video/' + encodeURIComponent(v.id), target, true);
      }
    } else if (action === 'share-ensemble') {
      const vg = getVideoGroupById(id);
      if (vg) {
        openShareDialog(getLocalizedTitle(vg), t('navVideos'), '#ensemble/' + encodeURIComponent(vg.id), target, true);
      }
    } else if (action === 'reset-filters') {
      navigate('#browse');
    } else if (action === 'reset-video-filters') {
      navigate('#videos');
    } else if (action === 'clear-searches') {
      state.searches = [];
      writeStorage(STORAGE_KEYS.searches, []);
      const area = document.getElementById('search-results-area');
      if (area) area.innerHTML = buildSearchResultsHtml();
    } else if (action === 'collapse-player') {
      collapseFullPlayerSmooth();
    } else if (action === 'open-queue') {
      openDialog('queue', target);
    } else if (action === 'toggle-play') {
      togglePlayPause();
    } else if (action === 'next-track') {
      playNextTrack(false);
    } else if (action === 'prev-track') {
      playPreviousTrack();
    } else if (action === 'toggle-shuffle') {
      toggleShuffle();
    } else if (action === 'cycle-repeat') {
      cycleRepeat();
    } else if (action === 'toggle-mute') {
      toggleMute();
    } else if (action === 'play-queue-index') {
      const idx = Number(target.getAttribute('data-index'));
      if (state.queue[idx]) {
        loadAndPlayTrack(state.queue[idx], { queueIndex: idx, autoplay: true, rerenderPlayer: true });
        if (state.route.page === 'track') navigate('#player');
        renderQueueDrawer();
      }
    } else if (action === 'queue-up') {
      moveQueueItem(Number(target.getAttribute('data-index')), -1);
    } else if (action === 'queue-down') {
      moveQueueItem(Number(target.getAttribute('data-index')), 1);
    } else if (action === 'queue-remove') {
      removeFromQueue(Number(target.getAttribute('data-index')));
    }
  }

  function handleKeydown(e) {
    trapFocus(e);

    if (e.key === 'Escape') {
      if (state.activeDialog) {
        closeDialogs(true);
      } else if (state.openPlayerPopover) {
        const prevPop = state.openPlayerPopover;
        state.openPlayerPopover = null;
        syncPlayerPopovers();
        const triggerBtn = document.getElementById(prevPop === 'speed' ? 'full-speed-btn' : 'full-sleep-btn');
        if (triggerBtn) triggerBtn.focus();
      } else if (state.route.page === 'player' || state.route.page === 'track') {
        collapseFullPlayerSmooth();
      }
      return;
    }

    if (state.activeDialog) return;

    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    /* Restrict arrow media shortcuts to Full Player or focused Player Dock so page scrolling always works. */
    const inPlayerContext = state.route.page === 'player' ||
      state.route.page === 'track' ||
      Boolean(document.activeElement && document.activeElement.closest('#player-dock'));

    if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
      if (state.currentTrackId || inPlayerContext) {
        e.preventDefault();
        togglePlayPause();
      }
    } else if (inPlayerContext && e.key === 'ArrowRight') {
      e.preventDefault();
      seekByDelta(10);
    } else if (inPlayerContext && e.key === 'ArrowLeft') {
      e.preventDefault();
      seekByDelta(-10);
    } else if (inPlayerContext && e.key === 'ArrowUp') {
      e.preventDefault();
      setVolume(state.volume + 0.1);
    } else if (inPlayerContext && e.key === 'ArrowDown') {
      e.preventDefault();
      setVolume(state.volume - 0.1);
    } else if (e.key === 'n' || e.key === 'N') {
      if (state.queue.length > 0) playNextTrack(false);
    } else if (e.key === 'p' || e.key === 'P') {
      if (state.queue.length > 0) playPreviousTrack();
    } else if (e.key === 'm' || e.key === 'M') {
      if (state.currentTrackId) toggleMute();
    }
  }

  /* =========================================================================
   * Bootstrap (Works over HTTP/HTTPS and file:// with zero errors)
   * ========================================================================= */
  function loadCatalogueData(forceFetch) {
    const inlineCat = window.SAMAA_CATALOGUE;
    const hasInline = Boolean(
      inlineCat &&
      typeof inlineCat === 'object' &&
      ((Array.isArray(inlineCat.groups) && inlineCat.groups.length > 0) ||
        (Array.isArray(inlineCat.tracks) && inlineCat.tracks.length > 0) ||
        (Array.isArray(inlineCat.videos) && inlineCat.videos.length > 0))
    );
    if (!forceFetch && hasInline) {
      state.catalogueLoadFailed = false;
      return Promise.resolve(sanitizeCatalogue(inlineCat));
    }
    if (window.location.protocol === 'file:' || typeof window.fetch !== 'function') {
      state.catalogueLoadFailed = !hasInline;
      return Promise.resolve(sanitizeCatalogue(inlineCat || {}));
    }
    return fetch(assetUrl('catalogue.json'), { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        state.catalogueLoadFailed = false;
        return sanitizeCatalogue(json);
      })
      .catch(function () {
        state.catalogueLoadFailed = !hasInline;
        return sanitizeCatalogue(inlineCat || {});
      });
  }

  function registerServiceWorkerSafely() {
    if (!('serviceWorker' in navigator)) return;
    const proto = window.location.protocol;
    const host = window.location.hostname;
    if (proto === 'https:' || host === 'localhost' || host === '127.0.0.1') {
      let hadController = Boolean(navigator.serviceWorker.controller);
      let swReloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController) {
          hadController = true;
          return;
        }
        if (swReloading) return;
        swReloading = true;
        window.location.reload();
      });
      navigator.serviceWorker.register(assetUrl('sw.js')).catch(function () {});
    }
  }

  function cacheElements() {
    els.appShell = document.getElementById('app-shell');
    els.sidebar = document.getElementById('sidebar');
    els.mobileHeader = document.getElementById('mobile-header');
    els.offlineBanner = document.getElementById('offline-banner');
    els.mainContent = document.getElementById('main-content');
    els.skipLink = document.getElementById('skip-link');
    els.sidebarLangSwitch = document.getElementById('sidebar-lang-switch');
    els.mobileLangBtn = document.getElementById('mobile-lang-btn');
    els.sidebarPrimaryNav = document.getElementById('sidebar-primary-nav');
    els.sidebarCollectionsNav = document.getElementById('sidebar-collections-nav');
    els.sidebarQueueBtn = document.getElementById('sidebar-queue-btn');
    els.sidebarQueueIcon = document.getElementById('sidebar-queue-icon');
    els.sidebarQueueCount = document.getElementById('sidebar-queue-count');
    els.mobileMenuBtn = document.getElementById('mobile-menu-btn');
    els.mobileMenuIcon = document.getElementById('mobile-menu-icon');
    els.mobileTabs = document.getElementById('mobile-tabs');
    els.viewContainer = document.getElementById('view-container');

    els.playerDock = document.getElementById('player-dock');
    els.miniProgressFill = document.getElementById('mini-progress-fill');
    els.miniOpenPlayer = document.getElementById('mini-open-player');
    els.miniCover = document.getElementById('mini-cover');
    els.miniTitle = document.getElementById('mini-title');
    els.miniRingSlot = document.getElementById('mini-ring-slot');
    els.miniSubtitle = document.getElementById('mini-subtitle');
    els.miniSleepBadge = document.getElementById('mini-sleep-badge');
    els.miniSleepBadgeMobile = document.getElementById('mini-sleep-badge-mobile');
    els.miniShuffleBtn = document.getElementById('mini-shuffle-btn');
    els.miniPrevBtn = document.getElementById('mini-prev-btn');
    els.miniPlayBtn = document.getElementById('mini-play-btn');
    els.miniNextBtn = document.getElementById('mini-next-btn');
    els.miniRepeatBtn = document.getElementById('mini-repeat-btn');
    els.miniTimeCurrent = document.getElementById('mini-time-current');
    els.miniTimeTotal = document.getElementById('mini-time-total');
    els.miniSeek = document.getElementById('mini-seek');
    els.miniFavBtn = document.getElementById('mini-fav-btn');
    els.miniMuteBtn = document.getElementById('mini-mute-btn');
    els.miniVolume = document.getElementById('mini-volume');
    els.miniQueueBtn = document.getElementById('mini-queue-btn');
    els.miniExpandBtn = document.getElementById('mini-expand-btn');

    els.drawerBackdrop = document.getElementById('drawer-backdrop');
    els.queueDrawer = document.getElementById('queue-drawer');
    els.queueDrawerBody = document.getElementById('queue-drawer-body');
    els.queueClearBtn = document.getElementById('queue-clear-btn');
    els.queueCloseBtn = document.getElementById('queue-close-btn');
    els.mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
    els.mobileMenuBody = document.getElementById('mobile-menu-body');
    els.mobileMenuCloseBtn = document.getElementById('mobile-menu-close-btn');
    els.langModal = document.getElementById('lang-modal');
    els.langModalBody = document.getElementById('lang-modal-body');
    els.langCloseBtn = document.getElementById('lang-close-btn');
    els.shareModal = document.getElementById('share-modal');
    els.shareModalBody = document.getElementById('share-modal-body');
    els.shareCloseBtn = document.getElementById('share-close-btn');
    els.trackMenuModal = document.getElementById('track-menu-modal');
    els.trackMenuTitle = document.getElementById('track-menu-title');
    els.trackMenuBody = document.getElementById('track-menu-body');
    els.trackMenuCloseBtn = document.getElementById('track-menu-close-btn');
    els.playlistModal = document.getElementById('playlist-modal');
    els.playlistModalTitle = document.getElementById('playlist-modal-title');
    els.playlistModalBody = document.getElementById('playlist-modal-body');
    els.playlistCloseBtn = document.getElementById('playlist-close-btn');
    els.wordsDrawer = document.getElementById('words-drawer');
    els.wordsDrawerTitle = document.getElementById('words-drawer-title');
    els.wordsDrawerBody = document.getElementById('words-drawer-body');
    els.wordsCloseBtn = document.getElementById('words-close-btn');

    els.toast = document.getElementById('toast');
    els.srAnnouncer = document.getElementById('sr-announcer');
    els.audio = document.getElementById('samaa-audio');
  }

  function initStaticIconsAndListeners() {
    els.sidebarQueueIcon.innerHTML = ICONS.queue;
    els.mobileMenuIcon.innerHTML = ICONS.menu;
    els.miniShuffleBtn.innerHTML = ICONS.shuffle;
    els.miniPrevBtn.innerHTML = ICONS.prev;
    els.miniPlayBtn.innerHTML = ICONS.play;
    els.miniNextBtn.innerHTML = ICONS.next;
    els.miniRepeatBtn.innerHTML = ICONS.repeat;
    els.miniFavBtn.innerHTML = ICONS.heart;
    els.miniMuteBtn.innerHTML = ICONS.volume;
    els.miniQueueBtn.innerHTML = ICONS.queue;
    els.miniExpandBtn.innerHTML = ICONS.expand;
    els.queueCloseBtn.innerHTML = ICONS.close;
    els.mobileMenuCloseBtn.innerHTML = ICONS.close;
    if (els.langCloseBtn) els.langCloseBtn.innerHTML = ICONS.close;
    els.shareCloseBtn.innerHTML = ICONS.close;
    if (els.trackMenuCloseBtn) els.trackMenuCloseBtn.innerHTML = ICONS.close;
    if (els.playlistCloseBtn) els.playlistCloseBtn.innerHTML = ICONS.close;
    if (els.wordsCloseBtn) els.wordsCloseBtn.innerHTML = ICONS.close;

    els.miniOpenPlayer.addEventListener('click', function () {
      state.viewingTrackId = null;
      navigate('#player');
    });
    els.miniExpandBtn.addEventListener('click', function () {
      state.viewingTrackId = null;
      navigate('#player');
    });
    els.miniPlayBtn.addEventListener('click', togglePlayPause);
    els.miniNextBtn.addEventListener('click', function () { playNextTrack(false); });
    els.miniPrevBtn.addEventListener('click', playPreviousTrack);
    els.miniShuffleBtn.addEventListener('click', toggleShuffle);
    els.miniRepeatBtn.addEventListener('click', cycleRepeat);
    els.miniFavBtn.addEventListener('click', function () {
      if (state.currentTrackId) toggleFavourite(state.currentTrackId);
    });
    els.miniMuteBtn.addEventListener('click', toggleMute);
    els.miniVolume.addEventListener('input', function () { setVolume(els.miniVolume.value); });
    els.miniSeek.addEventListener('input', function () { seekToSeconds(Number(els.miniSeek.value)); });

    if (els.mobileLangBtn) {
      els.mobileLangBtn.addEventListener('click', function () {
        openDialog('lang', els.mobileLangBtn);
      });
    }

    els.sidebarQueueBtn.addEventListener('click', function () { openDialog('queue', els.sidebarQueueBtn); });
    els.miniQueueBtn.addEventListener('click', function () { openDialog('queue', els.miniQueueBtn); });
    els.mobileMenuBtn.addEventListener('click', function () { openDialog('menu', els.mobileMenuBtn); });

    els.queueClearBtn.addEventListener('click', clearQueue);
    els.queueCloseBtn.addEventListener('click', function () { closeDialogs(true); });
    els.mobileMenuCloseBtn.addEventListener('click', function () { closeDialogs(true); });
    if (els.langCloseBtn) {
      els.langCloseBtn.addEventListener('click', function () { closeDialogs(true); });
    }
    els.shareCloseBtn.addEventListener('click', function () { closeDialogs(true); });
    if (els.trackMenuCloseBtn) {
      els.trackMenuCloseBtn.addEventListener('click', function () { closeDialogs(true); });
    }
    if (els.playlistCloseBtn) {
      els.playlistCloseBtn.addEventListener('click', function () { closeDialogs(true); });
    }
    if (els.wordsCloseBtn) {
      els.wordsCloseBtn.addEventListener('click', function () { closeDialogs(true); });
    }
    els.drawerBackdrop.addEventListener('click', function () { closeDialogs(true); });

    /* Global CSP-safe cover image fallback to cover_qasida.svg */
    document.addEventListener('error', function (ev) {
      const el = ev.target;
      if (el && el.tagName === 'IMG' && !el.getAttribute('data-fallback-applied')) {
        el.setAttribute('data-fallback-applied', 'true');
        el.src = assetUrl('cover_qasida.svg');
      }
    }, true);

    /* Online / Offline status banner */
    window.addEventListener('online', function () {
      state.isOnline = true;
      updateOfflineBanner();
      if (state.route.page === 'video') renderRoute();
    });
    window.addEventListener('offline', function () {
      state.isOnline = false;
      updateOfflineBanner();
      if (state.route.page === 'video') renderRoute();
    });

    /* PWA Install Prompt */
    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      state.deferredInstallPrompt = ev;
      if (state.route.page === 'about') renderRoute();
      if (state.activeDialog === 'menu') renderMobileMenuDrawer();
    });
    window.addEventListener('appinstalled', function () {
      state.deferredInstallPrompt = null;
      showToast(t('appInstalled'));
      if (state.route.page === 'about') renderRoute();
      if (state.activeDialog === 'menu') renderMobileMenuDrawer();
    });

    /* Release resources and persist playback on page exit */
    window.addEventListener('pagehide', function () {
      savePlaybackState();
      cancelSleepTimer(false);
      clearBufferingTimer();
      stopPlaybackSaveTimer();
      if (state.soundTestUrl) {
        try { URL.revokeObjectURL(state.soundTestUrl); } catch (_e) {}
        state.soundTestUrl = null;
      }
      resetActiveVideoDecoder();
    });

    /* Real HTML Audio Events (including loading/buffering state for signature 3-ring loader) */
    els.audio.addEventListener('timeupdate', function () { updateTimeDisplays(false); });
    els.audio.addEventListener('loadedmetadata', function () {
      if (state.pendingResumeTime > 0 && isFinite(els.audio.duration) && els.audio.duration > 0) {
        els.audio.currentTime = Math.min(state.pendingResumeTime, Math.max(0, els.audio.duration - 1));
        state.pendingResumeTime = 0;
      }
      updateTimeDisplays(true);
      updateMediaSessionPosition();
    });
    els.audio.addEventListener('loadstart', function () {
      if (!els.audio.getAttribute('src')) return;
      state.isLoading = true;
      startBufferingTimer();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    });
    els.audio.addEventListener('waiting', function () {
      state.isLoading = true;
      startBufferingTimer();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    });
    els.audio.addEventListener('canplay', function () {
      state.isLoading = false;
      clearBufferingTimer();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    });
    els.audio.addEventListener('playing', function () {
      state.isLoading = false;
      state.isPlaying = true;
      clearBufferingTimer();
      startPlaybackSaveTimer();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    });
    els.audio.addEventListener('play', function () {
      state.isPlaying = true;
      startPlaybackSaveTimer();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    });
    els.audio.addEventListener('pause', function () {
      state.isLoading = false;
      state.isPlaying = false;
      clearBufferingTimer();
      stopPlaybackSaveTimer();
      savePlaybackState();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
    });
    els.audio.addEventListener('ended', function () {
      state.isLoading = false;
      clearBufferingTimer();
      stopPlaybackSaveTimer();
      playNextTrack(true);
    });
    els.audio.addEventListener('error', function () {
      if (!els.audio.getAttribute('src')) return;
      state.isLoading = false;
      state.isPlaying = false;
      state.loadedSrc = '';
      clearBufferingTimer();
      stopPlaybackSaveTimer();
      updateDockUI();
      highlightCurrentTrackRows();
      if (state.route.page === 'player' || state.route.page === 'track') updateFullPlayerDynamic();
      showToast(t('audioLoadError'));
    });

    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
  }

  function detectPreferredLanguage() {
    const langs = Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : (navigator.language ? [navigator.language] : []);
    for (let i = 0; i < langs.length; i++) {
      const code = String(langs[i] || '').toLowerCase();
      if (code.indexOf('ar') === 0) return 'ar';
      if (code.indexOf('fr') === 0) return 'fr';
      if (code.indexOf('en') === 0) return 'en';
    }
    return CONFIG.defaultLang;
  }

  function sanitizePlaylistsStorage(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (let i = 0; i < raw.length && out.length < 100; i++) {
      const p = raw[i];
      if (!p || typeof p !== 'object') continue;
      const id = typeof p.id === 'string' && p.id.trim() ? p.id.trim().slice(0, 64) : '';
      const name = typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 80) : '';
      if (!id || !name) continue;
      const trackIds = sanitizeStringList(p.trackIds, 500, 120);
      out.push({ id: id, name: name, trackIds: trackIds });
    }
    return out;
  }

  function init() {
    initOpeningSplash();
    cacheElements();
    initStaticIconsAndListeners();
    setupMediaSessionHandlers();

    const seoLang = document.documentElement.getAttribute('data-seo-lang');
    const savedLang = readStorage(STORAGE_KEYS.lang, null);
    if (seoLang === 'en' || seoLang === 'ar' || seoLang === 'fr') {
      state.lang = seoLang;
    } else if (savedLang === 'en' || savedLang === 'ar' || savedLang === 'fr') {
      state.lang = savedLang;
    } else {
      state.lang = detectPreferredLanguage();
    }

    state.favourites = sanitizeStringList(readStorage(STORAGE_KEYS.favourites, []), 500, 120);
    state.favVideos = sanitizeStringList(readStorage(STORAGE_KEYS.favVideos, []), 500, 120);
    state.favAlbums = sanitizeStringList(readStorage(STORAGE_KEYS.favAlbums, []), 500, 120);
    state.recent = sanitizeStringList(readStorage(STORAGE_KEYS.recent, []), 12, 120);
    state.searches = sanitizeStringList(readStorage(STORAGE_KEYS.searches, []), 6, 100);
    state.playlists = sanitizePlaylistsStorage(readStorage(STORAGE_KEYS.playlists, []));

    const savedVol = readStorage(STORAGE_KEYS.volume, 0.9);
    state.volume = typeof savedVol === 'number' && isFinite(savedVol) ? Math.max(0, Math.min(1, savedVol)) : 0.9;
    els.audio.volume = state.volume;

    document.documentElement.lang = state.lang === 'en' ? 'en-GB' : state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    updateOfflineBanner();

    loadCatalogueData(false).then(function (cat) {
      state.catalogue = cat;

      /* Prune removed or restricted IDs from persisted lists. */
      state.favourites = state.favourites.filter(function (id) { return Boolean(getTrackById(id)); });
      state.favVideos = state.favVideos.filter(function (id) { return Boolean(getVideoById(id)); });
      state.favAlbums = state.favAlbums.filter(function (id) { return Boolean(getAlbumById(id)); });
      state.playlists.forEach(function (pl) {
        pl.trackIds = pl.trackIds.filter(function (id) { return Boolean(getTrackById(id)); });
      });

      /* Keep only playable non-sound-test recent items. */
      state.recent = state.recent.filter(function (id) {
        const tr = getTrackById(id);
        return Boolean(tr && isTrackPlayable(tr) && !tr.isSoundTest);
      });

      /* Restore saved playback state (queue, timestamp, speed, repeat, autoContinue) paused cleanly. */
      const savedPb = readStorage(STORAGE_KEYS.playback, null);
      state.queue = [];
      state.originalQueue = [];
      state.currentTrackId = null;
      state.queueIndex = -1;

      if (savedPb && typeof savedPb === 'object') {
        if (savedPb.positions && typeof savedPb.positions === 'object' && !Array.isArray(savedPb.positions)) {
          Object.keys(savedPb.positions).forEach(function (tid) {
            const sec = Number(savedPb.positions[tid]);
            if (getTrackById(tid) && isFinite(sec) && sec > 0) {
              state.savedPositions[tid] = Math.floor(sec);
            }
          });
        }
        if (savedPb.repeat === 'off' || savedPb.repeat === 'all' || savedPb.repeat === 'one') {
          state.repeat = savedPb.repeat;
        }
        if (typeof savedPb.shuffle === 'boolean') state.shuffle = savedPb.shuffle;
        if (typeof savedPb.autoContinue === 'boolean') state.autoContinue = savedPb.autoContinue;
        if (typeof savedPb.rate === 'number' && isFinite(savedPb.rate) && savedPb.rate >= 0.5 && savedPb.rate <= 2) {
          state.playbackRate = savedPb.rate;
        }
        const restoredQueue = sanitizeStringList(savedPb.queue, 200, 120).filter(function (id) {
          const tr = getTrackById(id);
          return Boolean(tr && isTrackPlayable(tr) && !tr.isSoundTest);
        });
        const restoredOrig = sanitizeStringList(savedPb.originalQueue, 200, 120).filter(function (id) {
          const tr = getTrackById(id);
          return Boolean(tr && isTrackPlayable(tr) && !tr.isSoundTest);
        });
        const savedTrack = typeof savedPb.trackId === 'string' ? getTrackById(savedPb.trackId) : null;
        if (savedTrack && isTrackPlayable(savedTrack) && !savedTrack.isSoundTest) {
          state.queue = restoredQueue.length ? restoredQueue : [savedTrack.id];
          state.originalQueue = restoredOrig.length ? restoredOrig : state.queue.slice();
          const idx = state.queue.indexOf(savedTrack.id);
          state.queueIndex = idx !== -1 ? idx : 0;
          const resumeSec = typeof savedPb.time === 'number' && isFinite(savedPb.time) && savedPb.time > 0
            ? Math.floor(savedPb.time)
            : 0;
          loadAndPlayTrack(savedTrack.id, {
            autoplay: false,
            queueIndex: state.queueIndex,
            resumeTime: resumeSec
          });
        } else if (restoredQueue.length > 0) {
          state.queue = restoredQueue;
          state.originalQueue = restoredOrig.length ? restoredOrig : restoredQueue.slice();
        }
      }

      syncBodyPlayerClasses();
      updateQueueBadge();
      updateDockUI();
      handleRouteChange();
      registerServiceWorkerSafely();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
