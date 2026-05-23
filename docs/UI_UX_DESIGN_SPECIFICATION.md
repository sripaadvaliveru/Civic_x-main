# 🎨 Civic Connect - Complete UI/UX Design Specification

## 📱 High-Fidelity Screen Designs

---

## 1. 🔐 Login Screen

### Visual Design
```
┌─────────────────────────────┐
│    [Gradient Background]     │ ← Soft blue gradient (#E0F2FE to #FFFFFF)
│                              │
│   🏛️ [Government Logo]        │ ← Indian government emblem (40px)
│   Civic Connect              │ ← Logo text (32px, Bold, #1E40AF)
│   Report. Track. Resolve.    │ ← Tagline (14px, Regular, #6B7280)
│                              │
│   [Illustration]             │ ← Citizens helping city (180px height)
│   *City skyline with happy   │
│    citizens reporting*       │
│                              │
│   ┌─────────────────────┐   │
│   │ 📱 Phone / Email    │   │ ← Input field (48px height)
│   └─────────────────────┘   │
│                              │
│   ┌─────────────────────┐   │
│   │ 🔒 Password         │   │ ← Input field (48px height)
│   └─────────────────────┘   │
│                              │
│        Forgot Password?      │ ← Link (14px, #1E40AF, underline on tap)
│                              │
│   ┌─────────────────────┐   │
│   │   Login →           │   │ ← Primary button (gradient)
│   └─────────────────────┘   │
│                              │
│   ────────  OR  ────────     │
│                              │
│   ┌─────────────────────┐   │
│   │ 🔵 Login with Google│   │ ← Secondary button (white, border)
│   └─────────────────────┘   │
│                              │
│   Don't have an account?     │
│   Sign Up →                  │ ← Link (14px, #1E40AF)
│                              │
└─────────────────────────────┘
```

### Specifications
- **Background**: Linear gradient from `#E0F2FE` (top) to `#FFFFFF` (bottom)
- **Container**: White card with 16px padding, 24px border radius, shadow level 2
- **Inputs**: 
  - Height: 48px
  - Background: #F9FAFB
  - Border: 1px solid #E5E7EB
  - Border Radius: 12px
  - Focus state: 2px border #1E40AF
- **Primary Button**:
  - Background: `linear-gradient(135deg, #1E40AF, #3B82F6)`
  - Height: 56px
  - Border Radius: 12px
  - Shadow: Level 3
  - Text: 16px Semi-Bold, #FFFFFF
  - Press animation: Scale to 0.97

### Micro-Interactions
1. **Input Focus**: Border animates from gray to blue (200ms ease)
2. **Button Press**: Scale down + shadow increase (150ms)
3. **Google Login**: Slide in from bottom (300ms ease-out)
4. **Error State**: Shake animation + red border (400ms)

---

## 2. 🏠 Home Dashboard Screen

