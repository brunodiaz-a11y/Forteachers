import { TargetAudience, StylePreset, ColorPalette, FontConfig } from './types';
import React from 'react';

// FIX: Replaced JSX with React.createElement to be valid in a .ts file.
const KidsDecorations: React.FC<{ color: string }> = ({ color }) => (
  React.createElement(React.Fragment, null,
    React.createElement('div', { className: "absolute top-1/4 left-4 text-2xl opacity-30", style: { color } }, String.fromCodePoint(10022)),
    React.createElement('div', { className: "absolute top-1/2 right-8 text-4xl opacity-30", style: { color } }, String.fromCodePoint(10031)),
    React.createElement('div', { className: "absolute bottom-1/4 left-8 text-3xl opacity-30", style: { color } }, String.fromCodePoint(10026)),
    React.createElement('div', { className: "absolute bottom-16 right-16 text-2xl opacity-30", style: { color } }, String.fromCodePoint(10023))
  )
);

// FIX: Replaced JSX with React.createElement to be valid in a .ts file.
const TeensDecorations: React.FC<{ color: string }> = ({ color }) => (
  React.createElement(React.Fragment, null,
    React.createElement('div', { className: "absolute top-24 left-0 w-1.5 h-32 opacity-50", style: { backgroundColor: color } }),
    React.createElement('div', { className: "absolute bottom-24 right-0 w-24 h-1.5 opacity-50", style: { backgroundColor: color } }),
    React.createElement('div', { className: "absolute top-1/2 right-8 w-12 h-12 border-2 opacity-30", style: { borderColor: color } })
  )
);


const kidsPalettes: ColorPalette[] = [
  { name: 'Playful', header: '#FFC3A0', footer: '#FFC3A0', title: '#E56B6F', text: '#3D405B', background: '#FFFFFF', accent: '#81B29A' },
  { name: 'Ocean', header: '#A2D2FF', footer: '#A2D2FF', title: '#0077B6', text: '#023E8A', background: '#FFFFFF', accent: '#FFD166' },
  { name: 'Sunny Day', header: '#FFECB3', footer: '#FFECB3', title: '#FFA000', text: '#4E342E', background: '#FFF8E1', accent: '#8BC34A' },
  { name: 'Candy', header: '#F8BBD0', footer: '#F8BBD0', title: '#D81B60', text: '#3E2723', background: '#FFFFFF', accent: '#AED581' },
  { name: 'Forest', header: '#A5D6A7', footer: '#A5D6A7', title: '#388E3C', text: '#3E2723', background: '#F1F8E9', accent: '#FFB74D' },
  { name: 'Cosmic', header: '#C5CAE9', footer: '#C5CAE9', title: '#3F51B5', text: '#212121', background: '#FFFFFF', accent: '#FFEB3B' },
  { name: 'Dinosaur', header: '#BFD8B8', footer: '#BFD8B8', title: '#556B2F', text: '#4F4F4F', background: '#FCFFF5', accent: '#E9AFA3' },
  { name: 'Unicorn', header: '#E1BEE7', footer: '#E1BEE7', title: '#8E24AA', text: '#4A148C', background: '#FFFFFF', accent: '#B2EBF2' },
  { name: 'Rainbow', header: '#FFADAD', footer: '#FFADAD', title: '#E07A5F', text: '#3D4D5B', background: '#FDFFB6', accent: '#CAFFBF' },
  { name: 'Superhero', header: '#F44336', footer: '#2196F3', title: '#FFEB3B', text: '#212121', background: '#FFFFFF', accent: '#4CAF50' },
];
const kidsFonts: FontConfig[] = [
  { name: 'Fun', title: 'font-comic-sans', heading: 'font-montserrat', body: 'font-lato' },
  { name: 'Bold', title: 'font-montserrat', heading: 'font-roboto', body: 'font-roboto' },
  { name: 'Chalk', title: 'font-comic-sans', heading: 'font-lato', body: 'font-lato' },
  { name: 'Storybook', title: 'font-playfair', heading: 'font-montserrat', body: 'font-lato' },
  { name: 'Rounded', title: 'font-montserrat', heading: 'font-lato', body: 'font-roboto' },
  { name: 'Neat', title: 'font-roboto', heading: 'font-montserrat', body: 'font-lato' },
  { name: 'Bouncy', title: 'font-comic-sans', heading: 'font-montserrat', body: 'font-roboto' },
  { name: 'Simple', title: 'font-lato', heading: 'font-lato', body: 'font-lato' },
];

