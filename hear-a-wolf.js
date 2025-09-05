const {
  CONSTANTS,
  safePlay,
  sayWithPause,
  validateHandlerParams,
  createErrorResponse,
  redirectToMain,
  logError
} = require('./utils');

/**
 * Twilio serverless function handler for the "Hear a Wolf" interactive voice response system.
 * Processes user digit input and responds with audio content including wolf sounds, events,
 * movie recommendations, music, workout routines, and speed control.
 * 
 * @param {Object} context - Twilio Runtime context object
 * @param {Object} event - Twilio event object containing user input
 * @param {string} event.Digits - The digit pressed by the user
 * @param {string} [event.isNormalSpeed] - Speed setting for voice playback
 * @param {Function} callback - Twilio callback function to return TwiML response
 */
exports.handler = (context, event, callback) => {
  try {
    // Input validation
    validateHandlerParams(event, callback);

    const twiml = new Twilio.twiml.VoiceResponse();
    
    // Extract user input and configuration
    const digit = event.Digits || '';
    let isNormalSpeed = event.isNormalSpeed ? event.isNormalSpeed === 'true' : true;
    
    // Audio configuration
    const audioBaseName = 'spirit-mendacity';

  // Play intro audio for all options except speed toggle
  if (digit !== '9') {
    safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}${audioBaseName}-02.mp3`);
  }

  // Handle digit input
  switch (digit) {
    case '1':
      // Handle wolf sounds option
      sayWithPause(twiml, 'Nikai is back to bring in the new year.', CONSTANTS.PAUSE_DURATIONS.LONG, CONSTANTS.VOICE_DEFAULT, isNormalSpeed);
      safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}nikai-singing-sunset.mp3`);
      sayWithPause(twiml, "Our wolf brother Nikai from the Wolf Conservation Center in South Salem, NY decided to park and bark at sunset.", 0, CONSTANTS.VOICE_DEFAULT, isNormalSpeed);
      redirectToMain(twiml, `${audioBaseName}-03.mp3`, true, isNormalSpeed);
      break;

    case '2':
      // Handle events option
      const eventDialog = [
        "On Friday, Vlada is playing at Public Records.",
        "There are a lot of parties going on – none that seem enticing though."
      ];
      
      eventDialog.forEach(message => sayWithPause(twiml, message, CONSTANTS.PAUSE_DURATIONS.SHORT, CONSTANTS.VOICE_DEFAULT, isNormalSpeed));
      redirectToMain(twiml, `${audioBaseName}-03.mp3`, true, isNormalSpeed);
      break;

    case '3':
      // Handle movie recommendation option
      const movieDialog = [
        "There is only one movie worth seeing this weekend.",
        "Please consider going to see my son at Moma.",
        "Directed by Yevgeni Cherviakov",
        "it is playing at 2pm on Saturday.",
        "It is accompanied by Makia Matsumura on the piano",
        "She is so good."
      ];
      movieDialog.forEach(message => sayWithPause(twiml, message, CONSTANTS.PAUSE_DURATIONS.SHORT, CONSTANTS.VOICE_DEFAULT, isNormalSpeed));
      redirectToMain(twiml, `${audioBaseName}-03.mp3`, true, isNormalSpeed);
      break;

    case '4':
      // Handle music option
      sayWithPause(twiml, 'Here is 30 seconds of a rip from an autechre twitch stream in 2020. You can look it up on youtube.', 0, CONSTANTS.VOICE_DEFAULT, isNormalSpeed);
      safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}autechre-twitch.mp3`);
      redirectToMain(twiml, `${audioBaseName}-03.mp3`, true, isNormalSpeed);
      break;

    case '6':
      // Handle workout routine option
      const workoutBaseName = 'future-workout';
      
      const workoutDialogOne = [
        "Okay. It's the new year.",
        "We're going to work out.",
        "First, I will give you a workout you can do at home.",
        "Then, I will give you a workout for the gym.",
        "First, for home. Put on some really amped up music."
      ];
      workoutDialogOne.forEach(message => sayWithPause(twiml, message, CONSTANTS.PAUSE_DURATIONS.SHORT, CONSTANTS.VOICE_DEFAULT, isNormalSpeed));
      safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}${workoutBaseName}-01.mp3`);
      
      const workoutDialogTwo = [
        "Now, just do a shit ton of push ups!",
        "That's all you need to do!",
        "Second, at the gym. Now put on some music that will get you amped."
      ];
      workoutDialogTwo.forEach(message => sayWithPause(twiml, message, CONSTANTS.PAUSE_DURATIONS.SHORT, CONSTANTS.VOICE_DEFAULT, isNormalSpeed));
      safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}${workoutBaseName}-02.mp3`);

      const workoutDialogThree = [
        "Now, just go to the bench press and do some reps! Good set!",
        "That's all you need to do at least today! Maybe we can do more exercises next week!"
      ];
      workoutDialogThree.forEach(message => sayWithPause(twiml, message, CONSTANTS.PAUSE_DURATIONS.SHORT, CONSTANTS.VOICE_DEFAULT, isNormalSpeed));
      
      safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}${workoutBaseName}-03.mp3`);
      redirectToMain(twiml, '', false, isNormalSpeed);
      break;

    case '7':
      // Handle goodbye option
      sayWithPause(twiml, "Fine. Be like that. Good bye.", 0, CONSTANTS.VOICE_DEFAULT, isNormalSpeed);
      twiml.hangup();
      break;

    case '9':
      // Handle speed toggle option
      isNormalSpeed = !isNormalSpeed;
      const speedMessage = isNormalSpeed
        ? "okay... slowing it down."
        : "okay!!!!! going to speed it up.";
      sayWithPause(twiml, speedMessage, 0, CONSTANTS.VOICE_DEFAULT, isNormalSpeed);
      safePlay(twiml, `${CONSTANTS.BASE_AUDIO_URL}${audioBaseName}-02.mp3`);
      twiml.redirect({ method: 'POST' }, `/hello-voice?isInitialCall=false&isNormalSpeed=${isNormalSpeed}`);
      break;

    default:
      // Handle invalid input
      sayWithPause(twiml, 'Sorry, chief. That selection does not wolf.', 0, CONSTANTS.VOICE_DEFAULT, isNormalSpeed);
      redirectToMain(twiml, `${audioBaseName}-03.mp3`, true, isNormalSpeed);
      break;
  }
  
    // Final goodbye message
    sayWithPause(twiml, 'Goodbye.', 0, CONSTANTS.VOICE_DEFAULT, isNormalSpeed);
    
    callback(null, twiml);
  } catch (error) {
    // Error handling
    logError('hear-a-wolf handler', error);
    
    const errorTwiml = createErrorResponse('Sorry, something went wrong. Please try again.');
    callback(null, errorTwiml);
  }
};