### Visual Design
```
┌─────────────────────────────┐
│ ╔═══════════════════════╗   │ ← Gradient header (#1E3A8A to #1E40AF)
│ ║ 👤 Hi, Rajesh        🔔║   │ ← User avatar (40px) + bell icon
│ ║ Let's improve our city   ║   │ ← Tagline (14px, white, 70% opacity)
│ ╚═══════════════════════╝   │
│                              │
│ ┌─────────────────────────┐ │ ← Stats container (white card)
│ │ ┌─────┐ ┌─────┐ ┌─────┐│ │
│ │ │ 12  │ │  8  │ │ 150 ││ │ ← Numbers (24px, Bold)
│ │ │📝   │ │ ✅  │ │ ⭐  ││ │ ← Icons (20px)
│ │ │Rpts │ │Rslvd│ │Pnts ││ │ ← Labels (10px)
│ │ └─────┘ └─────┘ └─────┘│ │
│ └─────────────────────────┘ │
│                              │
│ ┌─────────────────────────┐ │
│ │ ➕ Report New Issue     │ │ ← Large CTA button (gradient)
│ └─────────────────────────┘ │
│                              │
│ Recent Issues                │ ← Section header (18px, Semi-Bold)
│                              │
│ 🔍 [Search bar]              │ ← Search input
│                              │
│ 🛣️ Roads  💧 Water  ⚡ Elec.  │ ← Category chips (horizontal scroll)
│                              │
│ ┌─────────────────────────┐ │
│ │ 🖼️ [Pothole Image]       │ │ ← Issue card
│ │ Pothole on MG Road      │ │ ← Title (16px, Semi-Bold)
│ │🟡Pending #12345  2h ago │ │ ← Status + ID + time
│ │📍 MG Road, Bangalore     │ │ ← Location
│ └─────────────────────────┘ │
│                              │
│ ┌─────────────────────────┐ │
│ │ 🖼️ [Water leak Image]    │ │
│ │ Water Pipe Leakage      │ │
│ │🔵In Progress #12344      │ │
│ │📍 Brigade Road           │ │
│ └─────────────────────────┘ │
│                              │
│ ┌─────────────────────────┐ │
│ │ 🖼️ [Fixed street]        │ │
│ │ Street Light Repaired   │ │
│ │✅Resolved #12343 1d ago  │ │
│ │📍 Indiranagar            │ │
│ └─────────────────────────┘ │
│                              │
├─────────────────────────────┤
│ 🏠   ➕   📋   📍   👤      │ ← Bottom navigation (60px)
│Home Report Issues Map Profile│
└─────────────────────────────┘
```

### Specifications
- **Header**: 
  - Height: 120px
  - Gradient: `linear-gradient(180deg, #1E3A8A, #1E40AF)`
  - Safe area padding: 48px top
  - Text color: #FFFFFF
  
- **Stats Cards**:
  - Container: White, 16px padding, 12px radius
  - Each stat: 80px width, centered
  - Icon color: #1E40AF
  - Shadow: Level 1

- **CTA Button**:
  - Background: `linear-gradient(90deg, #10B981, #059669)`
  - Height: 64px
  - Icon: 24px, left aligned
  - Shadow: Level 3
  - Pulse animation on idle

- **Issue Cards**:
  - Background: #FFFFFF
  - Padding: 16px
  - Border Radius: 16px
  - Shadow: Level 1 (Level 2 on press)
  - Image: 80px × 80px, 8px radius, left aligned
  - Status badge: 6px radius, uppercase, 10px font

### Micro-Interactions
1. **Pull to Refresh**: Custom spinner with government logo
2. **Card Tap**: Scale to 0.98 + opacity 0.95 (150ms)
3. **Category Chip Tap**: Fill animation (200ms)
4. **Notification Bell**: Shake + badge pulse when new
5. **Stats Counter**: Count-up animation on load (800ms)

---

## 3. ➕ Report Issue Screen

