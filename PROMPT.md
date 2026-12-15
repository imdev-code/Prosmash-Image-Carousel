# Development Task: Fullscreen Configurable Image Carousel Using Astro, React Islands, Tailwind CSS, and SplideJS

## 1. Project Objective

Develop a single-page web application using **Astro, React Islands, Tailwind CSS, and SplideJS**.

The primary purpose of this webpage is to display an automatically playing image carousel in fullscreen mode on a **16:9 aspect ratio screen**, primarily for digital signage or presentation displays.

The carousel must be configurable through an external `settings.json` file without requiring modifications to the React component.

Prioritize performance, simplicity, maintainability, and configurability.

## 2. Technology Stack

- **Framework:** Astro
- **UI Library:** React (Astro React Integration)
- **Styling:** Tailwind CSS
- **Carousel Library:** SplideJS (`@splidejs/react-splide`)
- **Configuration:** JSON (`settings.json`)
- **Language:** TypeScript

Use the latest mutually compatible stable versions of the required dependencies.

## 3. Functional Requirements

### 3.1. Image Carousel

Create a reusable React Island component that:

- Displays a collection of images in a carousel.
- Automatically transitions between slides.
- Supports infinite looping.
- Supports configurable autoplay speed and transition duration.
- Supports pause-on-hover behavior.
- Supports pause-on-focus behavior.
- Supports navigation arrows.
- Supports pagination indicators.
- Supports responsive behavior.
- Supports optional image captions.
- Uses lazy loading for images where appropriate.
- Displays images using `object-fit: cover`.
- Prevents layout shifts by defining image dimensions or aspect ratios.
- Handles image loading errors gracefully.
- Starts autoplay automatically when the webpage loads.
- Continues playing without requiring user interaction.

### 3.2. External Configuration (settings.json)

Create a `settings.json` file as the single source of truth for carousel configuration.

All SplideJS options must be configurable through this file.

Example configuration:

```json
{
  "carousel": {
    "type": "loop",
    "autoplay": true,
    "interval": 5000,
    "speed": 800,
    "pauseOnHover": false,
    "pauseOnFocus": false,
    "arrows": false,
    "pagination": false,
    "perPage": 1,
    "perMove": 1,
    "gap": "0px",
    "rewind": false,
    "drag": false,
    "keyboard": false,
    "lazyLoad": "nearby",
    "breakpoints": {
      "1024": {
        "perPage": 1
      },
      "768": {
        "perPage": 1
      }
    }
  },
  "display": {
    "fullscreen": true,
    "aspectRatio": "16:9",
    "imageFit": "cover",
    "imagePosition": "center",
    "showCaptions": false,
    "showNavigation": false
  },
  "images": [
    {
      "src": "/images/slide-1.jpg",
      "alt": "First carousel image",
      "caption": "First slide"
    },
    {
      "src": "/images/slide-2.jpg",
      "alt": "Second carousel image",
      "caption": "Second slide"
    },
    {
      "src": "/images/slide-3.jpg",
      "alt": "Third carousel image",
      "caption": "Third slide"
    }
  ]
}
```

Configuration requirements:

- Import `settings.json` into the React Island.
- Map the `carousel` configuration directly to SplideJS options.
- Do not hardcode SplideJS settings inside the component.
- Allow configuration changes by editing only `settings.json`.
- Keep image data separate from carousel behavior.
- Keep display-related settings separate from SplideJS settings.
- Provide sensible default values for optional settings.
- Validate the configuration and handle missing or invalid image data gracefully.
- Use TypeScript interfaces or types to define the configuration structure.
- Avoid duplicating configuration values across multiple files.

**Important:** The example configuration is a starting point. Use valid SplideJS options and ensure the implementation correctly handles optional settings and responsive breakpoints.

### 3.3. Astro and React Island Integration

Use Astro's React integration.

Requirements:

- Keep the main webpage as an Astro page.
- Render the carousel as a React Island.
- Use the appropriate Astro client directive to hydrate the carousel in the browser.
- Prefer `client:load` because autoplay should begin as soon as the page loads.
- Avoid unnecessary client-side JavaScript outside the carousel.
- Keep the application lightweight and optimized for performance.
- Ensure SplideJS initializes correctly after React hydration.

