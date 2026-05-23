# 🎨 Civic Connect - Figma Design Handoff Guide

## Overview
This guide helps designers and developers collaborate effectively using the Figma design files for Civic Connect.

---

## 📁 Figma File Structure

### Pages Organization

```
📄 Civic Connect Mobile App
├── 📖 Cover & Overview
├── 🎨 Design System
│   ├── Colors
│   ├── Typography
│   ├── Spacing & Grid
│   ├── Shadows & Elevation
│   ├── Icons
│   └── Illustrations
├── 📦 Components
│   ├── Buttons
│   ├── Input Fields
│   ├── Cards
│   ├── Badges & Tags
│   ├── Modals & Overlays
│   ├── Navigation
│   └── Data Display
├── 📱 Screens - Mobile
│   ├── Authentication Flow
│   │   ├── Login
│   │   ├── Register
│   │   ├── Forgot Password
│   │   └── Reset Password
│   ├── Main App
│   │   ├── Home Dashboard
│   │   ├── Report Issue (Multi-step)
│   │   ├── My Issues List
│   │   ├── Issue Detail
│   │   ├── Map View
│   │   └── Profile
│   └── Secondary Screens
│       ├── Setup Screen
│       ├── Settings
│       ├── Notifications
│       └── Help & Support
├── 🎭 States & Variations
│   ├── Loading States
│   ├── Empty States
│   ├── Error States
│   └── Success States
├── 🎬 Interactions & Animations
│   ├── Button States
│   ├── Transitions
│   └── Micro-interactions
└── 📤 Export Assets
    ├── Icons (@1x, @2x, @3x)
    ├── Illustrations
    ├── App Icon
    └── Splash Screen
```

---

## 🎨 Design Tokens Setup

### Figma Variables

#### Colors
Create Figma color variables matching the design system:

**Primitives (Base Colors)**
```
Colors/Blue/900: #1E3A8A
Colors/Blue/800: #1E40AF
Colors/Blue/600: #3B82F6
Colors/Blue/400: #60A5FA
Colors/Blue/100: #DBEAFE
Colors/Blue/50:  #EFF6FF

Colors/Green/600: #10B981
Colors/Green/500: #059669
Colors/Green/100: #D1FAE5

Colors/Orange/500: #F59E0B
Colors/Orange/100: #FEF3C7

Colors/Red/500:   #EF4444
Colors/Red/100:   #FEE2E2

Colors/Gray/900:  #111827
Colors/Gray/600:  #6B7280
Colors/Gray/400:  #9CA3AF
Colors/Gray/200:  #E5E7EB
Colors/Gray/100:  #F3F4F6
Colors/Gray/50:   #F9FAFB
```

**Semantic Tokens**
```
Primary/Default:    → Colors/Blue/800
Primary/Light:      → Colors/Blue/600
Primary/Dark:       → Colors/Blue/900

Success:            → Colors/Green/600
Warning:            → Colors/Orange/500
Error:              → Colors/Red/500

Background:         → Colors/Gray/50
Surface:            → #FFFFFF
Border:             → Colors/Gray/200

Text/Primary:       → Colors/Gray/900
Text/Secondary:     → Colors/Gray/600
Text/Tertiary:      → Colors/Gray/400
```

#### Spacing
```
Spacing/XXS: 4px
Spacing/XS:  8px
Spacing/SM:  12px
Spacing/MD:  16px
Spacing/LG:  24px
Spacing/XL:  32px
Spacing/2XL: 48px
Spacing/3XL: 64px
```

#### Typography Styles

**Create Text Styles:**
```
Heading/H1    → Inter Bold 32px    Line 1.2
Heading/H2    → Inter Semi-bold 24px Line 1.2
Heading/H3    → Inter Semi-bold 20px Line 1.2
Heading/H4    → Inter Medium 18px   Line 1.2

Body/Large    → Inter Regular 16px  Line 1.5
Body/Default  → Inter Regular 14px  Line 1.5
Body/Small    → Inter Regular 12px  Line 1.4

Button/Large  → Inter Semi-bold 16px
Button/Default→ Inter Semi-bold 14px
Button/Small  → Inter Medium 12px
```

---

## 🧩 Component Structure

### Naming Convention

#### Frames
```
Component Name / Variant / State

Examples:
- Button / Primary / Default
- Button / Primary / Hover
- Button / Primary / Pressed
- Button / Primary / Disabled
- Button / Secondary / Default
```

#### Layers
```
Use descriptive, hierarchical names:

✅ Good:
- Header/Background
- Header/Title
- Header/BackButton
- Card/Container
- Card/Image
- Card/Content/Title
- Card/Content/Description

❌ Bad:
- Rectangle 1
- Frame 45
- Text
- Button
```

### Auto Layout Best Practices

#### Component Padding
```
All components use Auto Layout with spacing variables:

Button:
- Padding: 16px horizontal, 12px vertical
- Gap: 8px (between icon and text)
- Hug contents: Height
- Fixed: Width (or fill container)

Card:
- Padding: 16px all sides
- Gap: 12px between elements
- Fill: Width
- Hug: Height
```

