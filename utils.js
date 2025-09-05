/**
 * Shared utilities for the dial-a-wolf Twilio voice functions.
 * Contains common constants, helper functions, and error handling utilities
 * used across voice-menu.js and hear-a-wolf.js.
 */

/**
 * Common constants used across the application
 */
const CONSTANTS = {
  // Voice and language settings
  VOICE_DEFAULT: 'Polly.Gregory-Neural',
  LANGUAGE_DEFAULT: 'en-US',
  
  // Audio configuration
  BASE_AUDIO_URL: 'https://wolf-bucket-dial.s3.us-east-2.amazonaws.com/',
  
  // Pause durations in seconds
  PAUSE_DURATIONS: {
    SHORT: 1,
    MEDIUM: 2,
    LONG: 3
  },
  
  // Twilio gather configuration
  GATHER_CONFIG: {
    input: 'dtmf',
    numDigits: 1,
    method: 'POST'
  }
};

/**
 * Validates if a given string is a valid URL
 * @param {string} url - The URL to validate
 * @returns {boolean} True if valid URL, false otherwise
 */
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Safely plays audio with URL validation and error logging
 * @param {Object} twiml - The TwiML response object
 * @param {string} url - The audio URL to play
 */
const safePlay = (twiml, url) => {
  if (!twiml || typeof twiml.play !== 'function') {
    console.error('Invalid TwiML object provided to safePlay');
    return;
  }
  
  if (isValidUrl(url)) {
    twiml.play(url);
  } else {
    console.warn(`Invalid audio URL: ${url}`);
  }
};

/**
 * Speaks a message with optional pause and customizable voice settings
 * @param {Object} twiml - The TwiML response object
 * @param {string} message - The message to speak
 * @param {number} [pauseDuration=0] - Duration to pause after speaking (in seconds)
 * @param {string} [voice=CONSTANTS.VOICE_DEFAULT] - Voice to use for speech synthesis
 * @param {boolean} [isNormalSpeed=true] - Whether to use normal speech speed
 */
const sayWithPause = (
  twiml, 
  message, 
  pauseDuration = 0, 
  voice = CONSTANTS.VOICE_DEFAULT,
  isNormalSpeed = true
) => {
  if (!twiml || typeof twiml.say !== 'function') {
    console.error('Invalid TwiML object provided to sayWithPause');
    return;
  }
  
  if (!message || typeof message !== 'string') {
    console.warn('Invalid message provided to sayWithPause');
    return;
  }
  
  // Apply speed control if needed
  const messageText = isNormalSpeed
    ? message
    : `<speak><prosody rate="fast">${message}</prosody></speak>`;

  twiml.say({ voice, language: CONSTANTS.LANGUAGE_DEFAULT }, messageText);

  if (pauseDuration > 0) {
    twiml.pause({ length: pauseDuration });
  }
};

/**
 * Validates required parameters for Twilio handler functions
 * @param {Object} event - Twilio event object
 * @param {Function} callback - Twilio callback function
 * @throws {Error} If validation fails
 */
const validateHandlerParams = (event, callback) => {
  if (!event || typeof callback !== 'function') {
    throw new Error('Invalid parameters: event and callback are required');
  }
};

/**
 * Creates a standardized error response for Twilio handlers
 * @param {string} [errorMessage='Sorry, something went wrong. Please try again.'] - Custom error message
 * @returns {Object} TwiML error response object
 */
const createErrorResponse = (errorMessage = 'Sorry, something went wrong. Please try again.') => {
  const errorTwiml = new Twilio.twiml.VoiceResponse();
  errorTwiml.say({ 
    voice: CONSTANTS.VOICE_DEFAULT, 
    language: CONSTANTS.LANGUAGE_DEFAULT 
  }, errorMessage);
  errorTwiml.hangup();
  
  return errorTwiml;
};

/**
 * Handles common redirect pattern to main menu with optional outro audio
 * @param {Object} twiml - The TwiML response object
 * @param {string} audioFileName - Audio file to play before redirect
 * @param {boolean} [playOutro=true] - Whether to play the outro audio
 * @param {boolean} [isNormalSpeed=true] - Speed setting for voice playback
 */
const redirectToMain = (twiml, audioFileName, playOutro = true, isNormalSpeed = true) => {
  if (!twiml || typeof twiml.redirect !== 'function') {
    console.error('Invalid TwiML object provided to redirectToMain');
    return;
  }
  
  if (playOutro && audioFileName) {
    safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}${audioFileName}`);
  }
  
  twiml.redirect({ method: 'POST' }, `/hello-voice?isInitialCall=false&isNormalSpeed=${isNormalSpeed}`);
};

/**
 * Logs errors with consistent formatting
 * @param {string} functionName - Name of the function where error occurred
 * @param {Error} error - The error object
 */
const logError = (functionName, error) => {
  console.error(`Error in ${functionName}:`, error);
};

module.exports = {
  CONSTANTS,
  isValidUrl,
  safePlay,
  sayWithPause,
  validateHandlerParams,
  createErrorResponse,
  redirectToMain,
  logError
};