### 3.4. Fullscreen Display and 16:9 Screen Optimization

The webpage will be displayed in **fullscreen mode on a 16:9 aspect ratio screen**.

The primary target resolutions are:

- 1920 × 1080 (Full HD)
- 1280 × 720 (HD)
- 2560 × 1440 (QHD)
- 3840 × 2160 (4K UHD)

Requirements:

- The webpage must occupy 100% of the viewport width and height.
- Optimize the layout for a 16:9 aspect ratio display.
- Remove default browser margins and unnecessary page spacing.
- Prevent unwanted scrollbars.
- Ensure the webpage fits entirely within the viewport.
- The carousel must fill the available screen area.
- Images must maintain their aspect ratio while filling the carousel container.
- Use `object-fit: cover` as the default image display behavior.
- Center images horizontally and vertically using `object-position: center`.
- Avoid image distortion, stretching, or unexpected whitespace.
- Ensure captions, navigation arrows, and pagination indicators remain visible when enabled.
- Use viewport-relative sizing where appropriate.
- Support different screen resolutions while maintaining the intended fullscreen presentation.
- Do not introduce unnecessary headers, footers, navigation menus, or other webpage elements.
- Prioritize a clean, distraction-free presentation experience.

**Expected layout behavior:**

| Element            | Expected dimensions     |
| ------------------ | ----------------------- |
| HTML body          | 100% width and height   |
| Main container     | 100vw × 100vh           |
| Carousel container | 100% width and height   |
| Slide container    | 100% width and height   |
| Image              | 100% width and height   |
| Image fitting      | object-fit: cover       |
| Image positioning  | object-position: center |

Use the following CSS as a reference:

```css
html,
body {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

#app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.splide,
.splide__track,
.splide__list,
.splide__slide {
  width: 100%;
  height: 100%;
}

.splide__slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
```

Adapt the selectors to the actual implementation and Tailwind CSS setup.

**Responsive fallback:**

Although the primary target is a 16:9 screen, the webpage should gracefully adapt to other screen dimensions without breaking the fullscreen layout.

When displaying images with aspect ratios different from the screen, prioritize filling the entire viewport. Cropping is acceptable; stretching or distortion is not.

### 3.5. Fullscreen Behavior

Implement fullscreen support.

Requirements:

- Provide a configurable fullscreen mode through `settings.json`.
- When fullscreen mode is enabled, provide a mechanism to enter browser fullscreen using the Fullscreen API.
- Respect browser security restrictions requiring fullscreen to be triggered by a user interaction.
- Do not assume that setting `fullscreen: true` automatically grants browser fullscreen permissions.
- If fullscreen cannot be activated automatically, provide a minimal fullscreen activation control.
- Hide or minimize the activation control once fullscreen mode is active.
- Handle fullscreen exit and re-entry gracefully.

The carousel must remain functional even when browser fullscreen is unavailable.

## 4. Tailwind CSS Styling

Create a clean, minimal, fullscreen layout.

Requirements:

- Use Tailwind CSS for styling.
- Fullscreen carousel container.
- Responsive image sizing.
- No unnecessary UI elements.
- Smooth carousel transitions.
- Mobile-friendly fallback layout.
- Optional image captions positioned over images.
- Ensure navigation arrows and pagination indicators are visually accessible when enabled.
- Avoid excessive styling that interferes with SplideJS functionality.
- Remove default margins and padding.
- Prevent horizontal and vertical scrolling.
- Use a dark or neutral background as a fallback while images load.

The default presentation should be image-focused, without visible controls or distractions unless enabled through configuration.

## 5. Suggested Project Structure

Use the following project structure:

```text
astro-image-carousel/
│
├── public/
│   └── images/
│       ├── slide-1.jpg
│       ├── slide-2.jpg
│       └── slide-3.jpg
│
├── src/
│   ├── components/
│   │   └── ImageCarousel.tsx
│   │
│   ├── config/
│   │   └── settings.json
│   │
│   ├── layouts/
│   │   └── Layout.astro
│   │
│   ├── pages/
│   │   └── index.astro
│   │
│   └── styles/
│       └── global.css
│
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── README.md
```

You may adjust the structure when necessary, but keep configuration, components, layouts, and pages properly separated.

## 6. Implementation Guidelines

