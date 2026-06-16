/*
 * Executive Gauge Grid - Settings
 * NainTech 2025
 */

"use strict";

import { dataViewObjectsParser } from "powerbi-visuals-utils-dataviewutils";
import DataViewObjectsParser = dataViewObjectsParser.DataViewObjectsParser;

export class ThemeSettings {
    public preset: string = "executiveDark";
}

export class DashboardBackgroundSettings {
    public backgroundColor: string = "#071A3A";
}

export class SectionContainerSettings {
    public backgroundColor: string = "#0A2147";
    public borderColor: string = "#1E88FF";
    public borderWidth: number = 1;
    public borderRadius: number = 16;
    public shadowColor: string = "rgba(30,136,255,0.15)";
    public shadowBlur: number = 20;
    public padding: number = 16;
    public margin: number = 0;
}

export class SectionHeaderSettings {
    public backgroundColor: string = "transparent";
    public fontColor: string = "#FFFFFF";
    public fontSize: number = 14;
    public fontWeight: string = "700";
    public alignment: string = "left";
    public showIcons: boolean = true;
    public accentLineColor: string = "#1E88FF";
    public accentLineThickness: number = 4;
    public iconUrl: string = "";
    public iconSize: number = 18;
    public titleOverride: string = "";
}

export class GaugeCardSettings {
    public backgroundColor: string = "#071A3A";
    public borderColor: string = "rgba(30,136,255,0.3)";
    public borderWidth: number = 1;
    public borderRadius: number = 12;
    public padding: number = 12;
    public gap: number = 12;
    public hoverScale: number = 1.02;
    public hoverShadow: boolean = true;
}

export class GaugeStyleSettings {
    public gaugeType: string = "speedometer";
    public arcThickness: number = 14;
    public arcGlowIntensity: number = 8;
    public showGlow: boolean = true;
}

export class ThresholdSettings {
    public threshold1Value: number = 69;
    public threshold1Color: string = "#F44336";
    public threshold2Value: number = 84;
    public threshold2Color: string = "#FF9800";
    public threshold3Color: string = "#4CAF50";
}

export class NeedleSettings {
    public color: string = "#FFFFFF";
    public width: number = 2;
    public length: number = 85;
    public shape: string = "classic";
    public animationSpeed: number = 1200;
    public enableAnimation: boolean = true;
}

export class ScaleSettings {
    public minValue: number = 0;
    public maxValue: number = 100;
    public tickCount: number = 5;
    public majorTickColor: string = "rgba(255,255,255,0.7)";
    public minorTickColor: string = "rgba(255,255,255,0.3)";
    public labelColor: string = "rgba(255,255,255,0.6)";
    public labelSize: number = 9;
    public showLabels: boolean = true;
    public showTicks: boolean = true;
}

export class KpiValueSettings {
    public fontFamily: string = "Segoe UI";
    public fontSize: number = 18;
    public fontWeight: string = "800";
    public color: string = "#FFFFFF";
    public decimalPlaces: number = 0;
    public prefix: string = "";
    public suffix: string = "%";
}

export class GaugeTitleSettings {
    public fontFamily: string = "Segoe UI";
    public fontSize: number = 11;
    public fontWeight: string = "600";
    public color: string = "#CBD5E0";
    public alignment: string = "center";
    public showTitle: boolean = true;
}

export class StatusPillSettings {
    public show: boolean = true;
    public excellentColor: string = "#48C774";
    public goodColor: string = "#FFB800";
    public needsImprovementColor: string = "#FF4848";
    public borderRadius: number = 10;
    public fontSize: number = 9;
}

export class InfoButtonSettings {
    public show: boolean = true;
    public iconSize: number = 22;
    public iconColor: string = "#1E88FF";
    public bubbleBackground: string = "rgba(30,136,255,0.2)";
    public bubbleBorderWidth: number = 1;
    public glowIntensity: number = 8;
    public tooltipBackground: string = "#0A1628";
    public tooltipTextColor: string = "#CBD5E0";
}
export class LayoutSettings {
    public autoLayout: boolean = true;
    public columns: number = 2;
    public minCardWidth: number = 140;
    public maxCardWidth: number = 280;
    public rowGap: number = 12;
    public columnGap: number = 12;
    public sectionGap: number = 16;
}

export class EffectsSettings {
    public glassmorphism: boolean = false;
    public neonGlow: boolean = true;
    public pulseEffect: boolean = false;
    public borderGlow: boolean = false;
    public hoverAnimation: boolean = true;
}

export class InteractionsSettings {
    public enableDrillthrough: boolean = true;
    public enableCrossFilter: boolean = true;
    public showTargetLine: boolean = true;
}

export class VisualSettings extends DataViewObjectsParser {
    public theme: ThemeSettings = new ThemeSettings();
    public dashboardBackground: DashboardBackgroundSettings = new DashboardBackgroundSettings();
    public sectionContainer: SectionContainerSettings = new SectionContainerSettings();
    public sectionHeader: SectionHeaderSettings = new SectionHeaderSettings();
    public gaugeCard: GaugeCardSettings = new GaugeCardSettings();
    public gaugeStyle: GaugeStyleSettings = new GaugeStyleSettings();
    public thresholds: ThresholdSettings = new ThresholdSettings();
    public needle: NeedleSettings = new NeedleSettings();
    public scale: ScaleSettings = new ScaleSettings();
    public kpiValue: KpiValueSettings = new KpiValueSettings();
    public gaugeTitle: GaugeTitleSettings = new GaugeTitleSettings();
    public statusPill: StatusPillSettings = new StatusPillSettings();
    public infoButton: InfoButtonSettings = new InfoButtonSettings();
    public layout: LayoutSettings = new LayoutSettings();
    public effects: EffectsSettings = new EffectsSettings();
    public interactions: InteractionsSettings = new InteractionsSettings();
}
