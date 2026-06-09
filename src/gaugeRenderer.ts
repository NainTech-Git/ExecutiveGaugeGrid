/*
 * Executive Gauge Grid - Gauge Renderer (Plugin-based D3 engine)
 * NainTech 2025
 */

"use strict";

import * as d3 from "d3";
import { VisualSettings } from "./settings";
import { GaugeRenderConfig } from "./interfaces";

// ─── Base Plugin Interface ───────────────────────────────────────────────────
export interface IGaugePlugin {
    type: string;
    render(container: d3.Selection<SVGGElement, unknown, null, undefined>, config: GaugeRenderConfig, settings: VisualSettings, gaugeId: string): void;
}

// ─── Plugin Registry ─────────────────────────────────────────────────────────
const _plugins: Map<string, IGaugePlugin> = new Map();

export function registerGaugePlugin(plugin: IGaugePlugin): void {
    _plugins.set(plugin.type, plugin);
}

export function getGaugePlugin(type: string): IGaugePlugin {
    return _plugins.get(type) || _plugins.get("speedometer");
}

// ─── Utility Functions ────────────────────────────────────────────────────────
export function getThresholdColor(value: number, settings: VisualSettings): string {
    const { threshold1Value, threshold1Color, threshold2Value, threshold2Color, threshold3Color } = settings.thresholds;
    if (value <= threshold1Value) return threshold1Color;
    if (value <= threshold2Value) return threshold2Color;
    return threshold3Color;
}

