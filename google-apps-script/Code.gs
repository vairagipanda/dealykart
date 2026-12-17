/**
 * Dealykart Google Drive JSON Backend (for bikrammondalrr840@gmail.com)
 *
 * Setup:
 * 1. Sign in to https://script.google.com as bikrammondalrr840@gmail.com
 * 2. Create a new project and paste this file into Code.gs
 * 3. Deploy -> New deployment -> Web app
 *    - Execute as: Me (bikrammondalrr840@gmail.com)
 *    - Who has access: Anyone
 * 4. Copy the Web App URL into VITE_DRIVE_API_URL (or services/api.ts DEFAULT_API_URL)
 */

var FOLDER_NAME = 'Dealykart_Data';
var DB_FILE_NAME = 'dealykart_db.json';

function getOrCreateDbFile_() {
  var folders = DriveApp.getFoldersByName(FOLDER_NAME);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(FOLDER_NAME);

  var files = folder.getFilesByName(DB_FILE_NAME);
  if (files.hasNext()) {
    return files.next();
  }

  var initialData = {
    accountEmail: 'bikrammondalrr840@gmail.com',
    updatedAt: new Date().toISOString(),
    users: [],
    products: [],
    categories: [],
    heroConfig: {
      title: 'BIG SAVINGS ON TOP BRANDS',
      subtitle: 'Welcome to Dealykart',
      buttonText: 'Shop Now',
      imageUrl: ''
    },
    orders: []
  };

  return folder.createFile(DB_FILE_NAME, JSON.stringify(initialData, null, 2), MimeType.PLAIN_TEXT);
}

function readDb_() {
  var file = getOrCreateDbFile_();
  var text = file.getBlob().getDataAsString();
  return JSON.parse(text || '{}');
}

function writeDb_(data) {
  var file = getOrCreateDbFile_();
  data.updatedAt = new Date().toISOString();
  file.setContent(JSON.stringify(data, null, 2));
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'getData';
  var db = readDb_();

  if (action === 'getData') {
    return jsonResponse_(db);
  }
  if (action === 'getHeroConfig') {
    return jsonResponse_(db.heroConfig || {});
  }
  return jsonResponse_({ success: true, message: 'Dealykart Drive JSON API active' });
}

function doPost(e) {
  var action = (e && e.parameter && e.parameter.action) || 'syncSnapshot';
  var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  var db = readDb_();

  if (action === 'syncSnapshot') {
    if (payload.users) db.users = payload.users;
    if (payload.products) db.products = payload.products;
    if (payload.categories) db.categories = payload.categories;
    if (payload.heroConfig) db.heroConfig = payload.heroConfig;
    if (payload.orders) db.orders = payload.orders;
    writeDb_(db);
    return jsonResponse_({ success: true, ok: true, updatedAt: db.updatedAt });
  }

  if (action === 'login') {
    var users = db.users || [];
    for (var i = 0; i < users.length; i++) {
      if (users[i].username === payload.username && users[i].password === payload.password) {
        var safeUser = JSON.parse(JSON.stringify(users[i]));
        delete safeUser.password;
        return jsonResponse_({ success: true, user: safeUser });
      }
    }
    return jsonResponse_({ success: false, message: 'Invalid username or password' });
  }

  return jsonResponse_({ success: false, message: 'Unknown action' });
}
