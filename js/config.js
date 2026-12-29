// Settings a person sets up once. Changing this file and uploading it is all it
// takes to point the book at a different Google setup (see docs/FIX-THIS.md).
//
// GOOGLE_CLIENT_ID is the "Web application" OAuth client id from the Google Cloud
// project (docs/PLAN.md section 7.2). It is NOT a secret: it is safe in public code.
// Until it is filled in, the book still works fully and saves on the device; the
// "second copy in Google Drive" button explains that it is not set up yet.

export const GOOGLE_CLIENT_ID = '368340946130-ql0eob9gudebfnqfkvsf608c8jk790jd.apps.googleusercontent.com';

// The one narrow permission: only files this app itself makes.
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
