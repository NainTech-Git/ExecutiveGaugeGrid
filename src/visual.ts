/*
 * Executive Gauge Grid - Main Visual
 * NainTech 2025
 */

"use strict";

import powerbi from "powerbi-visuals-api";
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import DataView = powerbi.DataView;
import ISelectionManager = powerbi.extensibility.ISelectionManager;

import * as d3 from "d3";
import { VisualSettings } from "./settings";
import { SectionData, GaugeDataPoint, THEME_PRESETS } from "./interfaces";
import { parseDataView, getGridColumns } from "./dataParser";
import { getGaugePlugin, getThresholdColor } from "./gaugeRenderer";

import "./gaugeRenderer";

type D3Selection<T extends d3.BaseType> = d3.Selection<T, unknown, null, undefined>;

export class Visual implements IVisual {
    private host: IVisualHost;
    private selectionManager: ISelectionManager;
    private settings: VisualSettings;
    private container: HTMLElement;
    private root: D3Selection<HTMLDivElement>;
    private tooltipEl: HTMLElement;
    private activeTooltipGauge: string | null = null;

    constructor(options: VisualConstructorOptions) {
        this.host = options.host;
        this.selectionManager = this.host.createSelectionManager();
        this.container = options.element;

        this.root = d3.select(this.container).append("div")
            .attr("class", "executive-gauge-grid")
            .style("width", "100%")
            .style("height", "100%");

        this.tooltipEl = document.createElement("div");
        this.tooltipEl.className = "gauge-tooltip";
        this.tooltipEl.style.display = "none";
        this.tooltipEl.style.position = "absolute";
        this.container.appendChild(this.tooltipEl);

        this.container.addEventListener("mouseleave", () => {
            this.tooltipEl.style.display = "none";
            this.activeTooltipGauge = null;
        });
    }

    public update(options: VisualUpdateOptions): void {
        this.settings = VisualSettings.parse<VisualSettings>(options.dataViews[0]);

        const dataView: DataView = options.dataViews && options.dataViews[0];
        const sections: SectionData[] = dataView
            ? parseDataView(dataView, this.host)
            : this._getSampleData();

        this._applyThemePreset();
        this._render(sections, options.viewport);
    }

    // ─── Apply Preset Theme ────────────────────────────────────────────────────
    private _applyThemePreset(): void {
        const preset = this.settings.theme.preset;
        if (preset === "custom") return;

        const theme = THEME_PRESETS[preset];
        if (!theme) return;

        this.settings.dashboardBackground.backgroundColor = theme.dashboardBg;
        this.settings.sectionContainer.backgroundColor = theme.sectionBg;
        this.settings.sectionContainer.borderColor = theme.sectionBorder;
        this.settings.gaugeCard.backgroundColor = theme.cardBg;
        this.settings.gaugeCard.borderColor = theme.cardBorder;
        this.settings.sectionHeader.fontColor = theme.headerColor;
        this.settings.sectionHeader.accentLineColor = theme.accentColor;
        this.settings.scale.labelColor = theme.titleColor;
        this.settings.kpiValue.color = theme.valueColor;
        this.settings.needle.color = theme.valueColor;
    }

    // ─── Main Render ──────────────────────────────────────────────────────────
    private _render(sections: SectionData[], viewport: powerbi.IViewport): void {
        const s = this.settings;

        this.root.selectAll("*").remove();
        this.root.style("background-color", s.dashboardBackground.backgroundColor);

        if (!sections || sections.length === 0) {
            this._renderEmptyState();
            return;
        }

        const container = this.root.append("div")
            .attr("class", "gauge-grid-container")
            .style("gap", `${s.layout.sectionGap}px`)
            .style("padding", "12px")
            .style("width", "100%")
            .style("height", "100%")
            .style("box-sizing", "border-box")
            .style("display", "flex")
            .style("flex-direction", "column")
            .style("overflow", "hidden");

        // Calculate per-section height
        const totalSections = sections.length;
        const containerPadding = 24;
        const sectionGapTotal = s.layout.sectionGap * (totalSections - 1);
       const perSectionH = Math.floor((viewport.height - containerPadding - sectionGapTotal) / totalSections);

        sections.forEach(section => {
            this._renderSection(container, section, viewport, perSectionH);
        });
    }

