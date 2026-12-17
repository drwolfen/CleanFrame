/* Public Tizen application APIs. No Mac server, network address or credentials. */
(function () {
  'use strict';
  var IDS = {
    stremio: 'IkWsFHtOY9.Stremio', netflix: 'org.tizen.netflix-app',
    disneyplus: 'MCmYXNxgcu.DisneyPlus', youtube: '9Ur5IzDKqV.TizenYouTube',
    appletv: 'com.samsung.tv.aria-video', primevideo: 'org.tizen.primevideo',
    abciview: 'mWK87Xghap.ABCiview', sbs: 'OyE7OuxlUi.SBSOnDemand',
    applemusic: 'org.tizen.apple.apple-music'
  };
  var STREAMING = ['as6cYRgkPy.Binge', '73iTZRTc34.Stan', '5b8c3eb16b.BeamCTVDev',
    'cj37Ni3qXM.HBONow', 'LBUAQX1exg.Hulu', 'gzcc4LRFBF.Peacock', 'rJyOSqC6Up.CBSAllAccess',
    'Rk72oKFsRS.OtterKidsProd', '70fRFUwYlD.OtterGAProd', 'PvWgqxV3Xa.YouTubeTV',
    'XtU8fQk2gN.ESPN', 'ZmmGjO6VKO.slingtv', 'VtuWAiZdHN.STARZPlay', 'ckfgqqzvt0.dplus',
    'kk8MbItQ0H.VUDU', 'Jz7aUrV2Q4.Twitch', 'OK2Rdkjmsi.IMDbTV', 'Ob3XhAVMu6.amcplus',
    'KaLitts8bq.tenplaySamsungTizen', 'eYuOiOLYQX.KayoSports', 'Ne2ZsPWdKl.9NOW',
    '3KA0pm7a7V.TubiTV', 'rJeHak5zRg.Spotify', 'icp4AvUPiA.7plus'];
  var CONSUMER_SYSTEM = ['org.tizen.browser', 'com.microsoft.copilot'];
  var EXTRA_BRANDS = {'rJeHak5zRg.Spotify': 'spotify', '5b8c3eb16b.BeamCTVDev': 'hbomax', 'cj37Ni3qXM.HBONow': 'hbomax', '3KA0pm7a7V.TubiTV': 'tubi'};
  var INTERNAL = ['adplatform.ADPlayer', 'WykOS4t4F0.cmsWebApp', '25emanual3.emanual',
    'd0m1lV1nt2.emanual', '2022ePop01.SmartTV',
    'ZODRT12q2l.WebAccountExtension', 'ByJlgt0XeD.CastSettingsApp', 'tv6pbVMQFF.PrivacyChoices',
    'HEPsqFNie0.tvplusstandalone'];
  var SELF = 'nClrkHome1.FrameHome';
  function primaryBrand(name) {
    var value = String(name || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (value === 'youtube') return 'youtube';
    if (value === 'prime video' || value === 'amazon prime video') return 'primevideo';
    return '';
  }
  function api() { return window.tizen && window.tizen.application; }
  function selfId() {
    try { return api().getCurrentApplication().appInfo.id || SELF; }
    catch (err) { return SELF; }
  }
  function unavailable(done) {
    done({ message: 'Open CleanFrame on the TV to use this control.', detail: 'The web preview cannot control the TV.' });
  }
  function failure(err) {
    return { message: 'The TV could not open this screen.', detail: err && (err.message || err.name) || 'Try again, or press the remote’s Home button to return to CleanFrame.' };
  }
  function bounded(done, timeout) {
    var finished = false, timer = setTimeout(function () { finish({ message: 'The TV did not respond. Please try again.', timeout: true }); }, timeout || 8000);
    function finish(err, value) { if (finished) return; finished = true; clearTimeout(timer); done(err, value); }
    return finish;
  }
  function platformMajor() {
    try {
      var sys = window.tizen && window.tizen.systeminfo;
      var value = sys && typeof sys.getCapability === 'function' ? sys.getCapability('http://tizen.org/feature/platform.version') : '';
      return parseInt(String(value || '').split('.')[0], 10) || 0;
    } catch (err) { return 0; }
  }
  var sourceCancel = null;
  function cancelSource() { if (sourceCancel) sourceCancel(); }
  function receiveSources(videos, done) {
    var list = [], byPort = {}, active = null, tvw = window.tizen && window.tizen.tvwindow;
    try { if (tvw && typeof tvw.getSource === 'function') active = tvw.getSource(); } catch (err) { /* Status may be unavailable while discovery still works. */ }
    function record(src, connected) {
      if (!src || src.type !== 'HDMI' || typeof src.number !== 'number' || !isFinite(src.number) || src.number < 0 || Math.floor(src.number) !== src.number) return;
      var key = String(src.number), item = byPort[key];
      if (!item) {
        item = { number: src.number, name: 'HDMI ' + src.number, connected: false, active: !!(active && active.type === 'HDMI' && active.number === src.number), source: src };
        byPort[key] = item; list.push(item);
      }
      if (connected) { item.connected = true; item.source = src; }
    }
    (Array.isArray(videos) ? videos : [videos]).forEach(function (video) {
      if (!video) return;
      if (Array.isArray(video.disconnected)) video.disconnected.forEach(function (src) { record(src, false); });
      if (Array.isArray(video.connected)) video.connected.forEach(function (src) { record(src, true); });
    });
    list.sort(function (a, b) { return a.number - b.number; });
    done(null, list);
  }
  function sources(done) {
    var sys = window.tizen && window.tizen.systeminfo, tvw = window.tizen && window.tizen.tvwindow;
    if (!sys || typeof sys.getPropertyValue !== 'function' || !tvw || typeof tvw.setSource !== 'function') { unavailable(done); return; }
    var finish = bounded(done);
    try {
      // Some firmware exposes multiple VIDEOSOURCE providers. Query every provider and
      // preserve each native record; older firmware keeps the single-property route.
      if (typeof sys.getPropertyValueArray === 'function') {
        var settled = false, timer = setTimeout(function () { fallback(); }, 2000);
        function fallback() {
          if (settled) return;
          settled = true; clearTimeout(timer);
          try { sys.getPropertyValue('VIDEOSOURCE', function (video) { receiveSources([video], finish); }, function (err) { finish(failure(err)); }); }
          catch (err) { finish(failure(err)); }
        }
        try {
          sys.getPropertyValueArray('VIDEOSOURCE', function (videos) {
            if (settled) return;
            if (!Array.isArray(videos) || !videos.length) { fallback(); return; }
            settled = true; clearTimeout(timer); receiveSources(videos, finish);
          }, fallback);
        } catch (err) { fallback(); }
        return;
      }
      sys.getPropertyValue('VIDEOSOURCE', function (video) { receiveSources([video], finish); }, function (err) { finish(failure(err)); });
    } catch (err) { finish(failure(err)); }
  }
  function setSource(port, done) {
    cancelSource();
    var tvw = window.tizen && window.tizen.tvwindow, app = api(), finished = false;
    if (typeof port !== 'number' || !isFinite(port) || port < 0 || Math.floor(port) !== port) { done({ message: 'This HDMI input is not available.' }); return; }
    if (!tvw || typeof tvw.setSource !== 'function' || !app || typeof app.launch !== 'function') { unavailable(done); return; }
    var timer = setTimeout(function () { finish({ message: 'The TV did not respond. Please try again.' }); }, 8000);
    function finish(err, value) {
      if (finished) return;
      finished = true; clearTimeout(timer);
      if (sourceCancel === cancel) sourceCancel = null;
      done(err, value);
    }
    function cancel() { finish({ message: 'Input change cancelled.', cancelled: true }); }
    sourceCancel = cancel;
    sources(function (err, list) {
      if (finished) return;
      if (err) { finish(err); return; }
      var input = null;
      list.some(function (item) { if (item.number === port) { input = item; return true; } return false; });
      if (!input) { finish({ message: 'This HDMI input is no longer available.' }); return; }
      try {
        tvw.setSource(input.source, function (selected) {
          if (finished) return;
          if (selected && (selected.type !== 'HDMI' || selected.number !== port)) { finish({ message: 'The TV selected a different input. Please try again.' }); return; }
          try {
            app.launch('org.tizen.tv-viewer', function () { finish(null, input); }, function () {
              finish({ message: 'The input was selected, but the TV viewer could not open.', detail: 'Use the remote’s Source control to view the input.' });
            });
          } catch (error) { finish({ message: 'The input was selected, but the TV viewer could not open.' }); }
        }, function (error) { if (!finished) finish(failure(error)); });
      } catch (error) { finish(failure(error)); }
    });
  }
  function launchApp(id, done) {
    if (!api()) { unavailable(done); return; }
    var finish = bounded(done);
    try { api().launch(id, function () { finish(null); }, function (err) { finish(failure(err)); }); }
    catch (err) { finish(failure(err)); }
  }
  function launch(brand, done) {
    if (!IDS[brand]) { done({message: 'This app has no launch target.'}); return; }
    launchApp(IDS[brand], done);
  }
  function launchControl(id, pairs, done) {
    if (!api()) { unavailable(done); return; }
    var finish = bounded(done);
    try {
      var data = pairs.map(function (p) { return new tizen.ApplicationControlData(p[0], [p[1]]); });
      var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/default', null, null, null, data);
      api().launchAppControl(control, id, function () { finish(null); }, function (err) { finish(failure(err)); });
    } catch (err) { finish(failure(err)); }
  }
  function art(done) {
    // Tizen 6.5 on the 2022 Frame opens Art Mode with a plain launch; the app-control route did nothing there.
    launchApp('org.tizen.art-app', done);
  }
  function home(done) {
    launchControl('com.samsung.tv.csfs', [['entry_point', 'smarthub_key'], ['switch_page', 'd/media.category']], function (err) {
      if (!err || err.timeout) { done(err); return; }
      launchApp('com.samsung.tv.csfs', done);
    });
  }
  function settings(done) {
    var major = platformMajor();
    var order = major && major < 7 ? ['org.tizen.menu', 'com.samsung.tv.coba.setting'] : ['com.samsung.tv.coba.setting', 'org.tizen.menu'];
    function tryNext(index) {
      if (index >= order.length) { done({ message: 'The TV could not open settings.', detail: 'Use the TV menu to change picture, sound or network settings.' }); return; }
      launchApp(order[index], function (err) {
        if (!err) { done(null); return; }
        if (err.timeout) { done(err); return; }
        tryNext(index + 1);
      });
    }
    tryNext(0);
  }
  /* The HDMI input the TV is currently on, or 0 outside HDMI / when unavailable. */
  function currentInput() {
    var tv = window.tizen, source;
    try { source = tv && tv.tvwindow && tv.tvwindow.getSource(); } catch (err) { return 0; }
    return source && source.type === 'HDMI' && typeof source.number === 'number' && source.number > 0 ? source.number : 0;
  }
  /* Show the main TV window over the app, then point it at the requested input.
     The SMSourceAPP control only opens the source menu, so it stays the fallback. */
  var windowShown = false;
  function resume() {
    if (!windowShown) return;
    if (window.FrameLog) window.FrameLog('resume: hiding the TV window');
    function repaint() {
      try {
        var b = document.body;
        b.style.opacity = '0.999';
        void b.offsetHeight;
        window.requestAnimationFrame(function () { b.style.opacity = ''; });
      } catch (err) {}
    }
    try {
      tizen.tvwindow.hide(function () {
        windowShown = false;
        if (window.FrameLog) window.FrameLog('resume: hidden, hidden=' + document.hidden + ' focus=' + document.hasFocus());
        repaint();
        setTimeout(function () {
          try { tizen.tvwindow.getRect(function (r) { if (window.FrameLog) window.FrameLog('rect after hide ' + JSON.stringify(r)); }, function (e) { if (window.FrameLog) window.FrameLog('rect error ' + (e && (e.message || e.name))); }, 'px', 'MAIN'); } catch (e) {}
        }, 400);
      }, function (err) { windowShown = false; if (window.FrameLog) window.FrameLog('resume: hide failed ' + (err && (err.message || err.name) || '')); }, 'MAIN');
    } catch (err) { windowShown = false; }
  }
  function source(name, done) {
    if (!api()) { unavailable(done); return; }
    var port = parseInt(String(name).replace(/[^0-9]/g, ''), 10) || 1, finish = bounded(done);
    function log(text) { if (window.FrameLog) window.FrameLog('source ' + name + ': ' + text); }
    function fallback(reason) {
      log('fallback, ' + reason);
      try {
        var data = [new tizen.ApplicationControlData('http://tizen.org/appcontrol/data/source', [name])];
        var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/show', null, null, null, data);
        api().launchAppControl(control, 'org.tizen.SMSourceAPP', function () { finish(null); }, function () { launchApp('org.tizen.SMSourceAPP', done); });
      } catch (err) { launchApp('org.tizen.SMSourceAPP', done); }
    }
    function exitApp() {
      setTimeout(function () {
        try { tizen.application.getCurrentApplication().exit(); log('exited'); } catch (err) { log('exit failed ' + (err && (err.message || err.name) || '')); }
      }, 400);
    }
    /* Hand the input to the TV's own viewer app. It takes the foreground, so the window
       does not have to stay on top of CleanFrame and Home can re-launch the app. */
    function openViewer() {
      try {
        var data = [new tizen.ApplicationControlData('http://tizen.org/appcontrol/data/source', [name])];
        var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/show', null, null, null, data);
        api().launchAppControl(control, 'org.tizen.tv-viewer', function () { log('viewer ok'); finish(null); }, function (err) { log('viewer failed ' + (err && (err.message || err.name) || '')); exitApp(); finish(null); });
      } catch (err) { log('viewer threw ' + (err && (err.message || err.name) || '')); exitApp(); finish(null); }
    }
    function switchTo(info) {
      try {
        tizen.tvwindow.show(function () {
          windowShown = true;
          log('show ok');
          try {
            tizen.tvwindow.setSource(info, function () {
              log('setSource ok');
              try { tizen.tvwindow.hide(function () { windowShown = false; log('window hidden'); }, function () { windowShown = false; log('hide failed'); }, 'MAIN'); } catch (err) { windowShown = false; }
              openViewer();
            }, function (err) { fallback('setSource ' + (err && (err.message || err.name) || 'failed')); }, 'MAIN');
          } catch (err) { fallback('setSource threw ' + (err && (err.message || err.name) || '')); }
        }, function (err) { fallback('show ' + (err && (err.message || err.name) || 'failed')); }, ['0px', '0px', '100%', '100%'], 'MAIN', 'FRONT');
      } catch (err) { fallback('show threw ' + (err && (err.message || err.name) || '')); }
    }
    if (!(window.tizen && tizen.tvwindow && tizen.systeminfo && tizen.systeminfo.getPropertyValue)) { fallback('no TV Window API'); return; }
    try {
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (info) {
        var list = (info && info.connected || []).concat(info && info.disconnected || []), match = null, i;
        for (i = 0; i < list.length; i++) {
          if (!list[i]) continue;
          log('video source ' + list[i].type + ':' + list[i].number);
          if (String(list[i].type) === 'HDMI' && Number(list[i].number) === port) { match = list[i]; break; }
        }
        if (match) { switchTo(match); return; }
        log('port ' + port + ' not listed, trying a plain source object');
        switchTo({ type: 'HDMI', number: port });
      }, function (err) { fallback('VIDEOSOURCE ' + (err && (err.message || err.name) || 'failed')); });
    } catch (err) { fallback(err && (err.message || err.name) || 'VIDEOSOURCE threw'); }
  }
  function apps(done) {
    if (!api()) { unavailable(done); return; }
    // Large installed catalogues can take longer than a launch response.
    var finish = bounded(done, 20000);
    try {
      api().getAppsInfo(function (list) {
        var known = {}, seen = {}, result = [], self = selfId();
        Object.keys(IDS).forEach(function (brand) { known[IDS[brand]] = brand; });
        list.forEach(function (a) {
          var computed = primaryBrand(a.name), brand = known[a.id] || computed, primary = !!brand, stream = STREAMING.indexOf(a.id) >= 0;
          var display = String(a.name || '').replace(/\s+/g, ' ').trim();
          var consumer = /^[A-Za-z0-9]{10}\.[A-Za-z0-9_-]+$/.test(a.id) || CONSUMER_SYSTEM.indexOf(a.id) >= 0;
          if (a.id === self || INTERNAL.indexOf(a.id) >= 0 || seen[a.id] || !display || (!primary && !stream && (!a.show || !consumer))) return;
          if (!primary && /(?:service|worker|preview|promotion|plugin|launcher|test|sdk|^ep[ -]|factory|daemon)/i.test(display + ' ' + a.id)) return;
          if (/-dummy$/.test(a.id) || a.id === 'com.samsung.tv.cobalt-yt') return;
          seen[a.id] = true;
          result.push({ appId: a.id, name: display, brand: brand === 'youtube' || brand === 'primevideo' ? brand : (known[a.id] ? brand : EXTRA_BRANDS[a.id] || ''), icon: a.iconPath || '', rank: primary ? (brand === 'youtube' ? 0 : brand === 'primevideo' ? 1 : Object.keys(IDS).indexOf(known[a.id])) : (stream ? 20 : 30) });
        });
        result.sort(function (a, b) { return a.rank - b.rank || a.name.toLowerCase().localeCompare(b.name.toLowerCase()); });
        finish(null, result);
      }, function (err) { finish(failure(err)); });
    } catch (err) { finish(failure(err)); }
  }
  /* Self-probing TV settings. Each adapter checks that its API exists, then guards every call, so a TV that lacks or rejects one
     shows an "unavailable" state for that section only. Callbacks are (error, value) like the adapters above. */
  function missing(done, what) {
    if (!window.tizen && !window.webapis) { unavailable(done); return; }
    done({ message: what + ' is unavailable on this TV.', detail: 'This TV does not offer it to apps.' });
  }
  function readFailure(what, err) { return { message: 'The TV could not read ' + what + '.', detail: err && (err.message || err.name) || '' }; }
  function tvAudio() {
    var a = window.tizen && window.tizen.tvaudiocontrol;
    return a && typeof a.getVolume === 'function' && typeof a.setVolume === 'function' ? a : null;
  }
  function audioSupported() {
    // An absent or throwing capability check does not prove the API is missing; the calls below are guarded too.
    try {
      var sys = window.tizen.systeminfo;
      if (sys && typeof sys.getCapability === 'function') return sys.getCapability('http://tizen.org/feature/tv.audio') !== false;
    } catch (err) { /* Probe the API itself instead. */ }
    return true;
  }
  function audio(done) {
    var a = tvAudio();
    if (!a || !audioSupported()) { missing(done, 'Sound control'); return; }
    try {
      var volume = Number(a.getVolume()), info = { volume: Math.max(0, Math.min(100, Math.round(volume))), muted: false, output: '' };
      if (!isFinite(volume)) { done(readFailure('the volume')); return; }
      try { if (typeof a.isMute === 'function') info.muted = !!a.isMute(); } catch (err) { /* Mute state is optional. */ }
      try { if (typeof a.getOutputMode === 'function') info.output = String(a.getOutputMode() || ''); } catch (err) { /* Output format is optional. */ }
      done(null, info);
    } catch (err) { done(readFailure('the volume', err)); }
  }
  function setVolume(value, done) {
    var a = tvAudio();
    if (!a) { missing(done, 'Sound control'); return; }
    try { a.setVolume(Math.max(0, Math.min(100, Math.round(value)))); done(null); }
    catch (err) { done({ message: 'The TV did not change the volume.', detail: err && (err.message || err.name) || '' }); }
  }
  function setMute(on, done) {
    var a = tvAudio();
    if (!a || typeof a.setMute !== 'function') { missing(done, 'Mute'); return; }
    try { a.setMute(!!on); done(null); }
    catch (err) { done({ message: 'The TV did not change mute.', detail: err && (err.message || err.name) || '' }); }
  }
  function audioListen(callback) {
    var a = tvAudio();
    if (!a || typeof a.setVolumeChangeListener !== 'function') return function () {};
    try { a.setVolumeChangeListener(function (volume) { try { callback(volume); } catch (err) { /* Ignore listener faults. */ } }); }
    catch (err) { return function () {}; }
    return function () { try { if (typeof a.unsetVolumeChangeListener === 'function') a.unsetVolumeChangeListener(); } catch (err) { /* Already removed. */ } };
  }
  // A getter that throws (InvalidStateError when not connected) or returns nothing simply leaves its line out.
  function grab(fn) {
    try { var value = fn(); return value === undefined || value === null || value === '' ? null : value; }
    catch (err) { return null; }
  }
  /* Samsung's webapis.js is used only by the Network and TV information pages, and as a blocking script it held the
     start of the launcher back by about 300 ms. It is loaded the first time one of those pages finds the part it needs
     missing: some firmware provides a webapis object without the script, but without its network and HDR parts. A
     failed or silent load is treated like an absent API, which those pages already report as unavailable. */
  var webapisLoad = 0, webapisWaiting = [];
  function withWebapis(ready, done) {
    var doc = window.document, script, timer;
    if (ready(window.webapis || {}) || webapisLoad === 2 || !window.tizen || !doc || typeof doc.createElement !== 'function') { done(); return; }
    webapisWaiting.push(done);
    if (webapisLoad === 1) return;
    webapisLoad = 1;
    function finish() {
      var list = webapisWaiting;
      if (webapisLoad === 2) return;
      webapisLoad = 2; webapisWaiting = []; clearTimeout(timer);
      list.forEach(function (next) { next(); });
    }
    timer = setTimeout(finish, 8000);
    script = doc.createElement('script');
    script.onload = finish; script.onerror = finish;
    script.src = '$WEBAPIS/webapis/webapis.js';
    (doc.head || doc.documentElement).appendChild(script);
  }
  function network(done) { withWebapis(function (api) { return !!api.network; }, function () { readNetwork(done); }); }
  function info(done) { withWebapis(function (api) { return !!(api.productinfo && api.avinfo); }, function () { readInfo(done); }); }
  function readNetwork(done) {
    var net = window.webapis && window.webapis.network;
    if (!net || typeof net.getActiveConnectionType !== 'function') { missing(done, 'Network information'); return; }
    var type = grab(function () { return net.getActiveConnectionType(); }), lines = [], names = ['Not connected', 'Wi-Fi', 'Mobile', 'Ethernet'];
    if (type === null) { done(readFailure('the network connection')); return; }
    lines.push({ label: 'Connection', value: names[type] || 'Unknown' });
    if (type !== 0) {
      [['TV name', 'getTVName'], ['IP address', 'getIp'], ['MAC address', 'getMac'], ['DNS', 'getDns'], ['Gateway', 'getGateway']].forEach(function (pair) {
        var value = typeof net[pair[1]] === 'function' ? grab(function () { return net[pair[1]](); }) : null;
        if (value !== null) lines.push({ label: pair[0], value: String(value) });
      });
    }
    if (type === 1) {
      var ssid = typeof net.getWiFiSsid === 'function' ? grab(function () { return net.getWiFiSsid(); }) : null;
      var level = typeof net.getWiFiSignalStrengthLevel === 'function' ? grab(function () { return net.getWiFiSignalStrengthLevel(); }) : null;
      if (ssid !== null) lines.push({ label: 'Wi-Fi network', value: String(ssid) });
      if (typeof level === 'number' && level >= 1 && level <= 5) lines.push({ label: 'Signal', value: level + ' of 5' });
    }
    done(null, { lines: lines });
  }
  // The DUID (a private device identifier) is deliberately never read or shown.
  function readInfo(done) {
    var prod = window.webapis && window.webapis.productinfo, av = window.webapis && window.webapis.avinfo, lines = [];
    if (!prod && !av) { missing(done, 'TV information'); return; }
    function text(label, method) {
      var value = prod && typeof prod[method] === 'function' ? grab(function () { return prod[method](); }) : null;
      if (value !== null) lines.push({ label: label, value: String(value) });
    }
    text('Model', 'getModel'); text('Model code', 'getRealModel'); text('Firmware', 'getFirmware');
    var panel = [];
    [['isOledPanelSupported', 'OLED'], ['is8KPanelSupported', '8K'], ['isUdPanelSupported', '4K UHD']].forEach(function (pair) {
      if (prod && typeof prod[pair[0]] === 'function' && grab(function () { return prod[pair[0]](); }) === true) panel.push(pair[1]);
    });
    if (panel.length) lines.push({ label: 'Panel', value: panel.join(', ') });
    var hdr = av && typeof av.isHdrTvSupport === 'function' ? grab(function () { return av.isHdrTvSupport(); }) : null;
    if (hdr !== null) lines.push({ label: 'HDR', value: hdr ? 'Supported' : 'Not supported' });
    if (!lines.length) { done(readFailure('the TV information')); return; }
    done(null, { lines: lines });
  }
  window.FrameDevice = { launch: launch, launchApp: launchApp, art: art, home: home, settings: settings, source: source, resume: resume, currentInput: currentInput, apps: apps, sources: sources, setSource: setSource, cancelSource: cancelSource, audio: audio, setVolume: setVolume, setMute: setMute, audioListen: audioListen, network: network, info: info };
}());