#### Responsive Behavior
```
Mobile Width: 375px (base)
Constraints:
- Left & Right: Scale (for full-width elements)
- Center: For centered content
- Top: For fixed headers
- Bottom: For navigation bars
```

---

## 🎯 Component Variants

### Creating Variants

#### Button Component
```
Properties:
1. Type: Primary, Secondary, Success, Danger
2. Size: Small, Medium, Large
3. State: Default, Hover, Pressed, Disabled
4. Icon: True, False

Variant Combinations:
- Primary/Medium/Default/No Icon
- Primary/Medium/Default/With Icon
- Primary/Medium/Hover/No Icon
- ... (etc)
```

#### Status Badge Component
```
Properties:
1. Status: Pending, Active, Resolved, Rejected
2. Size: Small, Medium

Auto-layout:
- Padding: 6px horizontal, 4px vertical
- Gap: 4px (if icon included)
- Border Radius: 6px
```

---

## 📱 Screen Layout

### Device Frames
**Don't include device frames in designs** unless specifically requested. Export screens as:
- Width: 375px (iPhone 12/13 base)
- Height: Variable (based on content)
- Safe Area: 44px top, 34px bottom (for iPhone X+)

### Grid System
```
Columns: 12
Gutter: 16px
Margin: 16px left/right
Rows: 8px baseline grid
```

### Header Template
```
Height: 120px
Padding: 16px horizontal
Safe Area: 44px top padding
Background: Gradient (Blue/900 to Blue/800)

Contents:
- Back Button (48×48px touch target)
- Title (H2, white)
- Actions (right aligned, 48×48px each)
```

### Bottom Navigation Template
```
Height: 60px + safe area
Padding: 8px top
Background: White
Shadow: 0px -2px 8px rgba(0,0,0,0.1)

Items: 5 tabs
- Icon: 24px
- Label: 10px Medium
- Active Indicator: 4px dot
- Touch Target: 48px minimum
```

---

## 🎨 Effects & Styles

### Shadows (Effect Styles)

Create these as Figma effect styles:

```
Shadow/Level 1 (Subtle):
- Y: 1px
- Blur: 2px
- Color: #000000 at 5%

Shadow/Level 2 (Raised):
- Y: 2px
- Blur: 4px
- Color: #000000 at 10%

Shadow/Level 3 (Floating):
- Y: 4px
- Blur: 8px
- Color: #000000 at 15%

Shadow/Level 4 (Modal):
- Y: 8px
- Blur: 16px
- Color: #000000 at 20%
```

### Gradients

```
Primary Gradient:
- Type: Linear
- Angle: 135°
- Stops: 
  - 0%: #1E40AF
  - 100%: #3B82F6

Success Gradient:
- Type: Linear
- Angle: 135°
- Stops:
  - 0%: #059669
  - 100%: #10B981

Header Gradient:
- Type: Linear
- Angle: 180° (top to bottom)
- Stops:
  - 0%: #1E3A8A
  - 100%: #1E40AF
```

---

## 🎬 Prototyping

### Interaction Setup

#### Navigation Flow
```
Login → Home Dashboard
Register → Setup → Home Dashboard
Home → Report Issue → Success → My Issues
Home → Issue Card → Issue Detail
Bottom Nav → Switch Screens
```

#### Transitions
```
Screen Navigation:
- Animation: Smart Animate
- Duration: 300ms
- Easing: Ease Out

Modal Presentation:
- Animation: Move In (from bottom)
- Duration: 400ms
- Easing: Ease In-Out

Button Press:
- Animation: Smart Animate
- Duration: 150ms
- Easing: Ease Out
- On Tap: Scale to 95%
```

#### Interactive Components

**Button:**
```
Variant: Default
On Click: 
  → Change to: Pressed
  → After 150ms delay: Navigate to [screen]
```

**Tab Navigation:**
```
On Click: Change to Active variant
Previous Tab: Change to Inactive variant
```

---

## 📤 Export Settings

### Icons

**Export All Icons:**
```
Format: SVG
Settings:
  - Include "id" attribute: NO
  - Outline text: YES
  - Simplify stroke: YES

Also export PNG:
  - @1x (24×24px)
  - @2x (48×48px)
  - @3x (72×72px)
```

### Illustrations

```
Format: SVG (preferred)
Fallback: PNG with transparency
@1x: Original size
@2x: 2× scale
@3x: 3× scale
```

### App Icon

```
Export sizes for iOS:
- 1024×1024 (App Store)
- 180×180 (@3x)
- 120×120 (@2x)
- 60×60 (@1x)

Export sizes for Android:
- 512×512 (Play Store)
- 192×192 (xxxhdpi)
- 144×144 (xxhdpi)
- 96×96 (xhdpi)
- 72×72 (hdpi)
- 48×48 (mdpi)
```

### Splash Screen

```
Safe Area Template:
- Width: 375px
- Height: 812px
- Logo: Centered
- Logo size: 80×80px
- Background: Gradient or solid color

Export:
- @1x: 375×812
- @2x: 750×1624
- @3x: 1125×2436
```

