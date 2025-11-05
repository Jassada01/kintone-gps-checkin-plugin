# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a kintone plugin development template using esbuild for bundling. Kintone is a cloud-based database platform, and this template provides a structure for creating plugins that customize kintone applications.

## Common Commands

### Initial Setup
```bash
npm run init
```
Creates `.cert` directory with self-signed certificate, installs dependencies, generates `plugin.key`, and removes unnecessary files.

### Development
```bash
npm run build:dev
```
- Runs TypeScript type checking (`tsc`)
- Packs the plugin using `kintone-plugin-packer`
- Starts HTTPS dev server at https://localhost:9000/
- Watches for file changes and rebuilds automatically
- If `manifest.dev.json` exists, it will be swapped with `manifest.json` (dev mode uses localhost URLs)

### Production Build
```bash
npm run build:prod
```
- Runs TypeScript type checking (`tsc`)
- Builds with minification and no sourcemaps
- If `manifest.prod.json` exists, it will be swapped with `manifest.json` (prod mode uses relative `dist/` paths)
- Creates `dist/plugin.zip` using `kintone-plugin-packer`

### Upload to kintone
```bash
npm run upload
```
Uploads `dist/plugin.zip` to your kintone environment using `kintone-plugin-uploader`.

### Type Checking Only
```bash
tsc
```
Runs TypeScript type checking without emitting files.

## Architecture

### Build System
- **esbuild**: Primary bundler defined in [scripts/esbuild/build.mjs](scripts/esbuild/build.mjs)
- Entry points: desktop/mobile app pages and config page (TS + CSS for each)
- **Manifest switching**: The build scripts automatically swap between `manifest.json` (dev - localhost URLs) and `manifest.prod.json` (prod - dist/ paths) based on build mode

### Code Structure
```
src/
  appPage/
    desktop/          # Desktop UI code
    mobile/           # Mobile UI code
  configPage/         # Plugin configuration page
  common/
    types/            # TypeScript type definitions
    config/           # Constants and configuration
    i18n/             # Internationalization (ja, en, zh)
    helpers/          # Utility functions
```

### Plugin Architecture
- **Plugin ID**: kintone plugins use `kintone.$PLUGIN_ID` as a global variable
- **Config access**: Use `kintone.plugin.app.getConfig(PLUGIN_ID)` to read plugin settings
- **Config save**: Use `kintone.plugin.app.setConfig(newConfig)` to save settings
- **UI components**: Uses `kintone-ui-component` library for consistent UI (Button, Spinner, Notification, etc.)

### Internationalization
- Uses i18next library
- Language detection from `kintone.getLoginUser().language`
- Translation files in [src/common/i18n/lang/](src/common/i18n/lang/) (ja.ts, en.ts, zh.ts)
- Import and use: `import i18n from "../common/i18n/i18n"` then `i18n.t("key")`

### TypeScript Configuration
- Target: esnext
- Module: es2022
- Strict mode enabled
- Includes kintone type definitions from `@kintone/dts-gen`

## Development Workflow

1. Run `npm run init` for first-time setup
2. Develop using `npm run build:dev` with hot reload at https://localhost:9000/
3. Test in kintone by installing the plugin (dev mode uses localhost URLs)
4. Build for production with `npm run build:prod`
5. Upload to kintone with `npm run upload`

## Important Notes

- **SSL Certificate**: Development requires self-signed certificates in `.cert/` directory for HTTPS
- **Plugin Key**: `plugin.key` is generated during init and used to sign the plugin
- **Manifest Files**: Keep both `manifest.json` (dev) and `manifest.prod.json` (prod) - build scripts handle switching
- **TypeScript**: All builds run `tsc` first to ensure type safety before bundling
