(() => {
  const HDR_TF = ["16", "18"];

  const isHdrType = (type = "") => {
    if (/eotf=(smpte2084|arib-std-b67)/i.test(type)) return true;
    const m = /codecs="?([^";]+)/i.exec(type);
    if (!m) return false;
    return m[1].split(",").some((codec) => {
      const p = codec.trim().split(".");
      if (p[0] === "vp09") return HDR_TF.includes(p[6]);
      if (p[0] === "av01") return HDR_TF.includes(p[7]);
      return false;
    });
  };

  if (window.MediaSource) {
    const origIsTypeSupported = MediaSource.isTypeSupported.bind(MediaSource);
    MediaSource.isTypeSupported = (type) => !isHdrType(type) && origIsTypeSupported(type);
  }

  const origCanPlayType = HTMLMediaElement.prototype.canPlayType;
  HTMLMediaElement.prototype.canPlayType = function (type) {
    return isHdrType(type) ? "" : origCanPlayType.call(this, type);
  };

  if (navigator.mediaCapabilities) {
    const origDecodingInfo = navigator.mediaCapabilities.decodingInfo.bind(navigator.mediaCapabilities);
    navigator.mediaCapabilities.decodingInfo = (config) => {
      const v = config?.video;
      if (v && (["pq", "hlg"].includes(v.transferFunction) || v.hdrMetadataType || isHdrType(v.contentType))) {
        return Promise.resolve({ supported: false, smooth: false, powerEfficient: false });
      }
      return origDecodingInfo(config);
    };
  }

  for (const prop of ["pixelDepth", "colorDepth"]) {
    Object.defineProperty(Screen.prototype, prop, { get: () => 24, configurable: true, enumerable: true });
  }

  const origMatchMedia = window.matchMedia.bind(window);
  window.matchMedia = (query) =>
    /dynamic-range\s*:\s*high/i.test(query) ? origMatchMedia("not all") : origMatchMedia(query);
})();