### Visual Design
```
┌─────────────────────────────┐
│ ╔═══════════════════════╗   │ ← Blue gradient header
│ ║ ← Report New Issue    ║   │ ← Back button + title
│ ╚═══════════════════════╝   │
│                              │
│ ● ─ ─ ─                     │ ← Progress indicator (Step 1/4)
│                              │
│ Select Category              │ ← Section label (14px, #6B7280)
│                              │
│ ┌──────┐ ┌──────┐ ┌──────┐ │ ← Category grid (2 columns)
│ │ 🛣️   │ │ 💧   │ │ ⚡   │ │
│ │Roads │ │Water │ │ Elec.│ │
│ └──────┘ └──────┘ └──────┘ │
│ ┌──────┐ ┌──────┐ ┌──────┐ │
│ │ 🗑️   │ │ 🏗️   │ │ 📋   │ │
│ │Sanit.│ │Infra │ │Other │ │
│ └──────┘ └──────┘ └──────┘ │
│                              │
│ Add Photos *                 │ ← Required field indicator
│                              │
│ ┌─────────────────────────┐ │ ← Photo upload area
│ │                          │ │
│ │     📷 Add Photos        │ │ ← Dashed border, centered
│ │   Tap to capture or      │ │
│ │   select from gallery    │ │
│ │                          │ │
│ └─────────────────────────┘ │
│                              │
│ [📸 Thumb] [📸 Thumb] [➕]  │ ← Photo previews with delete
│                              │
│ Issue Title *                │
│ ┌─────────────────────────┐ │
│ │ Brief description...     │ │ ← Text input
│ └─────────────────────────┘ │
│                              │
│ Detailed Description         │
│ ┌─────────────────────────┐ │
│ │ Explain the issue in    │ │ ← Multiline textarea
│ │ detail...                │ │ ← 120px height
│ │                          │ │
│ └─────────────────────────┘ │
│                              │
│ 📍 Location *                │
│ ┌─────────────────────────┐ │
│ │ 📍 Current Location      │ │ ← Auto-detected location
│ │ MG Road, Bangalore       │ │
│ │ [View on Map →]         │ │
│ └─────────────────────────┘ │
│                              │
│ 🎤 Voice Note (Optional)     │
│ ┌─────────────────────────┐ │
│ │ 🔴 Tap to Record        │ │ ← Audio recorder
│ └─────────────────────────┘ │
│                              │
│ Priority Level               │
│ ○ Low  ⦿ Medium  ○ High  ○ Urgent │ ← Radio buttons
│                              │
│                              │
│ ┌─────────────────────────┐ │
│ │ Submit Report →         │ │ ← Primary button
│ └─────────────────────────┘ │
│                              │
└─────────────────────────────┘
```

### Specifications
- **Progress Indicator**:
  - Active dot: 12px, #1E40AF
  - Inactive dot: 8px, #E5E7EB
  - Line: 2px, #E5E7EB
  - Animated transition

- **Category Cards**:
  - Size: 110px × 100px
  - Border Radius: 12px
  - Background: #F9FAFB
  - Border: 2px solid #E5E7EB
  - Selected: Border #1E40AF, Background #EFF6FF
  - Icon: 32px
  - Label: 14px Semi-Bold

- **Photo Upload**:
  - Height: 160px
  - Dashed border: 2px #CBD5E1
  - Background: #FAFAFA
  - Icon: 48px, #9CA3AF
  - Thumbnails: 80px × 80px

- **Audio Recorder**:
  - Background: #FEF3C7
  - Recording state: Red pulse animation
  - Waveform visualization during recording

### Micro-Interactions
1. **Category Selection**: Scale + border color transition (200ms)
2. **Photo Upload**: Fade in + slide up (300ms)
3. **Recording**: Pulsing red circle + waveform
4. **Form Validation**: Shake + red border on error
5. **Submit Success**: Checkmark animation + confetti
6. **Location Detect**: Spinner + GPS icon pulse

---

## 4. 📋 My Issues Screen

