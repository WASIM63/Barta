import React from "react";
import { useThemeStore } from "../store/useThemeStore";
import { PaletteIcon, Check } from "lucide-react";
import { THEMES } from "../constants/index";

const ThemeSelector = () => {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="dropdown dropdown-end">
      {/* Trigger Button */}
      <button
        className="btn btn-ghost btn-circle"
        tabIndex={0}
        title="Select Theme"
      >
        <PaletteIcon className="size-6 text-base-content opacity-70 hover:opacity-100 transition-opacity" />
      </button>

      {/* Dropdown Menu */}
      <div
        tabIndex={0}
        className="dropdown-content mt-3 p-3 shadow-lg bg-base-100 rounded-2xl w-60 max-h-96 overflow-y-auto border border-base-300"
      >
        <h3 className="text-sm font-semibold text-base-content mb-2 opacity-70">
          Choose a Theme
        </h3>
        <div className="flex flex-col gap-1">
          {THEMES.map((themeOption) => {
            const isActive = theme === themeOption.name;
            return (
              <button
                key={themeOption.name}
                className={`w-full px-3 py-2 rounded-lg flex items-center justify-between hover:bg-base-content/5 transition-colors ${
                  isActive ? "bg-primary/10" : ""
                }`}
                onClick={() => setTheme(themeOption.name)}
              >
                {/* Left side: Theme name + colors */}
                <div className="flex items-center gap-3">
                  <PaletteIcon
                    className={`size-5 ${
                      isActive
                        ? "text-primary"
                        : "text-base-content opacity-60"
                    }`}
                  />
                  <span
                    className={`text-sm ${
                      isActive ? "text-primary font-medium" : "text-base-content"
                    }`}
                  >
                    {themeOption.label}
                  </span>
                </div>

                {/* Right side: Color preview or checkmark */}
                <div className="flex items-center gap-1">
                  {themeOption.colors.slice(0, 3).map((color) => (
                    <span
                      key={color}
                      className="w-4 h-4 rounded-full border border-base-200"
                      style={{ backgroundColor: color }}
                    ></span>
                  ))}
                  {isActive && (
                    <Check className="size-4 text-primary ml-1" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ThemeSelector;
