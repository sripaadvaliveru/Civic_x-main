# 🎨 Civic Connect - Design System

## Design Philosophy

**Modern Government App** - Trustworthy yet engaging, official yet friendly, professional yet accessible.

---

## 🎨 Color Palette

### Primary Colors
```
Primary Blue:     #1E40AF  (Government Blue - Trust, Authority)
Primary Light:    #3B82F6  (Lighter Blue - Interactive Elements)
Primary Dark:     #1E3A8A  (Dark Blue - Headers, Important Text)

Success Green:    #10B981  (Issue Resolved, Success States)
Warning Orange:   #F59E0B  (Pending Issues, Warnings)
Error Red:        #EF4444  (Urgent Issues, Errors)
Info Cyan:        #06B6D4  (Information, Tips)
```

### Neutral Colors
```
Background:       #F9FAFB  (Light Gray - App Background)
Surface:          #FFFFFF  (White - Cards, Containers)
Border:           #E5E7EB  (Light Gray - Borders, Dividers)

Text Primary:     #111827  (Dark Gray - Main Text)
Text Secondary:   #6B7280  (Medium Gray - Secondary Text)
Text Tertiary:    #9CA3AF  (Light Gray - Placeholder, Disabled)
```

### Accent Colors
```
Accent Purple:    #8B5CF6  (Gamification, Badges)
Accent Pink:      #EC4899  (Highlights, Special Features)
Accent Teal:      #14B8A6  (Categories, Tags)
```

### Gradient Overlays
```
Primary Gradient: linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)
Success Gradient: linear-gradient(135deg, #059669 0%, #10B981 100%)
Header Gradient:  linear-gradient(180deg, #1E3A8A 0%, #1E40AF 100%)
```

---

## 📝 Typography

### Font Family
```
Primary:   Inter (Modern, Government-safe, Excellent readability)
Fallback:  -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue"

For Numbers: SF Mono, Consolas, Monaco (Monospace for stats, IDs)
```

### Font Sizes & Weights

**Headings:**
```
H1: 32px / Bold (700)      - Screen Titles
H2: 24px / Semi-Bold (600) - Section Headers
H3: 20px / Semi-Bold (600) - Card Headers
H4: 18px / Medium (500)    - Subsections
```

**Body Text:**
```
Body Large:  16px / Regular (400) - Primary Content
Body:        14px / Regular (400) - Standard Text
Body Small:  12px / Regular (400) - Captions, Meta Info
```

**Interactive:**
```
Button Large:  16px / Semi-Bold (600)
Button:        14px / Semi-Bold (600)
Button Small:  12px / Medium (500)
Link:          14px / Medium (500) - Underlined on hover
```

### Line Heights
```
Headings:  1.2 (Tight for impact)
Body:      1.5 (Comfortable reading)
Captions:  1.4 (Compact but readable)
```

---

## 🔲 Spacing System

**8px Base Grid** - All spacing is multiples of 8

```
XXS: 4px   (Inline elements, icon padding)
XS:  8px   (Tight spacing, chips)
SM:  12px  (Small gaps, form labels)
MD:  16px  (Standard padding/margin)
LG:  24px  (Section spacing)
XL:  32px  (Screen padding, major sections)
2XL: 48px  (Screen headers, hero sections)
3XL: 64px  (Max spacing between major blocks)
```

---

## 🎭 Border Radius

```
SM:   6px   (Buttons, Tags, Chips)
MD:   12px  (Cards, Input Fields)
LG:   16px  (Modal, Large Cards)
XL:   24px  (Bottom Sheets, Hero Cards)
FULL: 9999px (Pills, Circular Buttons)
```

---

## 🌟 Shadows & Elevation

### Shadow Levels (iOS & Android Compatible)

**Level 1 - Subtle (Cards at rest)**
```
shadowColor: '#000000'
shadowOffset: { width: 0, height: 1 }
shadowOpacity: 0.05
shadowRadius: 2
elevation: 1
```