export function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
    const rad = (angleDeg - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
    const s = polarToCartesian(cx, cy, r, startDeg);
    const e = polarToCartesian(cx, cy, r, endDeg);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

// ─── Speedometer Plugin ────────────────────────────────────────────────────────
class SpeedometerPlugin implements IGaugePlugin {
    type = "speedometer";

    render(g: d3.Selection<SVGGElement, unknown, null, undefined>, config: GaugeRenderConfig, settings: VisualSettings, gaugeId: string): void {
        const { cx, cy, radius, value, target, minVal, maxVal, startAngle, endAngle } = config;
        const totalAngle = endAngle - startAngle;
        const valueRatio = Math.max(0, Math.min(1, (value - minVal) / (maxVal - minVal)));
        const targetRatio = Math.max(0, Math.min(1, (target - minVal) / (maxVal - minVal)));
        const valueAngle = startAngle + valueRatio * totalAngle;
        const targetAngle = startAngle + targetRatio * totalAngle;
        const arcThickness = settings.gaugeStyle.arcThickness;
        const color = getThresholdColor(value, settings);
        const uniqueId = `gauge-${gaugeId}`;

        // ── Defs ──
        const defs = g.append("defs");

        // Glow filter
        if (settings.gaugeStyle.showGlow) {
            const filter = defs.append("filter").attr("id", `glow-${uniqueId}`);
            filter.append("feGaussianBlur").attr("stdDeviation", settings.gaugeStyle.arcGlowIntensity).attr("result", "coloredBlur");
            const merge = filter.append("feMerge");
            merge.append("feMergeNode").attr("in", "coloredBlur");
            merge.append("feMergeNode").attr("in", "SourceGraphic");
        }

        // ── Background arc (track) ──
        const bgArcPath = describeArc(cx, cy, radius, startAngle, endAngle);
        g.append("path")
            .attr("d", bgArcPath)
            .attr("fill", "none")
            .attr("stroke", "rgba(255,255,255,0.07)")
            .attr("stroke-width", arcThickness)
            .attr("stroke-linecap", "round");

        // ── Colored value arc (segmented: below threshold in red, rest grey) ──
        // Actually paint the arc in the threshold color
        const valueArcPath = describeArc(cx, cy, radius, startAngle, valueAngle);
        const valueArcEl = g.append("path")
            .attr("d", valueArcPath)
            .attr("fill", "none")
            .attr("stroke", color)
            .attr("stroke-width", arcThickness)
            .attr("stroke-linecap", "round");

        if (settings.gaugeStyle.showGlow) {
            valueArcEl.attr("filter", `url(#glow-${uniqueId})`);
        }

        // ── Tick marks ──
        if (settings.scale.showTicks) {
            const majorTicks = settings.scale.tickCount;
            for (let i = 0; i <= majorTicks; i++) {
                const tickAngle = startAngle + (i / majorTicks) * totalAngle;
                const innerR = radius - arcThickness / 2 - 3;
                const outerR = radius + arcThickness / 2 + 2;
                const p1 = polarToCartesian(cx, cy, innerR, tickAngle);
                const p2 = polarToCartesian(cx, cy, outerR, tickAngle);
                g.append("line")
                    .attr("x1", p1.x).attr("y1", p1.y)
                    .attr("x2", p2.x).attr("y2", p2.y)
                    .attr("stroke", settings.scale.majorTickColor)
                    .attr("stroke-width", 1.5);

                // Minor ticks between major
                if (i < majorTicks) {
                    for (let j = 1; j < 4; j++) {
                        const minorAngle = startAngle + ((i + j / 4) / majorTicks) * totalAngle;
                        const mp1 = polarToCartesian(cx, cy, radius - arcThickness / 2 - 1, minorAngle);
                        const mp2 = polarToCartesian(cx, cy, radius + arcThickness / 2, minorAngle);
                        g.append("line")
                            .attr("x1", mp1.x).attr("y1", mp1.y)
                            .attr("x2", mp2.x).attr("y2", mp2.y)
                            .attr("stroke", settings.scale.minorTickColor)
                            .attr("stroke-width", 0.8);
                    }
                }
            }
        }

        // ── Scale labels ──
        if (settings.scale.showLabels) {
            const labelCount = settings.scale.tickCount;
            for (let i = 0; i <= labelCount; i++) {
                const labelAngle = startAngle + (i / labelCount) * totalAngle;
                const labelR = radius - arcThickness / 2 - 12;
                const pos = polarToCartesian(cx, cy, labelR, labelAngle);
                const labelVal = Math.round(minVal + (i / labelCount) * (maxVal - minVal));
                g.append("text")
                    .attr("x", pos.x)
                    .attr("y", pos.y)
                    .attr("text-anchor", "middle")
                    .attr("dominant-baseline", "middle")
                    .attr("fill", settings.scale.labelColor)
                    .attr("font-size", `${settings.scale.labelSize}px`)
                    .attr("font-family", "Segoe UI, sans-serif")
                    .text(labelVal.toString());
            }
        }

        // ── Target line ──
        if (settings.interactions.showTargetLine && target > 0) {
            const tp1 = polarToCartesian(cx, cy, radius - arcThickness, targetAngle);
            const tp2 = polarToCartesian(cx, cy, radius + arcThickness * 0.3, targetAngle);
            g.append("line")
                .attr("x1", tp1.x).attr("y1", tp1.y)
                .attr("x2", tp2.x).attr("y2", tp2.y)
                .attr("stroke", "#64B5F6")
                .attr("stroke-width", 2)
                .attr("stroke-dasharray", "none");
        }

        // ── Needle ──
        const needleGroup = g.append("g")
            .attr("class", "needle-group")
            .attr("id", `needle-${uniqueId}`);

        this._drawNeedle(needleGroup, cx, cy, radius, settings, startAngle);

        // Animate if enabled
        if (settings.needle.enableAnimation) {
            const startNeedleAngle = startAngle;
            const targetNeedleAngle = valueAngle;

            needleGroup.attr("transform", `rotate(${startNeedleAngle}, ${cx}, ${cy})`);

            setTimeout(() => {
                const needle = d3.select(`#needle-${uniqueId}`);
                needle.transition()
                    .duration(settings.needle.animationSpeed)
                    .ease(d3.easeCubicOut)
                    .attrTween("transform", () => {
                        const interp = d3.interpolate(startNeedleAngle, targetNeedleAngle);
                        return (t: number) => `rotate(${interp(t)}, ${cx}, ${cy})`;
                    });
            }, 50);
        } else {
            needleGroup.attr("transform", `rotate(${valueAngle}, ${cx}, ${cy})`);
        }
        // ── Center hub ──
        g.append("circle")
            .attr("cx", cx).attr("cy", cy)
            .attr("r", 5)
            .attr("fill", settings.needle.color)
            .attr("filter", settings.gaugeStyle.showGlow ? `url(#glow-${uniqueId})` : null);

        // ── Value label ──
        const dec = 0;
        const prefix = settings.kpiValue.prefix || "";
        const suffix = settings.kpiValue.suffix !== undefined ? settings.kpiValue.suffix : "%";
        const displayVal = `${prefix}${value.toFixed(dec)}${suffix}`;

        g.append("text")
            .attr("x", cx)
            .attr("y", cy + radius * 0.42)
            .attr("text-anchor", "middle")
            .attr("dominant-baseline", "middle")
            .attr("fill", settings.kpiValue.color)
            .attr("font-size", `${settings.kpiValue.fontSize}px`)
            .attr("font-weight", settings.kpiValue.fontWeight)
            .attr("font-family", settings.kpiValue.fontFamily || "Segoe UI, sans-serif")
            .text(displayVal);
    }

    private _drawNeedle(
        g: d3.Selection<SVGGElement, unknown, null, undefined>,
        cx: number, cy: number, radius: number,
        settings: VisualSettings,
        startAngle: number
    ): void {
         const needleLen = (settings.needle.length / 100) * radius;
    const needleWidth = settings.needle.width;
    const color = settings.needle.color;
    const shape = settings.needle.shape;

        if (shape === "arrow") {
        g.append("polygon")
            .attr("points", `${cx},${cy - needleLen} ${cx - needleWidth * 3},${cy + 8} ${cx + needleWidth * 3},${cy + 8}`)
            .attr("fill", color);
            // NO transform here
    } else if (shape === "minimal") {
        g.append("line")
            .attr("x1", cx).attr("y1", cy - needleLen)
            .attr("x2", cx).attr("y2", cy + 10)
            .attr("stroke", color)
            .attr("stroke-width", 1);
            // NO transform here
    } else if (shape === "modern") {
        const path = `M ${cx} ${cy - needleLen} L ${cx - needleWidth} ${cy} L ${cx} ${cy + 8} L ${cx + needleWidth} ${cy} Z`;
        g.append("path")
            .attr("d", path)
            .attr("fill", color);
            // NO transform here
    } else {
        g.append("line")
            .attr("x1", cx).attr("y1", cy - needleLen)
            .attr("x2", cx).attr("y2", cy + 12)
            .attr("stroke", color)
            .attr("stroke-width", needleWidth)
            .attr("stroke-linecap", "round");
            // NO transform here
    }
    }
}

// ─── Arc Plugin ───────────────────────────────────────────────────────────────
class ArcPlugin implements IGaugePlugin {
    type = "arc";

    render(g: d3.Selection<SVGGElement, unknown, null, undefined>, config: GaugeRenderConfig, settings: VisualSettings, gaugeId: string): void {
        const { cx, cy, radius, value, minVal, maxVal, startAngle, endAngle } = config;
        const totalAngle = endAngle - startAngle;
        const valueRatio = Math.max(0, Math.min(1, (value - minVal) / (maxVal - minVal)));
        const valueAngle = startAngle + valueRatio * totalAngle;
        const arcThickness = settings.gaugeStyle.arcThickness;
        const color = getThresholdColor(value, settings);
        const uniqueId = `gauge-arc-${gaugeId}`;

        const defs = g.append("defs");
        if (settings.gaugeStyle.showGlow) {
            const filter = defs.append("filter").attr("id", `glow-${uniqueId}`);
            filter.append("feGaussianBlur").attr("stdDeviation", settings.gaugeStyle.arcGlowIntensity).attr("result", "coloredBlur");
            const merge = filter.append("feMerge");
            merge.append("feMergeNode").attr("in", "coloredBlur");
            merge.append("feMergeNode").attr("in", "SourceGraphic");
        }

        // Background
        g.append("path").attr("d", describeArc(cx, cy, radius, startAngle, endAngle))
            .attr("fill", "none").attr("stroke", "rgba(255,255,255,0.07)").attr("stroke-width", arcThickness);

        // Value
        const arcEl = g.append("path").attr("d", describeArc(cx, cy, radius, startAngle, valueAngle))
            .attr("fill", "none").attr("stroke", color).attr("stroke-width", arcThickness).attr("stroke-linecap", "round");

        if (settings.gaugeStyle.showGlow) arcEl.attr("filter", `url(#glow-${uniqueId})`);

        const dec = 0;
        const suffix = settings.kpiValue.suffix !== undefined ? settings.kpiValue.suffix : "%";
        g.append("text").attr("x", cx).attr("y", cy)
            .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
            .attr("fill", settings.kpiValue.color)
            .attr("font-size", `${settings.kpiValue.fontSize}px`)
            .attr("font-weight", settings.kpiValue.fontWeight)
            .attr("font-family", "Segoe UI, sans-serif")
            .text(`${value.toFixed(dec)}${suffix}`);
    }
}

// ─── Modern Ring Plugin ───────────────────────────────────────────────────────
class ModernRingPlugin implements IGaugePlugin {
    type = "modernRing";

    render(g: d3.Selection<SVGGElement, unknown, null, undefined>, config: GaugeRenderConfig, settings: VisualSettings, gaugeId: string): void {
        const { cx, cy, radius, value, minVal, maxVal } = config;
        const valueRatio = Math.max(0, Math.min(1, (value - minVal) / (maxVal - minVal)));
        const circumference = 2 * Math.PI * radius;
        const strokeDash = valueRatio * circumference;
        const color = getThresholdColor(value, settings);
        const arcThickness = settings.gaugeStyle.arcThickness;
        const uniqueId = `ring-${gaugeId}`;

        const defs = g.append("defs");
        const grad = defs.append("linearGradient").attr("id", `grad-${uniqueId}`).attr("gradientUnits", "userSpaceOnUse")
            .attr("x1", cx - radius).attr("y1", cy).attr("x2", cx + radius).attr("y2", cy);
        grad.append("stop").attr("offset", "0%").attr("stop-color", color).attr("stop-opacity", 0.4);
        grad.append("stop").attr("offset", "100%").attr("stop-color", color);

        // Background ring
        g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", radius)
            .attr("fill", "none").attr("stroke", "rgba(255,255,255,0.07)").attr("stroke-width", arcThickness);

        // Value ring
        const ringEl = g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", radius)
            .attr("fill", "none").attr("stroke", `url(#grad-${uniqueId})`).attr("stroke-width", arcThickness)
            .attr("stroke-dasharray", `${strokeDash} ${circumference - strokeDash}`)
            .attr("stroke-dashoffset", circumference * 0.25)
            .attr("stroke-linecap", "round")
            .attr("transform", `rotate(-90, ${cx}, ${cy})`);

        const dec = 0;
        const suffix = settings.kpiValue.suffix !== undefined ? settings.kpiValue.suffix : "%";
        g.append("text").attr("x", cx).attr("y", cy - 6)
            .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
            .attr("fill", settings.kpiValue.color)
            .attr("font-size", `${settings.kpiValue.fontSize}px`)
            .attr("font-weight", settings.kpiValue.fontWeight)
            .attr("font-family", "Segoe UI, sans-serif")
            .text(`${value.toFixed(dec)}${suffix}`);

        // Small label below
        g.append("text").attr("x", cx).attr("y", cy + settings.kpiValue.fontSize * 0.9)
            .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
            .attr("fill", "rgba(255,255,255,0.4)").attr("font-size", "9px")
            .attr("font-family", "Segoe UI, sans-serif")
            .text("score");
    }
}

// ─── Register default plugins ─────────────────────────────────────────────────
registerGaugePlugin(new SpeedometerPlugin());
registerGaugePlugin(new ArcPlugin());
registerGaugePlugin(new ModernRingPlugin());
// Arc and halfArc share the same renderer with different angle configs
