# 🎬 Civic Connect - Animation & Micro-Interaction Guide

## Overview
This guide provides detailed animation specifications for the Civic Connect mobile app, ensuring smooth, delightful user interactions while maintaining performance.

---

## ⚙️ Animation Configuration

### Timing Constants
```javascript
export const ANIMATION_DURATION = {
  FAST: 150,      // Quick UI changes (icon swaps, small movements)
  NORMAL: 250,    // Standard transitions (modal, cards)
  SLOW: 350,      // Page transitions
  VERY_SLOW: 500  // Complex animations (success states)
};

export const EASING = {
  EASE_IN: 'ease-in',
  EASE_OUT: 'ease-out',
  EASE_IN_OUT: 'ease-in-out',
  LINEAR: 'linear',
  SPRING: { tension: 40, friction: 7 }
};
```

---

## 🎯 Component Animations

### 1. Button Press Animation

#### Primary Button
```javascript
import { Animated } from 'react-native';

const ButtonPressAnimation = () => {
  const scale = new Animated.Value(1);
  const shadowOpacity = new Animated.Value(0.15);

  const handlePressIn = () => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(shadowOpacity, {
        toValue: 0.05,
        duration: 100,
        useNativeDriver: false
      })
    ]).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      tension: 40,
      friction: 7,
      useNativeDriver: true
    }).start();
    
    Animated.timing(shadowOpacity, {
      toValue: 0.15,
      duration: 150,
      useNativeDriver: false
    }).start();
  };

  return {
    transform: [{ scale }],
    shadowOpacity
  };
};
```

**Visual Effect:**
- Press: Scale down to 95%, reduce shadow
- Release: Spring back to 100%, restore shadow
- Duration: 100ms press, 150ms release

---

### 2. Card Tap Animation

```javascript
const CardTapAnimation = () => {
  const scale = new Animated.Value(1);
  const opacity = new Animated.Value(1);

  const animatePress = () => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 0.98,
        duration: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      }),
      Animated.timing(opacity, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: true
      })
    ]).start();
  };

  const animateRelease = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true
      })
    ]).start();
  };

  return { scale, opacity, animatePress, animateRelease };
};
```

**When to Use:**
- Issue cards
- Settings menu items
- Category selection cards

---

### 3. Page Transition Animations

#### Slide from Right (Stack Navigation)
```javascript
const screenOptions = {
  cardStyleInterpolator: ({ current, layouts }) => {
    return {
      cardStyle: {
        transform: [
          {
            translateX: current.progress.interpolate({
              inputRange: [0, 1],
              outputRange: [layouts.screen.width, 0],
            }),
          },
        ],
      },
      overlayStyle: {
        opacity: current.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 0.5],
        }),
      },
    };
  },
  transitionSpec: {
    open: {
      animation: 'spring',
      config: {
        stiffness: 1000,
        damping: 500,
        mass: 3,
        overshootClamping: true,
        restDisplacementThreshold: 0.01,
        restSpeedThreshold: 0.01,
      },
    },
    close: {
      animation: 'timing',
      config: {
        duration: 300,
        easing: Easing.out(Easing.cubic),
      },
    },
  },
};
```

#### Modal Slide Up
```javascript
const modalAnimation = {
  presentation: 'modal',
  cardStyleInterpolator: ({ current, layouts }) => ({
    cardStyle: {
      transform: [
        {
          translateY: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.height, 0],
          }),
        },
      ],
    },
  }),
};
```

---

### 4. Success Animation (Checkmark)

```javascript
const SuccessAnimation = () => {
  const scale = new Animated.Value(0);
  const rotation = new Animated.Value(0);
  const opacity = new Animated.Value(0);

  const playSuccess = () => {
    // First, fade in
    Animated.timing(opacity, {
      toValue: 1,
      duration: 100,
      useNativeDriver: true
    }).start(() => {
      // Then animate scale and rotation
      Animated.parallel([
        Animated.sequence([
          Animated.spring(scale, {
            toValue: 1.2,
            tension: 40,
            friction: 5,
            useNativeDriver: true
          }),
          Animated.spring(scale, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true
          })
        ]),
        Animated.timing(rotation, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true
        })
      ]).start();
    });
  };

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return {
    opacity,
    transform: [
      { scale },
      { rotate: rotateInterpolate }
    ]
  };
};
```

**Use Cases:**
- Form submission success
- Issue reported successfully
- Profile updated
- Achievement unlocked

---

### 5. Loading Spinner (Government Logo Pulse)