    // ─── Render Section ────────────────────────────────────────────────────────
    private _renderSection(
        parent: D3Selection<HTMLDivElement>,
        section: SectionData,
        viewport: powerbi.IViewport,
        sectionH: number = 300
    ): void {
        const s = this.settings;
        const sc = s.sectionContainer;
        const sh = s.sectionHeader;

        const sectionEl = parent.append("div")
            .attr("class", "section-container" +
                (s.effects.glassmorphism ? " glassmorphism" : "") +
                (s.effects.borderGlow ? " border-glow" : ""))
            .style("background", sc.backgroundColor)
            .style("border", `${sc.borderWidth}px solid ${sc.borderColor}`)
            .style("border-radius", `${sc.borderRadius}px`)
            .style("padding", `${sc.padding}px`)
            .style("margin", `${sc.margin}px`)
            .style("box-shadow", `0 0 ${sc.shadowBlur}px ${sc.shadowColor}, 0 4px 20px rgba(0,0,0,0.4)`)
            .style("min-height", `${sectionH}px`)
            .style("overflow", "visible")
            .style("box-sizing", "border-box")
            .style("display", "flex")
            .style("flex-direction", "column")
            .style("flex", "1 1 auto");

        // ── Section Header ──
       const headerEl = sectionEl.append("div")
            .attr("class", "section-header")
            .style("background", sh.backgroundColor)
            .style("justify-content", sh.alignment === "center" ? "center" : sh.alignment === "right" ? "flex-end" : "flex-start")
            .style("align-items", "center")
            .style("display", "flex")
            .style("flex-direction", "row")
            .style("gap", "8px")
            .style("border-bottom-color", sh.accentLineColor);

        headerEl.append("div")
            .attr("class", "section-accent-line")
            .style("background", sh.accentLineColor)
            .style("width", `${sh.accentLineThickness}px`)
            .style("box-shadow", `0 0 8px ${sh.accentLineColor}`);

        if (sh.showIcons) {
           const iconContainer = headerEl.append("span")
            .attr("class", "section-icon")
            .style("width", `${sh.iconSize}px`)
            .style("height", `${sh.iconSize}px`)
            .style("display", "flex")
            .style("align-items", "center")
            .style("justify-content", "center")
            .style("flex-shrink", "0");

            const iconValue = sh.iconUrl && sh.iconUrl.trim() ? sh.iconUrl.trim() : section.icon.trim();
             const isDataUri = /^data:image\//i.test(iconValue);

            if (isDataUri) {
                iconContainer.append("img")
                    .attr("src", iconValue)
                    .attr("alt", `${section.name} icon`)
                    .style("width", `${sh.iconSize}px`)
                    .style("height", `${sh.iconSize}px`)
                    .style("object-fit", "contain")
                    .style("border-radius", "4px")
                    .style("display", "block");
            } else if (iconValue) {
                iconContainer.text(iconValue)
                    .style("font-size", `${Math.max(12, sh.iconSize * 0.9)}px`);
            }
        }

        const sectionTitleText = sh.titleOverride && sh.titleOverride.trim()
            ? sh.titleOverride.trim()
            : section.name.toUpperCase();

        headerEl.append("span")
            .attr("class", "section-title")
            .style("color", sh.fontColor)
            .style("font-size", `${sh.fontSize}px`)
            .style("font-weight", sh.fontWeight)
            .text(sectionTitleText);

        headerEl.append("span")
            .attr("class", "section-subtitle")
            .style("font-size", "10px")
            .style("color", "rgba(255,255,255,0.3)")
            .style("font-weight", "400")
            .text(` ${section.gauges.length} KPI${section.gauges.length !== 1 ? "s" : ""}`);

        // ── Gauge Grid ──
        const cols = getGridColumns(section.gauges.length, s.layout.autoLayout, s.layout.columns);
        const isThreeItemLayout = section.gauges.length === 3 && cols === 2;

        const minW = s.layout.minCardWidth || 140;
        const maxW = s.layout.maxCardWidth || 280;

        // Dynamic card height calculation
        const rows = Math.ceil(section.gauges.length / cols);
        const headerH = 56;                                    // header content + padding-bottom + margin-bottom + border
        const sectionPadding = sc.padding * 2;
        const sectionMargin = (sc.margin || 0) * 2;           // margin eats into height too
        const cardGapTotal = s.gaugeCard.gap * (rows - 1);
        const availableForCards = sectionH - headerH - sectionPadding - sectionMargin - cardGapTotal;
        const cardH = Math.max(50, Math.floor(availableForCards / rows));
        const svgH = Math.max(40, cardH - 48);

        const gridEl = sectionEl.append("div")
            .attr("class", `gauge-grid${isThreeItemLayout ? " three-item" : ""}`)
            .style("display", "grid")
            .style("grid-template-columns", isThreeItemLayout
                ? `repeat(2, minmax(${minW}px, 1fr))`
                : `repeat(${cols}, minmax(${minW}px, 1fr))`)
            .style("gap", `${s.gaugeCard.gap}px`)
            .style("width", "100%")
            .style("box-sizing", "border-box")
            .style("justify-content", "normal")
            .style("flex", "1 1 auto")
            .style("min-height", "0")
            .style("overflow", "visible");

        section.gauges.forEach((gauge, idx) => {
            this._renderGaugeCard(gridEl, gauge, idx, section.name, viewport, cols, section.gauges.length, cardH, svgH);
        });
    }

