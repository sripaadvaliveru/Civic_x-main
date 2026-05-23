# 📦 Civic Connect - Component Library API

## Overview
This document provides the complete API reference for all reusable UI components in the Civic Connect mobile app.

---

## 🔘 Buttons

### PrimaryButton

**Description:** Main action button with gradient background and animations.

#### Props
```typescript
interface PrimaryButtonProps {
  text: string;                    // Button label
  onPress: () => void;             // Press handler
  disabled?: boolean;              // Disabled state (default: false)
  loading?: boolean;               // Loading state (default: false)
  icon?: string;                   // Feather icon name (optional)
  iconPosition?: 'left' | 'right'; // Icon position (default: 'left')
  size?: 'small' | 'medium' | 'large'; // Button size (default: 'medium')
  variant?: 'primary' | 'secondary' | 'success' | 'danger'; // Style variant
  fullWidth?: boolean;             // Full width button (default: false)
  style?: ViewStyle;               // Additional styles
  testID?: string;                 // Test identifier
}
```

#### Usage
```javascript
import { PrimaryButton } from '@/components/PrimaryButton';

<PrimaryButton 
  text="Submit Report"
  icon="send"
  onPress={handleSubmit}
  loading={isSubmitting}
  variant="primary"
  size="large"
/>
```

