import type {
    SandboxMessage,
    SandboxPausedMessage,
} from "@/lib/sketch/sandbox-messages";
import { Shortcuts } from "@/lib/shortcuts";

/**
 * Runs inside the sandbox iframe, before p5 and the sketch. It sends each
 * {@link SandboxMessage} to `Sandbox` and receives {@link SandboxPausedMessage}.
 *
 * It shrinks large canvases with CSS size, not a transform, because p5 reads the
 * CSS size to map the mouse.
 */
const SANDBOX_BRIDGE = `(function() {
  var post = function(message) { window.parent.postMessage(message, '*'); };
  var sampler = document.createElement('canvas');
  sampler.width = sampler.height = 1;
  var samplerContext = sampler.getContext('2d', { willReadFrequently: true });
  var lastFrameCount = 0;
  var lastReport = performance.now();
  var lastLayout = '';
  var lastError = '';
  var resumeLoop = false;

  ['log', 'warn', 'error'].forEach(function(type) {
    var original = console[type];
    console[type] = function() {
      var args = Array.prototype.slice.call(arguments);
      original.apply(console, args);
      post({
        type: type,
        message: args.map(function(value) {
          try { return typeof value === 'object' ? JSON.stringify(value) : String(value); } catch (error) { return String(value); }
        }).join(' '),
        timestamp: Date.now()
      });
    };
  });

  function reportError(message) {
    if (message === lastError) return;
    lastError = message;
    post({ type: 'error', message: message, timestamp: Date.now() });
  }
  window.addEventListener('error', function(event) { reportError(event.message.replace(/^Uncaught (Error: )?/, '')); });
  window.addEventListener('unhandledrejection', function(event) {
    reportError(event.reason && event.reason.message ? event.reason.message : String(event.reason));
  });

  function fit(canvas) {
    var width = window.width, height = window.height;
    if (!(width > 0) || !(height > 0)) return null;
    var scale = Math.min(1, window.innerWidth / width, window.innerHeight / height);
    var cssWidth = width * scale + 'px';
    if (canvas.style.width !== cssWidth) {
      canvas.style.width = cssWidth;
      canvas.style.height = height * scale + 'px';
    }
    var rect = canvas.getBoundingClientRect();
    return { displayHeight: rect.height, displayWidth: rect.width, height: height, left: rect.left, top: rect.top, width: width };
  }

  function sampleBackground(canvas) {
    try {
      samplerContext.fillStyle = '#fff';
      samplerContext.fillRect(0, 0, 1, 1);
      samplerContext.drawImage(canvas, 0, 0, 1, 1, 0, 0, 1, 1);
      return Array.prototype.slice.call(samplerContext.getImageData(0, 0, 1, 1).data, 0, 3);
    } catch (error) {
      return [255, 255, 255];
    }
  }

  function tick(now) {
    requestAnimationFrame(tick);
    var canvas = document.querySelector('canvas');
    var layout = canvas ? fit(canvas) : null;
    var layoutKey = JSON.stringify(layout);
    var elapsed = now - lastReport;
    if (layoutKey === lastLayout && elapsed < 500) return;
    var frames = window.frameCount || 0;
    post({
      type: 'frame',
      background: layout ? sampleBackground(canvas) : [255, 255, 255],
      canvas: layout,
      fps: elapsed >= 500 ? Math.round((frames - lastFrameCount) * 1000 / elapsed) : null
    });
    lastLayout = layoutKey;
    if (elapsed >= 500) {
      lastReport = now;
      lastFrameCount = frames;
    }
  }
  requestAnimationFrame(tick);

  window.addEventListener('mousemove', function() {
    requestAnimationFrame(function() {
      post({ type: 'pointer', x: Math.round(window.mouseX), y: Math.round(window.mouseY) });
    });
  });

  window.addEventListener('keydown', function(event) {
    var key = event.key.toLowerCase();
    var isShortcut = ${Shortcuts.isMac ? "event.metaKey" : "event.ctrlKey"} && ${JSON.stringify(Shortcuts.keys)}.indexOf(key) !== -1;
    if (isShortcut) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    if (isShortcut || key === 'escape') post({ type: 'shortcut', key: key });
  }, true);

  window.addEventListener('message', function(event) {
    if (event.source !== window.parent || !event.data || event.data.type !== 'paused') return;
    if (event.data.paused) {
      // A sketch that stopped its own loop must stay stopped on resume.
      resumeLoop = typeof window.isLooping === 'function' && window.isLooping();
      if (resumeLoop) window.noLoop();
    } else if (resumeLoop) {
      resumeLoop = false;
      window.loop();
    }
  });
})();`;

export { SANDBOX_BRIDGE };