### Visual Design
```
┌─────────────────────────────┐
│ ╔═══════════════════════╗   │ ← Blue gradient header
│ ║ My Issues          🔍 ⚙️║   │ ← Search + filter icons
│ ╚═══════════════════════╝   │
│                              │
│ All(12) Pending(5) Active(3) │ ← Filter tabs with counts
│ ━━━━                         │ ← Active underline
│ Resolved(3) Rejected(1)      │
│                              │
│ Sort by: Recent ▼            │ ← Sort dropdown
│                              │
│ ┌─────────────────────────┐ │ ← Issue card 1
│ │ 🖼️  Pothole on MG Road  │ │
│ │     #12345              │ │ ← Issue ID (mono font)
│ │                          │ │
│ │ 🟡 Pending               │ │ ← Status badge
│ │ 📍 MG Road, Bangalore    │ │
│ │ 📅 Submitted 2 hours ago │ │
│ │                →        │ │ ← Chevron right
│ └─────────────────────────┘ │
│                              │
│ ┌─────────────────────────┐ │ ← Issue card 2
│ │ 🖼️  Water Pipe Leakage  │ │
│ │     #12344              │ │
│ │                          │ │
│ │ 🔵 In Progress           │ │
│ │ 📍 Brigade Road          │ │
│ │ 📅 Submitted 5 hours ago │ │
│ │ 👤 Assigned to Municipal │ │ ← Assigned info
│ │                →        │ │
│ └─────────────────────────┘ │
│                              │
│ ┌─────────────────────────┐ │ ← Issue card 3
│ │ 🖼️  Street Light Fixed  │ │
│ │     #12343              │ │
│ │                          │ │
│ │ ✅ Resolved              │ │
│ │ 📍 Indiranagar           │ │
│ │ 📅 Resolved 1 day ago    │ │
│ │ ⭐ Rate this resolution  │ │ ← Rating CTA
│ │                →        │ │
│ └─────────────────────────┘ │
│                              │
│     [Load More...]           │ ← Pagination
│                              │
│        ┌──────────┐          │
│        │    ➕    │          │ ← Floating action button
│        └──────────┘          │
├─────────────────────────────┤
│ 🏠   ➕   📋   📍   👤      │ ← Bottom navigation
└─────────────────────────────┘
```

### Specifications
- **Filter Tabs**:
  - Height: 44px
  - Padding: 8px 16px
  - Active: Underline 3px #1E40AF, Text #1E40AF
  - Inactive: Text #6B7280
  - Badge: Circle, 16px, background #EF4444, white text

- **Issue Cards**:
  - Padding: 16px
  - Border radius: 16px
  - Shadow: Level 1
  - Left border: 4px solid [status color]
  - Image: 64px × 64px rounded
  - Spacing: 12px between cards

- **Status Badges**:
  - Pending: `#FEF3C7` bg, `#92400E` text
  - In Progress: `#DBEAFE` bg, `#1E40AF` text
  - Resolved: `#D1FAE5` bg, `#065F46` text
  - Rejected: `#FEE2E2` bg, `#991B1B` text

- **Floating Action Button**:
  - Size: 56px × 56px
  - Border radius: 28px
  - Background: Gradient green `#10B981`
  - Shadow: Level 4
  - Position: Bottom right, 16px margin
  - Icon: 28px white plus

### Micro-Interactions
1. **Tab Switch**: Slide animation + underline (250ms)
2. **Card Tap**: Scale 0.98 + shadow increase
3. **Pull to Refresh**: Custom loader
4. **FAB Tap**: Scale + rotate 90° (200ms)
5. **Empty State**: Illustration fade in
6. **Swipe Card**: Reveal quick actions (delete, share)

---

## 5. 📄 Issue Detail Screen