    // ─── Render Gauge Card ────────────────────────────────────────────────────
    private _renderGaugeCard(
        parent: D3Selection<HTMLDivElement>,
        gauge: GaugeDataPoint,
        idx: number,
        sectionName: string,
        viewport: powerbi.IViewport,
        cols: number,
        gaugeCount: number,
        cardH: number = 160,
        svgH: number = 100
    ): void {
        const s = this.settings;
        const gc = s.gaugeCard;

        const isCenteredThird = gaugeCount === 3 && cols === 2 && idx === 2;

        const card = parent.append("div")
            .attr("class", "gauge-card" +
                (s.effects.neonGlow ? " neon-glow" : "") +
                (s.effects.pulseEffect ? " pulse" : "") +
                (isCenteredThird ? " center-span" : ""))
            .style("background", gc.backgroundColor)
            .style("border", `${gc.borderWidth}px solid ${gc.borderColor}`)
            .style("border-radius", `${gc.borderRadius}px`)
            .style("padding", `${gc.padding}px 8px 8px`)
            .style("cursor", s.interactions.enableDrillthrough ? "pointer" : "default")
            .style("width", "100%")
            .style("max-width", "100%")
            .style("overflow", "visible")
            .style("box-sizing", "border-box")
            .style("display", "flex")
            .style("flex-direction", "column")
            .style("align-items", "stretch")
            .style("justify-content", "flex-start")
            .style("gap", "6px")
            .style("flex", "1 1 auto")
            .style("position", "relative");     

        if (isCenteredThird) {
            card.style("grid-column", "1 / -1")
                .style("justify-self", "stretch");
        }

        // ── Info button ──
        if (s.infoButton.show && gauge.tooltipText) {
             const ib = s.infoButton;
            const btnSize = ib.iconSize;
            const fontSize = Math.round(btnSize * 0.55);
            const glowColor = ib.iconColor;
            const glowPx = ib.glowIntensity;
            const borderW = ib.bubbleBorderWidth;
            const bubbleBg = ib.bubbleBackground;

            const infoBtn = card.append("div")
                .attr("class", "info-btn")
                .style("position", "absolute")
                .style("top", "8px")
                .style("right", "8px")
                .style("width", `${btnSize}px`)
                .style("height", `${btnSize}px`)
                .style("min-width", `${btnSize}px`)
                .style("min-height", `${btnSize}px`)
                .style("border-radius", "50%")
                .style("background", bubbleBg)
                .style("border", `${borderW}px solid ${glowColor}`)
                .style("color", glowColor)
                .style("font-size", `${fontSize}px`)
                .style("font-weight", "700")
                .style("font-style", "italic")
                .style("font-family", "Georgia, serif")
                .style("display", "flex")
                .style("align-items", "center")
                .style("justify-content", "center")
                .style("cursor", "pointer")
                .style("z-index", "10")
                .style("line-height", "1")
                .style("box-shadow", `0 0 ${glowPx}px ${glowColor}, 0 0 ${glowPx * 2}px ${glowColor}33`)
                .style("backdrop-filter", "blur(4px)")
                .style("transition", "all 0.2s")
                .text("i");

            const tooltipEl = this.tooltipEl;
            const infoColor = s.infoButton.tooltipBackground;
            const infoTextColor = s.infoButton.tooltipTextColor;
            const tooltipText = gauge.tooltipText;
            const gaugeKey = `${sectionName}-${gauge.gaugeTitle}`;

            (infoBtn.node() as HTMLElement).addEventListener("mouseenter", (e: MouseEvent) => {
                tooltipEl.textContent = tooltipText;
                tooltipEl.style.display = "block";
                tooltipEl.style.background = infoColor;
                tooltipEl.style.color = infoTextColor;
                this.activeTooltipGauge = gaugeKey;

                const cardRect = (card.node() as HTMLElement).getBoundingClientRect();
                const containerRect = this.container.getBoundingClientRect();
                tooltipEl.style.left = `${cardRect.left - containerRect.left + cardRect.width / 2}px`;
                tooltipEl.style.top = `${cardRect.top - containerRect.top - 4}px`;
                e.stopPropagation();
            });

            (infoBtn.node() as HTMLElement).addEventListener("mouseleave", () => {
                tooltipEl.style.display = "none";
                this.activeTooltipGauge = null;
            });
        }

        // ── Gauge Title ──
        if (s.gaugeTitle.showTitle) {
            card.append("div")
                .attr("class", "gauge-title")
                .style("font-family", s.gaugeTitle.fontFamily || "Segoe UI, sans-serif")
                .style("font-size", `${s.gaugeTitle.fontSize}px`)
                .style("font-weight", s.gaugeTitle.fontWeight)
                .style("color", s.gaugeTitle.color)
                .style("text-align", s.gaugeTitle.alignment)
                .style("margin-bottom", "2px")
                .style("line-height", "1.1")
                .attr("title", gauge.gaugeTitle)
                .text(gauge.gaugeTitle);
        }

        // ── SVG Gauge ──
        const svgWrapper = card.append("div")
            .attr("class", "gauge-svg-wrapper")
            .style("width", "100%")
            .style("min-height", `${svgH}px`)
            .style("flex", "1 1 auto")
            .style("overflow", "visible")
            .style("box-sizing", "border-box");

        // SVG coordinate space scales with svgH
        const svgWidth = 320;
        const radius = Math.min(80, svgH * 0.82);
        const cx = svgWidth / 2;
        const cy = radius + 6;
        const svgHeight = cy + Math.round(radius * 0.35);

        const svg = svgWrapper.append("svg")
            .attr("class", "gauge-svg")
            .attr("width", "100%")
            .attr("height", "100%")
            .attr("viewBox", `0 0 ${svgWidth} ${svgHeight}`)
            .attr("preserveAspectRatio", "xMidYMin meet")
            .style("overflow", "hidden");

        const g = svg.append("g");

        const startAngle = -135;
        const endAngle = 135;

        const plugin = getGaugePlugin(s.gaugeStyle.gaugeType);
        plugin.render(g, {
            cx, cy, radius,
            value: gauge.score,
            target: gauge.target,
            minVal: s.scale.minValue,
            maxVal: s.scale.maxValue,
            startAngle,
            endAngle
        }, s, `${sectionName}-${idx}-${gauge.gaugeTitle}`.replace(/\s+/g, "_"));
        // ── Status Pill ──
        if (s.statusPill.show) {
            const statusClass = this._getStatusClass(gauge.status);
            const pill = card.append("div")
                .attr("class", `status-pill ${statusClass}`)
                .style("border-radius", `${s.statusPill.borderRadius}px`)
                .style("font-size", `${s.statusPill.fontSize}px`);

            if (statusClass === "excellent") {
                pill.style("color", s.statusPill.excellentColor)
                    .style("border-color", s.statusPill.excellentColor)
                    .style("background", `${s.statusPill.excellentColor}22`);
            } else if (statusClass === "good") {
                pill.style("color", s.statusPill.goodColor)
                    .style("border-color", s.statusPill.goodColor)
                    .style("background", `${s.statusPill.goodColor}22`);
            } else {
                pill.style("color", s.statusPill.needsImprovementColor)
                    .style("border-color", s.statusPill.needsImprovementColor)
                    .style("background", `${s.statusPill.needsImprovementColor}22`);
            }

            pill.text(gauge.status || this._deriveStatusText(gauge.score));
        }

        // ── Interactions ──
        const self = this;
        (card.node() as HTMLElement).addEventListener("click", (e: MouseEvent) => {
            if (s.interactions.enableCrossFilter) {
                self.selectionManager.select(gauge.selectionId, e.ctrlKey || e.metaKey);
                e.stopPropagation();
            }
        });

        (card.node() as HTMLElement).addEventListener("contextmenu", (e: MouseEvent) => {
            e.preventDefault();
            self.selectionManager.showContextMenu(gauge.selectionId, { x: e.clientX, y: e.clientY });
        });
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────
    private _getStatusClass(status: string): string {
        if (!status) return "good";
        const s = status.toLowerCase();
        if (s.includes("excellent")) return "excellent";
        if (s.includes("needs") || s.includes("improvement") || s.includes("poor") || s.includes("bad")) return "needs-improvement";
        return "good";
    }

    private _getStatusColor(status: string): string {
        const cls = this._getStatusClass(status);
        const sp = this.settings.statusPill;
        if (cls === "excellent") return sp.excellentColor;
        if (cls === "needs-improvement") return sp.needsImprovementColor;
        return sp.goodColor;
    }

    private _deriveStatusText(score: number): string {
        if (score >= 85) return "Excellent";
        if (score >= 70) return "Good";
        return "Needs Improvement";
    }

    private _renderEmptyState(): void {
        this.root.append("div")
            .attr("class", "empty-state")
            .html(`<div class="empty-icon">📊</div><div>Add Section Name, Gauge Title &amp; Score fields to get started</div>`);
    }

    // ─── Sample Data ──────────────────────────────────────────────────────────
    private _getSampleData(): SectionData[] {
        const makeId = () => this.host.createSelectionIdBuilder().createSelectionId();
        return [
            {
                name: "Quality",
                icon: "🎯",
                gauges: [
                    { sectionName: "Quality", gaugeTitle: "ME Quality", score: 85, target: 80, status: "Excellent", sortOrder: 1, tooltipText: "Manufacturing Engineering quality score", drillthroughPage: "", selectionId: makeId() },
                    { sectionName: "Quality", gaugeTitle: "Section Head Quality", score: 45, target: 70, status: "Needs Improvement", sortOrder: 2, tooltipText: "Section head audit score", drillthroughPage: "", selectionId: makeId() },
                    { sectionName: "Quality", gaugeTitle: "Backdoor Quality", score: 63, target: 75, status: "Needs Improvement", sortOrder: 3, tooltipText: "Back-end quality gate compliance", drillthroughPage: "", selectionId: makeId() },
                    { sectionName: "Quality", gaugeTitle: "ASM Quality", score: 99, target: 90, status: "Excellent", sortOrder: 4, tooltipText: "Assembly quality score", drillthroughPage: "", selectionId: makeId() }
                ]
            },
            {
                name: "SWC",
                icon: "⚙️",
                gauges: [
                    { sectionName: "SWC", gaugeTitle: "ME SWC", score: 81, target: 80, status: "Good", sortOrder: 1, tooltipText: "Software compliance metric", drillthroughPage: "", selectionId: makeId() },
                    { sectionName: "SWC", gaugeTitle: "Section Head SWC", score: 73, target: 75, status: "Good", sortOrder: 2, tooltipText: "SWC section head review", drillthroughPage: "", selectionId: makeId() }
                ]
            }
        ];
    }

    // ─── Enumerate formatting pane objects ────────────────────────────────────
    public enumerateObjectInstances(options: powerbi.EnumerateVisualObjectInstancesOptions): powerbi.VisualObjectInstanceEnumeration {
        const settings: VisualSettings = this.settings || new VisualSettings();
        const objectName = options.objectName;
        const objectValue = (settings as any)[objectName];

        if (objectValue && typeof objectValue === "object") {
            return {
                instances: [
                    {
                        objectName,
                        selector: null,
                        properties: { ...objectValue }
                    }
                ]
            };
        }

        return [];
    }
}