**Level 2 - Raised (Interactive Cards)**
```
shadowColor: '#000000'
shadowOffset: { width: 0, height: 2 }
shadowOpacity: 0.1
shadowRadius: 4
elevation: 2
```

**Level 3 - Floating (Active/Pressed States)**
```
shadowColor: '#000000'
shadowOffset: { width: 0, height: 4 }
shadowOpacity: 0.15
shadowRadius: 8
elevation: 4
```

**Level 4 - Modal (Popups, Dialogs)**
```
shadowColor: '#000000'
shadowOffset: { width: 0, height: 8 }
shadowOpacity: 0.2
shadowRadius: 16
elevation: 8
```

---

## 🔘 Components Library

### Buttons

**Primary Button**
```
Background: #1E40AF (gradient on press)
Text: #FFFFFF
Height: 48px
Padding: 16px horizontal
Border Radius: 12px
Shadow: Level 2
Font: 16px Semi-Bold

States:
- Default: Background #1E40AF
- Hover: Background #1E3A8A
- Press: Background #1E3A8A + Shadow Level 3
- Disabled: Background #E5E7EB, Text #9CA3AF
```

**Secondary Button**
```
Background: Transparent
Border: 2px solid #1E40AF
Text: #1E40AF
Height: 48px
```

**Icon Button**
```
Width: 48px
Height: 48px
Border Radius: 24px (circular)
Background: #F3F4F6
Icon Color: #6B7280
```

### Cards

**Standard Card**
```
Background: #FFFFFF
Padding: 16px
Border Radius: 12px
Shadow: Level 1
Border: 1px solid #E5E7EB (optional)

Hover: Shadow Level 2
Press: Shadow Level 3
```

**Featured Card (Issue Detail)**
```
Background: #FFFFFF
Padding: 20px
Border Radius: 16px
Shadow: Level 2
Top Border: 4px solid [Status Color]
```

### Input Fields

**Text Input**
```
Background: #F9FAFB
Border: 1px solid #E5E7EB
Height: 48px
Padding: 12px 16px
Border Radius: 12px
Font: 14px Regular

States:
- Focus: Border #1E40AF (2px), Background #FFFFFF
- Error: Border #EF4444, Helper Text Red
- Disabled: Background #F3F4F6, Text #9CA3AF
```

### Status Badges

```
Padding: 6px 12px
Border Radius: 6px
Font: 12px Semi-Bold
Text Transform: Uppercase

Pending:   Background #FEF3C7, Text #92400E
Active:    Background #DBEAFE, Text #1E40AF
Resolved:  Background #D1FAE5, Text #065F46
Rejected:  Background #FEE2E2, Text #991B1B
```

### Bottom Navigation

```
Height: 60px
Background: #FFFFFF
Shadow: Level 3 (inverted - top shadow)
Padding: 8px 0

Items:
- Icon Size: 24px
- Label: 10px Medium
- Active Color: #1E40AF
- Inactive Color: #9CA3AF
- Indicator: 4px dot above icon
```

---

## ✨ Animations & Micro-Interactions

### Timing Functions
```
Fast:    150ms ease-in-out  (Icon changes, small UI shifts)
Normal:  250ms ease-in-out  (Cards, modals, overlays)
Slow:    350ms ease-in-out  (Page transitions)

Spring:  Use React Native Animated with spring config
         { tension: 40, friction: 7 }
```

### Common Animations

**Button Press**
```
1. Scale down to 0.95
2. Shadow Level 1
3. Duration: 100ms
4. Spring back on release
```

**Card Tap**
```
1. Scale to 0.98
2. Opacity to 0.9
3. Duration: 150ms
4. Bounce back
```

**Page Transition**
```
Slide from right: translateX(100%) → translateX(0)
Fade in: opacity 0 → 1
Duration: 300ms ease-out
```

