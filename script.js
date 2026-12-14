/* ==========================================================================
   QRreaders — High-Precision Hybrid Camera Scanner & Swiss Minimal Controller
   Engines: Native BarcodeDetector + Multi-Pass jsQR (ROI + Contrast + Invert)
            + ZXing TRY_HARDER QR-only fallback
   ========================================================================== */

(function () {
  'use strict';

  // --- Safe Storage Helper ---
  const storage = {
    get(key, fallback) {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem(key, val);
      } catch (e) {
        // Ignore storage errors in restricted contexts
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        // Ignore
      }
    }
  };

  // --- Translations (Zero Emojis) ---
  const translations = {
    ja: {
      brand_sub: 'Scan & Generate Utility',
      install_desc: 'オフラインでも高速に起動できるアプリとして追加できます',
      install_app: 'インストール',
      scanner_kicker: 'LIVE SCANNER',
      status_initializing: 'カメラ準備中',
      status_live: '高精度スキャン中',
      status_standby: '待機中',
      camera_unavailable_title: 'カメラを起動できませんでした',
      camera_unavailable_desc: 'ブラウザのカメラ権限を許可するか、画像ファイルからQRコードを読み取ってください。',
      retry_camera: '再試行',
      scan_guide: 'QRコードを枠内に写すか、タップで再フォーカスできます',
      read_from_image: '画像から読み取る',
      image_scan_desc: 'クリック・ドロップ・貼付 / 適応二値化・領域分割解析',
      create: 'QRコード作成',
      create_desc: 'URL・Wi-Fi・連絡先',
      history: 'スキャン履歴',
      history_desc: '最大100件をローカル保存',
      latest_scan: 'LATEST SCAN',
      view_details: '詳細を見る',
      no_recent_scan: 'スキャン履歴はまだありません',
      back: '戻る',
      result_title: '検出結果',
      raw_payload: 'RAW DATA',
      open_url: 'URLを開く',
      copy_result: '結果をコピー',
      resume: 'スキャン再開',
      generator_title: 'QRコード作成',
      type_url: 'URL / テキスト',
      type_wifi: 'Wi-Fi',
      type_vcard: '連絡先',
      label_url: 'URL またはテキスト',
      placeholder_url: 'https://example.com',
      placeholder_ssid: 'ネットワーク名 (SSID)',
      placeholder_pass: 'パスワード',
      label_security: 'セキュリティ',
      no_pass: 'なし',
      placeholder_name: '名前',
      placeholder_tel: '電話番号',
      placeholder_email: 'メールアドレス',
      generate_btn: 'QRコードを生成',
      preview_kicker: 'PREVIEW',
      qr_empty_hint: '内容を入力して生成してください',
      save_image: 'PNGを保存',
      copy: 'コピー',
      history_title: 'スキャン履歴',
      clear_history: '全削除',
      search_history: '履歴を検索',
      filter_all: 'すべて',
      filter_text: 'テキスト',
      no_history: '一致する履歴はありません',
      open: '開く',
      inspect: '詳細',
      delete: '削除',
      settings_title: '設定',
      settings_appearance: 'APPEARANCE',
      theme_setting: 'テーマ',
      theme_desc: 'システム設定または手動切替',
      theme_system: 'システム',
      theme_light: 'ライト',
      theme_dark: 'ダーク',
      lang_setting: '表示言語',
      lang_desc: 'UIの表示言語を切り替えます',
      settings_engine: 'SCAN ENGINE',
      precision_setting: '高精度マルチパス解析',
      precision_desc: '中央ROI拡大・コントラスト強調・白黒反転QRを自動補正して読み取ります',
      settings_feedback: 'SCAN FEEDBACK',
      sound_setting: 'スキャン時の音',
      sound_desc: '読み取り完了時にビープ音を鳴らします',
      vibrate_setting: 'スキャン時の振動',
      vibrate_desc: '対応端末で読み取り完了時に振動します',
      wifi_info_title: 'Wi-Fi 接続情報',
      wifi_ssid_label: 'SSID',
      wifi_security_label: 'セキュリティ',
      wifi_pass_label: 'パスワード',
      wifi_pass_none: '(なし)',
      copy_password: 'パスワードをコピー',
      contact_info_title: '連絡先情報 (vCard)',
      contact_name: '名前',
      contact_tel: '電話番号',
      contact_email: 'メール',
      save_contact: '連絡先を保存 (.vcf)',
      url_info_title: 'Webリンク検出',
      url_host_label: 'ドメイン',
      passkey_privacy_setting: 'パスキーQRを履歴に保存しない',
      passkey_privacy_desc: 'ワンタイム認証用FIDOコードがローカル履歴に残らないようにします',
      passkey_info_title: 'パスキー / FIDO 認証QR',
      passkey_protocol_label: 'プロトコル',
      passkey_op_label: '操作種別',
      passkey_op_ga: 'サインイン認証 (Get Assertion)',
      passkey_op_mc: 'パスキー登録 (Make Credential)',
      passkey_op_generic: 'クロスデバイス認証 (CTAP2)',
      passkey_created_label: '生成時刻',
      passkey_state_label: '状態補助',
      passkey_supported: '対応',
      passkey_not_supported: '非対応',
      passkey_open_os: 'OSのパスキー機能で開く',
      passkey_get_apk: 'Androidアプリ (APK) を入手',
      passkey_handoff_note_native: 'OSのパスキー認証画面を起動します。Bluetoothがオンになっていることを確認してください。このQRコードは一時的なワンタイム認証用です。',
      passkey_handoff_note_web: 'モバイルブラウザのセキュリティ仕様（CVE-2024-9956）により、Web版からはOSのパスキー画面を直接起動できません。Android版アプリ（APK）を使うか、端末の標準カメラ／Googleレンズで読み取ってください。',
      passkey_handoff_toast: 'OSのパスキー機能へ引き継ぎます...',
      passkey_handoff_failed: '対応するパスキーアプリが見つかりませんでした',
      passkey_history_skipped: 'セキュリティ保護のため履歴には保存していません',
      confirm_delete_title: '履歴をすべて削除',
      confirm_delete_all: '保存されている全てのスキャン履歴を削除します。この操作は取り消せません。',
      cancel: 'キャンセル',
      input_content: '内容を入力してください',
      qr_not_found_alert: 'QRコードを検出できませんでした。画像を鮮明にするか余白を含めて再試行してください。',
      copied: 'クリップボードにコピーしました',
      image_not_found: '保存可能なQR画像が見つかりませんでした',
      saved_image: 'QRコードをPNGとして保存しました',
      history_cleared: '履歴をすべて削除しました',
      decoding_image: '画像を解析中...',
      refocused: 'フォーカスを再調整しました',
      unknown: '不明',
      chars_suffix: '文字'
    },
    en: {
      brand_sub: 'Scan & Generate Utility',
      install_desc: 'Install as a fast, offline-ready app on your device',
      install_app: 'Install',
      scanner_kicker: 'LIVE SCANNER',
      status_initializing: 'Starting camera',
      status_live: 'Precision scan',
      status_standby: 'Standby',
      camera_unavailable_title: 'Camera unavailable',
      camera_unavailable_desc: 'Allow camera permission in your browser, or scan a QR code directly from an image file.',
      retry_camera: 'Retry',
      scan_guide: 'Align a QR code in the frame or tap viewfinder to refocus',
      read_from_image: 'Scan from Image',
      image_scan_desc: 'Click, drop or paste / Adaptive & tiled decode',
      create: 'Create QR',
      create_desc: 'URL, Wi-Fi, Contact',
      history: 'History',
      history_desc: 'Up to 100 local records',
      latest_scan: 'LATEST SCAN',
      view_details: 'Inspect',
      no_recent_scan: 'No scans recorded yet',
      back: 'Back',
      result_title: 'Scan Result',
      raw_payload: 'RAW DATA',
      open_url: 'Open URL',
      copy_result: 'Copy Result',
      resume: 'Resume Scan',
      generator_title: 'QR Generator',
      type_url: 'URL / Text',
      type_wifi: 'Wi-Fi',
      type_vcard: 'Contact',
      label_url: 'URL or Text',
      placeholder_url: 'https://example.com',
      placeholder_ssid: 'Network Name (SSID)',
      placeholder_pass: 'Password',
      label_security: 'Security',
      no_pass: 'None',
      placeholder_name: 'Name',
      placeholder_tel: 'Phone Number',
      placeholder_email: 'Email Address',
      generate_btn: 'Generate QR Code',
      preview_kicker: 'PREVIEW',
      qr_empty_hint: 'Enter details and generate a QR code',
      save_image: 'Save PNG',
      copy: 'Copy',
      history_title: 'Scan History',
      clear_history: 'Clear All',
      search_history: 'Search history',
      filter_all: 'All',
      filter_text: 'Text',
      no_history: 'No matching history items',
      open: 'Open',
      inspect: 'Inspect',
      delete: 'Delete',
      settings_title: 'Settings',
      settings_appearance: 'APPEARANCE',
      theme_setting: 'Theme',
      theme_desc: 'Follow system or choose manually',
      theme_system: 'System',
      theme_light: 'Light',
      theme_dark: 'Dark',
      lang_setting: 'Language',
      lang_desc: 'Switch interface language',
      settings_engine: 'SCAN ENGINE',
      precision_setting: 'High-Precision Multi-Pass',
      precision_desc: 'Auto-enhances center ROI, low-contrast lighting, and inverted QR codes',
      settings_feedback: 'SCAN FEEDBACK',
      sound_setting: 'Scan Sound',
      sound_desc: 'Play a short confirmation tone on scan',
      vibrate_setting: 'Scan Vibration',
      vibrate_desc: 'Haptic feedback on supported devices',
      wifi_info_title: 'Wi-Fi Configuration',
      wifi_ssid_label: 'SSID',
      wifi_security_label: 'Security',
      wifi_pass_label: 'Password',
      wifi_pass_none: '(None)',
      copy_password: 'Copy Password',
      contact_info_title: 'Contact Card (vCard)',
      contact_name: 'Name',
      contact_tel: 'Phone',
      contact_email: 'Email',
      save_contact: 'Save Contact (.vcf)',
      url_info_title: 'Web Link Detected',
      url_host_label: 'Domain',
      passkey_privacy_setting: 'Do not save Passkey QR to history',
      passkey_privacy_desc: 'Prevents ephemeral FIDO authentication codes from being stored locally',
      passkey_info_title: 'Passkey / FIDO Auth QR',
      passkey_protocol_label: 'Protocol',
      passkey_op_label: 'Operation',
      passkey_op_ga: 'Sign-in (Get Assertion)',
      passkey_op_mc: 'Register Passkey (Make Credential)',
      passkey_op_generic: 'Cross-Device Auth (CTAP2)',
      passkey_created_label: 'Created',
      passkey_state_label: 'State-Assisted',
      passkey_supported: 'Supported',
      passkey_not_supported: 'Not supported',
      passkey_open_os: 'Open in OS Passkey',
      passkey_get_apk: 'Get Android App (APK)',
      passkey_handoff_note_native: 'Launches the Android OS Passkey prompt directly. Ensure Bluetooth is enabled. This QR code is temporary and single-use.',
      passkey_handoff_note_web: 'Mobile browsers block FIDO:/ handoff from web pages for security (CVE-2024-9956). Use the QRreaders Android app (APK) or scan with your device native camera / Google Lens.',
      passkey_handoff_toast: 'Opening OS Passkey handler...',
      passkey_handoff_failed: 'No compatible Passkey handler found on this device',
      passkey_history_skipped: 'Not saved to history for security',
      confirm_delete_title: 'Clear All History',
      confirm_delete_all: 'Remove all locally stored scan history items. This cannot be undone.',
      cancel: 'Cancel',
      input_content: 'Please enter content first',
      qr_not_found_alert: 'No QR code detected. Try a sharper image or include a clean margin.',
      copied: 'Copied to clipboard',
      image_not_found: 'No generated QR image available to save',
      saved_image: 'Saved QR code as PNG',
      history_cleared: 'All history cleared',
      decoding_image: 'Analyzing image...',
      refocused: 'Autofocus re-triggered',
      unknown: 'Unknown',
      chars_suffix: 'chars'
    }
  };

  // --- App State ---
  let currentLang = storage.get('qr_lang', 'ja');
  let currentTheme = storage.get('qr_theme', 'system');
  let settings = { sound: true, vibrate: true, highPrecision: true, skipPasskeyHistory: true };
  try {
    const savedSettings = JSON.parse(storage.get('qr_settings', 'null'));
    if (savedSettings && typeof savedSettings === 'object') {
      settings.sound = savedSettings.sound !== false;
      settings.vibrate = savedSettings.vibrate !== false;
      settings.highPrecision = savedSettings.highPrecision !== false;
      settings.skipPasskeyHistory = savedSettings.skipPasskeyHistory !== false;
    }
  } catch (e) {
    // Use defaults
  }

  let currentScreen = 'scanner-screen';
  let currentGenType = 'url';
  let lastGeneratedPayload = '';
  let currentResultData = '';
  let historyFilter = 'all';
  let historySearchQuery = '';
  let toastTimer = null;

  // --- High-Precision Camera & Decoder State ---
  let nativeDetector = null;
  let zxingReader = null;
  let zxingHints = null;
  let videoDevices = [];
  let currentDeviceIndex = 0;
  let activeStream = null;
  let activeVideoTrack = null;
  let isTorchOn = false;
  let isCameraStarting = false;
  let isScanningLoopActive = false;
  let scanLoopTimer = null;
  let scanFrameCount = 0;
  let isDecodingFrame = false;
  let isDetectionLocked = false;
  let deferredPrompt = null;

  // Reusable offscreen canvases for zero-GC frame extraction
  const workCanvas = document.createElement('canvas');
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });

  // DOM References
  const videoElement = document.getElementById('video');
  const videoContainer = document.getElementById('video-container');
  const scanOverlay = document.getElementById('scan-overlay');
  const overlayCtx = scanOverlay.getContext('2d');
  const focusRing = document.getElementById('focus-ring');
  const cameraFallback = document.getElementById('camera-fallback');
  const cameraStatusBadge = document.getElementById('camera-status-badge');
  const cameraStatusText = document.getElementById('camera-status-text');
  const cameraResBadge = document.getElementById('camera-res-badge');
  const engineBadge = document.getElementById('engine-badge');
  const zoomSliderContainer = document.getElementById('zoom-slider-container');
  const zoomSlider = document.getElementById('zoom-slider');
  const zoomValue = document.getElementById('zoom-value');
  const torchBtn = document.getElementById('torch-btn');
  const switchCamBtn = document.getElementById('switch-cam-btn');
  const fileInput = document.getElementById('file-input');
  const imageDropTile = document.getElementById('image-drop-tile');
  const resultText = document.getElementById('result-text');
  const resultTypeBadge = document.getElementById('result-type-badge');
  const resultCharCount = document.getElementById('result-char-count');
  const openUrlBtn = document.getElementById('open-url-btn');
  const specialArea = document.getElementById('special-action-area');
  const historyList = document.getElementById('history-list');
  const historyCountBadge = document.getElementById('history-count-badge');
  const recentPreviewText = document.getElementById('recent-preview-text');
  const recentOpenBtn = document.getElementById('recent-open-btn');
  const toastEl = document.getElementById('toast');
  const confirmModal = document.getElementById('confirm-modal');

  // --- Helpers ---
  function t(key) {
    return (translations[currentLang] && translations[currentLang][key]) || key;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 2400);
  }

  function classifyPayload(data) {
    if (!data) return 'text';
    const trimmed = data.trim();
    if (/^fido:\//i.test(trimmed)) return 'passkey';
    if (/^https?:\/\//i.test(trimmed)) return 'url';
    if (trimmed.startsWith('WIFI:')) return 'wifi';
    if (trimmed.includes('BEGIN:VCARD')) return 'vcard';
    return 'text';
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(t('copied')))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(t('copied'));
    } catch (e) { }
    document.body.removeChild(ta);
  }

  const ANDROID_RELEASE_URL = 'https://github.com/g0083/QRreaders/releases/latest';

  function isNativeAndroidApp() {
    return Boolean(window.QRreadersNative && typeof window.QRreadersNative.openFidoUri === 'function');
  }

  function safeOpenUrl(url) {
    const trimmed = (url || '').trim();
    if (!/^https?:\/\//i.test(trimmed)) return;
    if (window.QRreadersNative && typeof window.QRreadersNative.openExternalUrl === 'function') {
      window.QRreadersNative.openExternalUrl(trimmed);
      return;
    }
    window.open(trimmed, '_blank', 'noopener,noreferrer');
  }

  function openFidoUri(uri) {
    const trimmed = (uri || '').trim();
    if (!/^fido:\//i.test(trimmed)) return;
    if (isNativeAndroidApp()) {
      showToast(t('passkey_handoff_toast'));
      const ok = window.QRreadersNative.openFidoUri(trimmed);
      if (ok === false) {
        showToast(t('passkey_handoff_failed'));
      }
      return;
    }
    safeOpenUrl(ANDROID_RELEASE_URL);
  }

  // CTAP 2.2 Hybrid Transport (FIDO:/...) Base-10 + minimal CBOR map decoder
  function decodeFidoDigitsToBytes(digits) {
    if (!/^\d+$/.test(digits) || digits.length < 3) return null;
    const tailLenMap = { 0: 0, 3: 1, 5: 2, 8: 3, 10: 4, 13: 5, 15: 6 };
    const rem = digits.length % 17;
    if (!(rem in tailLenMap)) return null;

    const fullChunks = Math.floor(digits.length / 17);
    const tailBytes = tailLenMap[rem];
    const out = new Uint8Array(fullChunks * 7 + tailBytes);
    let offset = 0;

    for (let c = 0; c < fullChunks; c++) {
      let val = BigInt(digits.slice(c * 17, (c + 1) * 17));
      for (let b = 0; b < 7; b++) {
        out[offset++] = Number(val & 0xffn);
        val >>= 8n;
      }
    }
    if (tailBytes > 0) {
      let val = BigInt(digits.slice(fullChunks * 17));
      for (let b = 0; b < tailBytes; b++) {
        out[offset++] = Number(val & 0xffn);
        val >>= 8n;
      }
    }
    return out;
  }

  function decodeMinimalCbor(bytes) {
    let pos = 0;
    const decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;

    function readLen(ai) {
      if (ai < 24) return ai;
      if (ai === 24) return bytes[pos++];
      if (ai === 25) {
        const v = (bytes[pos] << 8) | bytes[pos + 1];
        pos += 2;
        return v;
      }
      if (ai === 26) {
        const v = ((bytes[pos] << 24) >>> 0) + (bytes[pos + 1] << 16) + (bytes[pos + 2] << 8) + bytes[pos + 3];
        pos += 4;
        return v;
      }
      if (ai === 27) {
        let v = 0;
        for (let i = 0; i < 8; i++) v = v * 256 + bytes[pos++];
        return v;
      }
      throw new Error('Unsupported CBOR length');
    }

    function readItem() {
      if (pos >= bytes.length) throw new Error('Unexpected EOF');
      const head = bytes[pos++];
      const major = head >> 5;
      const ai = head & 0x1f;

      if (major === 0) return readLen(ai);
      if (major === 1) return -1 - readLen(ai);
      if (major === 2) {
        const len = readLen(ai);
        const slice = bytes.slice(pos, pos + len);
        pos += len;
        return slice;
      }
      if (major === 3) {
        const len = readLen(ai);
        const slice = bytes.slice(pos, pos + len);
        pos += len;
        return decoder ? decoder.decode(slice) : String.fromCharCode(...slice);
      }
      if (major === 4) {
        const len = readLen(ai);
        const arr = [];
        for (let i = 0; i < len; i++) arr.push(readItem());
        return arr;
      }
      if (major === 5) {
        const len = readLen(ai);
        const map = {};
        for (let i = 0; i < len; i++) {
          const k = readItem();
          const v = readItem();
          map[k] = v;
        }
        return map;
      }
      if (major === 7) {
        if (ai === 20) return false;
        if (ai === 21) return true;
        if (ai === 22) return null;
      }
      throw new Error('Unsupported CBOR type');
    }

    return readItem();
  }

  function parseFidoPayload(uri) {
    const trimmed = (uri || '').trim();
    const digits = trimmed.replace(/^fido:\//i, '');
    const info = {
      protocol: 'FIDO2 / CTAP2 Hybrid',
      operation: null,
      createdAt: null,
      stateAssisted: null,
      tunnelDomains: null,
      validCbor: false
    };

    try {
      const bytes = decodeFidoDigitsToBytes(digits);
      if (!bytes) return info;
      const map = decodeMinimalCbor(bytes);
      if (map && typeof map === 'object') {
        info.validCbor = true;
        if (typeof map[2] === 'number') info.tunnelDomains = map[2];
        if (typeof map[3] === 'number' && map[3] > 1500000000) {
          info.createdAt = new Date(map[3] * 1000);
        }
        if (typeof map[4] === 'boolean') info.stateAssisted = map[4];
        if (typeof map[5] === 'string') info.operation = map[5].toLowerCase();
      }
    } catch (e) {
      // Gracefully keep basic FIDO info if non-standard payload
    }
    return info;
  }

  // --- Initialize Decoder Engines ---
  async function initEngines() {
    // 1. ZXing QR-only TRY_HARDER reader
    try {
      if (typeof ZXing !== 'undefined') {
        zxingHints = new Map();
        zxingHints.set(ZXing.DecodeHintType.TRY_HARDER, true);
        zxingHints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.QR_CODE]);
        zxingReader = new ZXing.BrowserMultiFormatReader(zxingHints);
      }
    } catch (e) {
      zxingReader = null;
    }

    // 2. Hardware-accelerated native BarcodeDetector API (when supported)
    try {
      if ('BarcodeDetector' in window) {
        const formats = typeof window.BarcodeDetector.getSupportedFormats === 'function'
          ? await window.BarcodeDetector.getSupportedFormats()
          : ['qr_code'];
        if (formats.includes('qr_code')) {
          nativeDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
        }
      }
    } catch (e) {
      nativeDetector = null;
    }

    updateEngineBadge();
  }

  function updateEngineBadge() {
    if (!engineBadge) return;
    const mode = settings.highPrecision ? 'ROI+ENHANCE' : 'FAST';
    if (nativeDetector) {
      engineBadge.textContent = `NATIVE + ${mode}`;
    } else if (typeof jsQR === 'function') {
      engineBadge.textContent = `JSQR + ${mode}`;
    } else {
      engineBadge.textContent = 'ZXING QR';
    }
  }

  // --- Theme Management ---
  const darkMediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyTheme() {
    const resolved = currentTheme === 'system'
      ? (darkMediaQuery && darkMediaQuery.matches ? 'dark' : 'light')
      : currentTheme;

    document.documentElement.setAttribute('data-theme', resolved);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#09090b' : '#f4f5f7');
    }

    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-choice') === currentTheme);
    });

    const quickIcon = document.getElementById('theme-quick-icon');
    if (quickIcon) {
      if (resolved === 'dark') {
        quickIcon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      } else {
        quickIcon.innerHTML = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>';
      }
    }
  }

  function setTheme(theme) {
    currentTheme = theme;
    storage.set('qr_theme', theme);
    applyTheme();
  }

  function cycleTheme() {
    const resolved = document.documentElement.getAttribute('data-theme');
    setTheme(resolved === 'dark' ? 'light' : 'dark');
  }

  if (darkMediaQuery && darkMediaQuery.addEventListener) {
    darkMediaQuery.addEventListener('change', () => {
      if (currentTheme === 'system') applyTheme();
    });
  }

  // --- Language Management ---
  function updateLanguage() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });

    const langBtn = document.getElementById('lang-btn');
    if (langBtn) langBtn.textContent = currentLang === 'ja' ? 'EN' : 'JA';

    document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-choice') === currentLang);
    });

    updateHomeHistorySummary();
    if (currentScreen === 'history-screen') renderHistory();
    if (currentScreen === 'result-screen' && currentResultData) {
      renderResultDetails(currentResultData);
    }
  }

  function setLanguage(lang) {
    currentLang = lang;
    storage.set('qr_lang', lang);
    updateLanguage();
  }

  // --- Feedback ---
  function playFeedback() {
    if (settings.vibrate && navigator.vibrate) {
      try { navigator.vibrate(140); } catch (e) { }
    }
    if (settings.sound) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(920, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.14);
      } catch (e) { }
    }
  }

  // --- History Storage ---
  function getHistory() {
    try {
      const parsed = JSON.parse(storage.get('qr_history', '[]'));
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    storage.set('qr_history', JSON.stringify(list.slice(0, 100)));
    updateHomeHistorySummary();
  }

  function addToHistory(data) {
    const history = getHistory();
    history.unshift({
      id: Date.now(),
      data: data,
      date: new Date().toLocaleString()
    });
    saveHistory(history);
  }

  function updateHomeHistorySummary() {
    const history = getHistory();
    historyCountBadge.textContent = String(history.length);
    if (history.length > 0) {
      recentPreviewText.textContent = history[0].data;
      recentOpenBtn.classList.remove('hidden');
    } else {
      recentPreviewText.textContent = t('no_recent_scan');
      recentOpenBtn.classList.add('hidden');
    }
  }

  // --- Adaptive Contrast Normalization (Fast Grayscale Histogram Stretch) ---
  function enhanceContrastInPlace(imageData) {
    const data = imageData.data;
    const len = data.length;
    let minLuma = 255;
    let maxLuma = 0;

    // Sample every 4th pixel for fast min/max bounds
    for (let i = 0; i < len; i += 16) {
      const luma = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
      if (luma < minLuma) minLuma = luma;
      if (luma > maxLuma) maxLuma = luma;
    }

    const range = maxLuma - minLuma;
    if (range < 18) return; // Uniform frame, skip

    // Trim 5% tails to ignore specular glare pixels
    const low = minLuma + range * 0.05;
    const high = maxLuma - range * 0.05;
    const scale = 255 / Math.max(1, high - low);

    for (let i = 0; i < len; i += 4) {
      const luma = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
      let stretched = (luma - low) * scale;
      if (stretched < 0) stretched = 0;
      else if (stretched > 255) stretched = 255;
      data[i] = data[i + 1] = data[i + 2] = stretched;
    }
  }

  // --- Detection Polygon Flash Overlay ---
  function clearOverlay() {
    overlayCtx.clearRect(0, 0, scanOverlay.width, scanOverlay.height);
    videoContainer.classList.remove('is-locked');
  }

  function drawDetectionPolygon(points, srcWidth, srcHeight, offsetX, offsetY) {
    if (!points || points.length < 4 || !videoElement.videoWidth || !videoElement.videoHeight) return;

    const rect = videoContainer.getBoundingClientRect();
    scanOverlay.width = Math.max(1, Math.round(rect.width));
    scanOverlay.height = Math.max(1, Math.round(rect.height));

    const vw = videoElement.videoWidth;
    const vh = videoElement.videoHeight;
    // Map video coordinates to object-fit: cover viewport coordinates
    const scale = Math.max(scanOverlay.width / vw, scanOverlay.height / vh);
    const renderedW = vw * scale;
    const renderedH = vh * scale;
    const cropX = (renderedW - scanOverlay.width) / 2;
    const cropY = (renderedH - scanOverlay.height) / 2;

    const mapPt = (pt) => {
      const vx = offsetX + pt.x * (srcWidth > 0 ? srcWidth : 1);
      const vy = offsetY + pt.y * (srcHeight > 0 ? srcHeight : 1);
      return {
        x: vx * scale - cropX,
        y: vy * scale - cropY
      };
    };

    const mapped = points.map(mapPt);
    overlayCtx.clearRect(0, 0, scanOverlay.width, scanOverlay.height);
    overlayCtx.beginPath();
    overlayCtx.moveTo(mapped[0].x, mapped[0].y);
    for (let i = 1; i < mapped.length; i++) {
      overlayCtx.lineTo(mapped[i].x, mapped[i].y);
    }
    overlayCtx.closePath();
    overlayCtx.fillStyle = 'rgba(59, 130, 246, 0.22)';
    overlayCtx.fill();
    overlayCtx.lineWidth = 3;
    overlayCtx.strokeStyle = '#3b82f6';
    overlayCtx.stroke();
    videoContainer.classList.add('is-locked');
  }

  function handleCameraDetection(text, polygonInfo) {
    if (isDetectionLocked || !text) return;
    isDetectionLocked = true;
    playFeedback();

    if (polygonInfo && polygonInfo.points) {
      drawDetectionPolygon(
        polygonInfo.points,
        polygonInfo.scaleX,
        polygonInfo.scaleY,
        polygonInfo.offsetX,
        polygonInfo.offsetY
      );
      setTimeout(() => {
        clearOverlay();
        showResult(text, true);
        isDetectionLocked = false;
      }, 170);
    } else {
      showResult(text, true);
      isDetectionLocked = false;
    }
  }

  // --- Multi-Pass Real-Time Frame Decoder ---
  async function decodeCurrentVideoFrame() {
    if (!isScanningLoopActive || isDecodingFrame || isDetectionLocked) return;
    if (!videoElement || videoElement.readyState < 2) return;
    const vw = videoElement.videoWidth;
    const vh = videoElement.videoHeight;
    if (!vw || !vh) return;

    isDecodingFrame = true;
    scanFrameCount++;

    try {
      // Pass 1: Hardware Native BarcodeDetector directly on full live video (fastest & handles angle/blur)
      if (nativeDetector) {
        try {
          const barcodes = await nativeDetector.detect(videoElement);
          if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
            handleCameraDetection(barcodes[0].rawValue, {
              points: barcodes[0].cornerPoints,
              scaleX: 1,
              scaleY: 1,
              offsetX: 0,
              offsetY: 0
            });
            return;
          }
        } catch (e) {
          // Fall through to canvas passes
        }
      }

      const passIndex = settings.highPrecision ? (scanFrameCount % 3) : (scanFrameCount % 2);

      // Compute Center ROI (66% square matching the viewfinder reticle) vs Full Frame
      let sx = 0;
      let sy = 0;
      let sw = vw;
      let sh = vh;
      let maxDim = 800;

      if (passIndex === 0 || passIndex === 1) {
        // Center ROI high-density crop for small/distant QR codes
        const side = Math.round(Math.min(vw, vh) * 0.68);
        sx = Math.round((vw - side) / 2);
        sy = Math.round((vh - side) / 2);
        sw = side;
        sh = side;
        maxDim = 680;
      } else {
        // Full-frame pass for off-center or close-up QR codes
        maxDim = 880;
      }

      const ratio = Math.min(1, maxDim / Math.max(sw, sh));
      const dw = Math.max(1, Math.round(sw * ratio));
      const dh = Math.max(1, Math.round(sh * ratio));

      if (workCanvas.width !== dw || workCanvas.height !== dh) {
        workCanvas.width = dw;
        workCanvas.height = dh;
      }

      workCtx.drawImage(videoElement, sx, sy, sw, sh, 0, 0, dw, dh);

      // Pass 2: Native detector on cropped ROI (rescues tiny distant QR codes)
      if (nativeDetector && passIndex === 0) {
        try {
          const roiCodes = await nativeDetector.detect(workCanvas);
          if (roiCodes && roiCodes.length > 0 && roiCodes[0].rawValue) {
            handleCameraDetection(roiCodes[0].rawValue, {
              points: roiCodes[0].cornerPoints,
              scaleX: sw / dw,
              scaleY: sh / dh,
              offsetX: sx,
              offsetY: sy
            });
            return;
          }
        } catch (e) { }
      }

      // Pass 3: jsQR with attemptBoth (reads normal + inverted dark-mode QR codes)
      if (typeof jsQR === 'function') {
        const imageData = workCtx.getImageData(0, 0, dw, dh);
        if (settings.highPrecision && passIndex === 1) {
          // Adaptive luma contrast boost for glare, shadows, or faded print
          enhanceContrastInPlace(imageData);
        }
        const code = jsQR(imageData.data, dw, dh, { inversionAttempts: 'attemptBoth' });
        if (code && code.data) {
          const loc = code.location;
          const pts = loc ? [
            loc.topLeftCorner,
            loc.topRightCorner,
            loc.bottomRightCorner,
            loc.bottomLeftCorner
          ] : null;
          handleCameraDetection(code.data, {
            points: pts,
            scaleX: sw / dw,
            scaleY: sh / dh,
            offsetX: sx,
            offsetY: sy
          });
          return;
        }
      }

      // Pass 4: ZXing TRY_HARDER QR-only fallback on every 4th frame
      if (zxingReader && settings.highPrecision && scanFrameCount % 4 === 0) {
        try {
          const result = await zxingReader.decodeFromImageElement(workCanvas, zxingHints);
          if (result && result.getText()) {
            handleCameraDetection(result.getText(), null);
            return;
          }
        } catch (e) { }
      }
    } finally {
      isDecodingFrame = false;
    }
  }

  function scheduleNextFrame() {
    if (!isScanningLoopActive) return;
    const intervalMs = settings.highPrecision ? 75 : 100;
    scanLoopTimer = setTimeout(async () => {
      await decodeCurrentVideoFrame();
      if (isScanningLoopActive) scheduleNextFrame();
    }, intervalMs);
  }

  // --- Camera Hardware Control (High-Res + Continuous Autofocus) ---
  function setCameraStatus(state) {
    cameraStatusBadge.classList.toggle('live', state === 'live');
    videoContainer.classList.toggle('is-live', state === 'live');
    if (state === 'live') {
      cameraStatusText.textContent = t('status_live');
      cameraFallback.classList.add('hidden');
    } else if (state === 'init') {
      cameraStatusText.textContent = t('status_initializing');
      cameraFallback.classList.add('hidden');
    } else {
      cameraStatusText.textContent = t('status_standby');
      cameraResBadge.textContent = '';
      cameraFallback.classList.remove('hidden');
    }
  }

  function stopScanner() {
    isScanningLoopActive = false;
    clearTimeout(scanLoopTimer);
    clearOverlay();

    if (isTorchOn && activeVideoTrack) {
      try {
        activeVideoTrack.applyConstraints({ advanced: [{ torch: false }] });
      } catch (e) { }
      isTorchOn = false;
      torchBtn.classList.remove('active');
    }

    if (activeStream) {
      activeStream.getTracks().forEach((track) => {
        try { track.stop(); } catch (e) { }
      });
      activeStream = null;
    }

    videoElement.srcObject = null;
    activeVideoTrack = null;
    zoomSliderContainer.classList.remove('visible');
  }

  async function applyOpticalEnhancements(track) {
    if (!track || !track.getCapabilities) return;
    try {
      const caps = track.getCapabilities();
      const advanced = [];

      if (caps.focusMode && caps.focusMode.includes('continuous')) {
        advanced.push({ focusMode: 'continuous' });
      }
      if (caps.exposureMode && caps.exposureMode.includes('continuous')) {
        advanced.push({ exposureMode: 'continuous' });
      }
      if (caps.whiteBalanceMode && caps.whiteBalanceMode.includes('continuous')) {
        advanced.push({ whiteBalanceMode: 'continuous' });
      }

      if (advanced.length > 0) {
        await track.applyConstraints({ advanced });
      }

      if ('zoom' in caps) {
        zoomSlider.min = caps.zoom.min;
        zoomSlider.max = caps.zoom.max;
        zoomSlider.step = caps.zoom.step || 0.1;
        const currentZoom = (track.getSettings && track.getSettings().zoom) || caps.zoom.min || 1;
        zoomSlider.value = currentZoom;
        zoomValue.textContent = Number(currentZoom).toFixed(1) + 'x';
        zoomSliderContainer.classList.add('visible');
      }
    } catch (e) {
      // Unsupported optical capability — ignore gracefully
    }
  }

  async function triggerTapFocus(clientX, clientY) {
    if (!activeVideoTrack || currentScreen !== 'scanner-screen') return;
    const rect = videoContainer.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    focusRing.style.left = `${x}px`;
    focusRing.style.top = `${y}px`;
    focusRing.classList.add('active');
    setTimeout(() => focusRing.classList.remove('active'), 420);

    try {
      const caps = activeVideoTrack.getCapabilities ? activeVideoTrack.getCapabilities() : null;
      if (caps && caps.focusMode) {
        if (caps.focusMode.includes('single-shot')) {
          await activeVideoTrack.applyConstraints({ advanced: [{ focusMode: 'single-shot' }] });
          setTimeout(() => {
            if (activeVideoTrack && caps.focusMode.includes('continuous')) {
              activeVideoTrack.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => { });
            }
          }, 500);
        } else if (caps.focusMode.includes('continuous')) {
          await activeVideoTrack.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
        }
        showToast(t('refocused'));
      }
    } catch (e) { }
  }

  async function requestCameraStream(preferredDeviceId) {
    const highResVideo = {
      width: { ideal: 1920, min: 1280 },
      height: { ideal: 1080, min: 720 },
      frameRate: { ideal: 30 }
    };
    if (preferredDeviceId) {
      highResVideo.deviceId = { exact: preferredDeviceId };
    } else {
      highResVideo.facingMode = { ideal: 'environment' };
    }

    try {
      return await navigator.mediaDevices.getUserMedia({ video: highResVideo, audio: false });
    } catch (e) {
      // Fallback to standard constraints if device rejects 1080p
      const fallbackVideo = preferredDeviceId
        ? { deviceId: { exact: preferredDeviceId } }
        : { facingMode: { ideal: 'environment' } };
      try {
        return await navigator.mediaDevices.getUserMedia({ video: fallbackVideo, audio: false });
      } catch (e2) {
        return await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
    }
  }

  async function startScanner(preferredDeviceId) {
    if (isCameraStarting || currentScreen !== 'scanner-screen') return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('standby');
      return;
    }

    isCameraStarting = true;
    isDetectionLocked = false;
    setCameraStatus('init');

    try {
      stopScanner();
      activeStream = await requestCameraStream(preferredDeviceId);
      videoElement.srcObject = activeStream;
      await videoElement.play();

      activeVideoTrack = activeStream.getVideoTracks()[0] || null;
      if (activeVideoTrack) {
        const trackSettings = activeVideoTrack.getSettings ? activeVideoTrack.getSettings() : {};
        if (trackSettings.width && trackSettings.height) {
          cameraResBadge.textContent = `${trackSettings.width}x${trackSettings.height}`;
        }
        await applyOpticalEnhancements(activeVideoTrack);
      }

      // Refresh camera list after permission is granted
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        videoDevices = devices.filter((d) => d.kind === 'videoinput');
        switchCamBtn.classList.toggle('hidden', videoDevices.length < 2);
        if (activeVideoTrack && activeVideoTrack.getSettings) {
          const activeId = activeVideoTrack.getSettings().deviceId;
          const idx = videoDevices.findIndex((d) => d.deviceId === activeId);
          if (idx >= 0) currentDeviceIndex = idx;
        }
      } catch (e) { }

      setCameraStatus('live');
      isScanningLoopActive = true;
      scanFrameCount = 0;
      scheduleNextFrame();
    } catch (err) {
      stopScanner();
      setCameraStatus('standby');
    } finally {
      isCameraStarting = false;
    }
  }

  function toggleTorch() {
    if (!activeVideoTrack) {
      showToast(t('status_standby'));
      return;
    }
    const nextState = !isTorchOn;
    activeVideoTrack.applyConstraints({ advanced: [{ torch: nextState }] })
      .then(() => {
        isTorchOn = nextState;
        torchBtn.classList.toggle('active', isTorchOn);
      })
      .catch(() => { });
  }

  // --- Ultra-High-Precision Multi-Stage Image Decoder ---
  function yieldToUi() {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  function cloneCanvas(src) {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    return c;
  }

  function renderPaddedRegion(img, sx, sy, sw, sh, targetMax, padColor, allowUpscale) {
    const maxSrc = Math.max(sw, sh);
    const scale = allowUpscale
      ? (targetMax / Math.max(1, maxSrc))
      : Math.min(1, targetMax / Math.max(1, maxSrc));
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    const pad = Math.max(24, Math.round(Math.min(dw, dh) * 0.08));

    const c = document.createElement('canvas');
    c.width = dw + pad * 2;
    c.height = dh + pad * 2;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = padColor || '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, sx, sy, sw, sh, pad, pad, dw, dh);
    return c;
  }

  function applyUnsharpMaskInPlace(imageData) {
    const w = imageData.width;
    const h = imageData.height;
    const src = new Uint8ClampedArray(imageData.data);
    const dst = imageData.data;
    const amount = 0.65;

    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = (row + x) * 4;
        const up = ((y - 1) * w + x) * 4;
        const dn = ((y + 1) * w + x) * 4;
        const lt = (row + x - 1) * 4;
        const rt = (row + x + 1) * 4;

        for (let ch = 0; ch < 3; ch++) {
          const sharp = 5 * src[idx + ch] - src[up + ch] - src[dn + ch] - src[lt + ch] - src[rt + ch];
          const val = src[idx + ch] * (1 - amount) + sharp * amount;
          dst[idx + ch] = val < 0 ? 0 : (val > 255 ? 255 : val);
        }
      }
    }
  }

  function applyAdaptiveThresholdInPlace(imageData, tFactor) {
    // Bradley-Roth integral image local adaptive thresholding
    const w = imageData.width;
    const h = imageData.height;
    const data = imageData.data;
    const integral = new Int32Array(w * h);

    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      const rowOffset = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (rowOffset + x) * 4;
        const luma = (data[idx] * 77 + data[idx + 1] * 150 + data[idx + 2] * 29) >> 8;
        rowSum += luma;
        integral[rowOffset + x] = y > 0 ? integral[rowOffset - w + x] + rowSum : rowSum;
      }
    }

    const s = Math.max(15, Math.round(Math.min(w, h) / 8));
    const half = s >> 1;
    const factor = 1 - (tFactor || 0.15);

    for (let y = 0; y < h; y++) {
      const y1 = Math.max(0, y - half);
      const y2 = Math.min(h - 1, y + half);
      const rowOffset = y * w;
      for (let x = 0; x < w; x++) {
        const x1 = Math.max(0, x - half);
        const x2 = Math.min(w - 1, x + half);
        const count = (x2 - x1 + 1) * (y2 - y1 + 1);

        let sum = integral[y2 * w + x2];
        if (y1 > 0) sum -= integral[(y1 - 1) * w + x2];
        if (x1 > 0) sum -= integral[y2 * w + (x1 - 1)];
        if (y1 > 0 && x1 > 0) sum += integral[(y1 - 1) * w + (x1 - 1)];

        const idx = (rowOffset + x) * 4;
        const luma = (data[idx] * 77 + data[idx + 1] * 150 + data[idx + 2] * 29) >> 8;
        const val = (luma * count) <= (sum * factor) ? 0 : 255;
        data[idx] = data[idx + 1] = data[idx + 2] = val;
      }
    }
  }

  function applyOtsuThresholdInPlace(imageData) {
    const data = imageData.data;
    const len = data.length;
    const hist = new Int32Array(256);
    const total = len >> 2;

    for (let i = 0; i < len; i += 4) {
      const luma = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
      hist[luma]++;
    }

    let sumAll = 0;
    for (let i = 0; i < 256; i++) sumAll += i * hist[i];

    let sumB = 0;
    let wB = 0;
    let maxVar = -1;
    let threshold = 128;

    for (let tVal = 0; tVal < 256; tVal++) {
      wB += hist[tVal];
      if (wB === 0) continue;
      const wF = total - wB;
      if (wF === 0) break;
      sumB += tVal * hist[tVal];
      const mB = sumB / wB;
      const mF = (sumAll - sumB) / wF;
      const diff = mB - mF;
      const betweenVar = wB * wF * diff * diff;
      if (betweenVar > maxVar) {
        maxVar = betweenVar;
        threshold = tVal;
      }
    }

    for (let i = 0; i < len; i += 4) {
      const luma = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
      const v = luma > threshold ? 255 : 0;
      data[i] = data[i + 1] = data[i + 2] = v;
    }
  }

  function rotateCanvas(src, degrees) {
    const rad = (degrees * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const nw = Math.max(1, Math.round(src.width * cos + src.height * sin));
    const nh = Math.max(1, Math.round(src.width * sin + src.height * cos));
    const c = document.createElement('canvas');
    c.width = nw;
    c.height = nh;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, nw, nh);
    ctx.translate(nw / 2, nh / 2);
    ctx.rotate(rad);
    ctx.drawImage(src, -src.width / 2, -src.height / 2);
    return c;
  }

  async function tryDecodeCanvas(canvas, useZxing) {
    if (nativeDetector) {
      try {
        const codes = await nativeDetector.detect(canvas);
        if (codes && codes.length > 0 && codes[0].rawValue) {
          return codes[0].rawValue;
        }
      } catch (e) { }
    }

    if (typeof jsQR === 'function') {
      try {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const res = jsQR(imgData.data, canvas.width, canvas.height, { inversionAttempts: 'attemptBoth' });
        if (res && res.data) return res.data;
      } catch (e) { }
    }

    if (useZxing && zxingReader) {
      try {
        const res = await zxingReader.decodeFromImageElement(canvas, zxingHints);
        if (res && res.getText()) return res.getText();
      } catch (e) { }
    }

    return null;
  }

  async function tryEnhancedPasses(baseCanvas, useZxing) {
    // 1. Raw canvas
    let text = await tryDecodeCanvas(baseCanvas, useZxing);
    if (text) return text;

    // 2. Contrast normalization + Unsharp Mask
    const sharpCanvas = cloneCanvas(baseCanvas);
    const sCtx = sharpCanvas.getContext('2d', { willReadFrequently: true });
    const sData = sCtx.getImageData(0, 0, sharpCanvas.width, sharpCanvas.height);
    enhanceContrastInPlace(sData);
    applyUnsharpMaskInPlace(sData);
    sCtx.putImageData(sData, 0, 0);
    text = await tryDecodeCanvas(sharpCanvas, useZxing);
    if (text) return text;

    // 3. Adaptive Local Thresholding (Bradley-Roth, standard shadows t=0.15)
    const adaptCanvas = cloneCanvas(baseCanvas);
    const aCtx = adaptCanvas.getContext('2d', { willReadFrequently: true });
    const aData = aCtx.getImageData(0, 0, adaptCanvas.width, adaptCanvas.height);
    applyAdaptiveThresholdInPlace(aData, 0.15);
    aCtx.putImageData(aData, 0, 0);
    text = await tryDecodeCanvas(adaptCanvas, useZxing);
    if (text) return text;

    // 4. Adaptive Local Thresholding (sensitive faint print t=0.07)
    const adaptSoftCanvas = cloneCanvas(baseCanvas);
    const asCtx = adaptSoftCanvas.getContext('2d', { willReadFrequently: true });
    const asData = asCtx.getImageData(0, 0, adaptSoftCanvas.width, adaptSoftCanvas.height);
    applyAdaptiveThresholdInPlace(asData, 0.07);
    asCtx.putImageData(asData, 0, 0);
    text = await tryDecodeCanvas(adaptSoftCanvas, false);
    if (text) return text;

    // 5. Otsu Optimal Global Binarization
    const otsuCanvas = cloneCanvas(baseCanvas);
    const oCtx = otsuCanvas.getContext('2d', { willReadFrequently: true });
    const oData = oCtx.getImageData(0, 0, otsuCanvas.width, otsuCanvas.height);
    applyOtsuThresholdInPlace(oData);
    oCtx.putImageData(oData, 0, 0);
    text = await tryDecodeCanvas(otsuCanvas, useZxing);
    if (text) return text;

    return null;
  }

  function buildOverlappingTiles(imgW, imgH, gridN, overlapRatio) {
    const tiles = [];
    const stepX = imgW / gridN;
    const stepY = imgH / gridN;
    const padX = stepX * overlapRatio;
    const padY = stepY * overlapRatio;

    for (let gy = 0; gy < gridN; gy++) {
      for (let gx = 0; gx < gridN; gx++) {
        const sx = Math.max(0, Math.round(gx * stepX - padX));
        const sy = Math.max(0, Math.round(gy * stepY - padY));
        const ex = Math.min(imgW, Math.round((gx + 1) * stepX + padX));
        const ey = Math.min(imgH, Math.round((gy + 1) * stepY + padY));
        tiles.push({ sx, sy, sw: Math.max(1, ex - sx), sh: Math.max(1, ey - sy) });
      }
    }
    return tiles;
  }

  function readImageFile(file) {
    if (!file) return;
    stopScanner();
    showToast(t('decoding_image'));

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const maxOrig = Math.max(iw, ih);
        let decodedText = null;

        try {
          // Stage 1: Standard full-frame (1400px max, white quiet zone) + all enhancements
          const baseWhite = renderPaddedRegion(img, 0, 0, iw, ih, 1400, '#ffffff', false);
          decodedText = await tryEnhancedPasses(baseWhite, true);

          // Stage 2: Dark quiet-zone rescue for inverted dark-mode QR screenshots
          if (!decodedText) {
            await yieldToUi();
            const baseDark = renderPaddedRegion(img, 0, 0, iw, ih, 1200, '#000000', false);
            decodedText = await tryDecodeCanvas(baseDark, true);
          }

          // Stage 3: Upscale rescue for small/low-res QR thumbnails or tight crops
          if (!decodedText && maxOrig < 700) {
            await yieldToUi();
            const targetUp = Math.min(1200, Math.max(640, maxOrig * 2.5));
            const upCanvas = renderPaddedRegion(img, 0, 0, iw, ih, targetUp, '#ffffff', true);
            decodedText = await tryEnhancedPasses(upCanvas, true);
          }

          // Stage 4: High-resolution full frame (up to 2400px) + Center 60% crop
          if (!decodedText && maxOrig > 1200) {
            await yieldToUi();
            const hiRes = renderPaddedRegion(img, 0, 0, iw, ih, 2400, '#ffffff', false);
            decodedText = await tryDecodeCanvas(hiRes, false);

            if (!decodedText) {
              const cw = Math.round(iw * 0.62);
              const ch = Math.round(ih * 0.62);
              const cx = Math.round((iw - cw) / 2);
              const cy = Math.round((ih - ch) / 2);
              const centerCanvas = renderPaddedRegion(img, cx, cy, cw, ch, 1200, '#ffffff', false);
              decodedText = await tryEnhancedPasses(centerCanvas, true);
            }
          }

          // Stage 5: Overlapping tiled grid scan (2x2 then 3x3) for tiny QR inside large photos/screenshots
          if (!decodedText && maxOrig >= 700) {
            for (const gridN of [2, 3]) {
              const tiles = buildOverlappingTiles(iw, ih, gridN, 0.22);
              for (const tile of tiles) {
                await yieldToUi();
                const tileCanvas = renderPaddedRegion(img, tile.sx, tile.sy, tile.sw, tile.sh, 960, '#ffffff', false);
                decodedText = await tryDecodeCanvas(tileCanvas, false);
                if (!decodedText) {
                  // Adaptive threshold on tile for shadowed/glare regions
                  const tCtx = tileCanvas.getContext('2d', { willReadFrequently: true });
                  const tData = tCtx.getImageData(0, 0, tileCanvas.width, tileCanvas.height);
                  applyAdaptiveThresholdInPlace(tData, 0.14);
                  tCtx.putImageData(tData, 0, 0);
                  decodedText = await tryDecodeCanvas(tileCanvas, true);
                }
                if (decodedText) break;
              }
              if (decodedText) break;
            }
          }

          // Stage 6: Rotation rescue (45, 90, 180, 270 degrees)
          if (!decodedText) {
            const rotSource = renderPaddedRegion(img, 0, 0, iw, ih, 1000, '#ffffff', false);
            for (const deg of [45, 90, 180, 270]) {
              await yieldToUi();
              const rotated = rotateCanvas(rotSource, deg);
              decodedText = await tryDecodeCanvas(rotated, true);
              if (decodedText) break;
            }
          }
        } catch (err) {
          // Graceful fallback to not-found toast
        }

        if (decodedText) {
          playFeedback();
          showResult(decodedText, true);
        } else {
          showToast(t('qr_not_found_alert'));
          startScanner();
        }
        fileInput.value = '';
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // --- Result Rendering (XSS-Safe DOM) ---
  function createKvRow(label, value) {
    const row = document.createElement('div');
    row.className = 'kv-row';
    const k = document.createElement('span');
    k.className = 'kv-key';
    k.textContent = label;
    const v = document.createElement('span');
    v.className = 'kv-val';
    v.textContent = value;
    row.appendChild(k);
    row.appendChild(v);
    return row;
  }

  function renderResultDetails(data) {
    currentResultData = data;
    const type = classifyPayload(data);
    resultText.value = data;
    resultTypeBadge.textContent = type.toUpperCase();
    resultCharCount.textContent = `${data.length} ${t('chars_suffix')}`;

    specialArea.innerHTML = '';
    specialArea.classList.remove('visible');
    openUrlBtn.classList.toggle('hidden', type !== 'url');

    if (type === 'url') {
      let hostname = data;
      try { hostname = new URL(data.trim()).hostname; } catch (e) { }
      const head = document.createElement('div');
      head.className = 'special-header';
      const title = document.createElement('h2');
      title.className = 'special-title';
      title.textContent = t('url_info_title');
      head.appendChild(title);

      const kv = document.createElement('div');
      kv.className = 'kv-list';
      kv.appendChild(createKvRow(t('url_host_label'), hostname));

      specialArea.appendChild(head);
      specialArea.appendChild(kv);
      specialArea.classList.add('visible');
    } else if (type === 'wifi') {
      const ssidMatch = data.match(/S:([^;]*);/);
      const typeMatch = data.match(/T:([^;]*);/);
      const passMatch = data.match(/P:([^;]*);/);
      const ssid = (ssidMatch && ssidMatch[1]) || t('unknown');
      const sec = (typeMatch && typeMatch[1]) || 'WPA';
      const pass = (passMatch && passMatch[1]) || '';

      const head = document.createElement('div');
      head.className = 'special-header';
      const title = document.createElement('h2');
      title.className = 'special-title';
      title.textContent = t('wifi_info_title');
      head.appendChild(title);

      const kv = document.createElement('div');
      kv.className = 'kv-list';
      kv.appendChild(createKvRow(t('wifi_ssid_label'), ssid));
      kv.appendChild(createKvRow(t('wifi_security_label'), sec));
      kv.appendChild(createKvRow(t('wifi_pass_label'), pass || t('wifi_pass_none')));

      specialArea.appendChild(head);
      specialArea.appendChild(kv);

      if (pass) {
        const copyPassBtn = document.createElement('button');
        copyPassBtn.type = 'button';
        copyPassBtn.className = 'btn btn-primary btn-sm';
        copyPassBtn.textContent = t('copy_password');
        copyPassBtn.addEventListener('click', () => copyText(pass));
        specialArea.appendChild(copyPassBtn);
      }
      specialArea.classList.add('visible');
    } else if (type === 'vcard') {
      const nameMatch = data.match(/FN:([^\n\r]+)/);
      const telMatch = data.match(/TEL[^:]*:([^\n\r]+)/);
      const emailMatch = data.match(/EMAIL[^:]*:([^\n\r]+)/);
      const name = (nameMatch && nameMatch[1]) || t('unknown');
      const tel = (telMatch && telMatch[1]) || '-';
      const email = (emailMatch && emailMatch[1]) || '-';

      const head = document.createElement('div');
      head.className = 'special-header';
      const title = document.createElement('h2');
      title.className = 'special-title';
      title.textContent = t('contact_info_title');
      head.appendChild(title);

      const kv = document.createElement('div');
      kv.className = 'kv-list';
      kv.appendChild(createKvRow(t('contact_name'), name));
      kv.appendChild(createKvRow(t('contact_tel'), tel));
      if (email !== '-') kv.appendChild(createKvRow(t('contact_email'), email));

      const saveVcfBtn = document.createElement('button');
      saveVcfBtn.type = 'button';
      saveVcfBtn.className = 'btn btn-primary btn-sm';
      saveVcfBtn.textContent = t('save_contact');
      saveVcfBtn.addEventListener('click', () => downloadVCard(data));

      specialArea.appendChild(head);
      specialArea.appendChild(kv);
      specialArea.appendChild(saveVcfBtn);
      specialArea.classList.add('visible');
    } else if (type === 'passkey') {
      const fido = parseFidoPayload(data);
      const head = document.createElement('div');
      head.className = 'special-header';
      const title = document.createElement('h2');
      title.className = 'special-title';
      title.textContent = t('passkey_info_title');
      head.appendChild(title);

      const kv = document.createElement('div');
      kv.className = 'kv-list';
      let opText = t('passkey_op_generic');
      if (fido.operation === 'ga') opText = t('passkey_op_ga');
      else if (fido.operation === 'mc') opText = t('passkey_op_mc');

      kv.appendChild(createKvRow(t('passkey_op_label'), opText));
      kv.appendChild(createKvRow(t('passkey_protocol_label'), fido.protocol));
      if (fido.createdAt) {
        kv.appendChild(createKvRow(t('passkey_created_label'), fido.createdAt.toLocaleString()));
      }
      if (fido.stateAssisted !== null) {
        kv.appendChild(createKvRow(
          t('passkey_state_label'),
          fido.stateAssisted ? t('passkey_supported') : t('passkey_not_supported')
        ));
      }

      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'special-actions';

      const nativeApp = isNativeAndroidApp();
      const primaryBtn = document.createElement('button');
      primaryBtn.type = 'button';
      primaryBtn.className = 'btn btn-primary btn-sm';
      primaryBtn.textContent = nativeApp ? t('passkey_open_os') : t('passkey_get_apk');
      primaryBtn.addEventListener('click', () => {
        if (nativeApp) openFidoUri(data);
        else safeOpenUrl(ANDROID_RELEASE_URL);
      });
      actionsWrap.appendChild(primaryBtn);

      const note = document.createElement('p');
      note.className = 'special-note';
      note.textContent = nativeApp ? t('passkey_handoff_note_native') : t('passkey_handoff_note_web');

      specialArea.appendChild(head);
      specialArea.appendChild(kv);
      specialArea.appendChild(actionsWrap);
      specialArea.appendChild(note);
      specialArea.classList.add('visible');
    }
  }

  function showResult(data, recordHistory) {
    const type = classifyPayload(data);
    if (recordHistory) {
      if (type === 'passkey' && settings.skipPasskeyHistory) {
        showToast(t('passkey_history_skipped'));
      } else {
        addToHistory(data);
      }
    }
    renderResultDetails(data);
    switchScreen('result-screen');
  }

  function downloadVCard(vcardData) {
    if (window.QRreadersNative && typeof window.QRreadersNative.saveBase64File === 'function') {
      const b64 = btoa(unescape(encodeURIComponent(vcardData)));
      window.QRreadersNative.saveBase64File(b64, 'contact.vcf', 'text/vcard');
      showToast(t('save_contact'));
      return;
    }
    const blob = new Blob([vcardData], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contact.vcf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // --- History Rendering ---
  function renderHistory() {
    const history = getHistory();
    const query = historySearchQuery.trim().toLowerCase();

    const filtered = history.filter((item) => {
      const type = classifyPayload(item.data);
      const matchesType = historyFilter === 'all' || type === historyFilter;
      const matchesQuery = !query || item.data.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });

    historyList.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'bento-card empty-state';
      empty.textContent = t('no_history');
      historyList.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const type = classifyPayload(item.data);
      const card = document.createElement('article');
      card.className = 'history-item';

      const top = document.createElement('div');
      top.className = 'history-item-top';

      const badge = document.createElement('span');
      badge.className = 'type-badge';
      badge.textContent = type.toUpperCase();

      const dateEl = document.createElement('span');
      dateEl.className = 'history-date';
      dateEl.textContent = item.date;

      top.appendChild(badge);
      top.appendChild(dateEl);

      const dataEl = document.createElement('div');
      dataEl.className = 'history-data';
      dataEl.textContent = item.data;

      const actions = document.createElement('div');
      actions.className = 'history-actions';

      const inspectBtn = document.createElement('button');
      inspectBtn.type = 'button';
      inspectBtn.className = 'btn btn-secondary btn-sm';
      inspectBtn.textContent = t('inspect');
      inspectBtn.addEventListener('click', () => showResult(item.data, false));
      actions.appendChild(inspectBtn);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-secondary btn-sm';
      copyBtn.textContent = t('copy');
      copyBtn.addEventListener('click', () => copyText(item.data));
      actions.appendChild(copyBtn);

      if (type === 'url' || type === 'passkey') {
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'btn btn-primary btn-sm';
        openBtn.textContent = t('open');
        openBtn.addEventListener('click', () => {
          if (type === 'passkey') openFidoUri(item.data);
          else safeOpenUrl(item.data);
        });
        actions.appendChild(openBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-soft btn-sm';
      delBtn.textContent = t('delete');
      delBtn.addEventListener('click', () => {
        const next = getHistory().filter((entry) => entry.id !== item.id);
        saveHistory(next);
        renderHistory();
      });
      actions.appendChild(delBtn);

      card.appendChild(top);
      card.appendChild(dataEl);
      card.appendChild(actions);
      historyList.appendChild(card);
    });
  }

  // --- QR Generator ---
  function setGeneratorType(type) {
    currentGenType = type;
    document.querySelectorAll('[data-qr-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-qr-type') === type);
    });
    document.getElementById('input-url').classList.toggle('hidden', type !== 'url');
    document.getElementById('input-wifi').classList.toggle('hidden', type !== 'wifi');
    document.getElementById('input-vcard').classList.toggle('hidden', type !== 'vcard');
  }

  function buildGeneratorPayload() {
    if (currentGenType === 'url') {
      const val = document.getElementById('qr-input-url').value.trim();
      return val === 'https://' ? '' : val;
    }
    if (currentGenType === 'wifi') {
      const ssid = document.getElementById('wifi-ssid').value.trim();
      if (!ssid) return '';
      const sec = document.getElementById('wifi-type').value;
      const pass = document.getElementById('wifi-pass').value;
      return `WIFI:S:${ssid};T:${sec};P:${pass};;`;
    }
    if (currentGenType === 'vcard') {
      const name = document.getElementById('vc-name').value.trim();
      const tel = document.getElementById('vc-tel').value.trim();
      const email = document.getElementById('vc-email').value.trim();
      if (!name && !tel && !email) return '';
      return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${tel}\nEMAIL:${email}\nEND:VCARD`;
    }
    return '';
  }

  function generateQR() {
    const payload = buildGeneratorPayload();
    if (!payload) {
      showToast(t('input_content'));
      return;
    }

    const output = document.getElementById('qrcode-output');
    const stage = document.getElementById('qr-stage');
    const placeholder = document.getElementById('qr-placeholder');
    const actions = document.getElementById('qr-preview-actions');

    output.innerHTML = '';
    lastGeneratedPayload = payload;

    if (typeof QRCode === 'undefined') {
      showToast(t('image_not_found'));
      return;
    }

    new QRCode(output, {
      text: payload,
      width: 216,
      height: 216,
      colorDark: '#0f172a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.M
    });

    stage.classList.remove('empty');
    placeholder.classList.add('hidden');
    actions.classList.remove('hidden');
  }

  function downloadQRImage() {
    const output = document.getElementById('qrcode-output');
    const img = output.querySelector('img');
    const canvas = output.querySelector('canvas');
    const source = (img && img.src) ? img : canvas;

    if (!source) {
      showToast(t('image_not_found'));
      return;
    }

    const padding = 24;
    const exportCanvas = document.createElement('canvas');
    const ctx = exportCanvas.getContext('2d');
    const size = source.width || 216;
    exportCanvas.width = size + padding * 2;
    exportCanvas.height = size + padding * 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    const triggerDownload = () => {
      const dataUrl = exportCanvas.toDataURL('image/png');
      if (window.QRreadersNative && typeof window.QRreadersNative.saveBase64File === 'function') {
        const b64 = dataUrl.split(',')[1] || '';
        window.QRreadersNative.saveBase64File(b64, 'qrreaders-code.png', 'image/png');
        showToast(t('saved_image'));
        return;
      }
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'qrreaders-code.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(t('saved_image'));
    };

    if (source.tagName === 'CANVAS') {
      ctx.drawImage(source, padding, padding, size, size);
      triggerDownload();
    } else {
      const tempImg = new Image();
      tempImg.onload = () => {
        ctx.drawImage(tempImg, padding, padding, size, size);
        triggerDownload();
      };
      tempImg.src = source.src;
    }
  }

  // --- Navigation ---
  function switchScreen(screenId) {
    if (currentScreen === 'scanner-screen' && screenId !== 'scanner-screen') {
      stopScanner();
    }
    currentScreen = screenId;
    document.querySelectorAll('.screen').forEach((el) => {
      el.classList.toggle('active', el.id === screenId);
    });

    if (screenId === 'scanner-screen') {
      setTimeout(() => startScanner(), 100);
    } else if (screenId === 'history-screen') {
      renderHistory();
    }
  }

  // --- Event Binding ---
  function bindEvents() {
    // Header buttons
    document.getElementById('lang-btn').addEventListener('click', () => {
      setLanguage(currentLang === 'ja' ? 'en' : 'ja');
    });
    document.getElementById('theme-quick-btn').addEventListener('click', cycleTheme);
    document.getElementById('open-settings-btn').addEventListener('click', () => {
      switchScreen(currentScreen === 'settings-screen' ? 'scanner-screen' : 'settings-screen');
    });

    // Back buttons
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => switchScreen(btn.getAttribute('data-nav')));
    });

    // Home Bento Tiles
    imageDropTile.addEventListener('click', () => fileInput.click());
    document.getElementById('fallback-image-btn').addEventListener('click', () => fileInput.click());
    document.getElementById('retry-camera-btn').addEventListener('click', () => startScanner());
    document.getElementById('open-generator-btn').addEventListener('click', () => switchScreen('generator-screen'));
    document.getElementById('open-history-btn').addEventListener('click', () => switchScreen('history-screen'));

    recentOpenBtn.addEventListener('click', () => {
      const history = getHistory();
      if (history.length > 0) showResult(history[0].data, false);
    });

    // Tap-to-focus on viewfinder
    videoContainer.addEventListener('click', (e) => {
      if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.camera-fallback')) return;
      triggerTapFocus(e.clientX, e.clientY);
    });

    // Drag and Drop Image Scan
    ['dragenter', 'dragover'].forEach((evt) => {
      imageDropTile.addEventListener(evt, (e) => {
        e.preventDefault();
        imageDropTile.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      imageDropTile.addEventListener(evt, (e) => {
        e.preventDefault();
        imageDropTile.classList.remove('drag-over');
      });
    });
    imageDropTile.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) readImageFile(file);
    });

    // Paste image from clipboard (Ctrl+V / Cmd+V)
    window.addEventListener('paste', (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.startsWith('image/')) {
          const blob = items[i].getAsFile();
          if (blob) {
            e.preventDefault();
            readImageFile(blob);
            break;
          }
        }
      }
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) readImageFile(file);
    });

    // Camera Controls
    torchBtn.addEventListener('click', toggleTorch);
    switchCamBtn.addEventListener('click', () => {
      if (videoDevices.length < 2) return;
      currentDeviceIndex = (currentDeviceIndex + 1) % videoDevices.length;
      startScanner(videoDevices[currentDeviceIndex].deviceId);
    });
    zoomSlider.addEventListener('input', () => {
      const val = parseFloat(zoomSlider.value);
      zoomValue.textContent = val.toFixed(1) + 'x';
      if (activeVideoTrack) {
        try {
          activeVideoTrack.applyConstraints({ advanced: [{ zoom: val }] });
        } catch (e) { }
      }
    });

    // Result Screen Controls
    openUrlBtn.addEventListener('click', () => safeOpenUrl(resultText.value));
    document.getElementById('copy-result-btn').addEventListener('click', () => copyText(resultText.value));
    document.getElementById('resume-scanner-btn').addEventListener('click', () => switchScreen('scanner-screen'));

    // Generator Controls
    document.querySelectorAll('[data-qr-type]').forEach((btn) => {
      btn.addEventListener('click', () => setGeneratorType(btn.getAttribute('data-qr-type')));
    });
    document.getElementById('generate-qr-btn').addEventListener('click', generateQR);
    document.getElementById('save-qr-btn').addEventListener('click', downloadQRImage);
    document.getElementById('copy-generated-btn').addEventListener('click', () => copyText(lastGeneratedPayload));

    // History Controls
    document.getElementById('history-search').addEventListener('input', (e) => {
      historySearchQuery = e.target.value;
      renderHistory();
    });
    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        historyFilter = btn.getAttribute('data-filter');
        document.querySelectorAll('[data-filter]').forEach((p) => {
          p.classList.toggle('active', p === btn);
        });
        renderHistory();
      });
    });

    // Clear History Modal
    document.getElementById('clear-history-btn').addEventListener('click', () => {
      if (getHistory().length === 0) return;
      confirmModal.classList.add('visible');
    });
    document.getElementById('modal-cancel-btn').addEventListener('click', () => {
      confirmModal.classList.remove('visible');
    });
    confirmModal.addEventListener('click', (e) => {
      if (e.target === confirmModal) confirmModal.classList.remove('visible');
    });
    document.getElementById('modal-confirm-btn').addEventListener('click', () => {
      storage.remove('qr_history');
      confirmModal.classList.remove('visible');
      updateHomeHistorySummary();
      renderHistory();
      showToast(t('history_cleared'));
    });

    // Settings Controls
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => setTheme(btn.getAttribute('data-theme-choice')));
    });
    document.querySelectorAll('[data-lang-choice]').forEach((btn) => {
      btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-lang-choice')));
    });

    const precisionToggle = document.getElementById('set-high-precision');
    const skipPasskeyToggle = document.getElementById('set-skip-passkey-history');
    const soundToggle = document.getElementById('set-sound');
    const vibrateToggle = document.getElementById('set-vibrate');
    precisionToggle.checked = settings.highPrecision;
    skipPasskeyToggle.checked = settings.skipPasskeyHistory;
    soundToggle.checked = settings.sound;
    vibrateToggle.checked = settings.vibrate;

    precisionToggle.addEventListener('change', () => {
      settings.highPrecision = precisionToggle.checked;
      storage.set('qr_settings', JSON.stringify(settings));
      updateEngineBadge();
    });
    skipPasskeyToggle.addEventListener('change', () => {
      settings.skipPasskeyHistory = skipPasskeyToggle.checked;
      storage.set('qr_settings', JSON.stringify(settings));
    });
    soundToggle.addEventListener('change', () => {
      settings.sound = soundToggle.checked;
      storage.set('qr_settings', JSON.stringify(settings));
    });
    vibrateToggle.addEventListener('change', () => {
      settings.vibrate = vibrateToggle.checked;
      storage.set('qr_settings', JSON.stringify(settings));
    });

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      document.getElementById('install-area').classList.add('visible');
    });
    document.getElementById('install-button').addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      document.getElementById('install-area').classList.remove('visible');
    });
  }

  // --- Prevent Browser Pinch / Gesture Zoom (iOS Safari & Mobile) ---
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });

  // --- Android Hardware Back Button Hook ---
  window.__qrreadersHandleBack = function () {
    if (confirmModal.classList.contains('visible')) {
      confirmModal.classList.remove('visible');
      return true;
    }
    if (currentScreen !== 'scanner-screen') {
      switchScreen('scanner-screen');
      return true;
    }
    return false;
  };

  // --- Bootstrap ---
  window.addEventListener('DOMContentLoaded', async () => {
    applyTheme();
    updateLanguage();
    bindEvents();
    await initEngines();
    startScanner();

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => { });
    }
  });
})();
