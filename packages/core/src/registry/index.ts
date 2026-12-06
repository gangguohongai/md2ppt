import type { LayoutPlugin, ThemePlugin } from '../ast/types.js';

export class LayoutRegistry {
  private readonly layouts = new Map<string, LayoutPlugin>();

  register(layout: LayoutPlugin): void {
    this.layouts.set(layout.name, layout);
  }

  registerAll(layouts: LayoutPlugin[]): void {
    for (const layout of layouts) {
      this.register(layout);
    }
  }

  get(name: string): LayoutPlugin | undefined {
    return this.layouts.get(name);
  }

  list(): LayoutPlugin[] {
    return Array.from(this.layouts.values());
  }
}

export class ThemeRegistry {
  private readonly themes = new Map<string, ThemePlugin>();

  register(theme: ThemePlugin): void {
    this.themes.set(theme.name, theme);
  }

  registerAll(themes: ThemePlugin[]): void {
    for (const theme of themes) {
      this.register(theme);
    }
  }

  get(name: string): ThemePlugin | undefined {
    return this.themes.get(name);
  }

  list(): ThemePlugin[] {
    return Array.from(this.themes.values());
  }
}