### Visual Design
```
┌─────────────────────────────┐
│ ← [Back] Issue Detail    ⋮  │ ← Header with back + menu
│                              │
│ ┌─────────────────────────┐ │
│ │ [Large Image Carousel]  │ │ ← Image gallery (300px height)
│ │                          │ │
│ │         ○ ● ○           │ │ ← Page indicators
│ └─────────────────────────┘ │
│                              │
│ ┌─────────────────────────┐ │
│ │ ▌✅ RESOLVED            │ │ ← Status ribbon with left accent
│ │                          │ │
│ │ Pothole on MG Road      │ │ ← Title (20px, Bold)
│ │ Issue #12345            │ │ ← ID (12px, mono, #6B7280)
│ │                          │ │
│ │ 🛣️ Roads & Infrastructure│ │ ← Category chip
│ │                          │ │
│ │ Description             │ │
│ │ Large pothole causing   │ │ ← Description text
│ │ traffic issues. Urgent  │ │
│ │ repair needed.          │ │
│ │                          │ │
│ │ 📍 Location              │ │
│ │ ┌──────────────────────┐│ │
│ │ │ [Mini Map Preview]   ││ │ ← Embedded map (120px)
│ │ │  📍  MG Road         ││ │
│ │ └──────────────────────┘│ │
│ │ [View Full Map →]       │ │
│ │                          │ │
│ │ 🎤 Voice Note            │ │
│ │ ┌──────────────────────┐│ │
│ │ │ ▶️ 00:23 ━━━○─────  ││ │ ← Audio player
│ │ └──────────────────────┘│ │
│ └─────────────────────────┘ │
│                              │
│ 📊 Status Timeline           │ ← Timeline header
│ ┌─────────────────────────┐ │
│ │ ✅ Resolved              │ │
│ │    Dec 9, 2:30 PM       │ │
│ │    │                    │ │
│ │ ⏸️ Work in Progress      │ │
│ │    Dec 8, 10:00 AM      │ │
│ │    │                    │ │
│ │ 👁️ Acknowledged          │ │
│ │    Dec 8, 9:15 AM       │ │
│ │    │                    │ │
│ │ 📝 Submitted             │ │
│ │    Dec 8, 9:00 AM       │ │
│ └─────────────────────────┘ │
│                              │
│ 💬 Updates & Comments (3)    │
│ ┌─────────────────────────┐ │
│ │ 👤 Municipal Officer     │ │
│ │    Issue has been       │ │
│ │    resolved. Thank you! │ │
│ │    5 mins ago           │ │
│ │    [Photo proof]        │ │
│ └─────────────────────────┘ │
│                              │
│ 👍 Support this issue (34)   │ ← Upvote button
│                              │
│ ┌──────────────┐ ┌─────────┐│
│ │ 🔁 Share     │ │ 📥 Save ││ ← Action buttons
│ └──────────────┘ └─────────┘│
│                              │
└─────────────────────────────┘
```

### Specifications
- **Image Carousel**:
  - Height: 300px
  - Full width
  - Swipe gesture enabled
  - Indicators: 8px dots
  - Zoom on tap

- **Status Ribbon**:
  - Left accent: 6px width, status color
  - Padding: 16px
  - Background: Light tint of status color
  - Bold status text: 14px uppercase

- **Timeline**:
  - Vertical line: 2px, #E5E7EB
  - Icons: 24px circle with status color
  - Timestamp: 12px, #6B7280
  - Connection line: 2px dashed

- **Audio Player**:
  - Background: #F9FAFB
  - Play button: 40px circle
  - Waveform progress bar
  - Time display: Mono font

- **Comments**:
  - Avatar: 40px circle
  - Bubble: #F3F4F6, 12px radius
  - Timestamp: 11px, #9CA3AF
  - User role badge

### Micro-Interactions
1. **Image Swipe**: Smooth horizontal scroll
2. **Status Timeline**: Progressive reveal animation
3. **Audio Play**: Waveform animation
4. **Upvote**: Scale + color change + counter increment
5. **Share**: Bottom sheet slide up
6. **Comment Submit**: Fade in + slide up

---

## 6. 👤 Profile Screen

