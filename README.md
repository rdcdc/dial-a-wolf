# dial-a-wolf

A Twilio-powered phone service at 915-97-LOBOS that provided weekly updated wolf howl sounds and rotating NYC activity recommendations.

## Overview

For one year, this Node.js application managed a phone line where callers could:
- Listen to different wolf howl recordings (updated weekly)
- Navigate menu options for NYC recommendations including movies, music events, and trivia quizzes

The menu content rotated based on the week, providing fresh recommendations and interactive experiences for callers.

## Architecture

The system consists of two main Twilio serverless functions and a shared utilities module:

### Shared Utilities (`utils.js`)
A centralized module containing common constants, helper functions, and error handling utilities:
- **Constants**: Voice settings, audio URLs, pause durations, and Twilio configuration
- **Helper Functions**:
  - `isValidUrl()`: URL validation for audio files
  - `safePlay()`: Safe audio playback with error handling
  - `sayWithPause()`: Text-to-speech with optional pausing and speed control
  - `validateHandlerParams()`: Input validation for handler functions
  - `createErrorResponse()`: Standardized error response generation
  - `redirectToMain()`: Common redirect pattern to main menu
  - `logError()`: Consistent error logging
- **Benefits**: Reduces code duplication, ensures consistent behavior, and simplifies maintenance

### Voice Menu (`voice-menu.js`)
The main menu handler that welcomes users back to the system and presents navigation options:
- **Function**: Provides the primary interface for user interaction
- **Features**: 
  - Plays introductory audio segments
  - Presents menu options via text-to-speech
  - Captures DTMF (digit) input from callers
  - Routes to main content handler
- **Menu Options**: Wolf sounds (1), poems (2), messages (3), party info (4), record of the week (6)
- **Audio**: Uses AWS S3 hosted audio files for enhanced user experience
- **Voice**: Polly.Gregory-Neural for consistent, high-quality speech synthesis

### Content Handler (`hear-a-wolf.js`)
The main content delivery system that processes user selections and provides interactive experiences:
- **Function**: Handles digit input and delivers corresponding content
- **Features**:
  - Wolf sound playback with contextual information
  - NYC event recommendations and party listings
  - Movie recommendations with screening details
  - Music content from curated sources
  - Interactive workout routines
  - Speed control for voice playback
  - Comprehensive error handling and input validation

## Tech Stack

- Node.js
- Twilio Voice API