```javascript
const LoadingAnimation = () => {
  const pulse = new Animated.Value(1);
  const opacity = new Animated.Value(1);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.1,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          })
        ]),
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.4,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          })
        ])
      ])
    );
    
    animation.start();
    return () => animation.stop();
  }, []);

  return { scale: pulse, opacity };
};
```

---

### 6. Pull to Refresh

```javascript
const PullToRefreshAnimation = () => {
  const spin = new Animated.Value(0);

  const startSpinning = () => {
    spin.setValue(0);
    Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true
      })
    ).start();
  };

  const spinInterpolate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return {
    transform: [{ rotate: spinInterpolate }],
    startSpinning
  };
};
```

---

### 7. Notification Bell Shake

```javascript
const NotificationShake = () => {
  const shakeAnimation = new Animated.Value(0);

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shakeAnimation, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shakeAnimation, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true
      })
    ]).start();
  };

  return {
    transform: [{ translateX: shakeAnimation }],
    shake
  };
};
```

---

### 8. Floating Action Button (FAB)

#### Reveal Animation
```javascript
const FABAnimation = () => {
  const scale = new Animated.Value(0);
  const rotation = new Animated.Value(0);

  const show = () => {
    Animated.spring(scale, {
      toValue: 1,
      tension: 40,
      friction: 7,
      useNativeDriver: true
    }).start();
  };

  const hide = () => {
    Animated.timing(scale, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true
    }).start();
  };

  const press = () => {
    Animated.spring(rotation, {
      toValue: 1,
      tension: 50,
      friction: 5,
      useNativeDriver: true
    }).start(() => {
      rotation.setValue(0);
    });
  };

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg']
  });

  return {
    transform: [
      { scale },
      { rotate: rotateInterpolate }
    ],
    show,
    hide,
    press
  };
};
```

---

### 9. Filter Tab Switch

```javascript
const TabSwitchAnimation = () => {
  const underlinePosition = new Animated.Value(0);
  const tabWidth = 100; // Adjust based on your tab width

  const switchTab = (tabIndex) => {
    Animated.spring(underlinePosition, {
      toValue: tabIndex * tabWidth,
      tension: 50,
      friction: 8,
      useNativeDriver: true
    }).start();
  };

  return {
    transform: [{ translateX: underlinePosition }],
    switchTab
  };
};
```

---

### 10. Card Stagger Animation (List Items)

```javascript
const StaggeredListAnimation = (items) => {
  const animations = items.map(() => new Animated.Value(0));

  const staggerIn = () => {
    const staggeredAnimations = animations.map((anim, index) => {
      return Animated.timing(anim, {
        toValue: 1,
        duration: 300,
        delay: index * 100, // 100ms delay between each item
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true
      });
    });

    Animated.stagger(100, staggeredAnimations).start();
  };

  return animations.map(anim => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0]
        })
      }
    ]
  }));
};
```

---

### 11. Audio Waveform Animation

```javascript
const WaveformAnimation = () => {
  const waves = [
    new Animated.Value(0.3),
    new Animated.Value(0.5),
    new Animated.Value(0.7),
    new Animated.Value(0.4),
    new Animated.Value(0.6)
  ];

  const animateWaves = () => {
    const animations = waves.map((wave) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(wave, {
            toValue: Math.random(),
            duration: 300 + Math.random() * 200,
            useNativeDriver: false
          }),
          Animated.timing(wave, {
            toValue: Math.random(),
            duration: 300 + Math.random() * 200,
            useNativeDriver: false
          })
        ])
      );
    });

    Animated.parallel(animations).start();
  };

  return { waves, animateWaves };
};
```

---

### 12. Form Validation Error Shake

```javascript
const ErrorShakeAnimation = () => {
  const shake = new Animated.Value(0);

  const triggerError = () => {
    Animated.sequence([
      Animated.timing(shake, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shake, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shake, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shake, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shake, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true
      })
    ]).start();
  };

  return {
    transform: [{ translateX: shake }],
    triggerError
  };
};
```

---

### 13. Confetti Animation (Success)

```javascript
const ConfettiAnimation = () => {
  const confettiPieces = Array(20).fill(0).map(() => ({
    x: new Animated.Value(0),
    y: new Animated.Value(0),
    rotation: new Animated.Value(0),
    opacity: new Animated.Value(1)
  }));

  const celebrate = () => {
    const animations = confettiPieces.map((piece) => {
      return Animated.parallel([
        Animated.timing(piece.x, {
          toValue: (Math.random() - 0.5) * 300,
          duration: 1000,
          useNativeDriver: true
        }),
        Animated.timing(piece.y, {
          toValue: 500,
          duration: 1000,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true
        }),
        Animated.timing(piece.rotation, {
          toValue: Math.random() * 10,
          duration: 1000,
          useNativeDriver: true
        }),
        Animated.timing(piece.opacity, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true
        })
      ]);
    });

    Animated.parallel(animations).start();
  };

  return { confettiPieces, celebrate };
};
```

