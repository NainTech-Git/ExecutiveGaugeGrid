/*
 * Executive Gauge Grid - Data Parser
 * NainTech 2025
 */

"use strict";

import powerbi from "powerbi-visuals-api";
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import DataView = powerbi.DataView;
import { GaugeDataPoint, SectionData } from "./interfaces";

const SECTION_ICONS: { [key: string]: string } = {
    quality: "🎯",
    swc: "⚙️",
    "on time": "⏱️",
    "on-time": "⏱️",
    qc: "✅",
    sales: "📈",
    production: "🏭",
    safety: "🛡️",
    delivery: "🚚",
    finance: "💰",
    operations: "🔧",
    default: "📊"
};

function getSectionIcon(name: string): string {
    const key = name.toLowerCase();
    for (const k in SECTION_ICONS) {
        if (key.includes(k)) return SECTION_ICONS[k];
    }
    return SECTION_ICONS.default;
}

export function parseDataView(dataView: DataView, host: IVisualHost): SectionData[] {
    if (!dataView || !dataView.table || !dataView.table.rows) {
        return [];
    }

    const table = dataView.table;
    const columns = table.columns;

    // Find column indices by role
    function colIndex(role: string): number {
        return columns.findIndex(c => c.roles && c.roles[role]);
    }

    const sectionIdx = colIndex("sectionName");
    const titleIdx = colIndex("gaugeTitle");
    const scoreIdx = colIndex("score");
    const targetIdx = colIndex("target");
    const statusIdx = colIndex("status");
    const sortIdx = colIndex("sortOrder");
    const tooltipIdx = colIndex("tooltipText");
    const drillthroughIdx = colIndex("drillthroughPage");

    const sectionMap: Map<string, SectionData> = new Map();

    table.rows.forEach((row, rowIndex) => {
        const sectionName = sectionIdx >= 0 && row[sectionIdx] != null ? String(row[sectionIdx]) : "Default";
        const gaugeTitle = titleIdx >= 0 && row[titleIdx] != null ? String(row[titleIdx]) : `Gauge ${rowIndex + 1}`;
        const score = scoreIdx >= 0 && row[scoreIdx] != null ? Number(row[scoreIdx]) : 0;
        const target = targetIdx >= 0 && row[targetIdx] != null ? Number(row[targetIdx]) : 0;
        const status = statusIdx >= 0 && row[statusIdx] != null ? String(row[statusIdx]) : deriveStatus(score);
        const sortOrder = sortIdx >= 0 && row[sortIdx] != null ? Number(row[sortIdx]) : rowIndex;
        const tooltipText = tooltipIdx >= 0 && row[tooltipIdx] != null ? String(row[tooltipIdx]) : "";
        const drillthroughPage = drillthroughIdx >= 0 && row[drillthroughIdx] != null ? String(row[drillthroughIdx]) : "";

        // Build selection id
        const selectionId = host.createSelectionIdBuilder()
            .withTable(table, rowIndex)
            .createSelectionId();

        const dataPoint: GaugeDataPoint = {
            sectionName,
            gaugeTitle,
            score: Math.max(0, Math.min(100, score)),
            target: Math.max(0, Math.min(100, target)),
            status,
            sortOrder,
            tooltipText,
            drillthroughPage,
            selectionId
        };

        if (!sectionMap.has(sectionName)) {
            sectionMap.set(sectionName, {
                name: sectionName,
                gauges: [],
                icon: getSectionIcon(sectionName)
            });
        }

        sectionMap.get(sectionName).gauges.push(dataPoint);
    });

    // Sort gauges within each section
    sectionMap.forEach(section => {
        section.gauges.sort((a, b) => a.sortOrder - b.sortOrder);
    });

    return Array.from(sectionMap.values());
}

function deriveStatus(score: number): string {
    if (score >= 85) return "Excellent";
    if (score >= 70) return "Good";
    return "Needs Improvement";
}

export function getGridColumns(gaugeCount: number, autoLayout: boolean, manualColumns: number): number {
    if (!autoLayout) return Math.max(1, manualColumns);
    if (gaugeCount === 1) return 1;
    if (gaugeCount === 2) return 2;
    if (gaugeCount <= 4) return 2;
    if (gaugeCount <= 6) return 3;
    return Math.min(4, Math.ceil(Math.sqrt(gaugeCount)));
}
