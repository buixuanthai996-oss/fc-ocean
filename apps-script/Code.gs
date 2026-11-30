/**
 * FC.OCEAN – máy chủ dữ liệu & video (Google Apps Script)
 * Dữ liệu đội lưu trong tệp fcocean-data.json, video lưu trong thư mục Drive bên dưới.
 * Cách cài: xem README.md, bước 1.
 */

// Thư mục "FC.OCEAN - Video trận đấu" trên Google Drive của bạn.
const ROOT_FOLDER_ID = '1zgeUGu7tHwkrhpGgPuIxtOWLmM2NSgAn';

// ĐỔI mã quản lý ở dòng dưới rồi bấm Chạy hàm setup một lần. Mã được cất riêng trong Apps Script,
// không nằm trong app. Người có mã mới được nhập trận, ghi tiền, tải video.
const NEW_PIN = 'DOI_MA_NAY'; // mã thật chỉ nằm trong Apps Script

const DATA_NAME = 'fcocean-data.json';
const SEED = {"meta":{"name":"FC.OCEAN"},"players":{"p1":{"name":"Nguyễn Văn Hùng","num":"9","pos":"TD","attrs":{"pac":82,"sho":84,"pas":68,"dri":76,"def":40,"phy":74},"sample":true},"p2":{"name":"Trần Minh Quân","num":"10","pos":"TV","attrs":{"pac":74,"sho":72,"pas":85,"dri":80,"def":55,"phy":70},"sample":true},"p3":{"name":"Lê Đức Thắng","num":"7","pos":"TD","attrs":{"pac":86,"sho":76,"pas":64,"dri":78,"def":38,"phy":68},"sample":true},"p4":{"name":"Phạm Tuấn Anh","num":"6","pos":"TV","attrs":{"pac":66,"sho":60,"pas":78,"dri":70,"def":72,"phy":80},"sample":true},"p5":{"name":"Hoàng Gia Bảo","num":"4","pos":"HV","attrs":{"pac":64,"sho":45,"pas":62,"dri":55,"def":82,"phy":84},"sample":true},"p6":{"name":"Đỗ Quang Huy","num":"3","pos":"HV","attrs":{"pac":70,"sho":40,"pas":58,"dri":52,"def":80,"phy":78},"sample":true},"p7":{"name":"Vũ Thành Long","num":"1","pos":"GK","attrs":{"pac":50,"sho":30,"pas":60,"dri":40,"def":75,"phy":72},"sample":true},"p8":{"name":"Bùi Khánh Duy","num":"11","pos":"TV","attrs":{"pac":80,"sho":66,"pas":74,"dri":82,"def":48,"phy":66},"sample":true}},"matches":{"m1":{"date":"2026-11-01","opp":"FC Kiến Trúc Xanh","oppGoals":1,"players":["p1","p2","p3","p4","p5","p6","p7","p8"],"goals":[{"s":"p1","a":"p2"},{"s":"p3","a":"p8"},{"s":"p1","a":"p4"}],"ts":1,"sample":true,"cost":800000,"paid":["p1","p2","p3","p4","p5","p6","p7","p8"]},"m2":{"date":"2026-11-08","opp":"Thép Mới FC","oppGoals":2,"players":["p1","p2","p3","p5","p6","p7","p8"],"goals":[{"s":"p2","a":"p1"},{"s":"p8","a":""}],"ts":2,"sample":true,"cost":700000,"paid":["p1","p2","p3","p5","p6","p7"]},"m3":{"date":"2026-11-15","opp":"Phủi Quận 7","oppGoals":2,"players":["p1","p2","p3","p4","p5","p6","p7","p8"],"goals":[{"s":"p3","a":"p2"},{"s":"p1","a":"p3"},{"s":"p1","a":"p2"},{"s":"p4","a":"p8"}],"ts":3,"sample":true,"cost":800000,"paid":["p1","p2","p4","p5","p6"]},"m4":{"date":"2026-11-22","opp":"Sấm Sét United","oppGoals":3,"players":["p1","p2","p4","p5","p6","p7","p8"],"goals":[{"s":"p1","a":"p8"}],"ts":4,"sample":true,"cost":700000,"paid":["p1","p2","p4"]},"m5":{"date":"2026-11-29","opp":"Hoàng Hôn FC","oppGoals":0,"players":["p1","p2","p3","p4","p5","p6","p7","p8"],"goals":[{"s":"p3","a":"p1"},{"s":"og","a":""},{"s":"p2","a":"p4"}],"ts":5,"sample":true,"cost":960000,"paid":["p1","p2"]}},"fund":{},"highlights":{}};

function root_() { return DriveApp.getFolderById(ROOT_FOLDER_ID); }
function pin_() { return PropertiesService.getScriptProperties().getProperty('PIN') || ''; }