---

### 14. Progress Bar Fill

```javascript
const ProgressBarAnimation = () => {
  const progress = new Animated.Value(0);

  const animateProgress = (toValue) => {
    Animated.timing(progress, {
      toValue: toValue, // 0 to 1
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false // width animation
    }).start();
  };

  const widthInterpolate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });

  return { width: widthInterpolate, animateProgress };
};
```

---

### 15. Counter Animation (Stats)

```javascript
const CounterAnimation = (start, end, duration = 1000) => {
  const [displayValue, setDisplayValue] = useState(start);
  const animatedValue = useRef(new Animated.Value(start)).current;

  const animate = () => {
    Animated.timing(animatedValue, {
      toValue: end,
      duration: duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start();

    const listener = animatedValue.addListener(({ value }) => {
      setDisplayValue(Math.floor(value));
    });

    return () => animatedValue.removeListener(listener);
  };

  return { displayValue, animate };
};
```

---

## 🎭 Interaction Patterns

### Haptic Feedback
```javascript
import * as Haptics from 'expo-haptics';

const HAPTIC_PATTERNS = {
  LIGHT: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  MEDIUM: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  HEAVY: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
  SUCCESS: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  WARNING: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  ERROR: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  SELECTION: () => Haptics.selectionAsync()
};

// Usage
<TouchableOpacity 
  onPress={() => {
    HAPTIC_PATTERNS.LIGHT();
    handlePress();
  }}
>
```

**When to Use:**
- Button taps: LIGHT
- Important actions: MEDIUM
- Delete/destructive: HEAVY
- Form submission success: SUCCESS
- Validation error: ERROR
- Tab/filter switch: SELECTION

---

## 🎨 Special Effects

### Skeleton Loading
```javascript
const SkeletonAnimation = () => {
  const shimmer = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true
      })
    ).start();
  }, []);

  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-300, 300]
  });

  return {
    transform: [{ translateX }]
  };
};
```

---

## ⚡ Performance Tips

### 1. Use Native Driver
```javascript
// ✅ Good - Uses native driver
Animated.timing(value, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true // Runs on UI thread
}).start();

// ❌ Avoid - Runs on JS thread
Animated.timing(value, {
  toValue: 1,
  duration: 300,
  useNativeDriver: false
}).start();
```

**Can use native driver:**
- opacity
- transform (translate, scale, rotate)

**Cannot use native driver:**
- width, height
- top, left, right, bottom
- backgroundColor
- borderRadius

### 2. Avoid Inline Styles
```javascript
// ❌ Bad - Creates new object every render
<Animated.View style={{ opacity: fadeAnim }} />

// ✅ Good - Reuses style object
const animatedStyle = useMemo(() => ({
  opacity: fadeAnim
}), [fadeAnim]);

<Animated.View style={animatedStyle} />
```

### 3. Use InteractionManager
```javascript
import { InteractionManager } from 'react-native';

const handleNavigation = () => {
  InteractionManager.runAfterInteractions(() => {
    // Animation has completed, now run expensive operation
    navigation.navigate('NextScreen');
  });
};
```

---

## 📚 Animation Library

### Recommended Packages

1. **react-native-reanimated** (Advanced animations)
2. **lottie-react-native** (JSON-based animations)
3. **react-native-animatable** (Pre-built animations)
4. **react-native-shared-element** (Hero transitions)

---

## 🎯 Animation Decision Tree

```
Is it a simple fade/scale?
├─ Yes → Use Animated API with native driver
└─ No → Is it gesture-based?
    ├─ Yes → Use react-native-reanimated
    └─ No → Is it complex (character animation)?
        ├─ Yes → Use Lottie
        └─ No → Use Animated API
```

---

## 📋 Animation Checklist

- [ ] All animations use native driver where possible
- [ ] Duration follows design system (150ms, 250ms, 350ms)
- [ ] Haptic feedback added to important interactions
- [ ] Loading states have skeleton/spinner animations
- [ ] Success states have celebration animations
- [ ] Error states have shake/highlight animations
- [ ] Page transitions are smooth (60fps)
- [ ] No janky scrolling or interactions
- [ ] Tested on low-end devices
- [ ] Reduced motion accessibility considered

---

**Smooth animations create delight. Use them wisely!** ✨