---

## 👨‍💻 Developer Handoff

### Inspect Mode

Enable **Developer Mode** in Figma for:
- CSS code snippets
- iOS Swift code
- Android XML
- React Native styles

### Providing Specs

#### Component Spec Format
```
Component: Primary Button
States: Default, Hover, Pressed, Disabled

Default:
- Background: linear-gradient(135deg, #1E40AF, #3B82F6)
- Text: 16px Inter Semi-bold, #FFFFFF
- Padding: 16px horizontal, 14px vertical
- Border Radius: 12px
- Shadow: Y:2px Blur:4px #000 10%
- Height: 48px

Pressed:
- Scale: 0.95
- Shadow: Y:1px Blur:2px #000 5%
- Duration: 100ms

Disabled:
- Background: #E5E7EB
- Text: #9CA3AF
- No shadow
```

### Design Tokens Export

Use Figma plugins:
- **Figma Tokens** (by Jan Six)
- **Design Tokens** (by Lukas Oppermann)

Export to JSON format:
```json
{
  "color": {
    "primary": {
      "default": { "value": "#1E40AF" },
      "light": { "value": "#3B82F6" },
      "dark": { "value": "#1E3A8A" }
    }
  },
  "spacing": {
    "xs": { "value": "8px" },
    "md": { "value": "16px" },
    "lg": { "value": "24px" }
  }
}
```

---

## 📋 Checklist for Design Handoff

### Before Handoff

- [ ] All components use design variables
- [ ] Text styles applied consistently
- [ ] Auto-layout used for all components
- [ ] Variants created for all states
- [ ] Naming convention followed
- [ ] Prototype flows connected
- [ ] Comments added for complex interactions
- [ ] Assets exported in all required formats
- [ ] Design tokens exported to JSON
- [ ] Accessibility annotations added

### Documentation to Provide

- [ ] Figma link with developer access
- [ ] UI/UX Design Specification document
- [ ] Animation guide
- [ ] Component API documentation
- [ ] Design system documentation
- [ ] Asset folder with all exports
- [ ] Video walkthrough of prototype
- [ ] Notes on special interactions

---

## 🔄 Design-Development Workflow

### 1. Initial Design Phase
```
Designer creates mockups in Figma
↓
Share with stakeholders for feedback
↓
Iterate based on feedback
↓
Finalize designs
```

### 2. Handoff Phase
```
Create component variants
↓
Set up prototype interactions
↓
Export all assets
↓
Write design specifications
↓
Share Figma file with dev team
```

### 3. Development Phase
```
Developer inspects designs in Figma
↓
Implements components following specs
↓
Designer reviews implementation
↓
Iterate if needed
```

### 4. QA Phase
```
Compare implementation to Figma designs
↓
Check all states and interactions
↓
Verify animations and transitions
↓
Test on multiple device sizes
```

---

## 🤝 Collaboration Tips

### For Designers

1. **Keep Figma file organized**
   - Use clear page structure
   - Name layers descriptively
   - Group related elements

2. **Document decisions**
   - Add comments explaining why
   - Create annotation frames
   - Maintain changelog

3. **Think in components**
   - Create reusable components
   - Use variants for states
   - Keep component library updated

4. **Consider edge cases**
   - Long text scenarios
   - Empty states
   - Error states
   - Loading states

### For Developers

1. **Use Inspect Mode**
   - Get accurate measurements
   - Copy code snippets
   - Check color values

2. **Ask questions**
   - Comment directly in Figma
   - Clarify interactions
   - Discuss implementation challenges

3. **Provide feedback**
   - Flag implementation difficulties
   - Suggest improvements
   - Share technical constraints

4. **Keep design synced**
   - Check for design updates
   - Implement changes promptly
   - Update component library

---

## 🛠️ Recommended Figma Plugins

### Design Phase
- **Unsplash** - Stock photos
- **Iconify** - Icon library
- **Lorem Ipsum** - Placeholder text
- **Content Reel** - Realistic content
- **Stark** - Accessibility checker

### Handoff Phase
- **Figma Tokens** - Design token export
- **Redlines** - Measurement annotations
- **Measure** - Spacing guides
- **Specs** - Automated spec sheets

### Asset Export
- **Export Multiple Sizes** - Batch export
- **SVGR** - SVG to React component
- **TinyImage compressor** - Image optimization

---

## 📞 Support & Resources

### Figma Resources
- [Figma Best Practices](https://www.figma.com/best-practices/)
- [Design Systems in Figma](https://www.figma.com/community/design-systems)
- [Auto Layout Guide](https://help.figma.com/hc/en-us/articles/360040451373)

### Design System Inspiration
- [Material Design 3](https://m3.material.io/)
- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Gov.uk Design System](https://design-system.service.gov.uk/)

### Additional Documentation
- UI/UX_DESIGN_SPECIFICATION.md
- DESIGN_SYSTEM.md
- ANIMATION_GUIDE.md
- COMPONENT_API.md

---

**Effective design handoff ensures smooth collaboration and high-quality implementation!** 🎨🤝💻