function dataFile_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('DATA_ID');
  if (id) { try { return DriveApp.getFileById(id); } catch (e) {} }
  const it = root_().getFilesByName(DATA_NAME);
  const f = it.hasNext() ? it.next() : root_().createFile(DATA_NAME, JSON.stringify(SEED), 'application/json');
  props.setProperty('DATA_ID', f.getId());
  return f;
}
function readAll_() { return JSON.parse(dataFile_().getBlob().getDataAsString() || '{}'); }
function writeAll_(d) { dataFile_().setContent(JSON.stringify(d)); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Chạy hàm này MỘT LẦN trong trình soạn thảo Apps Script (chọn setup, bấm Chạy). */
function setup() {
  if (!NEW_PIN || NEW_PIN === 'DOI_MA_NAY') throw new Error('Hãy đổi NEW_PIN thành mã quản lý của bạn trước khi chạy setup.');
  PropertiesService.getScriptProperties().setProperty('PIN', String(NEW_PIN));
  // Cho phép ai có link xem video (để anh em xem trong app mà không cần đăng nhập).
  root_().setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  dataFile_();
  // Gọi thử API tải lên để Google hỏi quyền đầy đủ ngay bây giờ.
  UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/about?fields=user', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
  Logger.log('Xong. Tệp dữ liệu: ' + dataFile_().getUrl());
}

function doGet() {
  try { return out_({ ok: true, data: readAll_(), rootUrl: 'https://drive.google.com/drive/folders/' + ROOT_FOLDER_ID }); }
  catch (err) { return out_({ ok: false, error: String(err) }); }
}

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'bad_json' }); }
  try {
    if (q.action === 'load') return doGet();
    if (!pin_() || String(q.pin || '') !== pin_()) return out_({ ok: false, error: 'pin' });
    const COLS = ['players', 'matches', 'fund', 'highlights', 'meta'];
    switch (q.action) {
      case 'check':
        return out_({ ok: true });
      case 'put':
      case 'del': {
        if (COLS.indexOf(q.col) < 0 || !q.id) return out_({ ok: false, error: 'bad_col' });
        const lock = LockService.getScriptLock(); lock.waitLock(20000);
        try {
          const d = readAll_();
          if (q.col === 'meta') { if (q.action === 'put') d.meta = q.doc || {}; }
          else { d[q.col] = d[q.col] || {}; if (q.action === 'put') d[q.col][q.id] = q.doc || {}; else delete d[q.col][q.id]; }
          writeAll_(d);
        } finally { lock.releaseLock(); }
        return out_({ ok: true });
      }
      case 'folder': {
        const title = String(q.title || 'Trận đấu').slice(0, 100);
        if (q.reuse) { const it = root_().getFoldersByName(title); if (it.hasNext()) { const f = it.next(); return out_({ ok: true, id: f.getId(), url: f.getUrl() }); } }
        const f = root_().createFolder(title);
        return out_({ ok: true, id: f.getId(), url: f.getUrl() });
      }
      case 'startUpload': {
        const meta = { name: String(q.name || 'video.mp4'), mimeType: String(q.mime || 'video/mp4'), parents: [String(q.parent || ROOT_FOLDER_ID)] };
        const r = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id', {
          method: 'post', contentType: 'application/json; charset=UTF-8', payload: JSON.stringify(meta), muteHttpExceptions: true,
          headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Upload-Content-Type': meta.mimeType, 'X-Upload-Content-Length': String(q.size) }
        });
        const h = r.getAllHeaders(); const loc = h.Location || h.location;
        if (!loc) return out_({ ok: false, error: 'start_' + r.getResponseCode() });
        return out_({ ok: true, uploadUrl: loc });
      }
      case 'chunk': {
        if (String(q.uploadUrl).indexOf('https://www.googleapis.com/upload/drive/') !== 0) return out_({ ok: false, error: 'bad_url' });
        const r = UrlFetchApp.fetch(q.uploadUrl, {
          method: 'put', payload: Utilities.base64Decode(q.b64), contentType: 'application/octet-stream', muteHttpExceptions: true, followRedirects: false,
          headers: { 'Content-Range': 'bytes ' + q.start + '-' + q.end + '/' + q.total }
        });
        const c = r.getResponseCode();
        if (c === 308) return out_({ ok: true, done: false });
        if (c === 200 || c === 201) return out_({ ok: true, done: true, id: JSON.parse(r.getContentText()).id });
        return out_({ ok: false, error: 'chunk_' + c });
      }
      case 'trash': {
        try { DriveApp.getFileById(String(q.fid)).setTrashed(true); } catch (x) {}
        return out_({ ok: true });
      }
    }
    return out_({ ok: false, error: 'unknown' });
  } catch (err) {
    return out_({ ok: false, error: String(err).slice(0, 200) });
  }
}
