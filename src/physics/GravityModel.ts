import {
  GRAVITY_PRESETS,
  type GravityPreset,
  type GravityPresetId,
} from "../data/gravityPresets";

export class GravityModel {
  private selected: GravityPreset;

  public constructor(initialId: GravityPresetId = "earth") {
    this.selected = this.findPreset(initialId);
  }

  public select(id: GravityPresetId): GravityPreset {
    this.selected = this.findPreset(id);
    return this.selected;
  }

  public get current(): GravityPreset {
    return this.selected;
  }

  public get presets(): readonly GravityPreset[] {
    return GRAVITY_PRESETS;
  }

  private findPreset(id: GravityPresetId): GravityPreset {
    return GRAVITY_PRESETS.find((preset) => preset.id === id) ?? GRAVITY_PRESETS[0];
  }
}
