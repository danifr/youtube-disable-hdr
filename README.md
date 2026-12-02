# <img src="icons/hdr-blocked.svg" width="32" height="32" alt=""> Disable HDR for YouTube

[![Mozilla Add-on](https://img.shields.io/amo/v/disable-hdr-for-youtube)](https://addons.mozilla.org/firefox/addon/disable-hdr-for-youtube/)

A Firefox add-on that stops YouTube from playing HDR video. On HDR-capable screens, such as a MacBook Pro display, HDR videos boost the brightness of the video area far above the rest of the screen. With this add-on, YouTube plays the normal (SDR) version instead.

## How it works

Before YouTube's player loads, the add-on makes the browser report that it can't play HDR. YouTube then picks an SDR stream on its own. Nothing is dimmed or filtered.

It overrides these browser checks on YouTube pages only:

- `MediaSource.isTypeSupported()` and `HTMLMediaElement.canPlayType()` reject HDR codec strings (PQ and HLG in VP9/AV1).
- `navigator.mediaCapabilities.decodingInfo()` reports PQ and HLG as unsupported.
- `matchMedia("(dynamic-range: high)")` doesn't match.
- `screen.pixelDepth` and `screen.colorDepth` report 24.

## Usage

Click the toolbar button to switch:

| Icon | State |
| --- | --- |
| <img src="icons/hdr-blocked.svg" width="32" height="32" alt="grey HDR icon with a slash"> | HDR blocked (default) |
| <img src="icons/hdr-allowed.svg" width="32" height="32" alt="red HDR icon"> | HDR allowed |

Clicking reloads the current YouTube tab, because YouTube only checks for HDR support when the page loads. Other open YouTube tabs switch when you next reload them.

## Install

Install it from [addons.mozilla.org](https://addons.mozilla.org/firefox/addon/disable-hdr-for-youtube/). Requires Firefox 142 or later on desktop.

## Permissions

- **Access to youtube.com and youtube-nocookie.com:** to run the script on those sites.
- **scripting:** to turn the script on and off when you click the button.
- **storage:** to remember the on/off setting.

The add-on collects no data.

## Development

To run it from source, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and select `manifest.json`. Firefox removes temporary add-ons when it restarts.

Check and package the add-on with Mozilla's [web-ext](https://github.com/mozilla/web-ext):

```sh
npx web-ext lint
npx web-ext build
```

## License

[MIT](LICENSE)