#### Variants
- **primary**: Blue gradient (#1E40AF to #3B82F6)
- **secondary**: White with blue border
- **success**: Green gradient (#10B981 to #059669)
- **danger**: Red solid (#EF4444)

#### Accessibility
```javascript
accessible={true}
accessibilityRole="button"
accessibilityLabel={text}
accessibilityState={{ disabled }}
```

---

### IconButton

**Description:** Small circular button with icon only.

#### Props
```typescript
interface IconButtonProps {
  icon: string;                    // Feather icon name
  onPress: () => void;            // Press handler
  size?: number;                  // Icon size (default: 24)
  color?: string;                 // Icon color (default: #6B7280)
  backgroundColor?: string;        // Background color (default: #F3F4F6)
  badge?: number;                 // Badge count (optional)
  disabled?: boolean;
  testID?: string;
}
```

#### Usage
```javascript
<IconButton 
  icon="bell"
  onPress={handleNotificationPress}
  badge={3}
  color="#1E40AF"
/>
```

---

## 📝 Input Fields

### InputField

**Description:** Text input with label, error states, and icons.

#### Props
```typescript
interface InputFieldProps {
  label?: string;                  // Field label
  placeholder?: string;            // Placeholder text
  value: string;                   // Input value
  onChangeText: (text: string) => void; // Change handler
  secureTextEntry?: boolean;       // Password mode
  multiline?: boolean;             // Multiline textarea
  numberOfLines?: number;          // Lines for multiline (default: 4)
  error?: string;                  // Error message
  icon?: string;                   // Left icon name
  rightIcon?: string;              // Right icon name
  onRightIconPress?: () => void;   // Right icon press handler
  keyboardType?: KeyboardType;     // Keyboard type
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  editable?: boolean;              // Editable state (default: true)
  maxLength?: number;              // Max character length
  required?: boolean;              // Required field indicator
  testID?: string;
}
```

#### Usage
```javascript
<InputField 
  label="Email Address"
  placeholder="Enter your email"
  value={email}
  onChangeText={setEmail}
  icon="mail"
  error={emailError}
  keyboardType="email-address"
  autoCapitalize="none"
  required
/>

<InputField 
  label="Password"
  placeholder="Enter password"
  value={password}
  onChangeText={setPassword}
  secureTextEntry={!showPassword}
  icon="lock"
  rightIcon={showPassword ? "eye-off" : "eye"}
  onRightIconPress={() => setShowPassword(!showPassword)}
  required
/>
```

#### States
- **Default**: Gray border, light background
- **Focus**: Blue border, white background
- **Error**: Red border, error message below
- **Disabled**: Gray background, reduced opacity

---

### SearchBar

**Description:** Search input with icon and clear button.

#### Props
```typescript
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSearch?: () => void;           // Search button press
  onClear?: () => void;            // Clear button press
  autoFocus?: boolean;
  testID?: string;
}
```

#### Usage
```javascript
<SearchBar 
  value={searchQuery}
  onChangeText={setSearchQuery}
  placeholder="Search issues..."
  onSearch={handleSearch}
/>
```

---

## 🏷️ Badges & Tags

### StatusBadge

**Description:** Colored badge for issue status.

#### Props
```typescript
interface StatusBadgeProps {
  status: 'pending' | 'active' | 'resolved' | 'rejected';
  size?: 'small' | 'medium';      // Badge size (default: 'medium')
  customText?: string;             // Override default text
  testID?: string;
}
```

#### Usage
```javascript
<StatusBadge status="pending" />
<StatusBadge status="resolved" size="small" />
<StatusBadge status="active" customText="In Review" />
```

#### Auto Styling
| Status   | Background  | Text Color | Text       |
|----------|-------------|------------|------------|
| pending  | #FEF3C7     | #92400E    | PENDING    |
| active   | #DBEAFE     | #1E40AF    | IN PROGRESS|
| resolved | #D1FAE5     | #065F46    | RESOLVED   |
| rejected | #FEE2E2     | #991B1B    | REJECTED   |

---

### CategoryChip

**Description:** Selectable category filter chip.

#### Props
```typescript
interface CategoryChipProps {
  label: string;                   // Chip label
  icon?: string;                   // Icon name
  selected?: boolean;              // Selected state
  onPress?: () => void;            // Press handler
  count?: number;                  // Item count badge
  testID?: string;
}
```

#### Usage
```javascript
<CategoryChip 
  label="Roads"
  icon="navigation-2"
  selected={category === 'roads'}
  onPress={() => setCategory('roads')}
  count={12}
/>
```

---

## 🖼️ Cards

### IssueCard

**Description:** Card displaying issue summary with image, status, and details.

#### Props
```typescript
interface IssueCardProps {
  issue: {
    id: string;
    title: string;
    status: 'pending' | 'active' | 'resolved' | 'rejected';
    category: string;
    location: string;
    imageUrl?: string;
    createdAt: Date;
    assignedTo?: string;
  };
  onPress?: () => void;            // Card press handler
  onLongPress?: () => void;        // Long press handler
  showSwipeActions?: boolean;      // Enable swipe actions
  testID?: string;
}
```

#### Usage
```javascript
<IssueCard 
  issue={{
    id: '12345',
    title: 'Pothole on MG Road',
    status: 'pending',
    category: 'Roads',
    location: 'MG Road, Bangalore',
    imageUrl: 'https://...',
    createdAt: new Date(),
  }}
  onPress={() => navigation.navigate('IssueDetail', { id: '12345' })}
  showSwipeActions
/>
```

#### Swipe Actions
- **Swipe Right**: Share issue
- **Swipe Left**: Delete issue (if allowed)

---

### StatCard

**Description:** Card displaying statistics with icon.

#### Props
```typescript
interface StatCardProps {
  icon: string;                    // Icon name
  value: number | string;          // Stat value
  label: string;                   // Stat label
  color?: string;                  // Accent color (default: #1E40AF)
  loading?: boolean;               // Loading skeleton state
  onPress?: () => void;            // Optional press handler
  testID?: string;
}
```

#### Usage
```javascript
<StatCard 
  icon="file-text"
  value={12}
  label="Reports"
  color="#1E40AF"
/>

<StatCard 
  icon="check-circle"
  value={8}
  label="Resolved"
  color="#10B981"
  loading={isLoading}
/>
```

---

### InfoCard

**Description:** Generic card container with optional header.

#### Props
```typescript
interface InfoCardProps {
  title?: string;                  // Card title
  subtitle?: string;               // Card subtitle
  children: React.ReactNode;       // Card content
  headerIcon?: string;             // Header icon
  headerAction?: React.ReactNode;  // Header action element
  onPress?: () => void;            // Card press handler
  style?: ViewStyle;
  testID?: string;
}
```

#### Usage
```javascript
<InfoCard 
  title="Description"
  headerIcon="info"
>
  <Text>Large pothole causing traffic issues...</Text>
</InfoCard>
```

---

## 🗺️ Location & Media

### LocationPicker

**Description:** Component for selecting and displaying location.

#### Props
```typescript
interface LocationPickerProps {
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  onLocationSelect: (location: Location) => void;
  showMap?: boolean;               // Show map preview (default: false)
  required?: boolean;
  error?: string;
  testID?: string;
}
```

#### Usage
```javascript
<LocationPicker 
  location={selectedLocation}
  onLocationSelect={setLocation}
  showMap
  required
  error={locationError}
/>
```

---

### PhotoUpload

**Description:** Photo upload component with preview and multiple images.

#### Props
```typescript
interface PhotoUploadProps {
  images: string[];                // Array of image URIs
  onImagesChange: (images: string[]) => void;
  maxImages?: number;              // Max number of images (default: 5)
  required?: boolean;
  error?: string;
  allowCamera?: boolean;           // Allow camera capture (default: true)
  allowGallery?: boolean;          // Allow gallery selection (default: true)
  testID?: string;
}
```

#### Usage
```javascript
<PhotoUpload 
  images={photos}
  onImagesChange={setPhotos}
  maxImages={5}
  required
  allowCamera
  allowGallery
/>
```

---

### AudioRecorder

**Description:** Audio recording component with playback.

#### Props
```typescript
interface AudioRecorderProps {
  audioUri?: string;               // Recorded audio URI
  onRecordingComplete: (uri: string) => void;
  onRecordingDelete?: () => void;
  maxDuration?: number;            // Max duration in seconds (default: 60)
  testID?: string;
}
```

#### Usage
```javascript
<AudioRecorder 
  audioUri={voiceNote}
  onRecordingComplete={setVoiceNote}
  onRecordingDelete={() => setVoiceNote(null)}
  maxDuration={120}
/>
```

---

## 🎭 Modals & Overlays

### BottomSheet

**Description:** Slide-up bottom sheet modal.

#### Props
```typescript
interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  height?: number | string;        // Height of sheet (default: '50%')
  closeOnBackdropPress?: boolean;  // Close on backdrop tap (default: true)
  testID?: string;
}
```

#### Usage
```javascript
<BottomSheet 
  visible={showFilter}
  onClose={() => setShowFilter(false)}
  title="Filter Issues"
  height="60%"
>
  <FilterContent />
</BottomSheet>
```

---

### ConfirmDialog

**Description:** Confirmation dialog with yes/no actions.

#### Props
```typescript
interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;            // Confirm button text (default: 'Confirm')
  cancelText?: string;             // Cancel button text (default: 'Cancel')
  confirmVariant?: 'primary' | 'danger'; // Confirm button style
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string;
}
```

#### Usage
```javascript
<ConfirmDialog 
  visible={showDeleteConfirm}
  title="Delete Issue"
  message="Are you sure you want to delete this issue? This action cannot be undone."
  confirmText="Delete"
  cancelText="Cancel"
  confirmVariant="danger"
  onConfirm={handleDelete}
  onCancel={() => setShowDeleteConfirm(false)}
/>
```

---

### Toast

**Description:** Brief notification message.

#### Props
```typescript
interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;               // Duration in ms (default: 3000)
  onDismiss?: () => void;
  testID?: string;
}
```

#### Usage
```javascript
// Using Toast component
<Toast 
  visible={showToast}
  message="Issue submitted successfully!"
  type="success"
  duration={3000}
  onDismiss={() => setShowToast(false)}
/>

// Using Toast utility
import { showToast } from '@/utils/toast';

showToast({
  message: 'Report submitted!',
  type: 'success'
});
```

---

## 📊 Data Display

### Timeline

**Description:** Vertical timeline for issue status updates.

#### Props
```typescript
interface TimelineProps {
  events: Array<{
    id: string;
    title: string;
    description?: string;
    timestamp: Date;
    status: 'pending' | 'active' | 'resolved' | 'rejected';
    user?: {
      name: string;
      avatar?: string;
      role?: string;
    };
  }>;
  testID?: string;
}
```

#### Usage
```javascript
<Timeline 
  events={[
    {
      id: '1',
      title: 'Resolved',
      description: 'Issue has been fixed',
      timestamp: new Date('2025-12-09T14:30:00'),
      status: 'resolved',
      user: {
        name: 'Municipal Officer',
        role: 'BBMP'
      }
    },
    {
      id: '2',
      title: 'In Progress',
      timestamp: new Date('2025-12-08T10:00:00'),
      status: 'active'
    },
    {
      id: '3',
      title: 'Submitted',
      timestamp: new Date('2025-12-08T09:00:00'),
      status: 'pending'
    }
  ]}
/>
```

---

### ProgressBar

**Description:** Horizontal progress indicator.

#### Props
```typescript
interface ProgressBarProps {
  progress: number;                // 0 to 1
  color?: string;                  // Progress color (default: #1E40AF)
  backgroundColor?: string;        // Track color (default: #E5E7EB)
  height?: number;                 // Bar height (default: 8)
  animated?: boolean;              // Animate progress (default: true)
  showPercentage?: boolean;        // Show percentage text (default: false)
  testID?: string;
}
```

#### Usage
```javascript
<ProgressBar 
  progress={0.75}
  color="#10B981"
  height={10}
  animated
  showPercentage
/>
```

---

## 🧭 Navigation

### BottomNav

**Description:** Bottom tab navigation bar.

#### Props
```typescript
interface BottomNavProps {
  activeRoute: string;
  navigation: NavigationProp;
  routes: Array<{
    name: string;
    label: string;
    icon: string;
    badge?: number;
  }>;
  testID?: string;
}
```

#### Usage
```javascript
<BottomNav 
  activeRoute={route.name}
  navigation={navigation}
  routes={[
    {  name: 'Home', label: 'Home', icon: 'home' },
    { name: 'Report', label: 'Report', icon: 'plus-circle' },
    { name: 'MyIssues', label: 'Issues', icon: 'list', badge: 3 },
    { name: 'Map', label: 'Map', icon: 'map-pin' },
    { name: 'Profile', label: 'Profile', icon: 'user' }
  ]}
/>
```

---

### Header

**Description:** Screen header with title and actions.

#### Props
```typescript
interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;              // Show back button (default: false)
  onBackPress?: () => void;
  rightActions?: React.ReactNode;  // Right side actions
  gradient?: boolean;              // Use gradient background (default: true)
  transparent?: boolean;           // Transparent header (default: false)
  testID?: string;
}
```

#### Usage
```javascript
<Header 
  title="My Issues"
  showBack={false}
  rightActions={
    <>
      <IconButton icon="search" onPress={handleSearch} />
      <IconButton icon="filter" onPress={handleFilter} />
    </>
  }
  gradient
/>
```

---

## 🎨 Utility Components

### EmptyState

**Description:** Empty state with illustration and message.

#### Props
```typescript
interface EmptyStateProps {
  icon: string;                    // Icon name
  title: string;
  message: string;
  actionText?: string;             // CTA button text
  onActionPress?: () => void;      // CTA button handler
  illustration?: React.ReactNode;  // Custom illustration
  testID?: string;
}
```

#### Usage
```javascript
<EmptyState 
  icon="inbox"
  title="No Issues Yet"
  message="You haven't reported any issues. Start by reporting a civic problem in your area."
  actionText="Report Issue"
  onActionPress={() => navigation.navigate('Report')}
/>
```

---

### LoadingSpinner

**Description:** Loading indicator with optional text.

#### Props
```typescript
interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large'; // Spinner size
  color?: string;                  // Spinner color (default: #1E40AF)
  message?: string;                // Loading message
  fullScreen?: boolean;            // Full screen overlay (default: false)
  testID?: string;
}
```

#### Usage
```javascript
<LoadingSpinner 
  size="large"
  message="Submitting your report..."
  fullScreen
/>
```

---

### Skeleton

**Description:** Skeleton loading placeholder.

#### Props
```typescript
interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}
```

#### Usage
```javascript
{loading ? (
  <>
    <Skeleton width="100%" height={200} borderRadius={12} />
    <Skeleton width="80%" height={20} style={{ marginTop: 8 }} />
    <Skeleton width="60%" height={16} style={{ marginTop: 4 }} />
  </>
) : (
  <IssueCard issue={issue} />
)}
```

---

## 🎯 Form Components

### FormGroup

**Description:** Form field container with label and error.

#### Props
```typescript
interface FormGroupProps {
  label?: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  testID?: string;
}
```

#### Usage
```javascript
<FormGroup label="Issue Title" required error={titleError}>
  <InputField 
    value={title}
    onChangeText={setTitle}
    placeholder="Brief description..."
  />
</FormGroup>
```

---

### RadioGroup

**Description:** Radio button group.

#### Props
```typescript
interface RadioGroupProps {
  options: Array<{
    label: string;
    value: string;
    description?: string;
  }>;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  horizontal?: boolean;            // Horizontal layout (default: false)
  testID?: string;
}
```

#### Usage
```javascript
<RadioGroup 
  label="Priority"
  options={[
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Urgent', value: 'urgent', description: 'Requires immediate attention' }
  ]}
  value={priority}
  onChange={setPriority}
  horizontal
/>
```

---

### Checkbox

**Description:** Single checkbox with label.

#### Props
```typescript
interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  testID?: string;
}
```

#### Usage
```javascript
<Checkbox 
  label="I agree to the terms and conditions"
  checked={agreedToTerms}
  onChange={setAgreedToTerms}
/>
```

---

## 🎪 Advanced Components

### ImageCarousel

**Description:** Swipeable image carousel with indicators.

#### Props
```typescript
interface ImageCarouselProps {
  images: string[];                // Array of image URLs
  height?: number;                 // Carousel height (default: 300)
  autoPlay?: boolean;              // Auto advance (default: false)
  autoPlayInterval?: number;       // Interval in ms (default: 3000)
  onImagePress?: (index: number) => void; // Image tap handler
  testID?: string;
}
```

#### Usage
```javascript
<ImageCarousel 
  images={issue.photos}
  height={300}
  onImagePress={(index) => openFullScreen(index)}
/>
```

---

### Map

**Description:** Interactive map component.

#### Props
```typescript
interface MapProps {
  location: {
    latitude: number;
    longitude: number;
  };
  markers?: Array<{
    id: string;
    coordinate: { latitude: number; longitude: number };
    title: string;
    description?: string;
  }>;
  height?: number;                 // Map height (default: 300)
  interactive?: boolean;           // Allow interaction (default: true)
  showUserLocation?: boolean;      // Show user location (default: false)
  onMarkerPress?: (markerId: string) => void;
  testID?: string;
}
```

#### Usage
```javascript
<Map 
  location={{
    latitude: issue.location.lat,
    longitude: issue.location.lng
  }}
  markers={[{
    id: issue.id,
    coordinate: { latitude: issue.location.lat, longitude: issue.location.lng },
    title: issue.title
  }]}
  height={200}
  interactive={false}
/>
```

---

## 🧪 Testing Utilities

### Component Testing Example

```javascript
import { render, fireEvent } from '@testing-library/react-native';
import { PrimaryButton } from '@/components/PrimaryButton';

describe('PrimaryButton', () => {
  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <PrimaryButton 
        text="Submit"
        onPress={onPress}
        testID="submit-button"
      />
    );

    fireEvent.press(getByTestId('submit-button'));
    expect(onPress).toHaveBeenCalled();
  });

  it('shows loading state correctly', () => {
    const { getByTestId } = render(
      <PrimaryButton 
        text="Submit"
        loading={true}
        testID="submit-button"
      />
    );

    expect(getByTestId('loading-spinner')).toBeTruthy();
  });
});
```

---

## 📝 Usage Guidelines

### Import Convention
```javascript
// Named imports for individual components
import { PrimaryButton, InputField, StatusBadge } from '@/components';

// Or import individually
import PrimaryButton from '@/components/PrimaryButton';
```

### Styling Convention
```javascript
// Use design tokens
import { COLORS, SPACING, FONTS } from '@/constants/tokens';

// Custom styles
const styles = StyleSheet.create({
  container: {
    padding: SPACING.MD,
    backgroundColor: COLORS.SURFACE
  },
  title: {
    ...FONTS.H2,
    color: COLORS.TEXT_PRIMARY
  }
});
```

---

**This component library ensures consistency, reusability, and maintainability across the entire application.** 📦✨
