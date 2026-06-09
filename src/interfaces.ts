/*
 * Executive Gauge Grid - Interfaces
 * NainTech 2025
 */

"use strict";

export interface GaugeDataPoint {
    sectionName: string;
    gaugeTitle: string;
    score: number;
    target: number;
    status: string;
    sortOrder: number;
    tooltipText: string;
    drillthroughPage: string;
    selectionId: powerbi.visuals.ISelectionId;
    highlighted?: boolean;
}

export interface SectionData {
    name: string;
    gauges: GaugeDataPoint[];
    icon: string;
}

export interface GaugeRenderConfig {
    cx: number;
    cy: number;
    radius: number;
    value: number;
    target: number;
    minVal: number;
    maxVal: number;
    startAngle: number;
    endAngle: number;
}

export interface ThemePreset {
    dashboardBg: string;
    sectionBg: string;
    sectionBorder: string;
    cardBg: string;
    cardBorder: string;
    headerColor: string;
    accentColor: string;
    titleColor: string;
    valueColor: string;
}

export const THEME_PRESETS: { [key: string]: ThemePreset } = {
    executiveDark: {
        dashboardBg: "#071A3A",
        sectionBg: "#0A2147",
        sectionBorder: "#1E88FF",
        cardBg: "#071A3A",
        cardBorder: "rgba(30,136,255,0.3)",
        headerColor: "#FFFFFF",
        accentColor: "#1E88FF",
        titleColor: "#CBD5E0",
        valueColor: "#FFFFFF"
    },
    executiveLight: {
        dashboardBg: "#F0F4FC",
        sectionBg: "#FFFFFF",
        sectionBorder: "#1565C0",
        cardBg: "#F8FAFF",
        cardBorder: "rgba(21,101,192,0.2)",
        headerColor: "#1A237E",
        accentColor: "#1565C0",
        titleColor: "#455A64",
        valueColor: "#1A237E"
    },
    fabricDark: {
        dashboardBg: "#11100F",
        sectionBg: "#201F1E",
        sectionBorder: "#C19C00",
        cardBg: "#292827",
        cardBorder: "rgba(193,156,0,0.3)",
        headerColor: "#FFFFFF",
        accentColor: "#C19C00",
        titleColor: "#C8C6C4",
        valueColor: "#FFFFFF"
    },
    retail: {
        dashboardBg: "#0D0D0D",
        sectionBg: "#1A1A2E",
        sectionBorder: "#E94560",
        cardBg: "#16213E",
        cardBorder: "rgba(233,69,96,0.3)",
        headerColor: "#FFFFFF",
        accentColor: "#E94560",
        titleColor: "#A8B2D8",
        valueColor: "#FFFFFF"
    },
    fmcg: {
        dashboardBg: "#0A1628",
        sectionBg: "#0F2040",
        sectionBorder: "#00D4AA",
        cardBg: "#0A1628",
        cardBorder: "rgba(0,212,170,0.3)",
        headerColor: "#FFFFFF",
        accentColor: "#00D4AA",
        titleColor: "#7ECEC4",
        valueColor: "#FFFFFF"
    }
};

export const SECTION_ICONS: { [key: string]: string } = {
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