const teensPalettes: ColorPalette[] = [
  { name: 'Modern', header: '#D8D8D8', footer: '#D8D8D8', title: '#333333', text: '#555555', background: '#FFFFFF', accent: '#5A9BD5' },
  { name: 'Vibrant', header: '#F9C80E', footer: '#F9C80E', title: '#3D3D3D', text: '#4A4A4A', background: '#FFFFFF', accent: '#F86624' },
  { name: 'Retro Wave', header: '#2C003E', footer: '#2C003E', title: '#00F0FF', text: '#F0F0F0', background: '#1A0024', accent: '#FF00C7' },
  { name: 'Skate Park', header: '#CFD8DC', footer: '#CFD8DC', title: '#FF3D00', text: '#263238', background: '#FFFFFF', accent: '#00E676' },
  { name: 'Muted', header: '#E0E0E0', footer: '#E0E0E0', title: '#616161', text: '#424242', background: '#F5F5F5', accent: '#A1887F' },
  { name: 'Graphic', header: '#FFEB3B', footer: '#212121', title: '#212121', text: '#424242', background: '#FFFFFF', accent: '#F44336' },
  { name: 'Grunge', header: '#A1887F', footer: '#A1887F', title: '#D7CCC8', text: '#EFEBE9', background: '#4E342E', accent: '#795548' },
  { name: 'Lo-fi', header: '#BCAAA4', footer: '#BCAAA4', title: '#5D4037', text: '#6D4C41', background: '#EFEBE9', accent: '#8D6E63' },
  { name: 'Indie', header: '#F2DDA4', footer: '#F2DDA4', title: '#C26E60', text: '#3B3530', background: '#F9F5F0', accent: '#8AB0AB' },
  { name: 'Cyberpunk', header: '#7D0AB7', footer: '#7D0AB7', title: '#F2059F', text: '#EBEBEB', background: '#0C0032', accent: '#00E5E5' },
];
const teensFonts: FontConfig[] = [
  { name: 'Sleek', title: 'font-montserrat', heading: 'font-lato', body: 'font-lato' },
  { name: 'Casual', title: 'font-roboto', heading: 'font-roboto', body: 'font-roboto' },
  { name: 'Tech', title: 'font-roboto', heading: 'font-montserrat', body: 'font-lato' },
  { name: 'Urban', title: 'font-montserrat', heading: 'font-roboto', body: 'font-lato' },
  { name: 'Sharp', title: 'font-lato', heading: 'font-montserrat', body: 'font-roboto' },
  { name: 'Clean', title: 'font-montserrat', heading: 'font-lato', body: 'font-roboto' },
  { name: 'Graffiti', title: 'font-montserrat', heading: 'font-roboto', body: 'font-roboto' },
  { name: 'Minimal', title: 'font-lato', heading: 'font-lato', body: 'font-lato' },
];

const adultsPalettes: ColorPalette[] = [
  { name: 'Elegant', header: '#EAEAEA', footer: '#EAEAEA', title: '#2C3E50', text: '#34495E', background: '#FFFFFF', accent: '#95A5A6' },
  { name: 'Professional', header: '#BDC3C7', footer: '#BDC3C7', title: '#2C3E50', text: '#34495E', background: '#FFFFFF', accent: '#7F8C8D' },
  { name: 'Minimalist', header: '#F5F5F5', footer: '#F5F5F5', title: '#212121', text: '#424242', background: '#FFFFFF', accent: '#BDBDBD' },
  { name: 'Nature', header: '#D7CCC8', footer: '#D7CCC8', title: '#4E342E', text: '#5D4037', background: '#F5F5F5', accent: '#8D6E63' },
  { name: 'Dark', header: '#424242', footer: '#424242', title: '#FAFAFA', text: '#E0E0E0', background: '#303030', accent: '#757575' },
  { name: 'Parchment', header: '#F5EFE6', footer: '#F5EFE6', title: '#5D4037', text: '#4E342E', background: '#FFF8E1', accent: '#A1887F' },
  { name: 'Academic', header: '#E8EAF6', footer: '#E8EAF6', title: '#1A237E', text: '#283593', background: '#FFFFFF', accent: '#5C6BC0' },
  { name: 'Blueprint', header: '#B3E5FC', footer: '#B3E5FC', title: '#01579B', text: '#0277BD', background: '#E1F5FE', accent: '#4FC3F7' },
  { name: 'Journal', header: '#E3DACE', footer: '#E3DACE', title: '#5A5A5A', text: '#3B3B3B', background: '#F4F1ED', accent: '#A0A0A0' },
  { name: 'Monochrome', header: '#CCCCCC', footer: '#CCCCCC', title: '#000000', text: '#333333', background: '#FFFFFF', accent: '#777777' },
];
const adultsFonts: FontConfig[] = [
  { name: 'Classic', title: 'font-playfair', heading: 'font-garamond', body: 'font-garamond' },
  { name: 'Formal', title: 'font-lato', heading: 'font-lato', body: 'font-lato' },
  { name: 'Serif Pro', title: 'font-playfair', heading: 'font-playfair', body: 'font-lato' },
  { name: 'Modern', title: 'font-roboto', heading: 'font-montserrat', body: 'font-lato' },
  { name: 'Report', title: 'font-garamond', heading: 'font-lato', body: 'font-lato' },
  { name: 'Bookish', title: 'font-playfair', heading: 'font-garamond', body: 'font-lato' },
  { name: 'Newspaper', title: 'font-playfair', heading: 'font-garamond', body: 'font-garamond' },
  { name: 'Typewriter', title: 'font-roboto', heading: 'font-roboto', body: 'font-roboto' },
];

export const AUDIENCE_PRESETS: Record<TargetAudience, StylePreset> = {
  [TargetAudience.Kids]: {
    decorations: true,
    decorationComponent: KidsDecorations,
    palettes: kidsPalettes,
    fonts: kidsFonts,
  },
  [TargetAudience.Teens]: {
    decorations: true,
    decorationComponent: TeensDecorations,
    palettes: teensPalettes,
    fonts: teensFonts,
  },
  [TargetAudience.Adults]: {
    decorations: false,
    palettes: adultsPalettes,
    fonts: adultsFonts,
  },
};