### Visual Design
```
┌─────────────────────────────┐
│ ╔═══════════════════════╗   │ ← Gradient header
│ ║                          ║ │
│ ║      [Avatar 80px]       ║ │ ← User photo with border
│ ║                          ║ │
│ ║    Rajesh Kumar          ║ │ ← Name (20px, Bold, white)
│ ║    +91 98765 43210       ║ │ ← Phone (14px, white 80%)
│ ║    [Edit Profile]        ║ │ ← Button (small, outline)
│ ║                          ║ │
│ ╚═══════════════════════╝   │
│                              │
│ ┌─────────────────────────┐ │ ← Gamification banner
│ │ ⭐ Contribution Level 5  │ │
│ │                          │ │
│ │ ━━━━━━━━━○─────  720pts │ │ ← Progress bar
│ │                          │ │
│ │ 280 points to Level 6! 🎉│ │
│ └─────────────────────────┘ │
│                              │
│ Your Impact 📊               │ ← Section header
│ ┌────────────────────────┐  │
│ │ ┌──────┐ ┌──────┐      │  │
│ │ │  12   │ │   8   │    │  │ ← Stats grid (2x2)
│ │ │📝Rpts │ │✅Rslvd│    │  │
│ │ └──────┘ └──────┘      │  │
│ │ ┌──────┐ ┌──────┐      │  │
│ │ │   5   │ │  75%  │    │  │
│ │ │🟡Pndng│ │📈Rate │    │  │
│ │ └──────┘ └──────┘      │  │
│ └────────────────────────┘  │
│                              │
│ Achievements 🏆              │
│ ┌──────┐ ┌──────┐ ┌──────┐ │
│ │ 🎯   │ │ ⚡   │ │ 🌟   │ │ ← Achievement badges
│ │ First│ │ Fast │ │ Hero │ │
│ │Report│ │Reply │ │(Lock)│ │
│ └──────┘ └──────┘ └──────┘ │
│                              │
│ Settings ⚙️                  │
│ ┌─────────────────────────┐ │
│ │ 🌐 Language          → │ │ ← Settings menu items
│ ├─────────────────────────┤ │
│ │ 🔔 Notifications     → │ │
│ ├─────────────────────────┤ │
│ │ 🔐 Privacy           → │ │
│ ├─────────────────────────┤ │
│ │ ❓ Help & Support    → │ │
│ ├─────────────────────────┤ │
│ │ ℹ️ About Civic Connect→ │ │
│ ├─────────────────────────┤ │
│ │ 🚪 Logout            → │ │
│ └─────────────────────────┘ │
│                              │
│ Version 1.0.0                │ ← Footer text
│                              │
├─────────────────────────────┤
│ 🏠   ➕   📋   📍   👤      │ ← Bottom navigation
└─────────────────────────────┘
```

### Specifications
- **Profile Header**:
  - Height: 240px
  - Gradient: `linear-gradient(180deg, #1E3A8A, #1E40AF)`
  - Avatar: 80px, white border 4px, shadow
  - Edit button: 32px height, white outline

- **Gamification Banner**:
  - Background: `linear-gradient(135deg, #8B5CF6, #A78BFA)`
  - Padding: 20px
  - Border radius: 16px
  - Progress bar: 8px height, white fill 30% opacity
  - Shadow: Level 2

- **Stats Grid**:
  - 2 columns, 2 rows
  - Each cell: 110px width
  - Background: #F9FAFB
  - Border radius: 12px
  - Number: 28px Bold
  - Label: 12px Regular

- **Achievement Badges**:
  - Size: 80px × 100px
  - Border: 3px solid accent color
  - Border radius: 12px
  - Icon: 40px
  - Locked: Grayscale + lock icon overlay

- **Settings Menu**:
  - Item height: 56px
  - Divider: 1px #E5E7EB
  - Icon: 20px, left aligned
  - Chevron: 16px, right aligned
  - Tap: Background #F9FAFB

### Micro-Interactions
1. **Avatar Edit**: Scale + border glow (200ms)
2. **Level Progress**: Animated fill (1000ms)
3. **Stats Count Up**: Number increment animation
4. **Badge Unlock**: Pop + sparkle effect
5. **Menu Item Tap**: Background color fade
6. **Logout**: Confirmation modal slide up

---

## 📐 Component Library

### Reusable Components

#### 1. **PrimaryButton**
```javascript
Props:
- text: string
- onPress: function
- disabled: boolean
- loading: boolean
- icon: iconName (optional)
- gradient: [color1, color2]
- size: 'small' | 'medium' | 'large'

Variants:
- Primary (gradient)
- Secondary (outline)
- Danger (red)
- Success (green)
```

#### 2. **StatusBadge**
```javascript
Props:
- status: 'pending' | 'active' | 'resolved' | 'rejected'
- size: 'small' | 'medium'

Auto color mapping:
- Pending → Orange
- Active → Blue
- Resolved → Green
- Rejected → Red
```