1. Use Astro for the main webpage and React exclusively for the interactive carousel.
2. Use `@splidejs/react-splide` instead of manually implementing carousel functionality.
3. Import the required SplideJS CSS files.
4. Keep carousel configuration independent of the component implementation.
5. Use TypeScript interfaces or types for configuration objects.
6. Avoid unnecessary dependencies.
7. Follow clean code and component reusability principles.
8. Ensure compatibility between Astro, React, Tailwind CSS, and SplideJS.
9. Do not introduce unnecessary abstractions for this single-page application.
10. Ensure the production build completes without errors.
11. Keep the webpage optimized for fullscreen presentation and continuous playback.
12. Add appropriate error handling for invalid configuration and unavailable images.
13. Make the implementation easy to maintain and extend.

## 7. Performance Requirements

Because the webpage is intended for continuous fullscreen display, performance and stability are important.

Requirements:

- Optimize image loading and rendering.
- Use lazy loading where appropriate, without delaying the initial visible slide.
- Preload the first carousel image when beneficial.
- Prevent layout shifts during image loading.
- Avoid unnecessary React re-renders.
- Avoid unnecessary JavaScript execution.
- Ensure smooth transitions without noticeable stuttering.
- Avoid memory leaks or duplicate SplideJS initialization.
- Ensure the carousel can continuously loop without requiring a page refresh.

## 8. Expected Deliverables

Provide a complete and working implementation, including:

- Complete Astro project setup.
- Required package dependencies.
- Astro configuration for React and Tailwind CSS.
- React ImageCarousel component.
- External `settings.json` configuration.
- Main Astro webpage.
- Global Tailwind CSS setup.
- Fullscreen functionality.
- Sample images or clearly documented image placeholders.
- TypeScript configuration and types.
- README with installation and development instructions.

## 9. Acceptance Criteria

The project is considered complete when:

### Core Functionality

- [ ] The Astro webpage loads successfully.
- [ ] The React Island hydrates correctly.
- [ ] SplideJS initializes without errors.
- [ ] Images load correctly from configured paths.
- [ ] Autoplay works automatically.
- [ ] Carousel loops continuously.
- [ ] Navigation arrows and pagination work when enabled.
- [ ] Carousel behavior responds to `settings.json` changes.
- [ ] Optional captions display correctly.

### Fullscreen and Display

- [ ] Webpage occupies the entire viewport.
- [ ] Layout is optimized for 16:9 screens.
- [ ] Tested at 1920 × 1080 resolution.
- [ ] Carousel and images fill the available viewport.
- [ ] No unwanted scrollbars, margins, or whitespace.
- [ ] Images are not distorted or stretched.
- [ ] Images are properly cropped when aspect ratios differ.
- [ ] Fullscreen activation works subject to browser permissions.
- [ ] Layout adapts gracefully to other screen dimensions.

### Performance and Stability

- [ ] Images load efficiently.
- [ ] No unnecessary layout shifts.
- [ ] Transitions are smooth.
- [ ] No duplicate carousel initialization.
- [ ] No browser console errors.
- [ ] Production build completes successfully.

### Configuration

- [ ] SplideJS settings are not unnecessarily hardcoded.
- [ ] Image sources can be changed through `settings.json`.
- [ ] Display options can be changed through `settings.json`.
- [ ] Configuration changes do not require modifying the React component.

## 10. Final Instructions to the Development Agent

Before considering the task complete:

1. Review the complete implementation against all requirements.
2. Verify that the React Island works correctly within Astro.
3. Verify that all SplideJS settings are loaded from `settings.json`.
4. Test autoplay, looping, and image rendering.
5. Test fullscreen behavior.
6. Test the layout at 1920 × 1080 and other common 16:9 resolutions.
7. Run the production build and resolve any errors.
8. Provide a concise summary of the implementation and instructions for running the project.

**Most Important Priorities:**

- Fullscreen 16:9 presentation.
- Automatic, continuous image carousel playback.
- External JSON-based configuration.
- Lightweight Astro architecture using React Islands.
- Smooth image transitions and reliable long-running performance.

The final result should be a lightweight, production-ready fullscreen image carousel webpage that can be managed primarily by editing `settings.json`, without modifying the React component or Astro page.