**Success Animation**
```
Green checkmark:
1. Scale from 0 to 1.2
2. Bounce to 1.0
3. Rotation 0° to 360°
4. Duration: 500ms with spring
```

---

## 📱 Screen Layouts

### Standard Screen Structure
```
┌─────────────────────┐
│  Header (60px)      │ - Gradient background
│  Title + Actions    │ - White text
├─────────────────────┤
│                     │
│   Content Area      │ - ScrollView
│   (Padding 16px)    │ - Background #F9FAFB
│                     │
│                     │
│                     │
├─────────────────────┤
│ Bottom Nav (60px)   │ - Fixed position
└─────────────────────┘
```

### Card Grid Layout
```
Horizontal Padding: 16px
Card Spacing: 12px
Cards Per Row: 1 (stacked)
Card Min Height: 120px
```

---

## 🎨 Iconography

**Icon Library:** React Native Vector Icons - Feather Icons
**Icon Sizes:**
```
XS:  16px (Inline, badges)
SM:  20px (Buttons, cards)
MD:  24px (Nav bar, headers)
LG:  32px (Featured, empty states)
XL:  48px (Hero, splash)
```

**Icon Style:**
```
Stroke Width: 2px
Style: Outlined (modern, clean)
Colors: Match text hierarchy
```

**Category Icons:**
```
Roads:        🛣️  navigation-2
Water:        💧  droplet
Electricity:  ⚡  zap
Sanitation:   🗑️  trash-2
Infrastructure: 🏗️  tool
Other:        📋  file-text
```

---

## 🏆 Gamification Elements

### Points Badge
```
Background: Purple Gradient
Size: 32px circle
Font: 14px Bold
Color: White
Position: Top-right of profile
```

### Achievement Cards
```
Size: 80px × 100px
Border: 2px solid Accent Color
Border Radius: 12px
Glow Effect: box-shadow with accent color
Icon: 40px
```

---

## 📊 Data Visualization

**Charts & Stats:**
```
Bar Charts:  Rounded corners (4px)
Colors:      Use status colors (Green, Orange, Red)
Hover:       Slightly darker shade
Labels:      12px Medium, #6B7280
```

**Progress Indicators:**
```
Height: 8px
Background: #E5E7EB
Fill: Gradient (Primary or Success)
Border Radius: 4px
Animated: Width transition 300ms
```

---

## 🌈 Accessibility

**Contrast Ratios** (WCAG AA Compliant)
```
Primary Text on White:  #111827 (14.0:1) ✅
Secondary Text:         #6B7280 (5.5:1) ✅
Primary Button:         #FFFFFF on #1E40AF (8.5:1) ✅
```

**Touch Targets:**
```
Minimum: 44px × 44px (iOS/Android standard)
Recommended: 48px × 48px
Spacing: Min 8px between interactive elements
```

**Focus States:**
```
Visible outline: 2px solid #1E40AF
Offset: 2px
Border Radius: Matches element
```

---

## 📦 Asset Export

**Image Formats:**
```
Icons: SVG (vector, scalable)
Photos: WebP (smaller size, good quality)
Illustrations: PNG with transparency
Splash: PNG @1x, @2x, @3x
```

**Export Scales:**
```
@1x (mdpi):  Baseline
@2x (xhdpi): 2× size
@3x (xxhdpi): 3× size
```

---

## 🚀 Implementation Priority

**Phase 1: Core UI**
1. Color system & theme
2. Typography setup
3. Button components
4. Card components
5. Bottom navigation

**Phase 2: Screens**
1. Home/Dashboard
2. Report Issue
3. Issue List
4. Issue Detail
5. Profile

**Phase 3: Polish**
1. Animations
2. Empty states
3. Loading states
4. Error states
5. Success messages

---

**This design system ensures consistency, scalability, and a premium feel while maintaining government trust and youth appeal.** 🎨✨