#### 3. **IssueCard**
```javascript
Props:
- image: uri
- title: string
- status: string
- location: string
- timestamp: date
- issueId: string
- onPress: function

Features:
- Left border color by status
- Shadow on press
- Swipe actions
```

#### 4. **InputField**
```javascript
Props:
- label: string
- placeholder: string
- value: string
- onChangeText: function
- secureTextEntry: boolean
- multiline: boolean
- error: string
- icon: iconName

States:
- Default
- Focus (blue border)
- Error (red border + message)
- Disabled (gray)
```

#### 5. **BottomNav**
```javascript
Props:
- activeRoute: string
- navigation: object

Items:
- Home
- Report
- My Issues
- Map
- Profile

Features:
- Active indicator dot
- Smooth transitions
- Badge notifications
```

---

## 🎬 Animation Specifications

### Page Transitions
```javascript
// Stack navigation
{
  presentation: 'card',
  animation: {
    type: 'slide_from_right',
    duration: 300,
    easing: 'ease-out'
  }
}

// Modal presentation
{
  presentation: 'modal',
  animation: {
    type: 'slide_from_bottom',
    duration: 400,
    easing: 'ease-in-out'
  }
}
```

### Component Animations

#### Button Press
```javascript
Animated.sequence([
  Animated.spring(scale, {
    toValue: 0.95,
    duration: 100
  }),
  Animated.spring(scale, {
    toValue: 1,
    tension: 40,
    friction: 7
  })
])
```

#### Success Checkmark
```javascript
// Scale in
scale: 0 → 1.2 → 1.0
// Rotate
rotation: 0° → 360°
// Duration: 500ms
// Easing: spring
```

#### Loading Spinner
```javascript
// Government logo pulse
opacity: 1 → 0.4 → 1
scale: 1 → 1.1 → 1
duration: 1200ms
repeat: infinite
```

#### Card Appear
```javascript
// Stagger children
opacity: 0 → 1
translateY: 20 → 0
duration: 300ms
delay: index * 100ms
```

---

## 🎨 Iconography Guide

### Primary Icons (24px default)

**Navigation**
- Home: `home`
- Report: `plus-circle`
- Issues: `list`
- Map: `map-pin`
- Profile: `user`

**Categories**
- Roads: `navigation-2` (or custom road icon)
- Water: `droplet`
- Electricity: `zap`
- Sanitation: `trash-2`
- Infrastructure: `tool`
- Other: `file-text`

**Actions**
- Edit: `edit-2`
- Delete: `trash`
- Share: `share-2`
- Save: `bookmark`
- Camera: `camera`
- Location: `map-pin`
- Audio: `mic`
- Play: `play`
- Pause: `pause`

**Status**
- Pending: `clock` (orange)
- Active: `activity` (blue)
- Resolved: `check-circle` (green)
- Rejected: `x-circle` (red)

**UI Elements**
- Search: `search`
- Filter: `filter`
- Sort: `align-justify`
- Settings: `settings`
- Notifications: `bell`
- Menu: `more-vertical`
- Back: `chevron-left`
- Forward: `chevron-right`

### Icon Implementation
```javascript
import Icon from 'react-native-vector-icons/Feather';

<Icon 
  name="home" 
  size={24} 
  color="#1E40AF" 
/>
```

---

## 📱 Responsive Breakpoints

### Device Sizes
```javascript
const BREAKPOINTS = {
  small: 320,    // Small phones (iPhone SE)
  medium: 375,   // Standard phones (iPhone 12/13)
  large: 414,    // Large phones (iPhone Pro Max)
  tablet: 768    // iPads
};
```

### Adaptive Layouts
- **Small**: Single column, compact spacing
- **Medium**: Standard layout (base design)
- **Large**: Increased padding, larger images
- **Tablet**: Two-column cards, wider margins

---

## ♿ Accessibility Guidelines

### Touch Targets
- **Minimum**: 44×44px (iOS HIG)
- **Recommended**: 48×48px
- **Spacing**: 8px minimum between targets

