import React from 'react';
import { TargetAudience, StylePreset } from '../types';
import { AUDIENCE_PRESETS } from '../constants';

interface ControlsProps {
  audience: TargetAudience;
  setAudience: (audience: TargetAudience) => void;
  selectedPaletteIndex: number;
  setSelectedPaletteIndex: (index: number) => void;
  selectedFontIndex: number;
  setSelectedFontIndex: (index: number) => void;
}

const Controls: React.FC<ControlsProps> = ({
  audience,
  setAudience,
  selectedPaletteIndex,
  setSelectedPaletteIndex,
  selectedFontIndex,
  setSelectedFontIndex,
}) => {
  const preset: StylePreset = AUDIENCE_PRESETS[audience];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(TargetAudience).map((aud) => (
            <button
              key={aud}
              onClick={() => setAudience(aud)}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                audience === aud
                  ? 'bg-indigo-600 text-white shadow-sm ring-indigo-500'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {aud}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Color Palette</label>
        <div className="flex space-x-2">
          {preset.palettes.map((palette, index) => (
            <div key={palette.name} className="text-center">
              <button
                onClick={() => setSelectedPaletteIndex(index)}
                className={`w-16 h-10 rounded-md flex overflow-hidden border-2 ${
                  selectedPaletteIndex === index ? 'border-indigo-600' : 'border-transparent'
                }`}
              >
                <span className="w-1/3 h-full" style={{ backgroundColor: palette.header }}></span>
                <span className="w-1/3 h-full" style={{ backgroundColor: palette.title }}></span>
                <span className="w-1/3 h-full" style={{ backgroundColor: palette.accent }}></span>
              </button>
              <span className="text-xs text-gray-500 mt-1">{palette.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Typography</label>
        <div className="flex space-x-2">
          {preset.fonts.map((font, index) => (
            <button
              key={font.name}
              onClick={() => setSelectedFontIndex(index)}
              className={`px-4 py-2 rounded-md border text-sm transition-colors ${
                selectedFontIndex === index
                  ? 'bg-indigo-100 border-indigo-500 text-indigo-800'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className={font.title}>Aa</span> {font.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Controls;
