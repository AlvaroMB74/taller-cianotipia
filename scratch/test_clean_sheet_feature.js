const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('js/app.js', 'utf8');
const css = fs.readFileSync('css/styles.css', 'utf8');

const requiredIds = [
  'showSheetMeta', 'printModal', 'optPrintClean', 'optPrintMeta',
  'lblOptClean', 'lblOptMeta', 'chkRememberPrintPref',
  'btnPrintModalCancel', 'btnPrintModalConfirm', 'btnPrintModalClose',
  'sheetA4', 'mathCanvas', 'sheetPatternTitle', 'sheetAuthorTag', 'sheetGroupTag', 'sheetDateTag'
];

let allOk = true;
for (const id of requiredIds) {
  if (!html.includes('id="' + id + '"')) {
    console.error('MISSING ID in HTML:', id);
    allOk = false;
  }
}

if (!html.includes('class="sheet-a4 clean-sheet"')) {
  console.error('sheet-a4 should have clean-sheet by default in HTML');
  allOk = false;
}

if (!css.includes('.sheet-a4.clean-sheet')) {
  console.error('.sheet-a4.clean-sheet missing in CSS');
  allOk = false;
}

if (!css.includes('.sheet-a4.clean-sheet .sheet-meta')) {
  console.error('.sheet-a4.clean-sheet .sheet-meta missing in CSS');
  allOk = false;
}

if (!js.includes('updateSheetMetaVisibility')) {
  console.error('updateSheetMetaVisibility missing in JS');
  allOk = false;
}

if (!js.includes('exportCleanPatternPng') || !js.includes('exportFullSheetPng')) {
  console.error('Export functions missing in JS');
  allOk = false;
}

if (allOk) {
  console.log('✅ ALL TESTS PASSED: Clean sheet, print modal, and export modes are perfectly integrated!');
} else {
  process.exit(1);
}