### Color Contrast
- **Text**: 4.5:1 minimum (WCAG AA)
- **Large text**: 3:1 minimum
- **UI elements**: 3:1 minimum

### Screen Reader Support
```javascript
// Accessible components
<TouchableOpacity
  accessible={true}
  accessibilityLabel="Submit report button"
  accessibilityHint="Tap to submit your civic issue report"
  accessibilityRole="button"
>
```

### Font Scaling
- Support system font size preferences
- Test with 200% text size
- Use relative units (rem, em)

---

## 🚀 Implementation Checklist

### Phase 1: Core Components (Week 1)
- [ ] Set up design tokens (colors, spacing, typography)
- [ ] Create theme provider
- [ ] Build PrimaryButton component
- [ ] Build InputField component
- [ ] Build StatusBadge component
- [ ] Build IssueCard component
- [ ] Create BottomNav component

### Phase 2: Main Screens (Week 2-3)
- [ ] Login screen with animations
- [ ] Home dashboard with stats
- [ ] Report issue multi-step form
- [ ] My issues list with filters
- [ ] Issue detail with timeline
- [ ] Profile with gamification

### Phase 3: Polish & Features (Week 4)
- [ ] Add page transitions
- [ ] Implement micro-interactions
- [ ] Add loading states
- [ ] Add empty states
- [ ] Add error states
- [ ] Add success animations
- [ ] Optimize performance
- [ ] Accessibility audit
- [ ] User testing

### Phase 4: Assets & Documentation (Week 5)
- [ ] Export all icons (@1x, @2x, @3x)
- [ ] Create illustrations
- [ ] Generate app icon
- [ ] Create splash screen
- [ ] Document component library
- [ ] Create Figma design file
- [ ] Build interactive prototype

---

## 📦 Asset Delivery Package

### What You'll Receive

#### 1. Design Files
- `civic_connect_ui_kit.fig` - Complete Figma file
- `design_tokens.json` - All colors, spacing, typography
- `component_library.fig` - Reusable components

#### 2. Images & Icons
```
/assets
  /icons
    /1x  (baseline)
    /2x  (retina)
    /3x  (high-res)
  /illustrations
    login_hero.svg
    empty_state_no_issues.svg
    success_confetti.svg
    profile_avatar_placeholder.svg
  /splash
    splash_screen@1x.png
    splash_screen@2x.png
    splash_screen@3x.png
  /app_icon
    icon@1x.png
    icon@2x.png
    icon@3x.png
```

#### 3. Documentation
- This file (UI_UX_DESIGN_SPECIFICATION.md)
- DESIGN_SYSTEM.md (already exists)
- ANIMATION_GUIDE.md
- COMPONENT_API.md
- FIGMA_HANDOFF_GUIDE.md

#### 4. Code Samples
- Button component implementation
- Input field implementation
- Card component implementation
- Animation utilities
- Theme configuration

---

## 🎯 Design Principles Recap

### 1. **Government Trust**
- Official blue color palette
- Professional typography
- Clear hierarchy
- Transparent status updates

### 2. **Youth Appeal**
- Modern, vibrant design
- Gamification elements
- Smooth animations
- Engaging micro-interactions

### 3. **Simplicity**
- Clear CTAs
- Minimal steps to report
- Visual feedback
- Intuitive navigation

### 4. **Accessibility**
- High contrast
- Large touch targets
- Screen reader support
- Font scaling

### 5. **Performance**
- Optimized images
- Smooth 60fps animations
- Fast load times
- Offline support indicators

---

## 📞 Next Steps

1. **Review this specification** and provide feedback
2. **I'll create the Figma design file** with all screens
3. **Build interactive prototype** for user testing
4. **Export all assets** in required formats
5. **Provide implementation support** during development

---

**This comprehensive UI/UX design brings together government trust and modern appeal, creating an engaging civic reporting experience for all citizens.** 🎨🚀
