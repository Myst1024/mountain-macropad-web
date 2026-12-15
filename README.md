# Mountain MacroPad Web Configurator

A pure browser-based **WebHID** configurator for the **Mountain MacroPad** (`VID 0x3282`, `PID 0x0008`), requiring zero installed software or build step. Ready to deploy directly as a GitHub Pages static site.

## Features (v1)
- **Key Mapping:** Remap all 12 keys (`M1`–`M12`) to single keys, modifier shortcuts (`Ctrl`/`Shift`/`Alt`/`Win` + key), `F13`–`F24`, Media controls, Mouse buttons/scroll, Profile switching, or Disabled.
- **Per-Key Static RGB:** Set individual RGB colors per key (with multi-select painting, swatches, LED Off, and global brightness), plus live readback of colors from the pad.
- **Onboard Profiles & Flash:** Switch between Profiles 1–5 and persist changes directly to onboard flash (`Save to Flash`).
- **JSON Export / Import:** Back up or restore your profile labels & color presets locally.
- **HID Packet Log:** Built-in TX/RX hex console for protocol debugging.

## Requirements
- **Browser:** Chrome, Edge, or Brave (WebHID support required; Firefox/Safari do not implement WebHID).
- **Close Mountain Base Camp:** Stop/exit Base Camp before connecting so its background service does not fight over the USB HID interface.

## Deploy to GitHub Pages
1. Create a new GitHub repository and push this folder's contents to `main`.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. Open your `https://<username>.github.io/<repo>/` URL in Chrome/Edge and click **Connect MacroPad**.

## Run Locally
WebHID requires either HTTPS or `http://localhost`:
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in Chrome or Edge.
