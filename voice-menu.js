const {
  CONSTANTS,
  safePlay,
  validateHandlerParams,
  createErrorResponse,
  logError
} = require('./utils');

/**
 * Twilio serverless function handler for the main voice menu system.
 * Provides users with navigation options to various features of the dial-a-wolf service
 * and handles digit input gathering for menu selection.
 * 
 * @param {Object} context - Twilio Runtime context object
 * @param {Object} event - Twilio event object containing user input
 * @param {Function} callback - Twilio callback function to return TwiML response
 */
exports.handler = (context, event, callback) => {
  try {
    // Input validation
    validateHandlerParams(event, callback);

    const twiml = new Twilio.twiml.VoiceResponse();

    // Gather configuration for menu input
    const gatherConfig = {
      ...CONSTANTS.GATHER_CONFIG,
      action: '/hear-a-wolf'
    };

    // Play initial media for return to main menu
    safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}segment4.mp3`);

    // Use the Gather verb to capture the user's input
    const gather = twiml.gather(gatherConfig);

    // Determine if this is a first-time call or return visit
    const isInitialCall = event.isInitialCall !== 'false';
    
    // Main menu dialog configuration
    const greetingMessage = isInitialCall 
      ? 'A wolf greets you at the door.' 
      : 'A wolf welcomes you back.';
    
    const menuDialog = [
      { 
        message: greetingMessage, 
        pause: CONSTANTS.PAUSE_DURATIONS.SHORT 
      },
      { 
        message: 'Press 1 for a wolf. Press 2 for a poem. Press 3 for the message. Press 4 for the party. Press 6 for the record of the week.', 
        pause: CONSTANTS.PAUSE_DURATIONS.MEDIUM 
      }
    ];

    // Process menu dialog items
    menuDialog.forEach(item => {
      if (item.message) {
        gather.say({
          voice: CONSTANTS.VOICE_DEFAULT,
          language: CONSTANTS.LANGUAGE_DEFAULT
        }, item.message);

        if (item.pause && item.pause > 0) {
          gather.pause({ length: item.pause });
        }
      }
    });

    // Final media play
    safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}segment2.mp3`);

    callback(null, twiml);

  } catch (error) {
    // Error handling with logging
    logError('voice-menu handler', error);
    
    const errorTwiml = createErrorResponse('Sorry boss, that is not an option.');
    callback(null, errorTwiml);
  }
};
