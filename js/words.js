// Every word shown on screen lives here, so wording can be fixed or translated in one place.
// {device} becomes phone, tablet or computer. {helper} is the name from the gift link.
// House rules: short, warm, plain. No jargon. No em dashes or en dashes.

export const WORDS = {
  appName: 'My Book',

  // Welcome
  welcomeTitle: 'Welcome',
  welcomeGift: '{helper} has given you a book to write your life story in.',
  welcomePlain: 'This is a book for you to write your life story in.',
  startBook: 'Start my book',
  haveBook: 'I already have a book and want it back',

  // Installing (shown in a browser, before the book is on the Home Screen)
  installTitle: 'A book for your life story',
  installWhy: 'First, put it on your Home Screen. Then it opens with one tap, works without the internet, and keeps your writing safe on this {device}.',
  installIos: [
    'Tap the small button with three lines, to the left of the address at the bottom of the screen. On an older iPhone, skip this step.',
    'Tap Share. It is a square with an arrow pointing up.',
    'Tap View More, then tap Add to Home Screen. On an older iPhone, scroll down to find it.',
    'If you see Open as Web App, leave it turned on. Then tap Add.',
    'Go to your Home Screen and tap My Book.',
  ],
  installLost: 'Cannot find Add to Home Screen? This page may have opened inside another app. Look for Open in Safari, or copy the link, open Safari, and paste it into the address bar.',
  installBestSafari: 'This works best in Safari.',
  copyLink: 'Copy the link',
  linkCopied: 'The link is copied. Now open Safari and paste it into the address bar.',
  linkNotCopied: 'The link could not be copied. Press and hold the address at the top of this page to copy it.',
  installButton: 'Install My Book',
  installMenuChrome: 'Open the browser menu (the three dots at the top right) and choose Install, or Save and share, then Install page as app.',
  installMacSafari: 'In the menu at the top of the screen, choose File, then Add to Dock.',
  installFirefox: 'Firefox cannot install this book as an app. You can write here in Firefox, or open this link in Chrome, Edge or Safari to install it.',
  installWhy2: 'Installing it puts My Book on this {device} like any other app, and it works without the internet.',
  writeInBrowser: 'Not now. Let me write here in the browser.',
  cannotInstall: 'I cannot do this. Let me write here instead.',
  safariWarnTitle: 'Write here in Safari?',
  safariWarn: 'You can write here, and it will be saved on this {device}. If you add the book to your Home Screen later, it will start empty, and you will need to bring your writing across with Save a copy. It is easier to add it now.',
  writeHereAnyway: 'Write here anyway',
  inSafariLine: 'You are writing in Safari. To keep your book safest, add it to your Home Screen.',
  how: 'How',

  // Cover
  coverTitle: 'This book is yours',
  coverName: 'Your name, as you would like it on the cover',
  coverBookTitle: 'A title for your book',
  coverColour: 'The color of the cover',
  coverDesign: 'The design',
  designs: { plain: 'Plain', border: 'Border', corners: 'Leaves', vine: 'Vine', flowers: 'Flowers', sun: 'Sunrise', hills: 'Hills', waves: 'Waves', stars: 'Stars', birds: 'Birds', arch: 'Arch', deco: 'Fans', diamonds: 'Diamonds', quilt: 'Quilt', hearts: 'Hearts' },
  coverLater: 'You can change all of this later.',
  openBook: 'Open my book',
  saveCover: 'Done',
  drawOnCover: 'Draw on the cover',
  defaultTitle: 'My Story',
  covers: { forest: 'Forest', wine: 'Wine', midnight: 'Midnight', charcoal: 'Charcoal', peacock: 'Peacock', plum: 'Plum', chestnut: 'Chestnut', brick: 'Brick', linen: 'Linen', duckegg: 'Duck egg' },

  // Drawing
  drawTitle: 'Draw on your cover',
  drawHint: 'Use your finger or the mouse. This is just how your cover will look, so you can draw around the words and the design.',
  penSize: 'Pen size', penThin: 'Thin', penMedium: 'Medium', penThick: 'Thick',
  penColour: 'Pen color',
  chalkOnLight: 'Black',
  inks: { gold: 'Gold', chalk: 'White', rose: 'Rose', coral: 'Coral', marigold: 'Marigold', leaf: 'Leaf', sky: 'Sky', lilac: 'Lilac' },
  undo: 'Undo',
  startAgain: 'Start again',
  earlierDrawings: 'Earlier drawings',
  bringDrawingBack: 'Bring this drawing back',
  startAgainAsk: 'Clear the whole drawing and start again?',
  startAgainYes: 'Clear it',
  startAgainNo: 'Keep it',

  // Dedication and how it works
  turnPage: 'Turn the page',
  howTitle: 'How this book works',
  how1: 'Pick a question, or write whatever you like, in any order.',
  how2Touch: 'Type, or tap the microphone on your keyboard and just talk.',
  how2Computer: 'Type, or just talk.',
  how3: 'Everything is kept as you go. There is no save button.',
  how4: 'There is no right way to do this, and no hurry.',
  startWriting: 'Start writing',

  // Writing page
  contents: 'Contents',
  textSize: 'Text size',
  more: 'More',
  differentQuestion: 'A different question',
  titlePlaceholder: 'Title (if you like)',
  titleLabel: 'Title of this story',
  pagePlaceholderTouch: 'Start anywhere. Type, or tap the microphone on your keyboard and talk.',
  pagePlaceholderComputer: 'Start anywhere. Type, or talk.',
  pageLabel: 'Your story',
  previousStory: 'Previous story',
  nextStory: 'Next story',
  addStory: 'Add a new story',

  // Where am I in the book
  whereStory: 'Story\u00a0{n}\u00a0of\u00a0{of}',
  wherePage: 'Page\u00a0{n}\u00a0of\u00a0{of}',
  pageMark: 'Page {n}',
  reading: 'Reading',

  // The status line. It must always be true.
  saving: 'Saving…',
  savedDevice: 'Saved on this {device}',
  savedBoth: 'Saved on this {device} and in Google Drive',
  driveSending: 'Saved on this {device}. Saving to Google Drive…',
  driveOffline: 'Saved on this {device}. It will go to Google Drive when you are online again.',
  driveSignIn: 'Saved on this {device}. Google Drive needs you to sign in again.',
  driveOtherAccount: 'Saved on this {device}. Your book is kept in {account}, but you signed in with a different account.',
  driveFull: 'Saved on this {device} only. Your Google Drive is full. Free some space there and it will catch up by itself.',
  driveTrouble: 'Saved on this {device}. Google Drive could not be reached just now. It will try again.',
  driveGone: 'Saved on this {device}. Saving to Google Drive has stopped and needs fixing. Please tell the person who gave you this book.',
  signIn: 'Sign in',
  tapToSave: 'Tap to save to Google Drive too',
  saveFailed: 'This could not be saved on this {device}. Please keep the book open.',
  saveCopyNow: 'Save a copy now',
  otherWindow: 'Your book is open in another window.',
  writeHere: 'Write here instead',

  // Calm notices
  clash: 'This story was changed in two places. This is the newer one. The other is kept.',
  seeOther: 'See the other one',
  otherOne: 'The other one',
  useOther: 'Use this one instead',
  keepMine: 'Keep the one I have',
  shrunk: 'A much shorter version of this story came from your other device. The full version is in Earlier versions.',
  docsEdit: 'You changed this story in Google Docs. Those changes are now in your book. The version from before is kept.',
  docsEditKept: 'This story was also changed in Google Docs. That version is kept in Earlier versions.',
  folderRemade: 'Your Family Book folder in Google Drive was missing, so it has been made again from the stories on this {device}. If you removed it by mistake, look in the Trash in Google Drive.',
  seeVersions: 'See earlier versions',
  bigRemoval: 'A lot of this story was just removed. The full version is kept.',
  putItBack: 'Put it back',
  emptiedStory: 'A story was left empty, so it was moved to Removed stories. Its words are kept.',
  storageLow: 'This {device} is almost out of space, so new writing may not be saved.',
  whatToDo: 'What to do',
  close: 'Close',
  onlyHere: 'Your writing is kept on this {device} only for now. Tap Save a copy now and then to keep a spare.',
  onlyHereDrive: 'Your writing is kept on this {device} only.',

  // Text size sheet
  smaller: 'A smaller',
  bigger: 'A bigger',
  sizeSample: 'The house had a blue door and a lemon tree.',
  darkMode: 'Dark mode',
  lightMode: 'Light mode',
  letters: 'Letters',
  letterKinds: { book: 'Book', plain: 'Plain' },
  paper: 'Paper',
  papers: { cream: 'Cream', white: 'White', night: 'Dark' },
  done: 'Done',

  // More sheet
  howToTalk: 'How to talk instead of typing',
  earlierVersions: 'Earlier versions of this story',
  moveStory: 'Move this story',
  removeStory: 'Remove this story',
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToChapter: 'Move to another chapter',
  removeAsk: 'Remove this story from your book?',
  removeExplain: 'It is not thrown away. You can put it back any time from Removed stories.',
  removeYes: 'Remove it',
  removeNo: 'Keep it',

  // Contents
  by: 'by',
  continueWith: 'Continue: {title}',
  progressNone: 'Your stories will be listed here as you write them.',
  updateReady: 'A new version of your book is ready. Your writing stays just as it is.',
  updateNow: 'Update now',
  updating: 'Updating. This takes a few seconds.',
  updateLater: 'The new version will be used the next time you close the book and open it again.',
  progressOne: 'You have written 1 story, about {pages}.',
  progressMany: 'You have written {stories} stories, about {pages}.',
  onePage: '1 printed page',
  manyPages: '{n} printed pages',
  addStoryHere: 'Add a story here',
  addChapter: 'Add a chapter',
  chapterName: 'Name of the chapter',
  renameChapter: 'Rename this chapter',
  removeChapter: 'Remove this empty chapter',
  readBook: 'Read my book',
  shareOrPrint: 'Share or print',
  keepingSafe: 'Keeping it safe',
  help: 'Help',
  changeCover: 'Change the cover',
  save: 'Save',
  cancel: 'Cancel',

  // Picking a question
  pickTitle: 'What would you like to write about?',
  noQuestion: 'Write without a question',
  written: '(written)',
  whichChapter: 'Which chapter does this belong in?',
  decideLater: 'I will decide later',
  writeAStory: 'Write a story',

  // Reading
  nothingToRead: 'There is nothing to read yet. Your stories will appear here as you write them.',
  editStory: 'Edit this story',

  // Share or print
  shareIntro: 'Everything in your book is private until you choose to share it.',
  makeBookTitle: 'Make a book to print or send',
  makeBook: 'Make the book',
  makeBookExplain: 'This opens your {device}\'s print screen, where you can print it or keep it as a PDF file to send.',
  makeBookComputer: 'On the print screen, choose Save as PDF.',
  saveCopyTitle: 'Save a copy of my whole book',
  saveCopyExplain: 'One file with everything in it. Keep it anywhere, or send it to someone you trust. It opens in any web browser, and this app can read it back in.',
  saveCopy: 'Save a copy',
  copySaved: 'Your copy has been made.',
  copyFailed: 'The copy could not be made. Your writing is still safe on this {device}. Please try again.',
  bringBackTitle: 'Bring a book back from a file',
  chooseFile: 'Choose the file',
  notABook: 'That file is not a Family Book copy, so nothing was changed. Look for a file with your book\'s title in its name.',
  damagedBook: 'Part of that file could not be read, so nothing was changed. If you have another copy, try that one.',
  broughtBack: 'Done. {added} stories were added. Nothing already in your book was changed.',
  broughtBackVersions: ' Where a story was different in the file, the file\'s version is kept under Earlier versions.',
  alreadyHasBook: 'This {device} already has a book with writing in it.',
  addStoriesFromOther: 'Add the stories from the other book to this one',

  // Keeping it safe
  onThisDevice: 'On this {device}',
  allSavedNone: 'Nothing has been written yet.',
  allSavedOne: 'Your 1 story is saved here.',
  allSavedMany: 'All {n} stories are saved here.',
  driveTitle: 'In your Google Drive',
  connectTitle: 'Keep your book safe',
  connectWhy: 'Sign in with your Google account and your book is saved there by itself as you write. Sign in with the same account on your phone and your computer, and it is the same book on both.',
  connectSees: 'It goes in a folder called Family Book in your own Google Drive. This book can only see the files it makes itself. It cannot see anything else of yours.',
  connectPassword: 'Google may ask for your password here even if you are signed in elsewhere.',
  connectButton: 'Continue with Google',
  connectLater: 'Not now',
  connectOtherWay: 'Google\'s window did not open? Try another way',
  connectFailed: 'That did not finish, and nothing is lost. Your writing is still safe on this {device}. You can try again any time.',
  connectOffline: 'This needs the internet. Your writing is still safe on this {device}. Try again when you are online.',
  connectDone: 'Your book is now also kept in your Google Drive. It saves there by itself from now on.',
  connectPartly: 'You are signed in. Some of your book is still on its way to Google Drive. It will carry on by itself while the book is open.',
  looking: 'Looking for your book…',
  bringing: 'Bringing your book back. {n} of {of} stories so far. Please keep this open.',
  foundTitle: 'You already have a book',
  foundOther: 'This Google account already has a book called {title}. Shall the stories on this {device} join it?',
  foundJoin: 'Yes, make them one book',
  noBookFound: 'There is no book in this Google account yet. Did you use a different account?',
  otherAccount: 'Try another account',
  connectedAs: 'Connected as {account}.',
  allInDrive: 'Everything is saved there. Last checked {when}.',
  someWaiting: 'Some changes are waiting to reach Google Drive.',
  tryNow: 'Try now',
  openFolder: 'Open my Google Drive folder',
  earlierDaysNone: 'No earlier days have been saved yet.',
  earlierDaysHelp: 'Each day you write, a copy of your whole book is kept. Tap a day to open it. To use it again, download it and choose Bring a book back from a file.',
  helperTitle: 'A safety copy with {helper}',
  helperAsk: 'Let {helper} keep a safety copy of your book, in case your {device} or your Google account is ever lost?',
  helperEmailLine: 'This shares your book with {email}.',
  helperYesMeans: 'If you say yes, {helper} can open and read your book, and a copy is kept in {helper}\'s own Google account. You can stop at any time in Keeping it safe. Copies {helper} already has stay with {helper}.',
  helperNoMeans: 'If you say no, your book stays only with you.',
  helperYes: 'Yes, share it with {helper}',
  helperNo: 'No, keep it only with me',
  helperOn: '{helper} ({email}) can read your book and keeps a safety copy.',
  helperOff: 'Your book is not being shared with {helper} now.',
  helperChange: 'Share a safety copy',
  helperStop: 'Stop sharing',
  helperStopAsk: 'Stop sharing with {helper}?',
  helperStopExplain: 'New writing will no longer be copied. Copies {helper} already has will stay with {helper}.',
  helperKeep: 'Keep sharing',
  helperFailed: 'That did not work, and nothing was changed. Sign in to Google in Keeping it safe, then try again.',
  driveSoon: 'Saving a second copy in your own Google Drive is coming soon. It will arrive by itself. Until then, your writing is kept on this {device} only, so tap Save a copy now and then.',
  earlierDays: 'Earlier days of my book',
  removedStories: 'Removed stories',
  nothingRemoved: 'No stories have been removed.',
  nothingThrownAway: 'Nothing here is thrown away.',
  removedOn: 'removed {date}',
  readIt: 'Read it',
  newDevice: 'Moving to a new phone or computer',
  newDeviceSteps: [
    'On the old {device}, open Share or print and tap Save a copy. Send the file to yourself, for example by email.',
    'On the new one, open the link to this book and add it to the Home Screen.',
    'Tap "I already have a book and want it back", then choose the file.',
  ],
  keepPromiseYes: 'This {device} has promised to keep your writing.',
  keepPromiseNo: 'This {device} may clear stored writing if it runs very low on space. Saving a copy protects you.',

  // Earlier versions
  versionsTitle: 'Earlier versions',
  versionNow: 'this is what is in your book now',
  noVersions: 'There are no earlier versions of this story yet.',
  bringVersionBack: 'Bring this version back',
  versionBroughtBack: 'Done. This is now the story in your book. The version you had a moment ago is kept here too.',
  wordsOne: '1 word',
  wordsMany: '{n} words',
  fromFile: 'from a saved copy',

  // Getting a book back
  getBackTitle: 'Get your book back',
  fromFileTitle: 'From a file',
  fromFileExplain: 'If you have a copy of your book as a file, choose it here.',
  fromDriveTitle: 'From Google Drive',
  fromDriveExplain: 'Sign in with the same Google account and your book will come back as it was.',
  fromDriveSoon: 'Getting a book back from Google Drive is coming soon.',
  bookIsBack: 'Your book is back. {n} stories.',
  goBack: 'Go back',

  // Help
  helpTalk: 'How to talk instead of typing',
  helpBigger: 'Make the text bigger',
  helpWhere: 'Where is my writing kept?',
  helpNewPhone: 'I have a new phone',
  helpWrong: 'Something looks wrong',
  version: 'This is Family Book, version {version}.',
  talk: {
    ios: 'Tap the page so the keyboard appears. Tap the microphone at the bottom of the keyboard and talk. Tap it again when you have finished. No microphone? Open Settings, then General, then Keyboard, and turn on Enable Dictation.',
    android: 'Tap the page so the keyboard appears. Tap the microphone on the keyboard and talk.',
    mac: 'First turn Dictation on: open System Settings, then Keyboard, and switch on Dictation. After that, click on the page and press the microphone key (F5) on the keyboard. Press it again when you have finished.',
    windows: 'Click on the page. Hold the Windows key and press H.',
    other: 'Click on the page, then start your computer\'s dictation.',
    tools: 'If you use another talking tool, such as Wispr Flow, it works here too. Click on the page first.',
  },
  wrongIntro: 'Your writing is kept on this {device} even when something else goes wrong.',
  wrong1: 'Save a copy of your whole book. Do this first. It gives you a file with everything in it.',
  wrong2: 'Close the book and open it again.',
  wrong3Helper: 'If it is still wrong, tell {helper} what you see on the screen.',
  wrong3Plain: 'If it is still wrong, ask someone you trust to look at it with you.',

  tooOld: 'This {device}\'s browser is too old for the book. Please update it, or open the link on another device. Nothing has been lost.',
};

export function detectDevice() {
  const ua = navigator.userAgent;
  if (/iPhone|iPod/.test(ua) || (/Android/.test(ua) && /Mobile/.test(ua))) return 'phone';
  if (/iPad|Android/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'tablet';
  return 'computer';
}

export function detectSystem() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Macintosh/.test(ua)) return 'mac';
  if (/Windows/.test(ua)) return 'windows';
  return 'other';
}

let helper = '';
export function setHelper(name) { helper = name || ''; }
export function hasHelper() { return Boolean(helper); }

export function say(key, values = {}) {
  const template = typeof key === 'string' && key in WORDS ? WORDS[key] : key;
  return String(template).replace(/\{(\w+)\}/g, (whole, name) => {
    if (name in values) return values[name];
    if (name === 'device') return detectDevice();
    if (name === 'helper') return helper;
    return whole;
  });
}
