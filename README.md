# Executive Gauge Grid
### Premium Enterprise KPI Dashboard Visual for Power BI
**NainTech 2025 · v2.0.0**

---

## 📁 Project Structure

```
ExecutiveGaugeGrid/
├── src/
│   ├── visual.ts          ← Main Power BI visual class (entry point)
│   ├── settings.ts        ← All formatting pane settings with defaults
│   ├── interfaces.ts      ← TypeScript interfaces, theme presets, section icons
│   ├── gaugeRenderer.ts   ← Plugin-based D3 gauge rendering engine
│   └── dataParser.ts      ← Power BI DataView → SectionData mapper
├── style/
│   └── visual.less        ← All CSS styles (dark/light themes, animations)
├── capabilities.json      ← Data roles + formatting pane object definitions
├── pbiviz.json            ← Visual manifest
├── package.json           ← npm dependencies
├── tsconfig.json          ← TypeScript config
└── preview.html           ← Standalone browser preview (no Power BI needed)
```

---

## 🚀 Building & Installing

### Prerequisites
```bash
node --version   # >= 16
npm --version    # >= 8
```

### Install Power BI Visual Tools
```bash
npm install -g powerbi-visuals-tools
```

### Install dependencies
```bash
cd ExecutiveGaugeGrid
npm install
```

### Development (live reload in Power BI)
```bash
pbiviz start
```
Then in Power BI Desktop → Developer Visual → connect to localhost:8080

### Package for production
```bash
pbiviz package
```
This creates `dist/ExecutiveGaugeGrid.pbiviz` — import directly into Power BI.

### Preview in browser (no Power BI required)
Open `preview.html` in any browser.

---

## 📊 Data Model

| Field | Role | Type | Description |
|-------|------|------|-------------|
| Section Name | Grouping | Text | e.g. Quality, SWC, On Time |
| Gauge Title | Grouping | Text | Individual gauge label |
| Score (%) | Measure | Number | Current value 0–100 |
| Target (%) | Measure | Number | Target benchmark |
| Status | Grouping | Text | Excellent / Good / Needs Improvement |
| Sort Order | Measure | Number | Display order within section |
| Tooltip Text | Grouping | Text | Info button tooltip content |
| Drillthrough Page | Grouping | Text | Target page name for drillthrough |

### Example Data
```
Section    | Gauge              | Score | Target | Status
-----------|--------------------|-------|--------|-------------------
Quality    | ME Quality         | 85    | 80     | Excellent
Quality    | Section Head Quality| 45   | 70     | Needs Improvement
Quality    | Backdoor Quality   | 63    | 75     | Needs Improvement
Quality    | ASM Quality        | 99    | 90     | Excellent
SWC        | ME SWC             | 81    | 80     | Good
SWC        | Section Head SWC   | 73    | 75     | Good
```

---

## 🎨 Formatting Pane Reference

### Theme
| Setting | Default | Options |
|---------|---------|---------|
| Preset Theme | Executive Dark | Executive Dark, Executive Light, Microsoft Fabric, Retail, FMCG, Custom |

### Color Thresholds
| Setting | Default |
|---------|---------|
| Threshold 1 Max | 69 |
| Threshold 1 Color | #F44336 (Red) |
| Threshold 2 Max | 84 |
| Threshold 2 Color | #FF9800 (Amber) |
| Threshold 3 Color | #4CAF50 (Green) |

### Gauge Types
- **Speedometer** — Classic 180° semicircular dial with animated needle
- **Arc** — Clean arc progress indicator
- **Half Arc** — Compact half-arc style
- **Modern Ring** — Full circular ring gauge

### Needle Shapes
- Classic, Modern, Arrow, Minimal

### Layout (Auto)
| Gauge Count | Columns |
|-------------|---------|
| 1 | 1 |
| 2 | 2 |
| 3–4 | 2×2 |
| 5–6 | 3 |
| 7+ | 3+ wrap |

---

## 🔌 Plugin Architecture

New gauge types can be added without touching `visual.ts`:

```typescript
import { registerGaugePlugin, IGaugePlugin } from "./gaugeRenderer";

class BulletChartPlugin implements IGaugePlugin {
    type = "bulletChart";
    render(g, config, settings, gaugeId) {
        // Your D3 rendering code here
    }
}

registerGaugePlugin(new BulletChartPlugin());
```

Then expose `"bulletChart"` in the `gaugeStyle.gaugeType` enumeration in `capabilities.json`.

### Extensible Plugin Slots
- `speedometer` ✅
- `arc` ✅
- `modernRing` ✅
- `radialGauge` — add your plugin
- `kpiCard` — add your plugin
- `progressBar` — add your plugin
- `bulletChart` — add your plugin
- `sparkline` — add your plugin

---

## ✨ Features

### Core Visual
- ✅ 180° speedometer gauges with animated needle
- ✅ Multiple sections, unlimited gauges per section
- ✅ Responsive grid (auto or manual columns)
- ✅ Color thresholds (configurable)
- ✅ Status pills (Excellent / Good / Needs Improvement)
- ✅ Target line marker on arc
- ✅ Info button with tooltip
- ✅ Tick marks + scale labels

### Interactions
- ✅ Click → Cross-filter
- ✅ Right-click → Context menu / Drillthrough
- ✅ Hover glow + scale animation
- ✅ Info button tooltip

### Enterprise
- ✅ 6 preset themes
- ✅ Full formatting pane (50+ settings)
- ✅ Glassmorphism effect
- ✅ Neon glow / border glow / pulse effects
- ✅ PDF & PPT export (native Power BI)
- ✅ Mobile layout support
- ✅ High DPI / Retina display (SVG-based)
- ✅ Cross-filtering
- ✅ Bookmarks support
- ✅ Accessibility (WCAG — SVG labels, title attributes)

---

## 🛠️ Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| d3 | ^7.8.5 | Gauge SVG rendering |
| powerbi-visuals-api | ~5.3.0 | Power BI SDK |
| powerbi-visuals-utils-formattingutils | ^6.0.1 | Number formatting |
| powerbi-visuals-utils-tooltiputils | ^6.0.0 | Native PBI tooltips |
| powerbi-visuals-utils-colorutils | ^6.0.0 | Color utilities |
| powerbi-visuals-utils-interactivityutils | ^6.0.0 | Selection/highlight |

---

## 📝 Author

**NainTech** · hello@naintech.dev  
https://naintech.netlify.app

---

*Executive Gauge Grid — Built for retail, FMCG, and operations leadership teams.*
